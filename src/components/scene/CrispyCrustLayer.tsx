import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { ThreeEvent, useFrame, useThree } from '@react-three/fiber';
import { SoftBodyDeformer } from '../../engine/softBodyDeformer';
import { createCrispyShellGeometry } from '../../engine/proceduralGeometries';
import {
  CrispyShardData,
  CrustCrackCanvas,
  InstancedCrumbData,
  computeFrostedEdgeColor,
  createShardVariantGeometries,
  createSmallChipGeometry,
  createSugarCrumbGeometry,
  spawnFourTierShatter,
  spawnProgressiveImpactPieces,
  splitShardIntoCrumbs,
} from '../../engine/crustFractureSystem';
import { asmrAudio } from '../../engine/asmrAudioEngine';
import { isHorizontalPeelSwipe } from '../../engine/cutController';
import { useGameStore } from '../../store/useGameStore';
import { useDebugStore } from '../../store/useDebugStore';
import { DEFAULT_VARIANT_ID, getVariant } from '../../data/variants';
import type { PouchTouchBridge } from './PackageWrapper';
import type { SweetPotatoSurfaceField } from '../../engine/plasticBagEngine';
import type { ToyPhysicsParams } from '../../types/toy';

interface CrispyCrustLayerProps {
  physics: ToyPhysicsParams;
  bagged: boolean;
  potatoRotY: number;
  pouchBridgeRef: React.MutableRefObject<PouchTouchBridge>;
  surfaceFieldRef: React.MutableRefObject<SweetPotatoSurfaceField>;
  shellMeshOutRef?: React.MutableRefObject<THREE.Mesh | null>;
  onCameraShake: (strength: number) => void;
  onCoreShatterImpulse: () => void;
  onInteractingChange: (active: boolean) => void;
}

const BAG_FLOOR_Y = 0.022;
const CORE_CENTER_Y = 0.44;
const BAG_INNER_HALF_X = 0.9;
const BAG_INNER_HALF_Z = 0.85;

const MAX_TIER2_INSTANCES = 80;
const MAX_TIER3_INSTANCES = 140;

/**
 * V2.2 4-Tier Progressive Crispy Sugar-Glass Fracture System:
 * - Stage 1 (intact): Complete translucent amber sugar shell inside intact square bag.
 * - Stage 2 (cracking): Branching cracks spread directly from finger impact UV + tiny sugar chips.
 * - Stage 3 (lifting): Local cracked shell buckles/lifts outward and peels off real curved flakes.
 * - Stage 4 (shattered): Wave-propagated 4-tier shatter (~141 pieces: 11 curved large plates ->
 *   24 medium shards -> 38 instanced small chips -> 68 instanced fine sugar crumbs) settling in order!
 * - Stage 5 (二次碾碎): Click shards or press/sweep crumbs to crush into finer translucent sugar crystals!
 *
 * Uses Tiered Physics + InstancedMesh (Tier 2 & Tier 3 = only 2 draw calls) for silky 60 FPS!
 * All 4 tiers are strictly clamped in world space inside the intact plastic bag chamber.
 */
