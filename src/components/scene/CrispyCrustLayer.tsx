import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { ThreeEvent, useFrame, useThree } from '@react-three/fiber';
import { SoftBodyDeformer } from '../../engine/softBodyDeformer';
import { createCrispyShellGeometry } from '../../engine/proceduralGeometries';
import {
  CrispyShardData,
  CrustCrackCanvas,
  SparkleDustParticle,
  createShardVariantGeometries,
  spawnEarlyChippedFlakes,
  spawnShatterDust,
  spawnShatterShards,
  splitShardIntoCrumbs,
} from '../../engine/crustFractureSystem';
import { asmrAudio } from '../../engine/asmrAudioEngine';
import { useGameStore } from '../../store/useGameStore';
import type { PouchTouchBridge } from './PlasticPouchMesh';
import type { ToyPhysicsParams } from '../../types/toy';

interface CrispyCrustLayerProps {
  physics: ToyPhysicsParams;
  bagged: boolean;
  pouchBridgeRef: React.MutableRefObject<PouchTouchBridge>;
  onCameraShake: (strength: number) => void;
  onCoreShatterImpulse: () => void;
  onInteractingChange: (active: boolean) => void;
}

const PLATE_SURFACE_Y = 0.025;
const CORE_CENTER_Y = 0.74;

/**
 * Dual-layer Crispy Wax-Coated Shell + Procedural Branching Cracks + Interactive 3D Shards.
 *
 * Stages:
 * 1. Intact translucent amber wax shell wrapping the honey sweet potato core.
 * 2. Pressing anywhere creates a local dent + unique branching crack network at exact hit UV.
 * 3. Reaching shatter threshold explodes shell into 26 irregular 3D shards falling onto the dish.
 * 4. Post-shatter: inner soft honey core is directly squishable, AND fallen shards can be
 *    tapped/pressed to CRUNCH into smaller crumbs or dragged/swept across the ceramic plate!
 */
