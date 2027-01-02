import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { ThreeEvent, useFrame, useThree } from '@react-three/fiber';
import { useGameStore } from '../../store/useGameStore';
import { asmrAudio } from '../../engine/asmrAudioEngine';
import type { SweetPotatoSurfaceField } from '../../engine/plasticBagEngine';
import type { PouchTouchBridge } from './PackageWrapper';
import { getParticleTierScale } from '../../engine/materialPresetRegistry';
import { getMaterialMicroTextures } from '../../engine/materialMicroTextures';

export interface SandBurstRequest {
  localPoint: THREE.Vector3;
  localNormal: THREE.Vector3;
  amount: number;
}

interface SandGrain {
  pos: THREE.Vector3;
  vel: THREE.Vector3;
  rot: THREE.Euler;
  scale: THREE.Vector3;
  color: THREE.Color;
  settled: boolean;
}

interface KineticSandLayerProps {
  active: boolean;
  bagged: boolean;
  potatoRotY: number;
  baseColorHex: string;
  highlightColorHex: string;
  reshaping?: boolean;
  /** Live 0..1 collapse ratio (0 = solid toy, 1 = 100% crumbled into pure fine sand!) */
  compactionRef: React.MutableRefObject<number>;
  burstQueueRef: React.MutableRefObject<SandBurstRequest[]>;
  surfaceFieldRef?: React.MutableRefObject<SweetPotatoSurfaceField>;
  pouchBridgeRef?: React.MutableRefObject<PouchTouchBridge>;
  /** Output ref reporting live max sand pile mound height */
  sandPileHeightRef?: React.MutableRefObject<number>;
  /** Output ref exposing live sculptable sand mound mesh so FrontFilm drapes tightly over 100% sand! */
  sandMoundMeshRef?: React.MutableRefObject<THREE.Mesh | null>;
  /** Notify parent when user drags on the sand mound so OrbitControls yields cleanly */
  onSandDragStateChange?: (dragging: boolean) => void;
  /** Called when user presses/kneads the sand mound while solid toy is still crumbling */
  onSandPress?: (amount: number) => void;
}

const BAG_FLOOR_Y = 0.016;
const BAG_INNER_HALF_X = 0.98;
const BAG_INNER_HALF_Z = 0.92;
const MOUND_SEGS = 54;
const MOUND_COUNT = (MOUND_SEGS + 1) * (MOUND_SEGS + 1);

