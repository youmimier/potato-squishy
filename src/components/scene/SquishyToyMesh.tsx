import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { ThreeEvent, useFrame, useThree } from '@react-three/fiber';
import { SoftBodyDeformer } from '../../engine/softBodyDeformer';
import {
  createMicroSurfaceTextures,
  createToyGeometry,
} from '../../engine/proceduralGeometries';
import { asmrAudio } from '../../engine/asmrAudioEngine';
import { useGameStore } from '../../store/useGameStore';
import { useDebugStore } from '../../store/useDebugStore';
import { TOY_MAP } from '../../data/toys';
import { DEFAULT_TOY_MATERIAL_PRESET, MATERIAL_PRESET_MAP } from '../../data/materialPresets';
import { SECRET_MAP, getHiddenSecret, getRegularSecrets } from '../../data/secrets';
import { DEFAULT_VARIANT_ID, getVariant } from '../../data/variants';
import {
  SurpriseBurstRequest,
  SurpriseParticleSystem,
} from './TactileSurprises';
import { SecretReveals } from './SecretReveals';
import { KineticSandLayer, type SandBurstRequest } from './KineticSandLayer';
import type { PouchTouchBridge } from './PackageWrapper';
import type { SweetPotatoSurfaceField } from '../../engine/plasticBagEngine';
import type { ToyId, ToyPhysicsParams } from '../../types/toy';

interface SquishyToyMeshProps {
  toyId: ToyId;
  physics: ToyPhysicsParams;
  bagged?: boolean;
  potatoRotY?: number;
  pouchBridgeRef?: React.MutableRefObject<PouchTouchBridge>;
  surfaceFieldRef?: React.MutableRefObject<SweetPotatoSurfaceField>;
  /** Optional intact crispy shell mesh ref so FrontFilm drapes cleanly over the outer sugar shell */
  crispyShellMeshRef?: React.MutableRefObject<THREE.Mesh | null>;
  /** True when crispy shell is still covering the inner core */
  coveredByCrust?: boolean;
  /** External impulse counter triggered when crispy shell shatters */
  shatterPopCount?: number;
  onToyDragStateChange: (dragging: boolean) => void;
}

