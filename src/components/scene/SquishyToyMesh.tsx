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
import { TOY_MAP } from '../../data/toys';
import { SECRET_MAP, getHiddenSecret, getRegularSecrets } from '../../data/secrets';
import {
  SurpriseBurstRequest,
  SurpriseParticleSystem,
  ToyKawaiiFace,
  WarmButterPatAccent,
} from './TactileSurprises';
import { SecretReveals } from './SecretReveals';
import type { ToyId, ToyPhysicsParams } from '../../types/toy';

interface SquishyToyMeshProps {
  toyId: ToyId;
  physics: ToyPhysicsParams;
  /** True when crispy shell is still covering the inner core */
  coveredByCrust?: boolean;
  /** External impulse counter triggered when crispy shell shatters */
  shatterPopCount?: number;
  onToyDragStateChange: (dragging: boolean) => void;
}

export const SquishyToyMesh: React.FC<SquishyToyMeshProps> = ({
  toyId,
  physics,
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
  const discoveredSecrets = useGameStore((s) => s.discoveredSecrets);
  const discoverSecret = useGameStore((s) => s.discoverSecret);
  const crustPhase = useGameStore((s) => s.crustPhase);

  const toyDef = TOY_MAP[toyId];

  const geometry = useMemo(() => createToyGeometry(toyId), [toyId]);
  const textures = useMemo(() => createMicroSurfaceTextures(toyId), [toyId]);
  const deformer = useMemo(() => new SoftBodyDeformer(geometry, 0.0), [geometry]);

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

      // 切面类秘密：短暂展示切面
      if (secretId === 'pyc-core' || secretId === 'pj-peel') {
        setCutActive(true);
        if (cutTimerRef.current) window.clearTimeout(cutTimerRef.current);
        cutTimerRef.current = window.setTimeout(() => setCutActive(false), 4200);
      }

      // 摇晃脱模：整颗果冻弹起
      if (secretId === 'pj-shape') {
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
      textures.bumpMap.dispose();
      textures.roughnessMap.dispose();
    };
  }, [geometry, textures]);

  const entranceScaleRef = useRef(0.84);
  useEffect(() => {
    entranceScaleRef.current = 0.84;
    burstQueueRef.current = [];
    slowMoRef.current = 0;
    hopYRef.current = 0;
    hopVelRef.current = 0;
    setCutActive(false);
    deformer.reset(true);
  }, [deformer, resetSignal]);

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
      const soundMat = toyId === 'crispy-sweet-potato' ? 'soft-dough' : toyDef.materialKind;
      asmrAudio.playRelease(soundMat, Math.max(0.24, releaseEnergy));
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

    const energy = deformer.applyTapImpulse(localPoint, localNormal, 0.78, physics);
    const soundMat = toyId === 'crispy-sweet-potato' ? 'soft-dough' : toyDef.materialKind;
    asmrAudio.playSquish(soundMat, Math.max(0.45, energy + 0.34));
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

    if (Math.abs(entranceScaleRef.current - 1) > 0.001) {
      entranceScaleRef.current += (1 - entranceScaleRef.current) * Math.min(1, dt * 11);
      group.scale.setScalar(entranceScaleRef.current);
    }

    if (isHoldingRef.current) {
      holdTimeRef.current += dt;

      // ==================== 长按 / 揉搓 / 摇晃类秘密 ====================
      const lp = localHitPointRef.current;
      if (holdTimeRef.current > 1.05) {
        if (toyId === 'roasted-sweet-potato' && !discoveredSecrets['rsp-core']) {
          if (Math.hypot(lp.x, lp.z) < 0.8 && lp.y > 0.3) {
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
          if (Math.hypot(lp.x, lp.z) < 0.85 && lp.y > 0.25) {
            triggerSecret('csp-core', {
              kind: 'honey',
              origin: lp.clone(),
              normal: localHitNormalRef.current.clone(),
            });
          }
        } else if (toyId === 'purple-yam-cream' && !discoveredSecrets['pyc-shape']) {
          if (lp.y > 0.9) {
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
      );

      pendingDragDeltaWorldRef.current.set(0, 0, 0);

      const now = performance.now();
      const soundMat = toyId === 'crispy-sweet-potato' ? 'soft-dough' : toyDef.materialKind;

      if (stretchEnergy > 0.08 && now - lastAudioTimeRef.current > 120) {
        asmrAudio.playStretch(soundMat, Math.min(1, stretchEnergy * 2.3));
        lastAudioTimeRef.current = now;
        // Pulling purple yam cream or honey core pops tactile micro-bubbles / droplets!
        if (toyId === 'purple-yam-cream' || toyId === 'crispy-sweet-potato') {
          emitMaterialSurprise(localHitPointRef.current, localHitNormalRef.current, stretchEnergy * 2, 240);
        }
      } else if (
        holdTimeRef.current > 0.28 &&
        indentEnergy > 0.06 &&
        now - lastAudioTimeRef.current > 260
      ) {
        asmrAudio.playSquish(soundMat, 0.45);
        lastAudioTimeRef.current = now;
        // Deep sustained squeeze on warm roasted sweet potato releases gentle steam curls!
        if (toyId === 'roasted-sweet-potato') {
          emitMaterialSurprise(localHitPointRef.current, localHitNormalRef.current, 0.75, 480);
        }
      }
    }

    const activeEnergy = deformer.step(dt, physics, isHoldingRef.current);

    if (!isHoldingRef.current && activeEnergy < 0.02) {
      idleClockRef.current += dt;
      const breath = Math.sin(idleClockRef.current * 1.85) * 0.011;
      group.scale.set(
        entranceScaleRef.current * (1 + breath * 0.42),
        entranceScaleRef.current * (1 - breath * 0.52),
        entranceScaleRef.current * (1 + breath * 0.42),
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
    if (toyId === 'roasted-sweet-potato') {
      return {
        vertexColors: true,
        roughness: 0.7,
        metalness: 0.0,
        bumpMap: textures.bumpMap,
        bumpScale: 0.026,
        roughnessMap: textures.roughnessMap,
        clearcoat: 0.2,
        clearcoatRoughness: 0.38,
        sheen: 0.52,
        sheenRoughness: 0.72,
        sheenColor: new THREE.Color('#F7D2A3'),
      };
    }

    if (toyId === 'crispy-sweet-potato') {
      return {
        vertexColors: true,
        roughness: 0.2,
        metalness: 0.0,
        bumpMap: textures.bumpMap,
        bumpScale: 0.012,
        roughnessMap: textures.roughnessMap,
        clearcoat: 0.94,
        clearcoatRoughness: 0.12,
        sheen: 0.48,
        sheenRoughness: 0.42,
        sheenColor: new THREE.Color('#FFF2BF'),
      };
    }

    if (toyId === 'purple-yam-cream') {
      return {
        vertexColors: true,
        roughness: 0.4,
        metalness: 0.0,
        bumpMap: textures.bumpMap,
        bumpScale: 0.015,
        roughnessMap: textures.roughnessMap,
        clearcoat: 0.26,
        clearcoatRoughness: 0.34,
        sheen: 0.84,
        sheenRoughness: 0.5,
        sheenColor: new THREE.Color('#FFF8F2'),
      };
    }

    // Peach Jelly: extra crystal-clear juicy glow
    return {
      vertexColors: true,
      roughness: 0.055,
      metalness: 0.0,
      bumpMap: textures.bumpMap,
      bumpScale: 0.008,
      transmission: 0.56,
      thickness: 1.6,
      ior: 1.38,
      attenuationColor: new THREE.Color('#FF9AA5'),
      attenuationDistance: 1.8,
      clearcoat: 1.0,
      clearcoatRoughness: 0.035,
      sheen: 0.26,
      sheenColor: new THREE.Color('#FFF4F4'),
    };
  }, [textures, toyId]);

  return (
    <group ref={groupRef}>
      <mesh
        ref={meshRef}
        geometry={geometry}
        castShadow
        receiveShadow
        onPointerDown={handlePointerDown}
      >
        <meshPhysicalMaterial {...materialProps} />
      </mesh>

      {/* Surface-tracked reactive kawaii face (hidden inside Crispy Shell until shattered!) */}
      <ToyKawaiiFace toyId={toyId} deformer={deformer} visible={!coveredByCrust} />

      {/* Bespoke surface-tracked miniature craft accents */}
      {toyId === 'roasted-sweet-potato' && <WarmButterPatAccent deformer={deformer} />}
      {toyId === 'peach-jelly' && <PeachLeafAccent deformer={deformer} />}
      {toyId === 'purple-yam-cream' && (
        <CreamPearlAccents deformer={deformer} smile={Boolean(discoveredSecrets['pyc-hidden'])} />
      )}

      {/* V2 秘密揭示物：剥开的薯肉 / 流心蜜 / 切面 / 奶油花 / 爱心彩蛋 */}
      <SecretReveals
        toyId={toyId}
        deformer={deformer}
        discovered={discoveredSecrets}
        cutActive={cutActive}
      />

      {/* Physics-driven real-time tactile surprise particles */}
      <SurpriseParticleSystem burstQueueRef={burstQueueRef} />
    </group>
  );
};

/**
 * Two cute translucent mint-green jelly leaves glued dynamically to the peach crown.
 */
const PeachLeafAccent: React.FC<{ deformer: SoftBodyDeformer }> = ({ deformer }) => {
  const leafGroupRef = useRef<THREE.Group>(null);
  const basePos = useMemo(() => new THREE.Vector3(0.04, 1.82, -0.06), []);
  const anchorIdx = useMemo(() => deformer.findNearestVertex(basePos), [deformer, basePos]);
  const livePos = useMemo(() => new THREE.Vector3(), []);
  const dispScratch = useMemo(() => new THREE.Vector3(), []);

  useFrame(() => {
    if (!leafGroupRef.current) return;
    deformer.getLiveVertexPosition(anchorIdx, livePos);
    deformer.getVertexDisplacement(anchorIdx, dispScratch);
    leafGroupRef.current.position.set(livePos.x, livePos.y + 0.03, livePos.z);
    leafGroupRef.current.rotation.set(
      0.15 + dispScratch.z * 1.15 + deformer.currentWobble * 0.28,
      0.4,
      -0.1 - dispScratch.x * 1.15,
    );
  });

  return (
    <group ref={leafGroupRef} position={[basePos.x, basePos.y, basePos.z]} rotation={[0.15, 0.4, -0.1]}>
      <mesh position={[0.16, 0.02, 0.05]} rotation={[0.35, 0.2, -0.55]} scale={[0.24, 0.06, 0.13]} castShadow>
        <sphereGeometry args={[1, 20, 14]} />
        <meshPhysicalMaterial
          color="#96CF9B"
          roughness={0.12}
          clearcoat={0.95}
          transmission={0.38}
          thickness={0.4}
        />
      </mesh>
      <mesh position={[-0.14, 0.0, -0.02]} rotation={[0.2, -0.4, 0.62]} scale={[0.18, 0.05, 0.1]} castShadow>
        <sphereGeometry args={[1, 20, 14]} />
        <meshPhysicalMaterial
          color="#A9DBA4"
          roughness={0.14}
          clearcoat={0.9}
          transmission={0.38}
          thickness={0.4}
        />
      </mesh>
    </group>
  );
};

/**
 * Tiny dainty pearl-sugar accents glued to live purple yam cream vertices.
 */
const CreamPearlAccents: React.FC<{ deformer: SoftBodyDeformer; smile?: boolean }> = ({
  deformer,
  smile = false,
}) => {
  const pearlSpecs = useMemo(
    () => [
      { pos: new THREE.Vector3(0.52, 0.92, 0.48), r: 0.045, color: '#FFF8EE' },
      { pos: new THREE.Vector3(-0.46, 0.85, 0.56), r: 0.038, color: '#F6D7DF' },
      { pos: new THREE.Vector3(0.18, 1.18, 0.42), r: 0.042, color: '#F7E3B5' },
      { pos: new THREE.Vector3(-0.32, 1.12, -0.34), r: 0.036, color: '#FFF8EE' },
      { pos: new THREE.Vector3(0.44, 0.76, -0.42), r: 0.04, color: '#E8D7F7' },
    ],
    [],
  );

  // 隐藏彩蛋「糖珠笑脸」：五颗糖珠排成眼睛 + 微笑弧线
  const smileTargets = useMemo(
    () => [
      new THREE.Vector3(-0.24, 0.92, 0.82),
      new THREE.Vector3(0.24, 0.92, 0.82),
      new THREE.Vector3(-0.16, 0.72, 0.88),
      new THREE.Vector3(0.0, 0.66, 0.9),
      new THREE.Vector3(0.16, 0.72, 0.88),
    ],
    [],
  );

  const anchorIndices = useMemo(
    () => pearlSpecs.map((p) => deformer.findNearestVertex(p.pos)),
    [deformer, pearlSpecs],
  );
  const meshRefs = useRef<Array<THREE.Mesh | null>>([]);
  const livePos = useMemo(() => new THREE.Vector3(), []);
  const liveNorm = useMemo(() => new THREE.Vector3(), []);

  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    for (let i = 0; i < pearlSpecs.length; i++) {
      const m = meshRefs.current[i];
      if (!m) continue;
      if (smile) {
        m.position.lerp(smileTargets[i], Math.min(1, dt * 6));
      } else {
        deformer.getLiveVertexPosition(anchorIndices[i], livePos);
        deformer.getLiveVertexNormal(anchorIndices[i], liveNorm);
        m.position.copy(livePos).addScaledVector(liveNorm, pearlSpecs[i].r * 0.55);
      }
    }
  });

  return (
    <group>
      {pearlSpecs.map((p, i) => (
        <mesh
          key={i}
          ref={(el) => {
            meshRefs.current[i] = el;
          }}
          position={[p.pos.x, p.pos.y, p.pos.z]}
          castShadow
        >
          <sphereGeometry args={[p.r, 14, 12]} />
          <meshPhysicalMaterial
            color={p.color}
            roughness={0.16}
            metalness={0.12}
            clearcoat={0.95}
          />
        </mesh>
      ))}
    </group>
  );
};