function hash2(x: number, z: number): number {
  const n = Math.sin(x * 127.1 + z * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

function vnoise2(x: number, z: number): number {
  const ix = Math.floor(x);
  const iz = Math.floor(z);
  const fx = x - ix;
  const fz = z - iz;
  const ux = fx * fx * (3 - 2 * fx);
  const uz = fz * fz * (3 - 2 * fz);
  const a = hash2(ix, iz);
  const b = hash2(ix + 1, iz);
  const c = hash2(ix, iz + 1);
  const d = hash2(ix + 1, iz + 1);
  return a + (b - a) * ux + (c - a) * uz + (a - b - c + d) * ux * uz;
}

function fbm2(x: number, z: number): number {
  return (
    vnoise2(x, z) * 0.56 +
    vnoise2(x * 2.13 + 7.1, z * 2.13 - 3.9) * 0.28 +
    vnoise2(x * 4.31 - 5.2, z * 4.31 + 11.4) * 0.16
  );
}

/**
 * Full 0% -> 100% Kinetic Sand Disintegration & Interactive Sculptable Sand Mound:
 * 1. Sculptable 54x54 rounded-square 3D Kinetic Sand Mound (`SandPileMesh`) aligned flush inside the
 *    snug square plastic bag! As the toy crumbles from 0% -> 100%, the solid body dissolves completely
 *    while this dense, ultra-fine granular sand mound rises & spreads to fill the bag chamber!
 * 2. Even after the toy is 100% turned into pure sand, pressing & dragging anywhere on the sand mound
 *    carves persistent 3D finger grooves, craters, and pushed-up sand ridges with zero elastic bounce,
 *    while the transparent plastic bag drapes dynamically over every carved ridge & trench!
 * 3. Two-tier fine sparkling cascading sand grains (`0.0115` & `0.0068`) pour & roll naturally across
 *    the mound slopes, strictly contained inside the square bag. Clicking 「重捏」 smoothly sweeps all
 *    sand back together into the solid toy!
 */
export const KineticSandLayer: React.FC<KineticSandLayerProps> = ({
  active,
  bagged,
  potatoRotY,
  baseColorHex,
  highlightColorHex,
  reshaping = false,
  compactionRef,
  burstQueueRef,
  surfaceFieldRef,
  pouchBridgeRef,
  sandPileHeightRef,
  sandMoundMeshRef,
  onSandDragStateChange,
  onSandPress,
}) => {
  const { camera, gl } = useThree();
  const resetSignal = useGameStore((s) => s.resetSignal);
  const currentToyId = useGameStore((s) => s.currentToyId);
  const interactionMode = useGameStore((s) => s.interactionMode);
  const setPackagePressed = useGameStore((s) => s.setPackagePressed);
  const setActivelyPlaying = useGameStore((s) => s.setActivelyPlaying);
  const recordSquish = useGameStore((s) => s.recordSquish);

  const tierScale = useMemo(() => getParticleTierScale(), []);
  const maxPrimary = Math.round(420 * tierScale);
  const maxSecondary = Math.round(680 * tierScale);

  const moundMeshLocalRef = useRef<THREE.Mesh>(null);
  const primaryMeshRef = useRef<THREE.InstancedMesh>(null);
  const secondaryMeshRef = useRef<THREE.InstancedMesh>(null);
  const primaryGrainsRef = useRef<SandGrain[]>([]);
  const secondaryGrainsRef = useRef<SandGrain[]>([]);

  const dummy = useMemo(() => new THREE.Object3D(), []);
  const zeroMat = useMemo(() => new THREE.Matrix4().makeScale(0, 0, 0), []);
  const prevResetRef = useRef(resetSignal);
  const gatherAnimRef = useRef(0);

  // Interactive finger carving state on the 3D sand mound
  const isSculptingRef = useRef(false);
  const activePointerIdRef = useRef<number | null>(null);
  const lastWorldPointRef = useRef(new THREE.Vector3());
  const lastSculptAudioMsRef = useRef(0);
  const moundDirtyRef = useRef(true);
  const prevCompactionRenderedRef = useRef(-1);
  const scratchRaycaster = useMemo(() => new THREE.Raycaster(), []);
  const scratchNdc = useMemo(() => new THREE.Vector2(), []);
  const scratchPlane = useMemo(() => new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.14), []);
  const scratchHit = useMemo(() => new THREE.Vector3(), []);

  const cosRot = Math.cos(potatoRotY);
  const sinRot = Math.sin(potatoRotY);

  // Fine granular sand grains (NOT chunky gravel!)
  const primaryGeo = useMemo(() => {
    const geo = new THREE.DodecahedronGeometry(0.0115, 0);
    const pos = geo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const z = pos.getZ(i);
      const j = 0.8 + ((i * 29) % 100) * 0.004;
      pos.setXYZ(i, x * j * 1.12, y * j * 0.78, z * j);
    }
    geo.computeVertexNormals();
    return geo;
  }, []);

  const secondaryGeo = useMemo(() => new THREE.OctahedronGeometry(0.0068, 0), []);

  const palette = useMemo(() => {
    const base = new THREE.Color(baseColorHex);
    const hi = new THREE.Color(highlightColorHex);
    const warmSand = new THREE.Color('#E2BC84');
    const goldSand = new THREE.Color('#ECA438');
    const darkQuartz = new THREE.Color('#9E633C');
    return [
      base.clone().lerp(warmSand, 0.34),
      base.clone().lerp(hi, 0.48),
      hi.clone().lerp(warmSand, 0.42),
      hi.clone().lerp(goldSand, 0.5),
      base.clone().lerp(darkQuartz, 0.4),
      warmSand.clone().lerp(hi, 0.36),
      warmSand.clone().multiplyScalar(0.88),
    ];
  }, [baseColorHex, highlightColorHex]);

  // Persistent sculptable rounded-square 3D kinetic sand mound geometry + base dune & finger-sculpt arrays
  const moundData = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    const positions = new Float32Array(MOUND_COUNT * 3);
    const colors = new Float32Array(MOUND_COUNT * 3);
    const uvs = new Float32Array(MOUND_COUNT * 2);
    const baseX = new Float32Array(MOUND_COUNT);
    const baseZ = new Float32Array(MOUND_COUNT);
    const edgeMask = new Float32Array(MOUND_COUNT);
    const baseDune = new Float32Array(MOUND_COUNT);
    const sculptOffset = new Float32Array(MOUND_COUNT);

    const halfX = BAG_INNER_HALF_X - 0.03;
    const halfZ = BAG_INNER_HALF_Z - 0.03;
    const cornerRad = 0.22;

    const cSkin = new THREE.Color(baseColorHex).lerp(new THREE.Color('#A85B3A'), 0.28);
    const cFlesh = new THREE.Color(highlightColorHex).lerp(new THREE.Color('#F2B142'), 0.35);
    const cQuartz = new THREE.Color('#E4C28E');
    const cDark = new THREE.Color(baseColorHex).multiplyScalar(0.76);
    const tmpCol = new THREE.Color();

    for (let iz = 0; iz <= MOUND_SEGS; iz++) {
      const vz = iz / MOUND_SEGS;
      const nz = vz * 2 - 1;
      for (let ix = 0; ix <= MOUND_SEGS; ix++) {
        const vx = ix / MOUND_SEGS;
        const nx = vx * 2 - 1;
        const idx = iz * (MOUND_SEGS + 1) + ix;

        // Rounded-square footprint strictly matching the snug transparent plastic bag interior!
        let x = nx * halfX;
        let z = nz * halfZ;
        const rx = Math.max(0, Math.abs(x) - (halfX - cornerRad));
        const rz = Math.max(0, Math.abs(z) - (halfZ - cornerRad));
        const cDist = Math.hypot(rx, rz);
        if (cDist > cornerRad) {
          const pull = cornerRad / cDist;
          x = Math.sign(x) * (halfX - cornerRad + rx * pull);
          z = Math.sign(z) * (halfZ - cornerRad + rz * pull);
        }

        baseX[idx] = x;
        baseZ[idx] = z;

        // Smooth organic taper to 0 along the bag heat-seal perimeter
        const distWallX = Math.max(0, 1 - Math.abs(x) / halfX);
        const distWallZ = Math.max(0, 1 - Math.abs(z) / halfZ);
        const wallDist = Math.min(distWallX, distWallZ);
        const eMask = THREE.MathUtils.smoothstep(wallDist, 0.0, 0.28);
        edgeMask[idx] = eMask;

        // Natural soft diagonal pillow dune matching the sweet potato footprint + organic ripples
        const rotX = x * Math.cos(potatoRotY) - z * Math.sin(potatoRotY);
        const rotZ = x * Math.sin(potatoRotY) + z * Math.cos(potatoRotY);
        const ovalR = Math.hypot(rotX / 0.88, rotZ / 0.68);
        const coreDome = Math.pow(Math.max(0, 1 - ovalR * ovalR * 0.72), 1.35);
        const wideSpread = Math.pow(Math.max(0, 1 - Math.hypot(x / halfX, z / halfZ) * 0.86), 1.2);
        const duneNoise = fbm2(x * 3.1 + 1.8, z * 3.1 - 2.4);
        const grainRipple = fbm2(x * 11.5 - 3.2, z * 11.5 + 4.7);

        baseDune[idx] =
          eMask * (0.045 + wideSpread * 0.12 + coreDome * 0.19 + (duneNoise - 0.5) * 0.055 + (grainRipple - 0.5) * 0.016);

        positions[idx * 3] = x;
        positions[idx * 3 + 1] = BAG_FLOOR_Y;
        positions[idx * 3 + 2] = z;

        uvs[idx * 2] = vx;
        uvs[idx * 2 + 1] = vz;

        // Marbled granular sand coloring: golden honey flesh sand concentrated toward center + roasted skin speckles!
        const marble = fbm2(x * 4.8 + 2.3, z * 4.8 - 1.9);
        const speckle = hash2(ix * 1.37, iz * 1.91);
        const fineGrain = hash2(ix * 7.13 + 3.1, iz * 5.71 - 2.4);
        const fleshShare = THREE.MathUtils.clamp(coreDome * 0.62 + (marble - 0.36) * 0.85, 0.08, 0.92);

        tmpCol.copy(cSkin).lerp(cFlesh, fleshShare);
        tmpCol.lerp(cQuartz, 0.18 + (speckle - 0.5) * 0.22);
        if (fineGrain > 0.84) {
          tmpCol.lerp(cDark, 0.35);
        } else if (fineGrain < 0.14) {
          tmpCol.lerp(cFlesh, 0.35);
        }

        colors[idx * 3] = tmpCol.r;
        colors[idx * 3 + 1] = tmpCol.g;
        colors[idx * 3 + 2] = tmpCol.b;
      }
    }

    const indices: number[] = [];
    const stride = MOUND_SEGS + 1;
    for (let iz = 0; iz < MOUND_SEGS; iz++) {
      for (let ix = 0; ix < MOUND_SEGS; ix++) {
        const a = iz * stride + ix;
        const b = a + 1;
        const c = a + stride;
        const d = c + 1;
        indices.push(a, c, b, b, c, d);
      }
    }

    geo.setIndex(indices);
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
    geo.computeVertexNormals();

    return { geo, baseX, baseZ, edgeMask, baseDune, sculptOffset };
  }, [baseColorHex, highlightColorHex, potatoRotY]);

  const sandMaterial = useMemo(() => {
    const micro = getMaterialMicroTextures('kinetic-sand');
    const tiledNormal = micro.normalMap.clone();
    tiledNormal.repeat.set(7.5, 7.5);
    tiledNormal.wrapS = THREE.RepeatWrapping;
    tiledNormal.wrapT = THREE.RepeatWrapping;
    tiledNormal.needsUpdate = true;

    // Organic irregular grain-feathered alpha mask so the sand pile NEVER has a hard square carpet edge!
    const aSize = 256;
    const aCanvas = document.createElement('canvas');
    aCanvas.width = aSize;
    aCanvas.height = aSize;
    const aCtx = aCanvas.getContext('2d')!;
    const aImg = aCtx.createImageData(aSize, aSize);
    const ad = aImg.data;
    for (let y = 0; y < aSize; y++) {
      const ny = (y / (aSize - 1)) * 2 - 1;
      for (let x = 0; x < aSize; x++) {
        const nx = (x / (aSize - 1)) * 2 - 1;
        const superR = Math.pow(Math.pow(Math.abs(nx), 2.5) + Math.pow(Math.abs(ny), 2.5), 1 / 2.5);
        const edgeWarp = (fbm2(nx * 3.2 + 4.1, ny * 3.2 - 2.7) - 0.5) * 0.24;
        const gritEdge = (hash2(x * 1.73, y * 2.19) - 0.5) * 0.14;
        const alpha = THREE.MathUtils.clamp(
          1 - THREE.MathUtils.smoothstep(superR + edgeWarp + gritEdge, 0.72, 0.98),
          0,
          1,
        );
        const byte = Math.round(alpha * 255);
        const o = (y * aSize + x) * 4;
        ad[o] = byte;
        ad[o + 1] = byte;
        ad[o + 2] = byte;
        ad[o + 3] = 255;
      }
    }
    aCtx.putImageData(aImg, 0, 0);
    const alphaMap = new THREE.CanvasTexture(aCanvas);
    alphaMap.needsUpdate = true;

    return new THREE.MeshStandardMaterial({
      vertexColors: true,
      normalMap: tiledNormal,
      normalScale: new THREE.Vector2(1.35, 1.35),
      alphaMap,
      transparent: true,
      alphaTest: 0.04,
      roughness: 0.95,
      metalness: 0.03,
      envMapIntensity: 0.55,
    });
  }, []);

  useEffect(() => {
    return () => {
      primaryGeo.dispose();
      secondaryGeo.dispose();
      moundData.geo.dispose();
      sandMaterial.alphaMap?.dispose();
      sandMaterial.normalMap?.dispose();
      sandMaterial.dispose();
    };
  }, [primaryGeo, secondaryGeo, moundData, sandMaterial]);

  // Expose mound mesh ref to SquishyToyMesh so FrontFilm drapes cleanly over the 100% sand pile!
  useEffect(() => {
    if (sandMoundMeshRef) {
      sandMoundMeshRef.current = moundMeshLocalRef.current;
    }
    return () => {
      if (sandMoundMeshRef) sandMoundMeshRef.current = null;
    };
  }, [sandMoundMeshRef, active]);

  // Carve a persistent 3D finger crater + displaced raised sand ridge into the sand mound heightfield!
  const sculptSandAtWorldPoint = (worldPt: THREE.Vector3, dragWorldDelta?: THREE.Vector3) => {
    const { baseX, baseZ, edgeMask, sculptOffset } = moundData;
    const wx = THREE.MathUtils.clamp(worldPt.x, -BAG_INNER_HALF_X + 0.06, BAG_INNER_HALF_X - 0.06);
    const wz = THREE.MathUtils.clamp(worldPt.z, -BAG_INNER_HALF_Z + 0.06, BAG_INNER_HALF_Z - 0.06);

    const carveRadius = 0.25;
    const ridgeOuter = 0.52;
    const carveDepth = dragWorldDelta && dragWorldDelta.lengthSq() > 1e-6 ? 0.055 : 0.075;
    const pushX = dragWorldDelta ? THREE.MathUtils.clamp(dragWorldDelta.x * 1.6, -0.18, 0.18) : 0;
    const pushZ = dragWorldDelta ? THREE.MathUtils.clamp(dragWorldDelta.z * 1.6, -0.18, 0.18) : 0;

    for (let i = 0; i < MOUND_COUNT; i++) {
      const em = edgeMask[i];
      if (em <= 0.005) continue;
      const dx = baseX[i] - wx;
      const dz = baseZ[i] - wz;
      const dSq = dx * dx + dz * dz;
      if (dSq > ridgeOuter * ridgeOuter) continue;

      const d = Math.sqrt(dSq);
      if (d < carveRadius) {
        const w = Math.exp(-dSq / (2 * 0.105 * 0.105));
        sculptOffset[i] = Math.max(-0.22, sculptOffset[i] - carveDepth * w * em);
      } else {
        const t = (d - carveRadius) / (ridgeOuter - carveRadius);
        // Push displaced sand slightly forward along finger drag direction + around crater rim!
        const dirBias =
          pushX !== 0 || pushZ !== 0
            ? 1.0 + THREE.MathUtils.clamp((dx * pushX + dz * pushZ) * 4.5, -0.35, 0.75)
            : 1.0;
        const ridge = Math.sin(t * Math.PI) * carveDepth * 0.46 * dirBias * em;
        sculptOffset[i] = Math.min(0.18, sculptOffset[i] + ridge);
      }
    }

    moundDirtyRef.current = true;

    // Emit fine cascading sand grains in parent's potatoRotY local coordinates!
    const lx = wx * cosRot - wz * sinRot;
    const lz = wx * sinRot + wz * cosRot;
    burstQueueRef.current.push({
      localPoint: new THREE.Vector3(lx, Math.max(0.06, worldPt.y), lz),
      localNormal: new THREE.Vector3(0, 1, 0),
      amount: 14,
    });
  };

  // Window pointer drag tracking while sculpting the 100% sand mound
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      if (!isSculptingRef.current) return;
      if (activePointerIdRef.current !== null && e.pointerId !== activePointerIdRef.current) return;

      const rect = gl.domElement.getBoundingClientRect();
      scratchNdc.set(
        ((e.clientX - rect.left) / rect.width) * 2 - 1,
        -((e.clientY - rect.top) / rect.height) * 2 + 1,
      );
      scratchRaycaster.setFromCamera(scratchNdc, camera);
      if (scratchRaycaster.ray.intersectPlane(scratchPlane, scratchHit)) {
        const delta = scratchHit.clone().sub(lastWorldPointRef.current);
        if (delta.lengthSq() > 0.0005) {
          sculptSandAtWorldPoint(scratchHit, delta);
          lastWorldPointRef.current.copy(scratchHit);
          onSandPress?.(0.006);

          if (bagged && pouchBridgeRef) {
            pouchBridgeRef.current.active = true;
            pouchBridgeRef.current.worldPoint.copy(scratchHit);
            pouchBridgeRef.current.pendingDrag.add(delta);
            pouchBridgeRef.current.holdTime += 0.04;
          }

          const now = performance.now();
          if (now - lastSculptAudioMsRef.current > 110) {
            lastSculptAudioMsRef.current = now;
            asmrAudio.setSpatialPan(scratchHit.x * 0.48);
            asmrAudio.playStretch('kinetic-sand', Math.min(1, delta.length() * 6.5));
            if (bagged) asmrAudio.playPlasticRub(0.58);
          }
        }
      }
    };

    const onUp = (e: PointerEvent) => {
      if (!isSculptingRef.current) return;
      if (activePointerIdRef.current !== null && e.pointerId !== activePointerIdRef.current) return;
      isSculptingRef.current = false;
      activePointerIdRef.current = null;
      setPackagePressed(false);
      setActivelyPlaying(false);
      onSandDragStateChange?.(false);
      if (bagged && pouchBridgeRef) {
        pouchBridgeRef.current.active = false;
        pouchBridgeRef.current.holdTime = 0;
      }
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bagged, camera, gl, potatoRotY]);

  const handleMoundPointerDown = (e: ThreeEvent<PointerEvent>) => {
    if (!active || interactionMode === 'orbit') return;
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    e.stopPropagation();

    isSculptingRef.current = true;
    activePointerIdRef.current = e.pointerId;
    lastWorldPointRef.current.copy(e.point);
    scratchPlane.constant = -Math.max(0.06, e.point.y);
    setPackagePressed(true);
    setActivelyPlaying(true);
    onSandDragStateChange?.(true);

    sculptSandAtWorldPoint(e.point);
    onSandPress?.(0.018);

    asmrAudio.setSpatialPan(e.point.x * 0.48);
    asmrAudio.playSquish('kinetic-sand', 0.62);
    if (bagged) {
      asmrAudio.playPlasticCrinkle(0.5);
      if (pouchBridgeRef) {
        pouchBridgeRef.current.active = true;
        pouchBridgeRef.current.worldPoint.copy(e.point);
        pouchBridgeRef.current.worldNormal.set(0, 1, 0);
        pouchBridgeRef.current.pulsePoint.copy(e.point);
        pouchBridgeRef.current.pulseImpulse = 0.56;
      }
    }
    asmrAudio.triggerHaptic(9);
    recordSquish(currentToyId);
  };

  // Clear immediately when switching toy or disabling sand mode;
  // when clicking 「重捏」(resetSignal increments while active & sand exists), animate smooth gather-back!
  useEffect(() => {
    const hasSand =
      primaryGrainsRef.current.length > 0 ||
      secondaryGrainsRef.current.length > 0 ||
      compactionRef.current > 0.02;
    const isReshapeReset = active && resetSignal !== prevResetRef.current && hasSand;
    prevResetRef.current = resetSignal;

    if (isReshapeReset) {
      gatherAnimRef.current = 1.0;
      burstQueueRef.current = [];
      return;
    }

    gatherAnimRef.current = 0;
    primaryGrainsRef.current = [];
    secondaryGrainsRef.current = [];
    burstQueueRef.current = [];
    moundData.sculptOffset.fill(0);
    moundDirtyRef.current = true;
    prevCompactionRenderedRef.current = -1;
    if (moundMeshLocalRef.current) moundMeshLocalRef.current.visible = false;
    if (sandPileHeightRef) sandPileHeightRef.current = 0;

    const clearMesh = (m: THREE.InstancedMesh | null, cap: number) => {
      if (!m) return;
      const c = palette[0];
      for (let i = 0; i < cap; i++) {
        m.setMatrixAt(i, zeroMat);
        m.setColorAt(i, c);
      }
      m.count = 0;
      m.instanceMatrix.needsUpdate = true;
      if (m.instanceColor) m.instanceColor.needsUpdate = true;
    };
    clearMesh(primaryMeshRef.current, maxPrimary);
    clearMesh(secondaryMeshRef.current, maxSecondary);
  }, [
    active,
    resetSignal,
    currentToyId,
    palette,
    zeroMat,
    burstQueueRef,
    compactionRef,
    maxPrimary,
    maxSecondary,
    sandPileHeightRef,
    moundData,
  ]);

  // Helper to sample live sand mound Y height at local (lx, lz) for natural grain resting!
  const sampleMoundYAtLocal = (lx: number, lz: number, compaction: number): number => {
    if (compaction < 0.02) return BAG_FLOOR_Y;
    const wx = lx * cosRot + lz * sinRot;
    const wz = -lx * sinRot + lz * cosRot;
    const halfX = BAG_INNER_HALF_X - 0.03;
    const halfZ = BAG_INNER_HALF_Z - 0.03;
    const gx = Math.round(THREE.MathUtils.clamp((wx / halfX + 1) * 0.5, 0, 1) * MOUND_SEGS);
    const gz = Math.round(THREE.MathUtils.clamp((wz / halfZ + 1) * 0.5, 0, 1) * MOUND_SEGS);
    const idx = gz * (MOUND_SEGS + 1) + gx;
    const growth = Math.pow(THREE.MathUtils.clamp(compaction, 0, 1), 0.78);
    const y = BAG_FLOOR_Y + moundData.baseDune[idx] * growth + moundData.sculptOffset[idx] * growth;
    return Math.max(BAG_FLOOR_Y, y);
  };

  useFrame((_, rawDelta) => {
    const pMesh = primaryMeshRef.current;
    const sMesh = secondaryMeshRef.current;
    const mMesh = moundMeshLocalRef.current;
    if (!active || !pMesh || !sMesh || !mMesh) return;

    const dt = Math.min(rawDelta, 0.045);
    const compaction = THREE.MathUtils.clamp(compactionRef.current, 0, 1);

    if (
      reshaping &&
      gatherAnimRef.current <= 0 &&
      (primaryGrainsRef.current.length > 0 || compaction > 0.02)
    ) {
      gatherAnimRef.current = 1.0;
    }

    const isGathering = gatherAnimRef.current > 0;
    if (isGathering) {
      gatherAnimRef.current = Math.max(0, gatherAnimRef.current - dt * 2.15);
      // Smoothly flatten any carved trenches back out as sand sweeps into the reformed solid toy
      const decay = Math.exp(-7 * dt);
      for (let i = 0; i < MOUND_COUNT; i++) {
        moundData.sculptOffset[i] *= decay;
      }
      moundDirtyRef.current = true;
    }

    // 1. Update continuous 3D Sculptable Kinetic Sand Mound mesh (grows 0% -> 100% as solid toy dissolves!)
    const moundVisible = compaction > 0.015;
    mMesh.visible = moundVisible;
    let maxMoundHeight = 0;

    if (
      moundVisible &&
      (moundDirtyRef.current || Math.abs(compaction - prevCompactionRenderedRef.current) > 0.002)
    ) {
      const posAttr = moundData.geo.attributes.position as THREE.BufferAttribute;
      const arr = posAttr.array as Float32Array;
      const growth = Math.pow(compaction, 0.78);
      const spreadScale = 0.72 + 0.28 * Math.min(1, compaction * 1.15);

      for (let i = 0; i < MOUND_COUNT; i++) {
        const i3 = i * 3;
        const bx = moundData.baseX[i] * spreadScale;
        const bz = moundData.baseZ[i] * spreadScale;
        const rawY =
          BAG_FLOOR_Y +
          moundData.baseDune[i] * growth * 1.18 +
          moundData.sculptOffset[i] * Math.min(1, compaction * 1.4);
        const y = Math.max(BAG_FLOOR_Y - 0.004, rawY);
        arr[i3] = bx;
        arr[i3 + 1] = y;
        arr[i3 + 2] = bz;
        if (y > maxMoundHeight) maxMoundHeight = y;
      }

      posAttr.needsUpdate = true;
      moundData.geo.computeVertexNormals();
      moundDirtyRef.current = false;
      prevCompactionRenderedRef.current = compaction;
    }

    // 2. Drain incoming bursts into fine sparkling Tier 1 + Tier 2 cascading sand grains
    if (burstQueueRef.current.length > 0 && !isGathering) {
      const bursts = burstQueueRef.current.splice(0, burstQueueRef.current.length);
      for (const b of bursts) {
        const pCount = Math.max(6, Math.round(b.amount * 0.55 * tierScale));
        const sCount = Math.max(10, Math.round(b.amount * 0.95 * tierScale));

        for (let i = 0; i < pCount; i++) {
          const angle = Math.random() * Math.PI * 2;
          const radialOffset = 0.04 + Math.random() * 0.26;
          const pos = b.localPoint.clone().add(
            new THREE.Vector3(
              Math.cos(angle) * radialOffset,
              0.015 + Math.random() * 0.07,
              Math.sin(angle) * radialOffset,
            ),
          );
          const spd = 0.28 + Math.random() * 0.78;
          const vel = new THREE.Vector3(
            Math.cos(angle) * spd + b.localNormal.x * 0.2,
            0.12 + Math.random() * 0.36,
            Math.sin(angle) * spd + b.localNormal.z * 0.2,
          );
          const s = 0.65 + Math.random() * 0.95;
          primaryGrainsRef.current.push({
            pos,
            vel,
            rot: new THREE.Euler(Math.random() * 6, Math.random() * 6, Math.random() * 6),
            scale: new THREE.Vector3(s, s * 0.76, s * (0.82 + Math.random() * 0.32)),
            color: palette[Math.floor(Math.random() * palette.length)],
            settled: false,
          });
        }

        for (let i = 0; i < sCount; i++) {
          const angle = Math.random() * Math.PI * 2;
          const radialOffset = 0.03 + Math.random() * 0.32;
          const pos = b.localPoint.clone().add(
            new THREE.Vector3(
              Math.cos(angle) * radialOffset,
              0.018 + Math.random() * 0.09,
              Math.sin(angle) * radialOffset,
            ),
          );
          const spd = 0.38 + Math.random() * 0.96;
          const vel = new THREE.Vector3(
            Math.cos(angle) * spd + b.localNormal.x * 0.18,
            0.14 + Math.random() * 0.4,
            Math.sin(angle) * spd + b.localNormal.z * 0.18,
          );
          const s = 0.65 + Math.random() * 0.9;
          secondaryGrainsRef.current.push({
            pos,
            vel,
            rot: new THREE.Euler(Math.random() * 6, Math.random() * 6, Math.random() * 6),
            scale: new THREE.Vector3(s, s * 0.82, s),
            color: palette[Math.floor(Math.random() * palette.length)],
            settled: false,
          });
        }
      }

      if (primaryGrainsRef.current.length > maxPrimary) {
        primaryGrainsRef.current = primaryGrainsRef.current.slice(-maxPrimary);
      }
      if (secondaryGrainsRef.current.length > maxSecondary) {
        secondaryGrainsRef.current = secondaryGrainsRef.current.slice(-maxSecondary);
      }
    }

    const stepList = (list: SandGrain[], mesh: THREE.InstancedMesh): number => {
      if (list.length === 0) {
        if (mesh.count !== 0) {
          mesh.count = 0;
          mesh.instanceMatrix.needsUpdate = true;
        }
        return 0;
      }

      let anyMoved = false;
      let maxPileY = 0;
      const gravity = -9.6;

      for (let i = 0; i < list.length; i++) {
        const g = list[i];

        if (isGathering) {
          anyMoved = true;
          g.settled = false;
          const pull = Math.min(1, dt * 7.5);
          g.pos.x += (0 - g.pos.x) * pull;
          g.pos.y += (0.24 - g.pos.y) * pull;
          g.pos.z += (0 - g.pos.z) * pull;
          const shrink = Math.max(0.01, gatherAnimRef.current);
          dummy.position.copy(g.pos);
          dummy.rotation.copy(g.rot);
          dummy.scale.copy(g.scale).multiplyScalar(shrink);
          dummy.updateMatrix();
          mesh.setMatrixAt(i, dummy.matrix);
          mesh.setColorAt(i, g.color);
          continue;
        }

        const surfaceY = sampleMoundYAtLocal(g.pos.x, g.pos.z, compaction) + 0.004;

        if (!g.settled || g.pos.y < surfaceY - 0.006 || g.pos.y > surfaceY + 0.018) {
          anyMoved = true;
          g.settled = false;
          g.vel.y += gravity * dt;
          g.pos.addScaledVector(g.vel, dt);

          if (g.pos.y <= surfaceY) {
            g.pos.y = surfaceY;
            if (Math.abs(g.vel.y) > 0.34) {
              g.vel.y = -g.vel.y * 0.1;
              g.vel.x *= 0.44;
              g.vel.z *= 0.44;
            } else {
              g.vel.y = 0;
              const drag = Math.exp(-12 * dt);
              g.vel.x *= drag;
              g.vel.z *= drag;
            }
          }

          if (bagged) {
            let wx = g.pos.x * cosRot + g.pos.z * sinRot;
            let wz = -g.pos.x * sinRot + g.pos.z * cosRot;
            if (Math.abs(wx) > BAG_INNER_HALF_X - 0.02) {
              wx = Math.sign(wx) * (BAG_INNER_HALF_X - 0.02);
              g.vel.x *= -0.18;
            }
            if (Math.abs(wz) > BAG_INNER_HALF_Z - 0.02) {
              wz = Math.sign(wz) * (BAG_INNER_HALF_Z - 0.02);
              g.vel.z *= -0.18;
            }
            g.pos.x = wx * cosRot - wz * sinRot;
            g.pos.z = wx * sinRot + wz * cosRot;

            if (surfaceFieldRef && surfaceFieldRef.current.version > 0) {
              const ceilY = Math.max(0.24, surfaceFieldRef.current.sampleDrapeY(wx, wz) - 0.018);
              if (g.pos.y > ceilY) g.pos.y = ceilY;
            }
          }

          if (Math.abs(g.pos.y - surfaceY) <= 0.008 && g.vel.lengthSq() < 0.0005) {
            g.settled = true;
          }
        }

        if (g.pos.y > maxPileY) maxPileY = g.pos.y;

        dummy.position.copy(g.pos);
        dummy.rotation.copy(g.rot);
        dummy.scale.copy(g.scale);
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
        mesh.setColorAt(i, g.color);
      }

      if (mesh.count !== list.length || anyMoved) {
        mesh.count = list.length;
        mesh.instanceMatrix.needsUpdate = true;
        if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
      }
      return maxPileY;
    };

    const h1 = stepList(primaryGrainsRef.current, pMesh);
    const h2 = stepList(secondaryGrainsRef.current, sMesh);

    if (isGathering && gatherAnimRef.current <= 0.01) {
      primaryGrainsRef.current = [];
      secondaryGrainsRef.current = [];
      pMesh.count = 0;
      sMesh.count = 0;
      pMesh.instanceMatrix.needsUpdate = true;
      sMesh.instanceMatrix.needsUpdate = true;
      moundData.sculptOffset.fill(0);
      moundDirtyRef.current = true;
      if (sandPileHeightRef) sandPileHeightRef.current = 0;
    } else if (sandPileHeightRef) {
      sandPileHeightRef.current = Math.max(maxMoundHeight, h1, h2);
    }
  });

  return (
    <group name="KineticSandLayer">
      {/* Continuous 3D Sculptable Fine Kinetic Sand Mound (aligned flush inside square plastic bag!) */}
      <mesh
        ref={moundMeshLocalRef}
        name="KineticSandMound"
        geometry={moundData.geo}
        material={sandMaterial}
        rotation={[0, -potatoRotY, 0]}
        visible={false}
        castShadow
        receiveShadow
        renderOrder={4}
        onPointerDown={handleMoundPointerDown}
      />

      {/* Tier 1: Fine angular sand grains cascading over mound slopes */}
      <instancedMesh
        ref={primaryMeshRef}
        args={[primaryGeo, undefined, maxPrimary]}
        count={0}
        frustumCulled={false}
        raycast={() => null}
        renderOrder={5}
      >
        <meshStandardMaterial color="#FFFFFF" roughness={0.94} metalness={0.02} />
      </instancedMesh>

      {/* Tier 2: Ultra-fine sparkling quartz micro-grit */}
      <instancedMesh
        ref={secondaryMeshRef}
        args={[secondaryGeo, undefined, maxSecondary]}
        count={0}
        frustumCulled={false}
        raycast={() => null}
        renderOrder={5}
      >
        <meshStandardMaterial color="#FFFFFF" roughness={0.86} metalness={0.06} />
      </instancedMesh>
    </group>
  );
};