export const SquishyToyMesh: React.FC<SquishyToyMeshProps> = ({
  toyId,
  physics,
  bagged = false,
  potatoRotY = 0,
  pouchBridgeRef,
  surfaceFieldRef,
  crispyShellMeshRef,
  coveredByCrust = false,
  shatterPopCount = 0,
  onToyDragStateChange,
}) => {
  const meshRef = useRef<THREE.Mesh>(null);
  const groupRef = useRef<THREE.Group>(null);
  const { camera, gl } = useThree();

  const interactionMode = useGameStore((s) => s.interactionMode);
  const resetSignal = useGameStore((s) => s.resetSignal);
  const recordSquish = useGameStore((s) => s.recordSquish);
  const markInteracted = useGameStore((s) => s.markInteracted);
  const setPackagePressed = useGameStore((s) => s.setPackagePressed);
  const setActivelyPlaying = useGameStore((s) => s.setActivelyPlaying);
  const discoveredSecrets = useGameStore((s) => s.discoveredSecrets);
  const discoverSecret = useGameStore((s) => s.discoverSecret);
  const crustPhase = useGameStore((s) => s.crustPhase);
  const materialPresetId = useGameStore(
    (s) => s.materialPresets[toyId] ?? DEFAULT_TOY_MATERIAL_PRESET[toyId],
  );
  const variantId = useGameStore((s) => s.variantByToy[toyId] ?? DEFAULT_VARIANT_ID[toyId]);
  const deformInspect = useDebugStore((s) => (import.meta.env.DEV ? s.deformInspect : false));

  const toyDef = TOY_MAP[toyId];
  const variant = getVariant(toyId, variantId);
  const activePreset = MATERIAL_PRESET_MAP[materialPresetId];
  const isCustomPreset = materialPresetId !== DEFAULT_TOY_MATERIAL_PRESET[toyId];
  const slimeStrandRef = useRef<THREE.Mesh>(null);
  const slimeAnchorPosRef = useRef(new THREE.Vector3());
  const slimePullTipRef = useRef(new THREE.Vector3());
  // Crushable Kinetic Sand (`动力流沙 · 可压成沙`) particle queue & progressive sand slump
  const sandBurstQueueRef = useRef<SandBurstRequest[]>([]);
  const sandCollapseRef = useRef(0);
  const lastSandEmitMsRef = useRef(0);

  const geometry = useMemo(() => createToyGeometry(toyId, variant), [toyId, variant]);
  const textures = useMemo(() => createMicroSurfaceTextures(toyId, variant), [toyId, variant]);
  const deformer = useMemo(() => new SoftBodyDeformer(geometry, 0.016), [geometry]);

  const burstQueueRef = useRef<SurpriseBurstRequest[]>([]);
  const burstSeqRef = useRef(1);
  const lastSurpriseTimeRef = useRef(0);

  // ==================== V2 秘密系统状态 ====================
  const slowMoRef = useRef(0);
  const revealShakeRef = useRef(0);
  const hopYRef = useRef(0);
  const hopVelRef = useRef(0);
  const [cutActive, setCutActive] = useState(false);
  const cutTimerRef = useRef<number | null>(null);

  // 手势识别
  const pointerDownTimeRef = useRef(0);
  const dragDistanceRef = useRef(0);
  const swipeDxRef = useRef(0);
  const swipeDyRef = useRef(0);
  const lastDragDirRef = useRef(new THREE.Vector3());
  const reversalCountRef = useRef(0);
  const lastReversalTimeRef = useRef(0);

  const triggerSecret = useCallback(
    (
      secretId: string,
      burst?: {
        kind: SurpriseBurstRequest['kind'];
        origin: THREE.Vector3;
        normal: THREE.Vector3;
      },
    ) => {
      const def = SECRET_MAP[secretId];
      if (!def) return;
      const isNew = discoverSecret(secretId);
      if (!isNew) return;

      // 发现演出：慢镜头 + 轻震 + 专属音效 + 粒子
      slowMoRef.current = 0.55;
      revealShakeRef.current = 0.55;
      asmrAudio.playSecretReveal(def.kind);
      asmrAudio.triggerHaptic([14, 26, 20]);

      if (burst) {
        burstQueueRef.current.push({
          id: burstSeqRef.current++,
          kind: burst.kind,
          origin: burst.origin.clone(),
          normal: burst.normal.clone(),
          intensity: 1,
        });
      }

      // 切面类秘密：短暂展示切面（戳破爆珠时重新展示切面）
      if (secretId === 'pyc-core' || secretId === 'pj-peel' || secretId === 'pj-core') {
        setCutActive(true);
        if (cutTimerRef.current) window.clearTimeout(cutTimerRef.current);
        cutTimerRef.current = window.setTimeout(() => setCutActive(false), 4200);
      }

      // 摇晃脱模：整颗果冻弹起
      if (secretId === 'pj-shape') {
        asmrAudio.playShake();
        deformer.applyGlobalWobble(new THREE.Vector3(0, 1, 0), 2.6);
        hopVelRef.current = 2.4;
      }
    },
    [deformer, discoverSecret],
  );

  useEffect(() => {
    return () => {
      if (cutTimerRef.current) window.clearTimeout(cutTimerRef.current);
    };
  }, []);

  useEffect(() => {
    return () => {
      geometry.dispose();
      textures.map?.dispose();
      textures.normalMap.dispose();
      textures.roughnessMap.dispose();
      textures.aoMap?.dispose();
    };
  }, [geometry, textures]);

  const entranceScaleRef = useRef(0.84);
  useEffect(() => {
    entranceScaleRef.current = 0.84;
    burstQueueRef.current = [];
    slowMoRef.current = 0;
    hopYRef.current = 0;
    hopVelRef.current = 0;
    sandCollapseRef.current = 0;
    sandBurstQueueRef.current = [];
    setCutActive(false);
    deformer.reset(true);
  }, [deformer, resetSignal, materialPresetId]);

  // Exciting juicy pop + honey sparkle reveal when crispy shell shatters off!
  useEffect(() => {
    if (shatterPopCount > 0) {
      deformer.applyGlobalWobble(new THREE.Vector3(0, 1, 0), 2.35);
      burstQueueRef.current.push({
        id: burstSeqRef.current++,
        kind: 'honey',
        origin: new THREE.Vector3(0, 1.05, 0.35),
        normal: new THREE.Vector3(0, 1, 0.3).normalize(),
        intensity: 1.0,
      });
    }
  }, [shatterPopCount, deformer]);

  const isHoldingRef = useRef(false);
  const activePointerIdRef = useRef<number | null>(null);
  const holdTimeRef = useRef(0);
  const localHitPointRef = useRef(new THREE.Vector3());
  const localHitNormalRef = useRef(new THREE.Vector3(0, 1, 0));
  const dragPlaneRef = useRef(new THREE.Plane());
  const lastWorldDragPointRef = useRef(new THREE.Vector3());
  const pendingDragDeltaWorldRef = useRef(new THREE.Vector3());
  const lastAudioTimeRef = useRef(0);
  const idleClockRef = useRef(0);

  const scratchRaycaster = useMemo(() => new THREE.Raycaster(), []);
  const scratchNdc = useMemo(() => new THREE.Vector2(), []);
  const scratchIntersect = useMemo(() => new THREE.Vector3(), []);
  const scratchLocalDelta = useMemo(() => new THREE.Vector3(), []);
  const scratchInvMatrix = useMemo(() => new THREE.Matrix4(), []);
  const scratchCamDir = useMemo(() => new THREE.Vector3(), []);

  const emitMaterialSurprise = (
    origin: THREE.Vector3,
    normal: THREE.Vector3,
    intensity: number,
    minGapMs = 260,
  ) => {
    const now = performance.now();
    if (now - lastSurpriseTimeRef.current < minGapMs) return;
    lastSurpriseTimeRef.current = now;

    if (toyId === 'roasted-sweet-potato') {
      burstQueueRef.current.push({
        id: burstSeqRef.current++,
        kind: 'steam',
        origin: origin.clone().add(new THREE.Vector3(0, 0.2, 0)),
        normal: new THREE.Vector3(0, 1, 0),
        intensity,
      });
      asmrAudio.playSurprisePop('steam');
    } else if (toyId === 'crispy-sweet-potato') {
      burstQueueRef.current.push({
        id: burstSeqRef.current++,
        kind: 'honey',
        origin: origin.clone(),
        normal: normal.clone(),
        intensity,
      });
      asmrAudio.playSurprisePop('bubble');
    } else if (toyId === 'purple-yam-cream') {
      burstQueueRef.current.push({
        id: burstSeqRef.current++,
        kind: 'bubble',
        origin: origin.clone(),
        normal: normal.clone(),
        intensity,
      });
      asmrAudio.playSurprisePop('bubble');
    } else if (toyId === 'peach-jelly') {
      burstQueueRef.current.push({
        id: burstSeqRef.current++,
        kind: 'droplet',
        origin: origin.clone(),
        normal: normal.clone(),
        intensity,
      });
      asmrAudio.playSurprisePop('droplet');
    }
  };

  useEffect(() => {
    const finishDrag = () => {
      if (!isHoldingRef.current) return;
      isHoldingRef.current = false;
      activePointerIdRef.current = null;
      pendingDragDeltaWorldRef.current.set(0, 0, 0);
      if (pouchBridgeRef) {
        pouchBridgeRef.current.active = false;
      }
      setPackagePressed(false);
      setActivelyPlaying(false);
      onToyDragStateChange(false);

      // ==================== 快速划动手势：剥 / 抹平 / 切开 ====================
      const duration = (performance.now() - pointerDownTimeRef.current) / 1000;
      const dx = swipeDxRef.current;
      const dy = swipeDyRef.current;
      const isFastSwipe = duration < 0.6 && dragDistanceRef.current > 0.8;
      const isHorizontal = Math.abs(dx) > Math.abs(dy) * 1.15;
      const origin = localHitPointRef.current.clone();
      const normal = localHitNormalRef.current.clone();

      if (isFastSwipe) {
        if (isHorizontal) {
          if (toyId === 'roasted-sweet-potato' && !discoveredSecrets['rsp-peel']) {
            asmrAudio.playPeel();
            triggerSecret('rsp-peel', { kind: 'honey', origin, normal });
          } else if (toyId === 'purple-yam-cream' && !discoveredSecrets['pyc-peel']) {
            asmrAudio.playPeel();
            triggerSecret('pyc-peel', { kind: 'bubble', origin, normal });
          }
        } else {
          if (toyId === 'purple-yam-cream' && !discoveredSecrets['pyc-core']) {
            asmrAudio.playSlice();
            triggerSecret('pyc-core', { kind: 'bubble', origin, normal });
          } else if (toyId === 'peach-jelly' && !discoveredSecrets['pj-peel']) {
            asmrAudio.playSlice();
            triggerSecret('pj-peel', { kind: 'droplet', origin, normal });
          }
        }
      }

      const releaseEnergy = deformer.applyReleaseBounce(physics);
      asmrAudio.playRelease(activePreset.audioProfile.kind, Math.max(0.24, releaseEnergy));
    };

    const handleWindowPointerMove = (ev: PointerEvent) => {
      if (!isHoldingRef.current) return;
      if (activePointerIdRef.current !== null && ev.pointerId !== activePointerIdRef.current) return;

      const rect = gl.domElement.getBoundingClientRect();
      scratchNdc.set(
        ((ev.clientX - rect.left) / rect.width) * 2 - 1,
        -((ev.clientY - rect.top) / rect.height) * 2 + 1,
      );

      scratchRaycaster.setFromCamera(scratchNdc, camera);
      if (scratchRaycaster.ray.intersectPlane(dragPlaneRef.current, scratchIntersect)) {
        const delta = scratchIntersect.clone().sub(lastWorldDragPointRef.current);
        if (delta.length() < 1.25) {
          pendingDragDeltaWorldRef.current.add(delta);
          if (bagged && pouchBridgeRef) {
            pouchBridgeRef.current.worldPoint.copy(scratchIntersect);
            pouchBridgeRef.current.pendingDrag.add(delta);
          }

          // 手势统计：累计拖动距离、方向、左右甩动反转次数
          const len = delta.length();
          if (len > 0.004) {
            dragDistanceRef.current += len;
            swipeDxRef.current += delta.x;
            swipeDyRef.current += delta.y;

            const dir = delta.clone().normalize();
            if (lastDragDirRef.current.lengthSq() > 0.5) {
              const dot = dir.dot(lastDragDirRef.current);
              if (dot < -0.25) {
                const now = performance.now();
                reversalCountRef.current =
                  now - lastReversalTimeRef.current < 700 ? reversalCountRef.current + 1 : 1;
                lastReversalTimeRef.current = now;
              }
            }
            lastDragDirRef.current.copy(dir);
          }
        }
        lastWorldDragPointRef.current.copy(scratchIntersect);
      }
    };

    window.addEventListener('pointerup', finishDrag);
    window.addEventListener('pointercancel', finishDrag);
    window.addEventListener('pointermove', handleWindowPointerMove);
    return () => {
      window.removeEventListener('pointerup', finishDrag);
      window.removeEventListener('pointercancel', finishDrag);
      window.removeEventListener('pointermove', handleWindowPointerMove);
      onToyDragStateChange(false);
    };
  }, [camera, deformer, discoveredSecrets, gl, onToyDragStateChange, physics, scratchIntersect, scratchNdc, scratchRaycaster, toyDef.materialKind, toyId, triggerSecret]);

  const handlePointerDown = (e: ThreeEvent<PointerEvent>) => {
    if (interactionMode === 'orbit' || coveredByCrust) return;
    if (e.button !== 0 && e.pointerType === 'mouse') return;

    e.stopPropagation();
    markInteracted();

    const mesh = meshRef.current;
    if (!mesh) return;

    isHoldingRef.current = true;
    activePointerIdRef.current = e.pointerId;
    holdTimeRef.current = 0;
    pointerDownTimeRef.current = performance.now();
    dragDistanceRef.current = 0;
    swipeDxRef.current = 0;
    swipeDyRef.current = 0;
    reversalCountRef.current = 0;
    lastDragDirRef.current.set(0, 0, 0);
    setPackagePressed(true);
    setActivelyPlaying(true);
    onToyDragStateChange(true);

    const localPoint = mesh.worldToLocal(e.point.clone());
    localHitPointRef.current.copy(localPoint);

    const worldNormal = e.face
      ? e.face.normal.clone().transformDirection(mesh.matrixWorld).normalize()
      : e.point.clone().sub(mesh.position).normalize();
    const localNormal = worldNormal
      .clone()
      .transformDirection(scratchInvMatrix.copy(mesh.matrixWorld).invert())
      .normalize();
    localHitNormalRef.current.copy(localNormal);

    camera.getWorldDirection(scratchCamDir);
    dragPlaneRef.current.setFromNormalAndCoplanarPoint(scratchCamDir.negate(), e.point);
    lastWorldDragPointRef.current.copy(e.point);
    pendingDragDeltaWorldRef.current.set(0, 0, 0);

    const energy = deformer.applyTapImpulse(localPoint, localNormal, 0.56, physics, activePreset);
    slimeAnchorPosRef.current.copy(localPoint);
    slimePullTipRef.current.copy(localPoint);
    if (materialPresetId === 'kinetic-sand') {
      sandCollapseRef.current = Math.min(0.56, sandCollapseRef.current + 0.085);
      sandBurstQueueRef.current.push({
        localPoint: localPoint.clone(),
        localNormal: localNormal.clone(),
        amount: 22,
      });
    }
    asmrAudio.playSquish(activePreset.audioProfile.kind, Math.max(0.32, energy + 0.24));
    if (bagged) {
      asmrAudio.playPlasticCrinkle(0.52);
      if (pouchBridgeRef) {
        pouchBridgeRef.current.active = true;
        pouchBridgeRef.current.worldPoint.copy(e.point);
        pouchBridgeRef.current.worldNormal.copy(worldNormal);
        pouchBridgeRef.current.holdTime = 0;
        pouchBridgeRef.current.pulsePoint.copy(e.point);
        pouchBridgeRef.current.pulseImpulse = 0.62;
      }
    }
    asmrAudio.triggerHaptic(toyId === 'peach-jelly' ? 12 : 8);
    recordSquish(toyId);

    // ==================== 轻点类秘密：戳破爆珠 / 隐藏彩蛋 ====================
    const regular = getRegularSecrets(toyId);
    const allRegularDiscovered = regular.every((s) => Boolean(discoveredSecrets[s.id]));
    const hidden = getHiddenSecret(toyId);

    if (toyId === 'peach-jelly' && discoveredSecrets['pj-peel'] && !discoveredSecrets['pj-core']) {
      triggerSecret('pj-core', {
        kind: 'droplet',
        origin: localPoint.clone(),
        normal: localNormal.clone(),
      });
    } else if (hidden && allRegularDiscovered && !discoveredSecrets[hidden.id]) {
      triggerSecret(hidden.id, {
        kind: 'bubble',
        origin: localPoint.clone(),
        normal: localNormal.clone(),
      });
    }

    // Peach jelly flicks sparkling dewdrops on snappy taps!
    if (toyId === 'peach-jelly') {
      emitMaterialSurprise(localPoint, localNormal, 0.85, 220);
    }
  };

  // Scale inner core subtly smaller (0.95x) while covered by the crispy shell so it NEVER clips through!
  const targetScale = coveredByCrust ? 0.95 : 1.0;
  const fieldSyncedFramesRef = useRef(0);

  useEffect(() => {
    fieldSyncedFramesRef.current = 0;
    surfaceFieldRef?.current.clear();
  }, [toyId, resetSignal, bagged, coveredByCrust, surfaceFieldRef]);

  useFrame((_, rawDelta) => {
    const rawDt = Math.min(rawDelta, 0.05);
    let dt = rawDt;
    // 秘密发现慢镜头
    if (slowMoRef.current > 0) {
      slowMoRef.current = Math.max(0, slowMoRef.current - rawDt);
      dt = rawDt * 0.35;
    }
    const mesh = meshRef.current;
    const group = groupRef.current;
    if (!mesh || !group) return;

    if (Math.abs(entranceScaleRef.current - targetScale) > 0.001) {
      entranceScaleRef.current += (targetScale - entranceScaleRef.current) * Math.min(1, dt * 11);
    }
    const collapse = materialPresetId === 'kinetic-sand' ? sandCollapseRef.current : 0;
    const sandScaleY = entranceScaleRef.current * (1 - collapse * 0.56);
    const sandScaleXZ = entranceScaleRef.current * (1 + collapse * 0.14);
    group.scale.set(sandScaleXZ, sandScaleY, sandScaleXZ);

    if (isHoldingRef.current) {
      holdTimeRef.current += dt;
      if (bagged && pouchBridgeRef) {
        pouchBridgeRef.current.holdTime = holdTimeRef.current;
      }

      // ==================== 长按 / 揉搓 / 摇晃类秘密 ====================
      const lp = localHitPointRef.current;
      if (holdTimeRef.current > 1.05) {
        if (toyId === 'roasted-sweet-potato' && !discoveredSecrets['rsp-core']) {
          if (Math.hypot(lp.x, lp.z) < 1.0 && lp.y > 0.25) {
            triggerSecret('rsp-core', {
              kind: 'honey',
              origin: lp.clone(),
              normal: localHitNormalRef.current.clone(),
            });
          }
        } else if (
          toyId === 'crispy-sweet-potato' &&
          crustPhase === 'shattered' &&
          !discoveredSecrets['csp-core']
        ) {
          if (Math.hypot(lp.x, lp.z) < 1.0 && lp.y > 0.25) {
            triggerSecret('csp-core', {
              kind: 'honey',
              origin: lp.clone(),
              normal: localHitNormalRef.current.clone(),
            });
          }
        } else if (toyId === 'purple-yam-cream' && !discoveredSecrets['pyc-shape']) {
          if (lp.y > 0.42) {
            triggerSecret('pyc-shape', {
              kind: 'bubble',
              origin: lp.clone(),
              normal: localHitNormalRef.current.clone(),
            });
          }
        }
      }

      if (
        toyId === 'roasted-sweet-potato' &&
        !discoveredSecrets['rsp-shape'] &&
        dragDistanceRef.current > 4.2
      ) {
        triggerSecret('rsp-shape', {
          kind: 'steam',
          origin: lp.clone(),
          normal: localHitNormalRef.current.clone(),
        });
      }

      if (
        toyId === 'peach-jelly' &&
        !discoveredSecrets['pj-shape'] &&
        reversalCountRef.current >= 4
      ) {
        reversalCountRef.current = 0;
        triggerSecret('pj-shape', {
          kind: 'droplet',
          origin: new THREE.Vector3(0, 0.8, 0.4),
          normal: new THREE.Vector3(0, 1, 0),
        });
      }

      scratchLocalDelta.copy(pendingDragDeltaWorldRef.current);
      if (scratchLocalDelta.lengthSq() > 1e-8) {
        scratchInvMatrix.copy(mesh.matrixWorld).invert();
        scratchLocalDelta.transformDirection(scratchInvMatrix).multiplyScalar(
          pendingDragDeltaWorldRef.current.length(),
        );
        localHitPointRef.current.addScaledVector(scratchLocalDelta, 0.34);
      }

      const { indentEnergy, stretchEnergy } = deformer.applyPressAndDrag(
        localHitPointRef.current,
        localHitNormalRef.current,
        scratchLocalDelta,
        holdTimeRef.current,
        physics,
        dt,
        activePreset,
      );
      slimePullTipRef.current.copy(localHitPointRef.current).addScaledVector(scratchLocalDelta, 1.35);

      pendingDragDeltaWorldRef.current.set(0, 0, 0);

      const now = performance.now();
      const soundMat = activePreset.audioProfile.kind;

      if (materialPresetId === 'kinetic-sand' && now - lastSandEmitMsRef.current > 110) {
        lastSandEmitMsRef.current = now;
        sandCollapseRef.current = Math.min(0.68, sandCollapseRef.current + 0.055);
        sandBurstQueueRef.current.push({
          localPoint: localHitPointRef.current.clone().multiply(new THREE.Vector3(sandScaleXZ, sandScaleY, sandScaleXZ)),
          localNormal: localHitNormalRef.current.clone(),
          amount: 24,
        });
      }

      if (stretchEnergy > 0.08 && now - lastAudioTimeRef.current > 125) {
        const dynSpeed = Math.min(1, stretchEnergy * 2.3 * activePreset.audioProfile.stretchGain);
        asmrAudio.playStretch(soundMat, dynSpeed);
        if (bagged) asmrAudio.playPlasticRub(Math.min(1, stretchEnergy * 2.4));
        lastAudioTimeRef.current = now;
        if (toyId === 'purple-yam-cream' || toyId === 'crispy-sweet-potato' || materialPresetId === 'stretchy-slime') {
          emitMaterialSurprise(localHitPointRef.current, localHitNormalRef.current, stretchEnergy * 2, 240);
        }
      } else if (
        holdTimeRef.current > 0.24 &&
        indentEnergy > 0.05 &&
        now - lastAudioTimeRef.current > 240
      ) {
        // Dynamic force scaling: light press -> gentle squish, deep hold -> deeper resonant press!
        const pressForce = THREE.MathUtils.clamp(0.36 + holdTimeRef.current * 0.45, 0.36, 0.92);
        asmrAudio.playSquish(soundMat, pressForce);
        if (bagged) asmrAudio.playPlasticCrinkle(pressForce * 0.72);
        lastAudioTimeRef.current = now;
      }
    }

    // Dynamic glossy sticky slime pull filament when dragging in `stretchy-slime` mode!
    if (slimeStrandRef.current) {
      const showStrand =
        materialPresetId === 'stretchy-slime' &&
        isHoldingRef.current &&
        slimeAnchorPosRef.current.distanceTo(slimePullTipRef.current) > 0.09;
      slimeStrandRef.current.visible = showStrand;
      if (showStrand) {
        const a = slimeAnchorPosRef.current;
        const b = slimePullTipRef.current;
        const dist = Math.min(0.45, a.distanceTo(b));
        slimeStrandRef.current.position.copy(a).lerp(b, 0.5);
        slimeStrandRef.current.lookAt(mesh.localToWorld(b.clone()));
        const rad = Math.max(0.024, 0.068 - dist * 0.09);
        slimeStrandRef.current.scale.set(rad, rad, dist * 0.95);
      }
    }

    const activeEnergy = deformer.step(dt, physics, isHoldingRef.current, activePreset);

    // Sync LIVE deformed toy surface (and intact crispy shell when present) into SweetPotatoSurfaceField
    // so PackageWrapper's FrontFilm drapes cleanly over ALL 4 toys with ZERO clipping!
    if (
      bagged &&
      surfaceFieldRef &&
      (isHoldingRef.current || activeEnergy > 0.002 || fieldSyncedFramesRef.current < 8)
    ) {
      const secondary = coveredByCrust ? crispyShellMeshRef?.current ?? null : null;
      surfaceFieldRef.current.updateFromMesh(mesh, secondary);
      fieldSyncedFramesRef.current++;
    }

    if (!isHoldingRef.current && activeEnergy < 0.02) {
      idleClockRef.current += dt;
      const breath = materialPresetId === 'kinetic-sand' ? 0 : Math.sin(idleClockRef.current * 1.85) * 0.011;
      group.scale.set(
        sandScaleXZ * (1 + breath * 0.42),
        sandScaleY * (1 - breath * 0.52),
        sandScaleXZ * (1 + breath * 0.42),
      );
    }

    // 秘密发现轻震 + 摇晃脱模弹跳
    if (hopVelRef.current !== 0 || hopYRef.current > 0) {
      hopVelRef.current -= 9.5 * rawDt;
      hopYRef.current += hopVelRef.current * rawDt;
      if (hopYRef.current <= 0) {
        hopYRef.current = 0;
        hopVelRef.current = 0;
      }
    }
    if (revealShakeRef.current > 0.002) {
      const mag = revealShakeRef.current * 0.045;
      group.position.set(
        (Math.random() - 0.5) * mag,
        hopYRef.current + (Math.random() - 0.5) * mag,
        (Math.random() - 0.5) * mag,
      );
      revealShakeRef.current *= Math.exp(-11 * rawDt);
    } else {
      group.position.set(0, hopYRef.current, 0);
      revealShakeRef.current = 0;
    }
  });

  const materialProps = useMemo(() => {
    const vp = activePreset.visualParameters;
    const sp = activePreset.surfaceProperties;

    // Base toy-authentic maps & normal scale
    const baseNormal =
      toyId === 'roasted-sweet-potato'
        ? 0.86
        : toyId === 'crispy-sweet-potato'
          ? 0.88
          : toyId === 'purple-yam-cream'
            ? 0.85
            : 0.22;

    const scaledNormal = baseNormal * sp.normalIntensity;

    // When using each toy's signature native preset, keep its bespoke photoreal PBR calibration;
    // when switching MaterialPreset (slow-foam / bouncy-jelly / stretchy-slime / mochi-dough / whipped-cream),
    // visibly transform gloss, translucency, sheen & light scatter in real time!
    if (!isCustomPreset) {
      if (toyId === 'roasted-sweet-potato') {
        return {
          vertexColors: true,
          map: textures.map,
          normalMap: textures.normalMap,
          normalScale: new THREE.Vector2(0.86, 0.86),
          roughness: 0.94,
          roughnessMap: textures.roughnessMap,
          aoMap: textures.aoMap,
          aoMapIntensity: 0.45,
          metalness: 0.0,
          clearcoat: 0.12,
          clearcoatRoughness: 0.46,
        };
      }
      if (toyId === 'crispy-sweet-potato') {
        return {
          vertexColors: true,
          map: textures.map,
          normalMap: textures.normalMap,
          normalScale: new THREE.Vector2(0.88, 0.88),
          roughness: 0.84,
          roughnessMap: textures.roughnessMap,
          metalness: 0.0,
          clearcoat: 0.3,
          clearcoatRoughness: 0.32,
        };
      }
      if (toyId === 'purple-yam-cream') {
        return {
          vertexColors: true,
          normalMap: textures.normalMap,
          normalScale: new THREE.Vector2(0.85, 0.85),
          roughness: 0.6,
          roughnessMap: textures.roughnessMap,
          metalness: 0.0,
          clearcoat: 0.08,
          clearcoatRoughness: 0.56,
          sheen: 0.52,
          sheenRoughness: 0.68,
          sheenColor: new THREE.Color(variant.material?.sheenColor ?? '#FAF2E8'),
        };
      }
      return {
        vertexColors: true,
        normalMap: textures.normalMap,
        normalScale: new THREE.Vector2(0.22, 0.22),
        roughness: 0.1,
        metalness: 0.0,
        transmission: 0.62,
        thickness: 1.25,
        ior: 1.36,
        attenuationColor: new THREE.Color(variant.material?.attenuationColor ?? '#FF96A4'),
        attenuationDistance: 1.45,
        emissive: new THREE.Color(variant.material?.emissive ?? '#F8A9B2'),
        emissiveIntensity: 0.055,
        clearcoat: 0.55,
        clearcoatRoughness: 0.15,
      };
    }

    // Active custom MaterialPreset visual override (truly transforms matte/jelly/slime/mochi/cream!)
    return {
      vertexColors: true,
      map: textures.map,
      normalMap: textures.normalMap,
      normalScale: new THREE.Vector2(scaledNormal, scaledNormal),
      roughness: vp.roughnessOverride ?? 0.92 * vp.roughnessScale,
      roughnessMap: vp.roughnessOverride === null ? textures.roughnessMap : null,
      aoMap: textures.aoMap,
      aoMapIntensity: vp.transmission > 0.2 ? 0.15 : 0.42,
      metalness: 0.0,
      transmission: vp.transmission,
      thickness: vp.thickness,
      ior: vp.ior,
      attenuationColor: new THREE.Color(variant.material?.attenuationColor ?? vp.attenuationColor),
      attenuationDistance: vp.attenuationDistance,
      clearcoat: vp.clearcoat,
      clearcoatRoughness: vp.clearcoatRoughness,
      sheen: vp.sheen,
      sheenRoughness: vp.sheenRoughness,
      sheenColor: new THREE.Color(variant.material?.sheenColor ?? vp.sheenColor),
      emissive: new THREE.Color(variant.material?.emissive ?? vp.emissiveTint),
      emissiveIntensity: vp.emissiveIntensity,
      envMapIntensity: vp.envMapIntensity,
    };
  }, [textures, toyId, activePreset, isCustomPreset, variant]);

  return (
    <>
      <group ref={groupRef}>
        <mesh
          ref={meshRef}
          geometry={geometry}
          castShadow
          receiveShadow
          onPointerDown={handlePointerDown}
        >
          <meshPhysicalMaterial key={`${toyId}-${materialPresetId}`} {...materialProps} />
        </mesh>

        {/* Glossy viscous slime stretch tether filament (only visible when dragging in `stretchy-slime` mode!) */}
        <mesh ref={slimeStrandRef} visible={false} raycast={() => null} renderOrder={6}>
          <cylinderGeometry args={[0.24, 0.72, 1, 14]} />
          <meshPhysicalMaterial
            color={variant.palette.primary}
            roughness={0.07}
            clearcoat={1.0}
            clearcoatRoughness={0.03}
            transparent
            opacity={0.58}
          />
        </mesh>

        {/* Dev-only Soft-Body Deformation Wireframe Inspector (never ships to production!) */}
        {import.meta.env.DEV && deformInspect && (
          <mesh geometry={geometry} raycast={() => null} renderOrder={18}>
            <meshBasicMaterial color="#EA580C" wireframe transparent opacity={0.45} depthWrite={false} />
          </mesh>
        )}

        {/* Subtle realistic botanical mint garnish ONLY on chilled White Peach Jelly */}
        {toyId === 'peach-jelly' && <RealisticMintGarnish deformer={deformer} />}

        {/* V2 秘密揭示物：剥开的薯肉 / 流心蜜 / 切面 */}
        <SecretReveals
          toyId={toyId}
          deformer={deformer}
          discovered={discoveredSecrets}
          cutActive={cutActive}
        />

        {/* Physics-driven real-time tactile vapor / honey / condensation FX */}
        <SurpriseParticleSystem burstQueueRef={burstQueueRef} />
      </group>

      {/* Crushable Kinetic Sand Particle Layer (`动力流沙 · 可压成沙`) mounted outside groupRef scale so grains stay crisp 1:1! */}
      <KineticSandLayer
        active={materialPresetId === 'kinetic-sand'}
        bagged={bagged}
        potatoRotY={potatoRotY}
        baseColorHex={variant.palette.primary}
        highlightColorHex={variant.palette.highlight}
        burstQueueRef={sandBurstQueueRef}
        surfaceFieldRef={surfaceFieldRef}
      />
    </>
  );
};

