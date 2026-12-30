import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { ThreeEvent, useFrame, useThree } from '@react-three/fiber';
import { SoftBodyDeformer } from '../../engine/softBodyDeformer';
import {
  createMicroSurfaceTextures,
  createToyGeometry,
} from '../../engine/proceduralGeometries';
import { MaterialVisualController } from '../../engine/materialVisualController';
import { MaterialPhysicsController } from '../../engine/materialPhysicsController';
import { prewarmMaterialMicroTextures } from '../../engine/materialMicroTextures';
import { asmrAudio } from '../../engine/asmrAudioEngine';
import { useGameStore } from '../../store/useGameStore';
import { useDebugStore } from '../../store/useDebugStore';
import { TOY_MAP } from '../../data/toys';
import {
  DEFAULT_TOY_MATERIAL_PRESET,
  MATERIAL_PRESETS,
  MATERIAL_PRESET_MAP,
} from '../../data/materialPresets';
import { SECRET_MAP, getHiddenSecret, getRegularSecrets } from '../../data/secrets';
import { DEFAULT_VARIANT_ID, getVariant } from '../../data/variants';
import {
  SurpriseBurstRequest,
  SurpriseParticleSystem,
} from './TactileSurprises';
import { SecretReveals } from './SecretReveals';
import { KineticSandLayer, type SandBurstRequest } from './KineticSandLayer';
import { MaterialInternalStructure } from './MaterialInternalStructure';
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
  const showToast = useGameStore((s) => s.showToast);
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

  // Prewarm all 8 procedural micro-textures during idle time so switching is zero-stutter!
  useEffect(() => {
    prewarmMaterialMicroTextures(MATERIAL_PRESETS.map((p) => p.materialId));
  }, []);

  // Tiered kinetic sand particle queue + live 0..1 collapse & sculptable mound mesh ref
  const sandBurstQueueRef = useRef<SandBurstRequest[]>([]);
  const sandPileHeightRef = useRef(0);
  const sandCompactionLiveRef = useRef(0);
  const sandMoundMeshRef = useRef<THREE.Mesh | null>(null);
  const sandFullToastShownRef = useRef(false);
  const lastSandEmitMsRef = useRef(0);

  const geometry = useMemo(() => createToyGeometry(toyId, variant), [toyId, variant]);
  const textures = useMemo(() => createMicroSurfaceTextures(toyId, variant), [toyId, variant]);
  const deformer = useMemo(() => new SoftBodyDeformer(geometry, 0.016), [geometry]);

  // Persistent MaterialVisualController (ZERO material remount flicker when switching materials!)
  const visualController = useMemo(
    () =>
      new MaterialVisualController(
        toyId,
        textures,
        MATERIAL_PRESET_MAP[DEFAULT_TOY_MATERIAL_PRESET[toyId]],
        variant,
        true,
      ),
    [toyId, textures, variant],
  );

  // Persistent MaterialPhysicsController (smooth parameter lerp, multi-strand slime, sand compaction)
  const physicsController = useMemo(
    () => new MaterialPhysicsController(physics),
    // Recreate only when toy changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [toyId],
  );

  useEffect(() => {
    return () => {
      visualController.dispose();
    };
  }, [visualController]);

  // Smoothly transition visuals & audio whenever active material preset changes (NO model disappear or flash!)
  const prevPresetRef = useRef(materialPresetId);
  const prevResetRef = useRef(resetSignal);
  useEffect(() => {
    const isInitial = prevPresetRef.current === materialPresetId;
    visualController.applyPreset(activePreset, variant, !isCustomPreset, isInitial);
    asmrAudio.setActiveMaterialProfile(materialPresetId);
    if (!isInitial) {
      // Smoothly clear retained cream/sand imprint when switching to another material
      deformer.clearRetainedShape();
      physicsController.clearSlimeStrands();
      physicsController.sandCompaction = 0;
      sandPileHeightRef.current = 0;
      if (pouchBridgeRef) {
        pouchBridgeRef.current.extraMoundHeight = 0;
      }
      prevPresetRef.current = materialPresetId;
    }
  }, [
    activePreset,
    deformer,
    isCustomPreset,
    materialPresetId,
    physicsController,
    pouchBridgeRef,
    variant,
    visualController,
  ]);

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

      if (secretId === 'pyc-core' || secretId === 'pj-peel' || secretId === 'pj-core') {
        setCutActive(true);
        if (cutTimerRef.current) window.clearTimeout(cutTimerRef.current);
        cutTimerRef.current = window.setTimeout(() => setCutActive(false), 4200);
      }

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

  const entranceScaleRef = useRef(0.86);
  useEffect(() => {
    const isExplicitReset = resetSignal !== prevResetRef.current;
    prevResetRef.current = resetSignal;

    burstQueueRef.current = [];
    slowMoRef.current = 0;
    hopYRef.current = 0;
    hopVelRef.current = 0;
    setCutActive(false);

    if (isExplicitReset && (materialPresetId === 'kinetic-sand' || materialPresetId === 'whipped-cream')) {
      // Smooth animated reshape for kinetic sand & whipped cream (Section 4.6D & 4.5D!)
      deformer.beginSmoothReshape();
      physicsController.triggerSandReshape();
      if (materialPresetId === 'kinetic-sand') {
        asmrAudio.playSandReshape();
      }
    } else {
      entranceScaleRef.current = 0.86;
      physicsController.sandCompaction = 0;
      physicsController.clearSlimeStrands();
      sandCompactionLiveRef.current = 0;
      sandFullToastShownRef.current = false;
      sandBurstQueueRef.current = [];
      sandPileHeightRef.current = 0;
      if (meshRef.current) meshRef.current.visible = true;
      deformer.reset(true);
    }
  }, [deformer, resetSignal, materialPresetId, physicsController]);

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
  const activePresetRef = useRef(activePreset);
  activePresetRef.current = activePreset;

  const scratchRaycaster = useMemo(() => new THREE.Raycaster(), []);
  const scratchNdc = useMemo(() => new THREE.Vector2(), []);
  const scratchIntersect = useMemo(() => new THREE.Vector3(), []);
  const scratchLocalDelta = useMemo(() => new THREE.Vector3(), []);
  const scratchInvMatrix = useMemo(() => new THREE.Matrix4(), []);
  const scratchCamDir = useMemo(() => new THREE.Vector3(), []);

  // DEV diagnostic handle for automated Material Lab verification (tree-shaken in prod)
  useEffect(() => {
    if (!import.meta.env.DEV || typeof window === 'undefined') return;
    (window as unknown as Record<string, unknown>).__squishyLab = {
      getMetrics: () => ({
        toyId,
        materialPresetId,
        maxLiveDisplacement: +deformer.maxLiveDisplacement.toFixed(4),
        compression: +deformer.currentCompression.toFixed(3),
        stretch: +deformer.currentStretch.toFixed(3),
        wobble: +deformer.currentWobble.toFixed(3),
        sandCompaction: +physicsController.sandCompaction.toFixed(3),
        sandPileHeight: +sandPileHeightRef.current.toFixed(4),
        activeSlimeStrands: physicsController.slimeStrands.filter((s) => s.active).length,
      }),
      selectMaterial: (id: keyof typeof MATERIAL_PRESET_MAP) => {
        useGameStore.getState().selectMaterialPreset(id);
      },
      triggerRestore: () => {
        useGameStore.getState().triggerRestore();
      },
      setBagged: (b: boolean) => {
        const s = useGameStore.getState();
        if (s.bagged !== b) s.toggleBagged();
      },
      setCameraPreset: (p: 'default' | 'closeup' | 'angle') => {
        useDebugStore.getState().setCameraPreset(p);
      },
      setLightingMode: (m: 'normal' | 'side') => {
        useDebugStore.getState().setLightingMode(m);
      },
    };
  }, [toyId, materialPresetId, deformer, physicsController]);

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
    } else if (toyId === 'purple-yam-cream' && materialPresetId !== 'whipped-cream') {
      burstQueueRef.current.push({
        id: burstSeqRef.current++,
        kind: 'bubble',
        origin: origin.clone(),
        normal: normal.clone(),
        intensity,
      });
    } else if (toyId === 'peach-jelly') {
      burstQueueRef.current.push({
        id: burstSeqRef.current++,
        kind: 'droplet',
        origin: origin.clone(),
        normal: normal.clone(),
        intensity,
      });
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

      const presetNow = activePresetRef.current;
      const releaseEnergy = deformer.applyReleaseBounce(physics, presetNow);
      asmrAudio.playRelease(presetNow.materialId, Math.max(0.24, releaseEnergy));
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
  }, [
    bagged,
    camera,
    deformer,
    discoveredSecrets,
    gl,
    onToyDragStateChange,
    physics,
    pouchBridgeRef,
    scratchIntersect,
    scratchNdc,
    scratchRaycaster,
    setActivelyPlaying,
    setPackagePressed,
    toyDef.materialKind,
    toyId,
    triggerSecret,
  ]);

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

    const energy = deformer.applyTapImpulse(localPoint, localNormal, 0.52, physics, activePreset);
    physicsController.onPressStart(localPoint, activePreset);

    if (materialPresetId === 'kinetic-sand') {
      physicsController.sandCompaction = Math.min(1.0, physicsController.sandCompaction + 0.14);
      sandBurstQueueRef.current.push({
        localPoint: localPoint.clone(),
        localNormal: localNormal.clone(),
        amount: 32,
      });
    }

    // Light initial tap -> triggers Light Press acoustic voice (< 0.56)!
    asmrAudio.playSquish(activePreset.materialId, Math.min(0.48, Math.max(0.24, energy + 0.14)));
    if (bagged) {
      asmrAudio.playPlasticCrinkle(0.48);
      if (pouchBridgeRef) {
        pouchBridgeRef.current.active = true;
        pouchBridgeRef.current.worldPoint.copy(e.point);
        pouchBridgeRef.current.worldNormal.copy(worldNormal);
        pouchBridgeRef.current.holdTime = 0;
        pouchBridgeRef.current.pulsePoint.copy(e.point);
        pouchBridgeRef.current.pulseImpulse = 0.62;
      }
    }
    asmrAudio.triggerHaptic(materialPresetId === 'bouncy-jelly' ? 12 : 8);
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

    if (toyId === 'peach-jelly' && materialPresetId === 'bouncy-jelly') {
      emitMaterialSurprise(localPoint, localNormal, 0.85, 220);
    }
  };

  const targetScale = coveredByCrust ? 0.95 : 1.0;
  const fieldSyncedFramesRef = useRef(0);

  useEffect(() => {
    fieldSyncedFramesRef.current = 0;
    surfaceFieldRef?.current.clear();
  }, [toyId, resetSignal, bagged, coveredByCrust, surfaceFieldRef]);

  useFrame((_, rawDelta) => {
    const rawDt = Math.min(rawDelta, 0.05);
    let dt = rawDt;
    if (slowMoRef.current > 0) {
      slowMoRef.current = Math.max(0, slowMoRef.current - rawDt);
      dt = rawDt * 0.35;
    }
    const mesh = meshRef.current;
    const group = groupRef.current;
    if (!mesh || !group) return;

    // Smooth physics parameter interpolation during material transitions
    const effectivePhysics = physicsController.getEffectivePhysics(physics, dt);

    if (Math.abs(entranceScaleRef.current - targetScale) > 0.001) {
      entranceScaleRef.current += (targetScale - entranceScaleRef.current) * Math.min(1, dt * 11);
    }
    const compaction =
      materialPresetId === 'kinetic-sand' ? physicsController.stepSandCompaction(dt) : 0;
    sandCompactionLiveRef.current = compaction;
    const fullyCrumbled = materialPresetId === 'kinetic-sand' && compaction >= 0.92;
    mesh.visible = !fullyCrumbled;
    if (fullyCrumbled && !sandFullToastShownRef.current) {
      sandFullToastShownRef.current = true;
      showToast('已完全捏成流沙！继续按压揉搓可推沙塑形，点「重捏」聚拢复原');
      if (isHoldingRef.current) {
        isHoldingRef.current = false;
        activePointerIdRef.current = null;
        setPackagePressed(false);
        setActivelyPlaying(false);
        onToyDragStateChange(false);
      }
    } else if (compaction < 0.2) {
      sandFullToastShownRef.current = false;
    }

    const remain = Math.max(0.01, 1 - compaction / 0.94);
    const sandScaleY =
      materialPresetId === 'kinetic-sand'
        ? entranceScaleRef.current * Math.pow(remain, 1.18)
        : entranceScaleRef.current;
    const sandScaleXZ =
      materialPresetId === 'kinetic-sand'
        ? entranceScaleRef.current *
          (1 + Math.sin(Math.min(1, compaction * 1.08) * Math.PI * 0.72) * 0.24) *
          (0.45 + 0.55 * Math.pow(remain, 0.35))
        : entranceScaleRef.current;
    group.scale.set(sandScaleXZ, sandScaleY, sandScaleXZ);

    scratchLocalDelta.set(0, 0, 0);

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
        scratchLocalDelta
          .transformDirection(scratchInvMatrix)
          .multiplyScalar(pendingDragDeltaWorldRef.current.length());
        localHitPointRef.current.addScaledVector(scratchLocalDelta, 0.34);
      }

      const { indentEnergy, stretchEnergy } = deformer.applyPressAndDrag(
        localHitPointRef.current,
        localHitNormalRef.current,
        scratchLocalDelta,
        holdTimeRef.current,
        effectivePhysics,
        dt,
        activePreset,
      );

      pendingDragDeltaWorldRef.current.set(0, 0, 0);

      const now = performance.now();

      if (materialPresetId === 'kinetic-sand' && now - lastSandEmitMsRef.current > 95) {
        lastSandEmitMsRef.current = now;
        physicsController.sandCompaction = Math.min(1.0, physicsController.sandCompaction + 0.085);
        sandBurstQueueRef.current.push({
          localPoint: localHitPointRef.current
            .clone()
            .multiply(new THREE.Vector3(sandScaleXZ, sandScaleY, sandScaleXZ)),
          localNormal: localHitNormalRef.current.clone(),
          amount: 34,
        });
      }

      if (stretchEnergy > 0.07 && now - lastAudioTimeRef.current > 120) {
        const dynSpeed = Math.min(1, stretchEnergy * 2.4 * activePreset.audioProfile.stretchGain);
        asmrAudio.playStretch(activePreset.materialId, dynSpeed);
        if (bagged) asmrAudio.playPlasticRub(Math.min(1, stretchEnergy * 2.2));
        lastAudioTimeRef.current = now;
        if (toyId === 'crispy-sweet-potato') {
          emitMaterialSurprise(localHitPointRef.current, localHitNormalRef.current, stretchEnergy * 2, 240);
        }
      } else if (
        holdTimeRef.current > 0.24 &&
        indentEnergy > 0.045 &&
        now - lastAudioTimeRef.current > 240
      ) {
        // Sustained hold -> triggers Heavy Press acoustic voice (>= 0.56)!
        const pressForce = THREE.MathUtils.clamp(0.58 + holdTimeRef.current * 0.36, 0.58, 0.96);
        asmrAudio.playSquish(activePreset.materialId, pressForce);
        if (bagged) asmrAudio.playPlasticCrinkle(pressForce * 0.65);
        lastAudioTimeRef.current = now;
      }
    }

    // Step multi-strand dynamic slime tethers (necking, natural snap-break & bag containment!)
    const { snappedCount } = physicsController.stepSlimeStrands(
      dt,
      isHoldingRef.current,
      localHitPointRef.current,
      scratchLocalDelta,
      activePreset,
      bagged,
      potatoRotY,
      surfaceFieldRef?.current,
    );
    if (snappedCount > 0) {
      asmrAudio.playSlimeSnap(0.76);
    }

    const activeEnergy = deformer.step(dt, effectivePhysics, isHoldingRef.current, activePreset);

    // Smoothly advance visual material uniforms, PBR interpolation & micro-texture flow!
    visualController.update(dt, deformer.currentCompression);

    // Report cream lift height to PackageWrapper (kinetic-sand mound is already splatted directly into SweetPotatoSurfaceField!)
    if (bagged && pouchBridgeRef) {
      const targetMound =
        materialPresetId === 'whipped-cream' ? deformer.maxLiveDisplacement * 0.35 : 0;
      pouchBridgeRef.current.extraMoundHeight = THREE.MathUtils.lerp(
        pouchBridgeRef.current.extraMoundHeight,
        targetMound,
        Math.min(1, dt * 8),
      );
    }

    // Sync LIVE deformed toy surface (and/or sculptable 100% kinetic sand mound!) into SweetPotatoSurfaceField
    // so FrontFilm drapes cleanly over both solid toys and completely crumbled sand piles!
    if (
      bagged &&
      surfaceFieldRef &&
      (isHoldingRef.current ||
        activeEnergy > 0.002 ||
        fieldSyncedFramesRef.current < 8 ||
        (materialPresetId === 'kinetic-sand' && (compaction > 0.005 || physicsController.sandReshaping)))
    ) {
      const secondary =
        materialPresetId === 'kinetic-sand'
          ? sandMoundMeshRef.current
          : coveredByCrust
            ? crispyShellMeshRef?.current ?? null
            : null;
      surfaceFieldRef.current.updateFromMesh(mesh, secondary);
      fieldSyncedFramesRef.current++;
    }

    if (!isHoldingRef.current && activeEnergy < 0.02) {
      idleClockRef.current += dt;
      const breath =
        materialPresetId === 'kinetic-sand' ? 0 : Math.sin(idleClockRef.current * 1.85) * 0.009;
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

  return (
    <>
      <group ref={groupRef}>
        <mesh
          ref={meshRef}
          geometry={geometry}
          material={visualController.material}
          castShadow
          receiveShadow
          onPointerDown={handlePointerDown}
        />

        {/* Dedicated Dynamic Material Internal Structures (Jelly Flow, Crystal Bubbles, Multi-Strand Slime!) */}
        <MaterialInternalStructure
          preset={activePreset}
          deformer={deformer}
          physicsController={physicsController}
          primaryColor={variant.palette.primary}
          highlightColor={variant.palette.highlight}
        />

        {/* Dev-only Soft-Body Deformation Wireframe Inspector */}
        {import.meta.env.DEV && deformInspect && (
          <mesh geometry={geometry} raycast={() => null} renderOrder={18}>
            <meshBasicMaterial
              color="#EA580C"
              wireframe
              transparent
              opacity={0.45}
              depthWrite={false}
            />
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

      {/* Full 0% -> 100% Sculptable Kinetic Sand Mound + Fine Grain Cascade (outside groupRef scale!) */}
      <KineticSandLayer
        active={materialPresetId === 'kinetic-sand'}
        bagged={bagged}
        potatoRotY={potatoRotY}
        baseColorHex={variant.palette.primary}
        highlightColorHex={variant.palette.highlight}
        reshaping={physicsController.sandReshaping}
        compactionRef={sandCompactionLiveRef}
        burstQueueRef={sandBurstQueueRef}
        surfaceFieldRef={surfaceFieldRef}
        pouchBridgeRef={pouchBridgeRef}
        sandPileHeightRef={sandPileHeightRef}
        sandMoundMeshRef={sandMoundMeshRef}
        onSandDragStateChange={onToyDragStateChange}
        onSandPress={(delta) => {
          physicsController.sandCompaction = Math.min(1.0, physicsController.sandCompaction + delta);
        }}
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
    <group
      ref={leafGroupRef}
      position={[basePos.x, basePos.y, basePos.z]}
      rotation={[0.15, 0.4, -0.1]}
    >
      <mesh
        position={[0.09, 0.01, 0.03]}
        rotation={[0.3, 0.2, -0.45]}
        scale={[0.14, 0.016, 0.072]}
        castShadow
      >
        <sphereGeometry args={[1, 16, 12]} />
        <meshStandardMaterial color="#456E40" roughness={0.62} />
      </mesh>
      <mesh
        position={[-0.08, 0.004, -0.02]}
        rotation={[0.2, -0.4, 0.5]}
        scale={[0.105, 0.014, 0.056]}
        castShadow
      >
        <sphereGeometry args={[1, 16, 12]} />
        <meshStandardMaterial color="#557F4E" roughness={0.64} />
      </mesh>
    </group>
  );
};