export const CrispyCrustLayer: React.FC<CrispyCrustLayerProps> = ({
  physics,
  bagged,
  potatoRotY,
  pouchBridgeRef,
  surfaceFieldRef,
  shellMeshOutRef,
  onCameraShake,
  onCoreShatterImpulse,
  onInteractingChange,
}) => {
  const interactionMode = useGameStore((s) => s.interactionMode);
  const bagTransitioning = useGameStore((s) => s.bagTransitioning);
  const variantId = useGameStore(
    (s) => s.variantByToy['crispy-sweet-potato'] ?? DEFAULT_VARIANT_ID['crispy-sweet-potato'],
  );
  const variant = getVariant('crispy-sweet-potato', variantId);
  const shellTintColor = useMemo(
    () => new THREE.Color(variant.shellTint ?? '#FFFFFF'),
    [variant],
  );
  const shellEmissiveColor = useMemo(
    () => new THREE.Color(variant.shellEmissive ?? '#000000'),
    [variant],
  );
  // Shared dual-material pool keyed by palette hex + opacity bucket (cuts 70+ physical materials down to ~10!)
  const shardMaterialPoolRef = useRef<Map<string, [THREE.MeshPhysicalMaterial, THREE.MeshPhysicalMaterial]>>(
    new Map(),
  );
  useEffect(() => {
    const pool = shardMaterialPoolRef.current;
    return () => {
      pool.forEach(([m0, m1]) => {
        m0.dispose();
        m1.dispose();
      });
      pool.clear();
    };
  }, [shellTintColor]);

  const getShardMaterialPair = (
    hex: string,
    opacity: number,
  ): [THREE.MeshPhysicalMaterial, THREE.MeshPhysicalMaterial] => {
    const opBucket = Math.round(opacity * 12) / 12;
    const key = `${hex}:${opBucket.toFixed(2)}`;
    const existing = shardMaterialPoolRef.current.get(key);
    if (existing) return existing;

    const faceColor = new THREE.Color(hex).multiply(shellTintColor);
    const edgeColor = computeFrostedEdgeColor(faceColor);
    const faceMat = new THREE.MeshPhysicalMaterial({
      color: faceColor,
      emissive: faceColor,
      emissiveIntensity: 0.14,
      roughness: 0.045,
      metalness: 0.0,
      ior: 1.54,
      reflectivity: 1.0,
      clearcoat: 1.0,
      clearcoatRoughness: 0.022,
      envMapIntensity: 2.45,
      transparent: true,
      opacity: opBucket,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const edgeMat = new THREE.MeshPhysicalMaterial({
      color: edgeColor,
      emissive: edgeColor,
      emissiveIntensity: 0.08,
      roughness: 0.28,
      metalness: 0.0,
      ior: 1.52,
      clearcoat: 0.48,
      clearcoatRoughness: 0.2,
      envMapIntensity: 1.65,
      transparent: true,
      opacity: Math.min(0.76, opBucket + 0.08),
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const pair: [THREE.MeshPhysicalMaterial, THREE.MeshPhysicalMaterial] = [faceMat, edgeMat];
    shardMaterialPoolRef.current.set(key, pair);
    return pair;
  };
  const { camera, gl } = useThree();
  const resetSignal = useGameStore((s) => s.resetSignal);
  const setCrustState = useGameStore((s) => s.setCrustState);
  const setPackagePressed = useGameStore((s) => s.setPackagePressed);
  const setActivelyPlaying = useGameStore((s) => s.setActivelyPlaying);
  const recordCrustCrack = useGameStore((s) => s.recordCrustCrack);
  const recordShardCrush = useGameStore((s) => s.recordShardCrush);
  const recordSquish = useGameStore((s) => s.recordSquish);
  const shardInspect = useDebugStore((s) => (import.meta.env.DEV ? s.shardInspect : false));

  const cosRot = Math.cos(potatoRotY);
  const sinRot = Math.sin(potatoRotY);

  const shellMeshRef = useRef<THREE.Mesh>(null);
  const shellGeo = useMemo(() => createCrispyShellGeometry(), []);
  const shellDeformer = useMemo(
    () => new SoftBodyDeformer(shellGeo, 0.015, { maxAllowedIndent: 0.036 }),
    [shellGeo],
  );
  const crackCanvas = useMemo(() => new CrustCrackCanvas(), []);
  const shardVariants = useMemo(() => createShardVariantGeometries(), []);
  const smallChipGeo = useMemo(() => createSmallChipGeometry(), []);
  const sugarCrumbGeo = useMemo(() => createSugarCrumbGeometry(), []);

  // Tier 0 & 1 Interactive Rigid-Body Shards
  const [shattered, setShattered] = useState(false);
  const [shards, setShards] = useState<CrispyShardData[]>([]);
  const shardsRef = useRef<CrispyShardData[]>([]);
  const shardMeshRefs = useRef<Map<number, THREE.Mesh>>(new Map());

  // Tier 2 (Small Thin Chips) & Tier 3 (Fine Sugar Crumbs) InstancedMeshes
  const tier2MeshRef = useRef<THREE.InstancedMesh>(null);
  const tier3MeshRef = useRef<THREE.InstancedMesh>(null);
  const crumbsRef = useRef<InstancedCrumbData[]>([]);
  const dummyObj = useMemo(() => new THREE.Object3D(), []);
  const zeroMatrix = useMemo(() => new THREE.Matrix4().makeScale(0, 0, 0), []);
  // Pre-allocated scratch objects for zero-GC pointermove raycasting
  const shellRaycaster = useMemo(() => new THREE.Raycaster(), []);
  const shellNdc = useMemo(() => new THREE.Vector2(), []);
  const shellDragPlane = useMemo(() => new THREE.Plane(new THREE.Vector3(0, 0, 1), 0), []);
  const shellDragHit = useMemo(() => new THREE.Vector3(), []);
  const shellDragDelta = useMemo(() => new THREE.Vector3(), []);

  // Integrity & holding state
  const integrityRef = useRef(1.0);
  const isPressingShellRef = useRef(false);
  const shellHoldAccumRef = useRef(0);
  const lastShellHitUVRef = useRef(new THREE.Vector2(0.5, 0.5));
  const lastShellHitWorldRef = useRef(new THREE.Vector3(0, 0.8, 0.5));
  const lastShellHitLocalRef = useRef(new THREE.Vector3(0, 0.8, 0.5));
  const lastShellNormalLocalRef = useRef(new THREE.Vector3(0, 1, 0));

  const isSweepingRef = useRef(false);
  const lastSweepPointRef = useRef(new THREE.Vector3());
  const audioSettledNotifiedRef = useRef(false);

  const shellDownTimeRef = useRef(0);
  const shellDownScreenRef = useRef({ x: 0, y: 0 });
  const shellDragDistRef = useRef(0);
  const shellSwipeDxRef = useRef(0);
  const shellSwipeDyRef = useRef(0);
  const shellLastWorldRef = useRef(new THREE.Vector3());
  const shellActivePointerRef = useRef<number | null>(null);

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

  /**
   * Strict World-Space Bag Containment for ANY shard/chip/crumb!
   * Converts local (lx, lz) -> unrotated bag world (wx, wz), clamps inside inner heat-seal bounds
   * and below FrontFilm ceiling, then converts back to local!
   */
  const clampPointToBagWorld = (
    pos: THREE.Vector3,
    vel: THREE.Vector3,
    rad: number,
    bounce: boolean,
  ): number => {
    if (!bagged) return 0;
    const maxX = BAG_INNER_HALF_X - rad;
    const maxZ = BAG_INNER_HALF_Z - rad;

    let wx = pos.x * cosRot + pos.z * sinRot;
    let wz = -pos.x * sinRot + pos.z * cosRot;
    let vwx = vel.x * cosRot + vel.z * sinRot;
    let vwz = -vel.x * sinRot + vel.z * cosRot;

    let wallImpactSpeed = 0;
    let hitWall = false;
    if (Math.abs(wx) > maxX) {
      wallImpactSpeed = Math.max(wallImpactSpeed, Math.abs(vwx));
      wx = Math.sign(wx) * maxX;
      if (bounce) {
        vwx *= -0.32;
        vwz *= 0.76;
      }
      hitWall = true;
    }
    if (Math.abs(wz) > maxZ) {
      wallImpactSpeed = Math.max(wallImpactSpeed, Math.abs(vwz));
      wz = Math.sign(wz) * maxZ;
      if (bounce) {
        vwz *= -0.32;
        vwx *= 0.76;
      }
      hitWall = true;
    }

    if (hitWall) {
      pos.x = wx * cosRot - wz * sinRot;
      pos.z = wx * sinRot + wz * cosRot;
      if (bounce) {
        vel.x = vwx * cosRot - vwz * sinRot;
        vel.z = vwx * sinRot + vwz * cosRot;
      }
    }

    const filmCeilY = Math.max(0.24, surfaceFieldRef.current.sampleDrapeY(wx, wz) - 0.035);
    if (pos.y > filmCeilY) {
      pos.y = filmCeilY;
      if (vel.y > 0) vel.y *= -0.22;
    }

    return hitWall ? wallImpactSpeed : 0;
  };

  useEffect(() => {
    if (shellMeshOutRef) {
      shellMeshOutRef.current = shattered ? null : shellMeshRef.current;
    }
    return () => {
      if (shellMeshOutRef) shellMeshOutRef.current = null;
    };
  }, [shattered, shellMeshOutRef]);

  useEffect(() => {
    return () => {
      shellGeo.dispose();
      crackCanvas.dispose();
      shardVariants.forEach((g) => g.dispose());
      smallChipGeo.dispose();
      sugarCrumbGeo.dispose();
    };
  }, [shellGeo, crackCanvas, shardVariants, smallChipGeo, sugarCrumbGeo]);

  // Helper to hide all unused instanced slots cleanly
  const clearInstancedMeshes = () => {
    const m2 = tier2MeshRef.current;
    if (m2) {
      for (let i = 0; i < MAX_TIER2_INSTANCES; i++) m2.setMatrixAt(i, zeroMatrix);
      m2.count = 0;
      m2.instanceMatrix.needsUpdate = true;
    }
    const m3 = tier3MeshRef.current;
    if (m3) {
      for (let i = 0; i < MAX_TIER3_INSTANCES; i++) m3.setMatrixAt(i, zeroMatrix);
      m3.count = 0;
      m3.instanceMatrix.needsUpdate = true;
    }
  };

  // Pre-initialize instanceColor attribute on mount so Three.js compiles USE_INSTANCING_COLOR on frame 1!
  useEffect(() => {
    const initColor = new THREE.Color('#E07B1A');
    const m2 = tier2MeshRef.current;
    if (m2) {
      for (let i = 0; i < MAX_TIER2_INSTANCES; i++) {
        m2.setMatrixAt(i, zeroMatrix);
        m2.setColorAt(i, initColor);
      }
      m2.count = 0;
      m2.instanceMatrix.needsUpdate = true;
      if (m2.instanceColor) m2.instanceColor.needsUpdate = true;
    }
    const m3 = tier3MeshRef.current;
    if (m3) {
      for (let i = 0; i < MAX_TIER3_INSTANCES; i++) {
        m3.setMatrixAt(i, zeroMatrix);
        m3.setColorAt(i, initColor);
      }
      m3.count = 0;
      m3.instanceMatrix.needsUpdate = true;
      if (m3.instanceColor) m3.instanceColor.needsUpdate = true;
    }
  }, [zeroMatrix]);

  // Restore / reset crispy shell & all 4 tiers of shards cleanly
  useEffect(() => {
    integrityRef.current = 1.0;
    isPressingShellRef.current = false;
    isSweepingRef.current = false;
    crackCanvas.clear();
    shellDeformer.reset(true);
    shardsRef.current = [];
    crumbsRef.current = [];
    setShards([]);
    setShattered(false);
    audioSettledNotifiedRef.current = false;
    clearInstancedMeshes();
    asmrAudio.setCrispyAudioStage('intact');
    setCrustState('intact', 1, 0);
  }, [resetSignal, crackCanvas, shellDeformer, setCrustState]);

  const appendCrumbs = (incoming: InstancedCrumbData[]) => {
    for (const c of incoming) {
      clampPointToBagWorld(c.position, c.velocity, c.tier === 2 ? 0.08 : 0.04, false);
    }
    const t2: InstancedCrumbData[] = [];
    const t3: InstancedCrumbData[] = [];
    for (const item of [...crumbsRef.current, ...incoming]) {
      if (item.tier === 2) t2.push(item);
      else t3.push(item);
    }
    crumbsRef.current = [...t2.slice(-MAX_TIER2_INSTANCES), ...t3.slice(-MAX_TIER3_INSTANCES)];
  };

  const getTotalPieceCount = (rigidList: CrispyShardData[]) =>
    rigidList.length + crumbsRef.current.filter((c) => c.tier === 2).length;

  const triggerShatter = (
    impactLocal: THREE.Vector3,
    impactWorld: THREE.Vector3,
    fromPeel = false,
  ) => {
    setShattered(true);
    isPressingShellRef.current = false;
    setPackagePressed(false);
    setActivelyPlaying(false);
    pouchBridgeRef.current.active = false;
    onInteractingChange(false);

    const { shards: spawnedShards, crumbs: spawnedCrumbs } = spawnFourTierShatter(
      impactLocal,
      BAG_FLOOR_Y,
      CORE_CENTER_Y,
    );
    spawnedShards.forEach((s) =>
      clampPointToBagWorld(s.position, s.velocity, Math.min(0.24, 0.17 * s.scale), false),
    );
    const mergedShards = [...shardsRef.current, ...spawnedShards].slice(-42);
    shardsRef.current = mergedShards;
    setShards(mergedShards);
    appendCrumbs(spawnedCrumbs);

    setCrustState('shattered', 0, getTotalPieceCount(mergedShards));
    audioSettledNotifiedRef.current = false;
    asmrAudio.playCrustShatter(bagged);
    // Soft warm moist sweet-potato cushion give underneath the broken sugar shell
    asmrAudio.playSquish('soft-dough', 0.28);
    if (bagged) {
      asmrAudio.playPlasticCrinkle(0.55);
      pouchBridgeRef.current.pulsePoint.copy(impactWorld);
      pouchBridgeRef.current.pulseImpulse = 0.92;
    }
    asmrAudio.triggerHaptic([18, 22, 32]);
    onCameraShake(0.95);
    onCoreShatterImpulse();
    recordCrustCrack();
    if (fromPeel) {
      asmrAudio.triggerHaptic([14, 26, 20]);
    }
  };

  const triggerPeel = (localPt: THREE.Vector3, worldPt: THREE.Vector3) => {
    if (shattered) return;
    asmrAudio.playPeel();

    const { shards: peeledShards, crumbs: peeledCrumbs } = spawnProgressiveImpactPieces(
      localPt,
      lastShellNormalLocalRef.current,
      true,
    );
    peeledShards.forEach((s) => {
      s.tier = 0;
      s.variant = Math.floor(Math.random() * 6);
      s.scale = 0.78 + Math.random() * 0.22;
      clampPointToBagWorld(s.position, s.velocity, 0.18, false);
    });
    const nextShards = [...shardsRef.current, ...peeledShards].slice(-42);
    shardsRef.current = nextShards;
    setShards(nextShards);
    appendCrumbs(peeledCrumbs);

    const uv = lastShellHitUVRef.current;
    crackCanvas.addCrackAtUV(uv.x, uv.y, 1.0, 0.65);
    shellDeformer.applyTapImpulse(
      lastShellHitLocalRef.current,
      lastShellNormalLocalRef.current,
      1.0,
      shellPhysics,
    );
    integrityRef.current = Math.max(0, integrityRef.current - 0.66);

    if (integrityRef.current <= 0.01) {
      triggerShatter(localPt, worldPt, true);
    } else {
      setCrustState('lifting', integrityRef.current, getTotalPieceCount(nextShards));
      asmrAudio.playCrustCrack(0.86, bagged);
      asmrAudio.playLargeFragmentDetach(0.85, bagged);
      recordCrustCrack();
    }
  };

  useEffect(() => {
    const onMove = (ev: PointerEvent) => {
      if (!isPressingShellRef.current) return;
      if (shellActivePointerRef.current !== null && ev.pointerId !== shellActivePointerRef.current) {
        return;
      }
      const rect = gl.domElement.getBoundingClientRect();
      shellNdc.set(
        ((ev.clientX - rect.left) / rect.width) * 2 - 1,
        -((ev.clientY - rect.top) / rect.height) * 2 + 1,
      );
      shellRaycaster.setFromCamera(shellNdc, camera);
      shellDragPlane.constant = -lastShellHitWorldRef.current.z;
      if (shellRaycaster.ray.intersectPlane(shellDragPlane, shellDragHit)) {
        shellDragDelta.copy(shellDragHit).sub(shellLastWorldRef.current);
        const len = shellDragDelta.length();
        if (len < 1.25) {
          shellDragDistRef.current += len;
          shellSwipeDxRef.current += shellDragDelta.x;
          shellSwipeDyRef.current += shellDragDelta.y;
        }
        shellLastWorldRef.current.copy(shellDragHit);
      }
    };

    const onUp = (ev?: PointerEvent) => {
      if (isPressingShellRef.current && ev) {
        const isPeel = isHorizontalPeelSwipe({
          startX: shellDownScreenRef.current.x,
          startY: shellDownScreenRef.current.y,
          endX: ev.clientX,
          endY: ev.clientY,
          durationMs: performance.now() - shellDownTimeRef.current,
          viewportW: window.innerWidth,
          viewportH: window.innerHeight,
        });

        if (isPeel && !shattered) {
          triggerPeel(lastShellHitLocalRef.current.clone(), lastShellHitWorldRef.current.clone());
        } else if (shellDragDistRef.current > 0.25 && !shattered) {
          // Non-qualifying swipe falls back cleanly to tactile shell-rub friction (no false cut!)
          asmrAudio.playPlasticRub(0.35);
        }
      }
      if (isPressingShellRef.current || isSweepingRef.current) {
        isPressingShellRef.current = false;
        isSweepingRef.current = false;
        pouchBridgeRef.current.active = false;
        setPackagePressed(false);
        setActivelyPlaying(false);
        onInteractingChange(false);
      }
      shellActivePointerRef.current = null;
    };
    const onMultiTouchStart = (ev: TouchEvent) => {
      if (ev.touches.length >= 2) {
        isPressingShellRef.current = false;
        isSweepingRef.current = false;
        shellActivePointerRef.current = null;
        pouchBridgeRef.current.active = false;
        setPackagePressed(false);
        setActivelyPlaying(false);
        onInteractingChange(false);
      }
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
    window.addEventListener('touchstart', onMultiTouchStart, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
      window.removeEventListener('touchstart', onMultiTouchStart);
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
    const brittlenessMult = 0.62 + physics.brittleness * 0.85;
    const damage = (0.15 + force * 0.12) * brittlenessMult;
    integrityRef.current = Math.max(0, integrityRef.current - damage);

    const totalDamage = 1 - integrityRef.current;
    const forceDirUV =
      Math.hypot(shellSwipeDxRef.current, shellSwipeDyRef.current) > 0.02
        ? { du: shellSwipeDxRef.current, dv: shellSwipeDyRef.current }
        : undefined;
    crackCanvas.addCrackAtUV(uv.x, uv.y, force, totalDamage, forceDirUV);

    if (integrityRef.current <= 0.01) {
      triggerShatter(localPt, worldPt);
    } else {
      // Progressive Stage 2 (细小裂纹: > 0.58) -> Stage 3 (局部翘起: <= 0.58)!
      const isLifting = integrityRef.current <= 0.58;
      if (isLifting) {
        // Subtle outward shell buckling lip right next to fracture site!
        const liftNormal = localNorm.clone().negate();
        shellDeformer.applyTapImpulse(localPt, liftNormal, 0.32 + force * 0.2, shellPhysics);
      } else {
        shellDeformer.applyTapImpulse(localPt, localNorm, 0.45 + force * 0.35, shellPhysics);
      }

      const { shards: newFlakes, crumbs: newCrumbs } = spawnProgressiveImpactPieces(
        localPt,
        localNorm,
        isLifting,
      );
      newFlakes.forEach((f) =>
        clampPointToBagWorld(f.position, f.velocity, Math.min(0.22, 0.17 * f.scale), false),
      );
      const nextShards = [...shardsRef.current, ...newFlakes].slice(-42);
      shardsRef.current = nextShards;
      setShards(nextShards);
      appendCrumbs(newCrumbs);

      setCrustState(isLifting ? 'lifting' : 'cracking', integrityRef.current, getTotalPieceCount(nextShards));
      asmrAudio.playCrustCrack(Math.min(1, 0.42 + totalDamage * 0.58), bagged);
      if (isLifting) {
        asmrAudio.playLargeFragmentDetach(0.68, bagged);
      }
      // Subtle soft sweet-potato give underneath the cracking sugar shell
      asmrAudio.playSquish('soft-dough', 0.22);
      if (bagged) {
        asmrAudio.playPlasticCrinkle(0.42);
        pouchBridgeRef.current.pulsePoint.copy(worldPt);
        pouchBridgeRef.current.pulseImpulse = 0.7;
      }
      asmrAudio.triggerHaptic(isLifting ? [12, 16] : 12);
      onCameraShake(0.22 + totalDamage * 0.34);
      recordCrustCrack();
    }
  };

  const handleShellPointerDown = (e: ThreeEvent<PointerEvent>) => {
    if (interactionMode === 'orbit' || shattered || bagTransitioning) return;
    if (e.button !== 0 && e.pointerType === 'mouse') return;

    e.stopPropagation();
    recordSquish('crispy-sweet-potato');

    const mesh = shellMeshRef.current;
    if (!mesh) return;

    isPressingShellRef.current = true;
    shellHoldAccumRef.current = 0;
    shellDownTimeRef.current = performance.now();
    shellDownScreenRef.current = { x: e.nativeEvent.clientX, y: e.nativeEvent.clientY };
    shellDragDistRef.current = 0;
    shellSwipeDxRef.current = 0;
    shellSwipeDyRef.current = 0;
    shellLastWorldRef.current.copy(e.point);
    shellActivePointerRef.current = e.pointerId;
    setPackagePressed(true);
    setActivelyPlaying(true);
    if (bagged) {
      pouchBridgeRef.current.active = true;
      pouchBridgeRef.current.worldPoint.copy(e.point);
      pouchBridgeRef.current.holdTime = 0;
    }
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

    asmrAudio.setSpatialPan(e.point.x * 0.48);
    // Avoid double-stacking crispy-wax squish on top of applyCrackDamage's dedicated crack + cushion sound!
    applyCrackDamage(uv, e.point, localPt, localNorm, 0.72);
  };

  /**
   * Secondary Crushing (二次碾碎): clicking any Tier 0 or Tier 1 shard breaks it into finer shards + chips + sugar crumbs!
   */
  const handleShardPointerDown = (shardId: number, e: ThreeEvent<PointerEvent>) => {
    if (interactionMode === 'orbit' || bagTransitioning) return;
    if (e.button !== 0 && e.pointerType === 'mouse') return;

    e.stopPropagation();

    const idx = shardsRef.current.findIndex((s) => s.id === shardId);
    if (idx === -1) return;

    const target = shardsRef.current[idx];
    const { children, crumbs } = splitShardIntoCrumbs(target);
    children.forEach((c) =>
      clampPointToBagWorld(c.position, c.velocity, Math.min(0.22, 0.16 * c.scale), false),
    );

    asmrAudio.setSpatialPan(e.point.x * 0.48);
    asmrAudio.playShardCrush(target.tier, 0.78, bagged);
    if (bagged) {
      asmrAudio.playPlasticCrinkle(0.36);
      pouchBridgeRef.current.pulsePoint.copy(e.point);
      pouchBridgeRef.current.pulseImpulse = 0.62;
    }
    asmrAudio.triggerHaptic(10);
    onCameraShake(target.tier === 0 ? 0.2 : 0.11);
    recordShardCrush();

    const nextShards = [...shardsRef.current];
    nextShards.splice(idx, 1, ...children);
    shardsRef.current = nextShards;
    setShards(nextShards);
    appendCrumbs(crumbs);

    const phase = shattered ? 'shattered' : integrityRef.current <= 0.58 ? 'lifting' : 'cracking';
    setCrustState(phase, shattered ? 0 : integrityRef.current, getTotalPieceCount(nextShards));
  };

  const sweepShardsNear = (worldPt: THREE.Vector3, worldDelta: THREE.Vector3) => {
    const deltaLen = worldDelta.length();
    if (deltaLen < 0.005) return;

    // Convert world sweep point/delta into local rotated group coordinates
    const lx = worldPt.x * cosRot - worldPt.z * sinRot;
    const lz = worldPt.x * sinRot + worldPt.z * cosRot;
    const ldx = worldDelta.x * cosRot - worldDelta.z * sinRot;
    const ldz = worldDelta.x * sinRot + worldDelta.z * cosRot;

    let touchedAny = false;
    const sweepRadius = 0.68;

    for (const s of shardsRef.current) {
      if (!s.released) continue;
      const dx = s.position.x - lx;
      const dz = s.position.z - lz;
      const dist = Math.sqrt(dx * dx + dz * dz);
      if (dist < sweepRadius) {
        const weight = 1 - dist / sweepRadius;
        s.velocity.x += ldx * (14 * weight) + (dx / (dist + 0.05)) * 0.35 * weight;
        s.velocity.z += ldz * (14 * weight) + (dz / (dist + 0.05)) * 0.35 * weight;
        s.velocity.y = Math.max(s.velocity.y, 0.16 * weight);
        s.angularVelocity.y += (Math.random() - 0.5) * 7 * weight;
        s.settled = false;
        touchedAny = true;
      }
    }

    // Also sweep Tier 2 small chips & Tier 3 sugar crumbs cleanly!
    for (const c of crumbsRef.current) {
      if (!c.released) continue;
      const dx = c.position.x - lx;
      const dz = c.position.z - lz;
      const dist = Math.sqrt(dx * dx + dz * dz);
      if (dist < sweepRadius * 1.1) {
        const weight = 1 - dist / (sweepRadius * 1.1);
        c.velocity.x += ldx * (18 * weight) + (dx / (dist + 0.05)) * 0.42 * weight;
        c.velocity.z += ldz * (18 * weight) + (dz / (dist + 0.05)) * 0.42 * weight;
        c.velocity.y = Math.max(c.velocity.y, 0.2 * weight);
        c.settled = false;
        touchedAny = true;
      }
    }

    if (touchedAny) {
      asmrAudio.playShardSweep(Math.min(1, deltaLen * 5), bagged);
      if (bagged) {
        asmrAudio.playPlasticRub(Math.min(1, deltaLen * 4.2));
        pouchBridgeRef.current.active = true;
        pouchBridgeRef.current.worldPoint.copy(worldPt);
        pouchBridgeRef.current.pendingDrag.add(worldDelta);
      }
    }
  };

  const handleSweepPlaneDown = (e: ThreeEvent<PointerEvent>) => {
    if (!shattered || interactionMode === 'orbit') return;
    if (shardsRef.current.length === 0 && crumbsRef.current.length === 0) return;
    if (Math.hypot(e.point.x, e.point.z) > 2.15) return;

    e.stopPropagation();
    isSweepingRef.current = true;
    lastSweepPointRef.current.copy(e.point);
    setActivelyPlaying(true);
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

    // 1. Intact / Cracking / Lifting outer sugar shell deformation
    if (!shattered) {
      if (isPressingShellRef.current) {
        shellHoldAccumRef.current += dt;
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

    const gravity = -9.6;
    const unbaggedMaxRadius = 2.05;
    let activeMovingCount = 0;

    // 2. Tier 0 & Tier 1 Rigid-Body Shards (staggered wave release, real physics-bound audio, piling & bag bounds!)
    if (shardsRef.current.length > 0) {
      const list = shardsRef.current;

      for (const s of list) {
        if (!s.released) {
          s.releaseDelay -= dt;
          if (s.releaseDelay <= 0) {
            s.released = true;
            // Real physical event: large curved shell plate or medium flake detaches from the sweet potato!
            if (s.tier === 0 || Math.random() < 0.35) {
              asmrAudio.playLargeFragmentDetach(
                s.tier === 0 ? Math.min(1, s.scale * 0.92) : Math.min(0.6, s.scale * 0.8),
                bagged,
                s.id,
              );
            }
          } else {
            activeMovingCount++;
            const mesh = shardMeshRefs.current.get(s.id);
            if (mesh) mesh.visible = false;
            continue;
          }
        }

        const mesh = shardMeshRefs.current.get(s.id);
        if (!mesh) continue;
        mesh.visible = true;

        if (!s.settled) {
          activeMovingCount++;
          s.velocity.y += gravity * dt;
          s.position.addScaledVector(s.velocity, dt);

          // Push shards cleanly off central sweet potato core footprint
          const coreEllip =
            (s.position.x * s.position.x) / (0.98 * 0.98) +
            (s.position.z * s.position.z) / (0.56 * 0.56);
          if (coreEllip < 1.0 && s.position.y < 0.72) {
            const pushLen = Math.hypot(s.position.x, s.position.z) || 0.01;
            const push = (1.0 - coreEllip) * 6.2 * dt;
            s.velocity.x += (s.position.x / pushLen) * push;
            s.velocity.z += (s.position.z / pushLen) * push;
          }

          const restY = BAG_FLOOR_Y + (s.tier === 0 ? 0.018 : 0.013) * s.scale;
          if (s.position.y <= restY) {
            const impactSpeedY = Math.abs(s.velocity.y);
            s.position.y = restY;
            if (impactSpeedY > 0.34) {
              if (s.bounceCount < 2) {
                const fragSize = Math.min(1, (s.tier === 0 ? 0.78 : 0.45) * s.scale);
                asmrAudio.playFragmentCollision({
                  fragmentId: s.id,
                  collisionVelocity: impactSpeedY,
                  fragmentMass: Math.pow(fragSize, 3),
                  fragmentSize: fragSize,
                  surface: bagged ? 'bag-floor' : 'table',
                  bagged,
                });
              }
              s.velocity.y = -s.velocity.y * 0.24;
              s.velocity.x *= 0.68;
              s.velocity.z *= 0.68;
              s.angularVelocity.multiplyScalar(0.5);
              s.bounceCount++;
            } else {
              s.velocity.y = 0;
              const drag = Math.exp(-7.5 * dt);
              s.velocity.x *= drag;
              s.velocity.z *= drag;
              s.angularVelocity.multiplyScalar(Math.exp(-11.0 * dt));
              s.rotation.x += (Math.PI * 0.5 - s.rotation.x) * Math.min(1, dt * 11);
              s.rotation.z += (0 - s.rotation.z) * Math.min(1, dt * 8);
            }
          }

          if (bagged) {
            const wallVel = clampPointToBagWorld(
              s.position,
              s.velocity,
              Math.min(0.24, 0.17 * s.scale),
              true,
            );
            if (wallVel > 0.3) {
              const fragSize = Math.min(1, (s.tier === 0 ? 0.78 : 0.45) * s.scale);
              asmrAudio.playFragmentCollision({
                fragmentId: s.id,
                collisionVelocity: wallVel,
                fragmentMass: Math.pow(fragSize, 3),
                fragmentSize: fragSize,
                surface: 'bag-wall',
                bagged: true,
              });
            }
          } else {
            const rDist = Math.hypot(s.position.x, s.position.z);
            if (rDist > unbaggedMaxRadius) {
              const nx = s.position.x / rDist;
              const nz = s.position.z / rDist;
              s.position.x = nx * unbaggedMaxRadius;
              s.position.z = nz * unbaggedMaxRadius;
            }
          }

          s.rotation.x += s.angularVelocity.x * dt;
          s.rotation.y += s.angularVelocity.y * dt;
          s.rotation.z += s.angularVelocity.z * dt;
        }
      }

      // Pairwise collision & realistic piling between released Tier 0 & Tier 1 shards!
      for (let i = 0; i < list.length; i++) {
        const a = list[i];
        if (!a.released) continue;
        const ra = (a.tier === 0 ? 0.16 : 0.12) * a.scale;
        for (let j = i + 1; j < list.length; j++) {
          const b = list[j];
          if (!b.released) continue;
          const rb = (b.tier === 0 ? 0.16 : 0.12) * b.scale;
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

            // Natural overlapping stacking (smaller shards can rest neatly atop large curved plates!)
            const stackBiasY = Math.abs(ny) > 0.3 ? 0.34 : 0.14;
            a.position.x -= nx * overlap * 0.42;
            b.position.x += nx * overlap * 0.42;
            a.position.z -= nz * overlap * 0.42;
            b.position.z += nz * overlap * 0.42;

            if (b.position.y >= a.position.y) {
              b.position.y += overlap * stackBiasY;
              if (b.velocity.y < 0) b.velocity.y *= -0.15;
            } else {
              a.position.y += overlap * stackBiasY;
              if (a.velocity.y < 0) a.velocity.y *= -0.15;
            }

            const rvx = b.velocity.x - a.velocity.x;
            const rvz = b.velocity.z - a.velocity.z;
            const vn = rvx * nx + rvz * nz;
            if (vn < 0) {
              const impactSpeed = -vn;
              // Real physical shard-to-shard collision sound (filtered by velocity threshold + cooldown!)
              if (impactSpeed > 0.28) {
                const avgSize = Math.min(1, ((a.scale + b.scale) * 0.5) * (a.tier === 0 || b.tier === 0 ? 0.72 : 0.45));
                asmrAudio.playFragmentCollision({
                  fragmentId: a.id,
                  collisionVelocity: impactSpeed,
                  fragmentMass: Math.pow(avgSize, 3),
                  fragmentSize: avgSize,
                  surface: 'shard',
                  bagged,
                });
              }

              const imp = -vn * 0.34;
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

      for (const s of list) {
        if (!s.released) continue;
        if (bagged) clampPointToBagWorld(s.position, s.velocity, Math.min(0.24, 0.17 * s.scale), false);
        const mesh = shardMeshRefs.current.get(s.id);
        if (!mesh) continue;
        const restY = BAG_FLOOR_Y + (s.tier === 0 ? 0.018 : 0.013) * s.scale;
        if (
          s.position.y <= restY + 0.09 &&
          s.velocity.lengthSq() < 0.0008 &&
          s.angularVelocity.lengthSq() < 0.02
        ) {
          s.settled = true;
        }
        mesh.position.copy(s.position);
        mesh.rotation.copy(s.rotation);
      }
    }

    // 3. Tier 2 (Small Thin Chips) & Tier 3 (Fine Sugar Crumbs) Lightweight Tiered Physics + Coalesced Bag Landing Audio
    const crumbs = crumbsRef.current;
    const m2 = tier2MeshRef.current;
    const m3 = tier3MeshRef.current;
    if (crumbs.length > 0 && m2 && m3) {
      let idx2 = 0;
      let idx3 = 0;
      let anyMoved2 = false;
      let anyMoved3 = false;
      let crumbLandCount = 0;
      let maxCrumbLandVel = 0;

      for (const c of crumbs) {
        if (!c.released) {
          activeMovingCount++;
          c.releaseDelay -= dt;
          if (c.releaseDelay <= 0) {
            c.released = true;
          } else {
            continue;
          }
        }

        if (!c.settled) {
          activeMovingCount++;
          c.velocity.y += gravity * dt;
          c.position.addScaledVector(c.velocity, dt);

          const coreEllip =
            (c.position.x * c.position.x) / (0.96 * 0.96) +
            (c.position.z * c.position.z) / (0.54 * 0.54);
          if (coreEllip < 1.0 && c.position.y < 0.68) {
            const pushLen = Math.hypot(c.position.x, c.position.z) || 0.01;
            const push = (1.0 - coreEllip) * 5.8 * dt;
            c.velocity.x += (c.position.x / pushLen) * push;
            c.velocity.z += (c.position.z / pushLen) * push;
          }

          const floorY = BAG_FLOOR_Y + (c.tier === 2 ? 0.009 : 0.006);
          if (c.position.y <= floorY) {
            const fallVel = Math.abs(c.velocity.y);
            c.position.y = floorY;
            if (fallVel > 0.28) {
              crumbLandCount++;
              if (fallVel > maxCrumbLandVel) maxCrumbLandVel = fallVel;
              c.velocity.y = -c.velocity.y * 0.2;
              c.velocity.x *= 0.62;
              c.velocity.z *= 0.62;
              c.angularVelocity.multiplyScalar(0.45);
            } else {
              c.velocity.y = 0;
              const drag = Math.exp(-8.5 * dt);
              c.velocity.x *= drag;
              c.velocity.z *= drag;
              c.angularVelocity.multiplyScalar(Math.exp(-12.0 * dt));
              if (c.tier === 2) {
                c.rotation.x += (Math.PI * 0.5 - c.rotation.x) * Math.min(1, dt * 12);
                c.rotation.z += (0 - c.rotation.z) * Math.min(1, dt * 9);
              }
            }
          }

          if (bagged) {
            clampPointToBagWorld(c.position, c.velocity, c.tier === 2 ? 0.075 : 0.035, true);
          }

          c.rotation.x += c.angularVelocity.x * dt;
          c.rotation.y += c.angularVelocity.y * dt;
          c.rotation.z += c.angularVelocity.z * dt;

          if (c.position.y <= floorY + 0.01 && c.velocity.lengthSq() < 0.0005) {
            c.settled = true;
          }
          if (c.tier === 2) anyMoved2 = true;
          else anyMoved3 = true;
        }

        dummyObj.position.copy(c.position);
        dummyObj.rotation.copy(c.rotation);
        dummyObj.scale.copy(c.scale);
        dummyObj.updateMatrix();

        if (c.tier === 2 && idx2 < MAX_TIER2_INSTANCES) {
          m2.setMatrixAt(idx2, dummyObj.matrix);
          m2.setColorAt(idx2, c.color);
          idx2++;
        } else if (c.tier === 3 && idx3 < MAX_TIER3_INSTANCES) {
          m3.setMatrixAt(idx3, dummyObj.matrix);
          m3.setColorAt(idx3, c.color);
          idx3++;
        }
      }

      // Real coalesced sugar-crumb & chip bag landing rustle (1 smooth layered event per frame max!)
      if (crumbLandCount > 0 && maxCrumbLandVel > 0.28) {
        asmrAudio.playBagCrumbLanding(maxCrumbLandVel, Math.min(1, crumbLandCount / 5), bagged);
      }

      if (m2.count !== idx2 || anyMoved2) {
        m2.count = idx2;
        m2.instanceMatrix.needsUpdate = true;
        if (m2.instanceColor) m2.instanceColor.needsUpdate = true;
      }
      if (m3.count !== idx3 || anyMoved3) {
        m3.count = idx3;
        m3.instanceMatrix.needsUpdate = true;
        if (m3.instanceColor) m3.instanceColor.needsUpdate = true;
      }
    }

    // Dynamic mix transition to quiet `settled` state once all fragments come to rest!
    if (shattered && activeMovingCount === 0 && !audioSettledNotifiedRef.current) {
      audioSettledNotifiedRef.current = true;
      asmrAudio.setCrispyAudioStage('settled');
    } else if (activeMovingCount > 0 && audioSettledNotifiedRef.current) {
      audioSettledNotifiedRef.current = false;
    }
  });

  return (
    <group>
      {/* Intact / Cracking / Lifting Outer Translucent Amber Sugar-Glass Shell */}
      {!shattered && (
        <mesh
          ref={shellMeshRef}
          geometry={shellGeo}
          castShadow
          receiveShadow
          renderOrder={4}
          onPointerDown={handleShellPointerDown}
        >
          <meshPhysicalMaterial
            map={crackCanvas.colorTexture}
            color={shellTintColor}
            emissive={shellEmissiveColor}
            emissiveIntensity={variant.shellEmissive ? 0.22 : 0}
            bumpMap={crackCanvas.bumpTexture}
            bumpScale={0.056}
            roughnessMap={crackCanvas.roughnessTexture}
            roughness={0.88}
            metalness={0.0}
            ior={1.54}
            reflectivity={1.0}
            clearcoat={1.0}
            clearcoatRoughness={0.03}
            envMapIntensity={2.05}
            transparent
            opacity={0.78}
            side={THREE.DoubleSide}
          />
        </mesh>
      )}

      {/* Interior floor sweep plane for sweeping shards & fine sugar crumbs */}
      {shattered && (
        <mesh
          rotation={[-Math.PI / 2, 0, 0]}
          position={[0, BAG_FLOOR_Y + 0.01, 0]}
          onPointerDown={handleSweepPlaneDown}
          onPointerMove={handleSweepPlaneMove}
        >
          <circleGeometry args={[2.2, 32]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>
      )}

      {/* Tier 0 (Large Curved Shell Plates) & Tier 1 (Medium Irregular Shards): Shared Dual-Material Pool (Glossy Face + Frosted Edge)! */}
      {shards.map((shard) => (
        <mesh
          key={shard.id}
          ref={(el) => {
            if (el) shardMeshRefs.current.set(shard.id, el);
            else shardMeshRefs.current.delete(shard.id);
          }}
          geometry={shardVariants[shard.variant % shardVariants.length]}
          material={getShardMaterialPair(shard.color, shard.opacity)}
          position={shard.position}
          rotation={shard.rotation}
          scale={shard.scale}
          visible={shard.released}
          castShadow
          receiveShadow
          renderOrder={5}
          onPointerDown={(e) => handleShardPointerDown(shard.id, e)}
        />
      ))}

      {/* Tier 2: Small Thin Translucent Amber Chips (Single InstancedMesh Draw Call!) */}
      <instancedMesh
        ref={tier2MeshRef}
        args={[smallChipGeo, undefined, MAX_TIER2_INSTANCES]}
        count={0}
        frustumCulled={false}
        raycast={() => null}
        renderOrder={5}
      >
        <meshPhysicalMaterial
          color="#FFFFFF"
          emissive="#A84208"
          emissiveIntensity={0.18}
          roughness={0.05}
          metalness={0.0}
          ior={1.54}
          clearcoat={1.0}
          clearcoatRoughness={0.03}
          envMapIntensity={2.4}
          transparent
          opacity={0.68}
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </instancedMesh>

      {/* Tier 3: Fine Crystalline Sugar Crumbs Filling Bag Floor (Single InstancedMesh Draw Call!) */}
      <instancedMesh
        ref={tier3MeshRef}
        args={[sugarCrumbGeo, undefined, MAX_TIER3_INSTANCES]}
        count={0}
        frustumCulled={false}
        raycast={() => null}
        renderOrder={5}
      >
        <meshPhysicalMaterial
          color="#FFFFFF"
          emissive="#B8520E"
          emissiveIntensity={0.22}
          roughness={0.1}
          metalness={0.0}
          ior={1.52}
          clearcoat={0.95}
          clearcoatRoughness={0.04}
          envMapIntensity={2.2}
          transparent
          opacity={0.82}
          depthWrite={false}
        />
      </instancedMesh>

      {/* Dev-only Shard Collision & Bag Chamber Bounds Inspector (never ships to production!) */}
      {import.meta.env.DEV && shardInspect && (
        <group rotation={[0, -potatoRotY, 0]} position={[0, 0.3, 0]}>
          <mesh raycast={() => null}>
            <boxGeometry args={[BAG_INNER_HALF_X * 2, 0.56, BAG_INNER_HALF_Z * 2]} />
            <meshBasicMaterial color="#10B981" wireframe transparent opacity={0.6} depthWrite={false} />
          </mesh>
        </group>
      )}
    </group>
  );
};