/**
 * Tiny realistic botanical mint garnish perched naturally on the chilled Hakuto White Peach Jelly.
 */
const RealisticMintGarnish: React.FC<{ deformer: SoftBodyDeformer }> = ({ deformer }) => {
  const leafGroupRef = useRef<THREE.Group>(null);
  const basePos = useMemo(() => new THREE.Vector3(0.03, 0.62, -0.03), []);
  const anchorIdx = useMemo(() => deformer.findNearestVertex(basePos), [deformer, basePos]);
  const livePos = useMemo(() => new THREE.Vector3(), []);
  const dispScratch = useMemo(() => new THREE.Vector3(), []);

  useFrame(() => {
    if (!leafGroupRef.current) return;
    deformer.getLiveVertexPosition(anchorIdx, livePos);
    deformer.getVertexDisplacement(anchorIdx, dispScratch);
    leafGroupRef.current.position.set(livePos.x, livePos.y + 0.014, livePos.z);
    leafGroupRef.current.rotation.set(
      0.15 + dispScratch.z * 1.1 + deformer.currentWobble * 0.26,
      0.4,
      -0.1 - dispScratch.x * 1.1,
    );
  });

  return (
    <group ref={leafGroupRef} position={[basePos.x, basePos.y, basePos.z]} rotation={[0.15, 0.4, -0.1]}>
      <mesh position={[0.09, 0.01, 0.03]} rotation={[0.3, 0.2, -0.45]} scale={[0.14, 0.016, 0.072]} castShadow>
        <sphereGeometry args={[1, 16, 12]} />
        <meshStandardMaterial color="#456E40" roughness={0.62} />
      </mesh>
      <mesh position={[-0.08, 0.004, -0.02]} rotation={[0.2, -0.4, 0.5]} scale={[0.105, 0.014, 0.056]} castShadow>
        <sphereGeometry args={[1, 16, 12]} />
        <meshStandardMaterial color="#557F4E" roughness={0.64} />
      </mesh>
    </group>
  );
};