export const CrispyCrustLayer: React.FC<CrispyCrustLayerProps> = ({
  physics,
  bagged,
  pouchBridgeRef,
  onCameraShake,
  onCoreShatterImpulse,
  onInteractingChange,
}) => {
  const interactionMode = useGameStore((s) => s.interactionMode);
  const { camera, gl } = useThree();
  const resetSignal = useGameStore((s) => s.resetSignal);
  const setCrustState = useGameStore((s) => s.setCrustState);
  const recordCrustCrack = useGameStore((s) => s.recordCrustCrack);
  const recordShardCrush = useGameStore((s) => s.recordShardCrush);
  const recordSquish = useGameStore((s) => s.recordSquish);
  const markInteracted = useGameStore((s) => s.markInteracted);
  const discoverSecret = useGameStore((s) => s.discoverSecret);

  const shellMeshRef = useRef<THREE.Mesh>(null);
  const shellGeo = useMemo(() => createCrispyShellGeometry(), []);
  // Clamp outer crispy shell inward dent to 0.036 so it NEVER clips through the inner soft core!
  const shellDeformer = useMemo(
    () => new SoftBodyDeformer(shellGeo, 0.015, { maxAllowedIndent: 0.036 }),
    [shellGeo],
  );
  const crackCanvas = useMemo(() => new CrustCrackCanvas(), []);
  const shardVariants = useMemo(() => createShardVariantGeometries(), []);

  const [shattered, setShattered] = useState(false);
  const [shards, setShards] = useState<CrispyShardData[]>([]);
  const shardsRef = useRef<CrispyShardData[]>([]);
  const shardMeshRefs = useRef<Map<number, THREE.Mesh>>(new Map());

  // Sparkling sugar/wax dust particles on shatter & crush
  const [dustParticles, setDustParticles] = useState<SparkleDustParticle[]>([]);
  const dustRef = useRef<SparkleDustParticle[]>([]);
  const dustMeshRefs = useRef<Map<number, THREE.Mesh>>(new Map());

  // Integrity & holding state
  const integrityRef = useRef(1.0);
  const isPressingShellRef = useRef(false);
  const shellHoldAccumRef = useRef(0);
  const lastShellHitUVRef = useRef(new THREE.Vector2(0.5, 0.5));
  const lastShellHitWorldRef = useRef(new THREE.Vector3(0, 0.8, 0.5));
  const lastShellHitLocalRef = useRef(new THREE.Vector3(0, 0.8, 0.5));
  const lastShellNormalLocalRef = useRef(new THREE.Vector3(0, 1, 0));

  // Sweeping shards across ceramic plate
  const isSweepingRef = useRef(false);
  const lastSweepPointRef = useRef(new THREE.Vector3());

  // 剥壳手势识别（横向快速划过蜡壳）
  const shellDownTimeRef = useRef(0);
  const shellDragDistRef = useRef(0);
  const shellSwipeDxRef = useRef(0);
  const shellSwipeDyRef = useRef(0);
  const shellLastWorldRef = useRef(new THREE.Vector3());
  const shellActivePointerRef = useRef<number | null>(null);

  // Stiffer physics profile specifically for the outer wax shell before it breaks
  const shellPhysics = useMemo<ToyPhysicsParams>(
    () => ({
      softness: 0.34,
      elasticity: 0.28,
      viscosity: 0.65,
      resistance: 0.72,
      recovery: 0.22,
      friction: 0.35,
      brittleness: physics.brittleness,
    }),
    [physics.brittleness],
  );

  // Dispose GPU assets on unmount
  useEffect(() => {
    return () => {
      shellGeo.dispose();
      crackCanvas.dispose();
      shardVariants.forEach((g) => g.dispose());
    };
  }, [shellGeo, crackCanvas, shardVariants]);

  // Restore / reset crispy shell cleanly
  useEffect(() => {
    integrityRef.current = 1.0;
    isPressingShellRef.current = false;
    isSweepingRef.current = false;
    crackCanvas.clear();
    shellDeformer.reset(true);
    shardsRef.current = [];
    dustRef.current = [];
    setShards([]);
    setDustParticles([]);
    setShattered(false);
    setCrustState('intact', 1, 0);
  }, [resetSignal, crackCanvas, shellDeformer, setCrustState]);

  const triggerShatter = (impactWorld: THREE.Vector3, fromPeel = false) => {
    setShattered(true);
    isPressingShellRef.current = false;
    onInteractingChange(false);

    const spawned = spawnShatterShards(impactWorld, PLATE_SURFACE_Y, CORE_CENTER_Y);
    const mergedShards = [...shardsRef.current, ...spawned].slice(-38);
    shardsRef.current = mergedShards;
    setShards(mergedShards);

    const burstDust = spawnShatterDust(impactWorld, 28);
    dustRef.current = [...dustRef.current, ...burstDust];
    setDustParticles([...dustRef.current]);

    setCrustState('shattered', 0, mergedShards.length);
    asmrAudio.playCrustShatter();
    if (bagged) {
      asmrAudio.playPlasticCrinkle(0.95);
      pouchBridgeRef.current.pulsePoint.copy(impactWorld);
      pouchBridgeRef.current.pulseImpulse = 1.0;
    }
    asmrAudio.triggerHaptic([18, 22, 32]);
    onCameraShake(1.0);
    onCoreShatterImpulse();
    recordCrustCrack();

    // 隐藏彩蛋「金箔碎片」：一次剥壳直接把整颗壳掀碎
    if (fromPeel && discoverSecret('csp-hidden')) {
      asmrAudio.playSecretReveal('hidden');
      asmrAudio.triggerHaptic([14, 26, 20]);
      onCameraShake(0.5);
      const goldDust = spawnShatterDust(impactWorld, 18);
      dustRef.current = [...dustRef.current, ...goldDust].slice(-90);
      setDustParticles([...dustRef.current]);
    }
  };

  /**
   * 剥壳：横向快速划过蜡壳，整片掀起一块大脆壳并大幅降低完整度。
   * 若这一下直接把壳掀碎，则触发隐藏彩蛋「金箔碎片」。
   */
  const triggerPeel = (worldPt: THREE.Vector3) => {
    if (shattered) return;

    const isNew = discoverSecret('csp-peel');
    if (isNew) {
      asmrAudio.playSecretReveal('peel');
      asmrAudio.triggerHaptic([14, 26, 20]);
      onCameraShake(0.45);
    }
    asmrAudio.playPeel();

    // 在受击点生成一片大号蜡壳碎片，向外掀起
    const peeled: CrispyShardData = {
      id: Math.floor(Math.random() * 1e9),
      position: worldPt.clone().add(new THREE.Vector3(0, 0.12, 0)),
      velocity: new THREE.Vector3(
        (Math.random() - 0.5) * 1.4,
        1.9 + Math.random() * 0.6,
        1.1 + Math.random() * 0.7,
      ),
      rotation: new THREE.Euler(Math.random() * 2, Math.random() * 2, Math.random() * 2),
      angularVelocity: new THREE.Vector3(
        (Math.random() - 0.5) * 8,
        (Math.random() - 0.5) * 8,
        (Math.random() - 0.5) * 8,
      ),
      scale: 1.55,
      tier: 0,
      variant: Math.floor(Math.random() * 6),
      color: '#F2AF52',
      settled: false,
      bounceCount: 0,
    };
    const nextShards = [...shardsRef.current, peeled];
    shardsRef.current = nextShards;
    setShards(nextShards);

    // 裂纹 + 大幅损伤
    const uv = lastShellHitUVRef.current;
    crackCanvas.addCrackAtUV(uv.x, uv.y, 1.0, 0.6);
    shellDeformer.applyTapImpulse(
      lastShellHitLocalRef.current,
      lastShellNormalLocalRef.current,
      1.0,
      shellPhysics,
    );
    integrityRef.current = Math.max(0, integrityRef.current - 0.66);

    if (integrityRef.current <= 0.01) {
      triggerShatter(worldPt, true);
    } else {
      setCrustState('cracking', integrityRef.current, nextShards.length);
      asmrAudio.playCrustCrack(0.9);
      recordCrustCrack();
    }
  };

  // Global release listener for shell press, peel swipe & plate sweep
  useEffect(() => {
    const onMove = (ev: PointerEvent) => {
      if (!isPressingShellRef.current) return;
      if (shellActivePointerRef.current !== null && ev.pointerId !== shellActivePointerRef.current) {
        return;
      }
      const rect = gl.domElement.getBoundingClientRect();
      const ndcX = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
      const ndcY = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
      const raycaster = new THREE.Raycaster();
      raycaster.setFromCamera(new THREE.Vector2(ndcX, ndcY), camera);
      const plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), -lastShellHitWorldRef.current.z);
      const hit = new THREE.Vector3();
      if (raycaster.ray.intersectPlane(plane, hit)) {
        const delta = hit.clone().sub(shellLastWorldRef.current);
        if (delta.length() < 1.25) {
          shellDragDistRef.current += delta.length();
          shellSwipeDxRef.current += delta.x;
          shellSwipeDyRef.current += delta.y;
        }
        shellLastWorldRef.current.copy(hit);
      }
    };

    const onUp = () => {
      if (isPressingShellRef.current) {
        const duration = (performance.now() - shellDownTimeRef.current) / 1000;
        const dx = shellSwipeDxRef.current;
        const dy = shellSwipeDyRef.current;
        const isHorizontalSwipe =
          duration < 0.6 &&
          shellDragDistRef.current > 0.8 &&
          Math.abs(dx) > Math.abs(dy) * 1.15;

        if (isHorizontalSwipe && !shattered) {
          triggerPeel(lastShellHitWorldRef.current.clone());
        }
      }
      if (isPressingShellRef.current || isSweepingRef.current) {
        isPressingShellRef.current = false;
        isSweepingRef.current = false;
        onInteractingChange(false);
      }
      shellActivePointerRef.current = null;
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
      onInteractingChange(false);
    };
  }, [camera, gl, onInteractingChange, shattered]);

  const applyCrackDamage = (
    uv: THREE.Vector2,
    worldPt: THREE.Vector3,
    localPt: THREE.Vector3,
    localNorm: THREE.Vector3,
    force: number,
  ) => {
    const brittlenessMult = 0.65 + physics.brittleness * 0.9;
    const damage = (0.17 + force * 0.14) * brittlenessMult;
    integrityRef.current = Math.max(0, integrityRef.current - damage);

    const totalDamage = 1 - integrityRef.current;
    crackCanvas.addCrackAtUV(uv.x, uv.y, force, totalDamage);
    shellDeformer.applyTapImpulse(localPt, localNorm, 0.55 + force * 0.4, shellPhysics);

    if (integrityRef.current <= 0.01) {
      triggerShatter(worldPt);
    } else {
      // Early flaking: shed 2-3 real chipped flakes lifting off the cracked spot before full shatter!
      const earlyFlakes = spawnEarlyChippedFlakes(worldPt, localNorm);
      const nextShards = [...shardsRef.current, ...earlyFlakes].slice(-36);
      shardsRef.current = nextShards;
      setShards(nextShards);

      setCrustState('cracking', integrityRef.current, nextShards.length);
      asmrAudio.playCrustCrack(Math.min(1, 0.45 + totalDamage * 0.65));
      if (bagged) {
        asmrAudio.playPlasticCrinkle(0.75);
        pouchBridgeRef.current.pulsePoint.copy(worldPt);
        pouchBridgeRef.current.pulseImpulse = 0.72;
      }
      asmrAudio.triggerHaptic(14);
      onCameraShake(0.26 + totalDamage * 0.34);
      recordCrustCrack();
    }
  };

  const handleShellPointerDown = (e: ThreeEvent<PointerEvent>) => {
    if (interactionMode === 'orbit' || shattered) return;
    if (e.button !== 0 && e.pointerType === 'mouse') return;

    e.stopPropagation();
    markInteracted();
    recordSquish('crispy-sweet-potato');

    const mesh = shellMeshRef.current;
    if (!mesh) return;

    isPressingShellRef.current = true;
    shellHoldAccumRef.current = 0;
    shellDownTimeRef.current = performance.now();
    shellDragDistRef.current = 0;
    shellSwipeDxRef.current = 0;
    shellSwipeDyRef.current = 0;
    shellLastWorldRef.current.copy(e.point);
    shellActivePointerRef.current = e.pointerId;
    onInteractingChange(true);

    const uv = e.uv ? e.uv.clone() : new THREE.Vector2(0.5, 0.5);
    const localPt = mesh.worldToLocal(e.point.clone());
    const invMat = mesh.matrixWorld.clone().invert();
    const worldNorm = e.face
      ? e.face.normal.clone().transformDirection(mesh.matrixWorld).normalize()
      : e.point.clone().normalize();
    const localNorm = worldNorm.clone().transformDirection(invMat).normalize();

    lastShellHitUVRef.current.copy(uv);
    lastShellHitWorldRef.current.copy(e.point);
    lastShellHitLocalRef.current.copy(localPt);
    lastShellNormalLocalRef.current.copy(localNorm);

    asmrAudio.playSquish('crispy-wax', 0.72);
    applyCrackDamage(uv, e.point, localPt, localNorm, 0.72);
  };

  /**
   * Tap / press a fallen wax shard -> CRUNCHES into smaller irregular crumbs!
   */
  const handleShardPointerDown = (shardId: number, e: ThreeEvent<PointerEvent>) => {
    if (interactionMode === 'orbit') return;
    if (e.button !== 0 && e.pointerType === 'mouse') return;

    e.stopPropagation();
    markInteracted();

    const idx = shardsRef.current.findIndex((s) => s.id === shardId);
    if (idx === -1) return;

    const target = shardsRef.current[idx];
    const { children, dust } = splitShardIntoCrumbs(target);

    asmrAudio.playShardCrush(target.tier);
    if (bagged) {
      asmrAudio.playPlasticCrinkle(0.72);
      pouchBridgeRef.current.pulsePoint.copy(target.position);
      pouchBridgeRef.current.pulseImpulse = 0.65;
    }
    asmrAudio.triggerHaptic(10);
    onCameraShake(target.tier === 0 ? 0.22 : 0.12);
    recordShardCrush();

    // 秘密「糖壳拼图」：累计碾碎 10 片碎片
    const crushCount =
      useGameStore.getState().collection['crispy-sweet-potato'].shardCrushCount;
    if (crushCount >= 10 && discoverSecret('csp-shape')) {
      asmrAudio.playSecretReveal('shape');
      asmrAudio.triggerHaptic([14, 26, 20]);
      onCameraShake(0.4);
    }

    // Replace clicked shard with its newly broken smaller pieces
    const nextShards = [...shardsRef.current];
    nextShards.splice(idx, 1, ...children);
    shardsRef.current = nextShards;
    setShards(nextShards);
    if (shattered) {
      setCrustState('shattered', 0, nextShards.length);
    } else {
      setCrustState('cracking', integrityRef.current, nextShards.length);
    }

    if (dust.length > 0) {
      dustRef.current = [...dustRef.current, ...dust].slice(-70);
      setDustParticles([...dustRef.current]);
    }
  };

  /**
   * Sweeping across the ceramic plate pushes & scatters fallen shards smoothly!
   */
  const sweepShardsNear = (worldPt: THREE.Vector3, worldDelta: THREE.Vector3) => {
    const deltaLen = worldDelta.length();
    if (deltaLen < 0.005) return;

    let touchedAny = false;
    const sweepRadius = 0.72;

    for (const s of shardsRef.current) {
      const dx = s.position.x - worldPt.x;
      const dz = s.position.z - worldPt.z;
      const dist = Math.sqrt(dx * dx + dz * dz);
      if (dist < sweepRadius) {
        const weight = 1 - dist / sweepRadius;
        s.velocity.x += worldDelta.x * (16 * weight) + (dx / (dist + 0.05)) * 0.45 * weight;
        s.velocity.z += worldDelta.z * (16 * weight) + (dz / (dist + 0.05)) * 0.45 * weight;
        s.velocity.y = Math.max(s.velocity.y, 0.22 * weight);
        s.angularVelocity.y += (Math.random() - 0.5) * 9 * weight;
        s.settled = false;
        touchedAny = true;
      }
    }

    if (touchedAny) {
      asmrAudio.playShardSweep(Math.min(1, deltaLen * 5));
      if (bagged) {
        asmrAudio.playPlasticRub(Math.min(1, deltaLen * 6));
        pouchBridgeRef.current.active = true;
        pouchBridgeRef.current.worldPoint.copy(worldPt);
        pouchBridgeRef.current.pendingDrag.add(worldDelta);
      }
    }
  };

  const handleSweepPlaneDown = (e: ThreeEvent<PointerEvent>) => {
    if (!shattered || interactionMode === 'orbit' || shardsRef.current.length === 0) return;
    // Only capture sweep if pointer starts near shards on the plate (outside center potato)
    const distFromCenter = Math.hypot(e.point.x, e.point.z);
    if (distFromCenter > 2.65) return;

    // Check if there is at least one shard within sweeping reach so empty background can still orbit!
    const nearShard = shardsRef.current.some(
      (s) => Math.hypot(s.position.x - e.point.x, s.position.z - e.point.z) < 0.85,
    );
    if (!nearShard) return;

    e.stopPropagation();
    isSweepingRef.current = true;
    lastSweepPointRef.current.copy(e.point);
    onInteractingChange(true);
  };

  const handleSweepPlaneMove = (e: ThreeEvent<PointerEvent>) => {
    if (!isSweepingRef.current) return;
    e.stopPropagation();
    const delta = e.point.clone().sub(lastSweepPointRef.current);
    sweepShardsNear(e.point, delta);
    lastSweepPointRef.current.copy(e.point);
  };

  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.045);

    // 1. Intact / cracking outer wax shell deformation & sustained-hold cracking
    if (!shattered) {
      if (isPressingShellRef.current) {
        shellHoldAccumRef.current += dt;
        // Holding firmly down continuously propagates extra cracks until the shell gives way!
        if (shellHoldAccumRef.current > 0.24) {
          shellHoldAccumRef.current = 0;
          const jitterUV = lastShellHitUVRef.current
            .clone()
            .add(new THREE.Vector2((Math.random() - 0.5) * 0.06, (Math.random() - 0.5) * 0.06));
          applyCrackDamage(
            jitterUV,
            lastShellHitWorldRef.current,
            lastShellHitLocalRef.current,
            lastShellNormalLocalRef.current,
            0.55,
          );
        }
      }
      shellDeformer.step(dt, shellPhysics, isPressingShellRef.current);
    }

    // 2. Fallen 3D wax shards rigid-body physics: gravity, bounces, shard-to-shard collision & stacking, pouch walls!
    if (shardsRef.current.length > 0) {
      const gravity = -9.6;
      const plateMaxRadius = 2.08;
      const pouchWall = 1.18;
      const list = shardsRef.current;

      for (const s of list) {
        const mesh = shardMeshRefs.current.get(s.id);
        if (!mesh) continue;

        if (!s.settled) {
          s.velocity.y += gravity * dt;
          s.position.addScaledVector(s.velocity, dt);

          // Keep shards outside the central sweet potato core footprint
          const coreEllip =
            (s.position.x * s.position.x) / (1.16 * 1.16) +
            (s.position.z * s.position.z) / (0.64 * 0.64);
          if (coreEllip < 1.0 && s.position.y < 0.88) {
            const pushLen = Math.hypot(s.position.x, s.position.z) || 0.01;
            const push = (1.0 - coreEllip) * 6.8 * dt;
            s.velocity.x += (s.position.x / pushLen) * push;
            s.velocity.z += (s.position.z / pushLen) * push;
          }

          // Floor contact above pouch bottom / stoneware dish
          const restY = PLATE_SURFACE_Y + 0.036 * s.scale;
          if (s.position.y <= restY) {
            s.position.y = restY;
            if (Math.abs(s.velocity.y) > 0.42) {
              if (s.bounceCount < 3) {
                asmrAudio.playShardBounce(s.scale * 0.55, Math.min(1, Math.abs(s.velocity.y) * 0.35));
              }
              s.velocity.y = -s.velocity.y * 0.28;
              s.velocity.x *= 0.72;
              s.velocity.z *= 0.72;
              s.angularVelocity.multiplyScalar(0.55);
              s.bounceCount++;
            } else {
              s.velocity.y = 0;
              const drag = Math.exp(-6.4 * dt);
              s.velocity.x *= drag;
              s.velocity.z *= drag;
              s.angularVelocity.multiplyScalar(Math.exp(-8.5 * dt));
              s.rotation.x += (Math.PI * 0.5 - s.rotation.x) * Math.min(1, dt * 7);
            }
          }

          // Containment boundary: square inner walls of the clear plastic pouch OR round ceramic rim!
          if (bagged) {
            if (Math.abs(s.position.x) > pouchWall) {
              s.position.x = Math.sign(s.position.x) * pouchWall;
              s.velocity.x *= -0.45;
              s.velocity.z *= 0.82;
            }
            if (Math.abs(s.position.z) > pouchWall) {
              s.position.z = Math.sign(s.position.z) * pouchWall;
              s.velocity.z *= -0.45;
              s.velocity.x *= 0.82;
            }
          } else {
            const rDist = Math.hypot(s.position.x, s.position.z);
            if (rDist > plateMaxRadius) {
              const nx = s.position.x / rDist;
              const nz = s.position.z / rDist;
              s.position.x = nx * plateMaxRadius;
              s.position.z = nz * plateMaxRadius;
              const vn = s.velocity.x * nx + s.velocity.z * nz;
              if (vn > 0) {
                s.velocity.x -= 1.4 * vn * nx;
                s.velocity.z -= 1.4 * vn * nz;
              }
            }
          }

          s.rotation.x += s.angularVelocity.x * dt;
          s.rotation.y += s.angularVelocity.y * dt;
          s.rotation.z += s.angularVelocity.z * dt;
        }
      }

      // Pairwise shard-to-shard collision & realistic piling/stacking!
      for (let i = 0; i < list.length; i++) {
        const a = list[i];
        const ra = 0.14 * a.scale;
        for (let j = i + 1; j < list.length; j++) {
          const b = list[j];
          const rb = 0.14 * b.scale;
          const minDist = ra + rb;
          const dx = b.position.x - a.position.x;
          const dy = b.position.y - a.position.y;
          const dz = b.position.z - a.position.z;
          const dSq = dx * dx + dy * dy + dz * dz;
          if (dSq > 1e-6 && dSq < minDist * minDist) {
            const dist = Math.sqrt(dSq);
            const overlap = minDist - dist;
            const nx = dx / dist;
            const ny = dy / dist;
            const nz = dz / dist;

            // Separate shards; allow vertical stacking when one shard lands atop another!
            const stackBiasY = Math.abs(ny) > 0.35 ? 0.55 : 0.18;
            a.position.x -= nx * overlap * 0.45;
            b.position.x += nx * overlap * 0.45;
            a.position.z -= nz * overlap * 0.45;
            b.position.z += nz * overlap * 0.45;

            if (b.position.y >= a.position.y) {
              b.position.y += overlap * stackBiasY;
              if (b.velocity.y < 0) b.velocity.y *= -0.18;
            } else {
              a.position.y += overlap * stackBiasY;
              if (a.velocity.y < 0) a.velocity.y *= -0.18;
            }

            // Exchange impulse cleanly
            const rvx = b.velocity.x - a.velocity.x;
            const rvz = b.velocity.z - a.velocity.z;
            const vn = rvx * nx + rvz * nz;
            if (vn < 0) {
              const imp = -vn * 0.38;
              a.velocity.x -= nx * imp;
              a.velocity.z -= nz * imp;
              b.velocity.x += nx * imp;
              b.velocity.z += nz * imp;
              a.settled = false;
              b.settled = false;
            }
          }
        }
      }

      // Write final shard transforms & sleep detection
      for (const s of list) {
        const mesh = shardMeshRefs.current.get(s.id);
        if (!mesh) continue;
        const restY = PLATE_SURFACE_Y + 0.036 * s.scale;
        if (
          s.position.y <= restY + 0.08 &&
          s.velocity.lengthSq() < 0.0008 &&
          s.angularVelocity.lengthSq() < 0.02
        ) {
          s.settled = true;
        }
        mesh.position.copy(s.position);
        mesh.rotation.copy(s.rotation);
      }
    }

    // 3. Sparkling caramel sugar-dust particles
    if (dustRef.current.length > 0) {
      let anyExpired = false;
      for (const p of dustRef.current) {
        p.life += dt;
        if (p.life >= p.maxLife) {
          anyExpired = true;
          continue;
        }
        p.velocity.y -= 7.8 * dt;
        p.position.addScaledVector(p.velocity, dt);
        if (p.position.y < PLATE_SURFACE_Y) {
          p.position.y = PLATE_SURFACE_Y;
          p.velocity.y *= -0.2;
          p.velocity.x *= 0.6;
          p.velocity.z *= 0.6;
        }

        const mesh = dustMeshRefs.current.get(p.id);
        if (mesh) {
          mesh.position.copy(p.position);
          const fade = Math.max(0, 1 - p.life / p.maxLife);
          mesh.scale.setScalar(p.size * fade * 18);
        }
      }

      if (anyExpired) {
        dustRef.current = dustRef.current.filter((p) => p.life < p.maxLife);
        setDustParticles([...dustRef.current]);
      }
    }
  });

  return (
    <group>
      {/* Layer 1: Outer Translucent Amber Caramel-Wax Shell */}
      {!shattered && (
        <mesh
          ref={shellMeshRef}
          geometry={shellGeo}
          castShadow
          receiveShadow
          onPointerDown={handleShellPointerDown}
        >
          <meshPhysicalMaterial
            map={crackCanvas.colorTexture}
            bumpMap={crackCanvas.bumpTexture}
            bumpScale={0.072}
            roughness={0.055}
            metalness={0.0}
            ior={1.54}
            clearcoat={1.0}
            clearcoatRoughness={0.03}
            transparent
            opacity={0.82}
            side={THREE.DoubleSide}
          />
        </mesh>
      )}

      {/* Invisible ceramic-plate sweep receiver when shards are scattered */}
      {shattered && shards.length > 0 && (
        <mesh
          rotation={[-Math.PI / 2, 0, 0]}
          position={[0, PLATE_SURFACE_Y + 0.01, 0]}
          onPointerDown={handleSweepPlaneDown}
          onPointerMove={handleSweepPlaneMove}
        >
          <circleGeometry args={[2.65, 32]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>
      )}

      {/* Layer 2: Interactive Fallen 3D Wax Shards (tap to crunch, drag to sweep!) */}
      {shards.map((shard) => (
        <mesh
          key={shard.id}
          ref={(el) => {
            if (el) shardMeshRefs.current.set(shard.id, el);
            else shardMeshRefs.current.delete(shard.id);
          }}
          geometry={shardVariants[shard.variant]}
          position={shard.position}
          rotation={shard.rotation}
          scale={shard.scale}
          castShadow
          receiveShadow
          onPointerDown={(e) => handleShardPointerDown(shard.id, e)}
        >
          <meshPhysicalMaterial
            color={shard.color}
            roughness={0.05}
            metalness={0.0}
            transmission={0.44}
            thickness={0.32}
            ior={1.54}
            clearcoat={1.0}
            clearcoatRoughness={0.03}
            transparent
            opacity={0.95}
          />
        </mesh>
      ))}

      {/* Layer 3: Sparkling caramel micro-dust bursts */}
      {dustParticles.map((p) => (
        <mesh
          key={p.id}
          ref={(el) => {
            if (el) dustMeshRefs.current.set(p.id, el);
            else dustMeshRefs.current.delete(p.id);
          }}
          position={p.position}
        >
          <dodecahedronGeometry args={[0.04, 0]} />
          <meshStandardMaterial
            color="#FFE5AE"
            emissive="#F4AE4A"
            emissiveIntensity={0.28}
            roughness={0.25}
          />
        </mesh>
      ))}
    </group>
  );
};
