import React, { useEffect, useMemo, useRef } from 'react';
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
import {
  SurpriseBurstRequest,
  SurpriseParticleSystem,
  ToyKawaiiFace,
  WarmButterPatAccent,
} from './TactileSurprises';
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

  const toyDef = TOY_MAP[toyId];

  const geometry = useMemo(() => createToyGeometry(toyId), [toyId]);
  const textures = useMemo(() => createMicroSurfaceTextures(toyId), [toyId]);
  const deformer = useMemo(() => new SoftBodyDeformer(geometry, 0.0), [geometry]);

  const burstQueueRef = useRef<SurpriseBurstRequest[]>([]);
  const burstSeqRef = useRef(1);
  const lastSurpriseTimeRef = useRef(0);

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
  }, [camera, deformer, gl, onToyDragStateChange, physics, scratchIntersect, scratchNdc, scratchRaycaster, toyDef.materialKind, toyId]);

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

    // Peach jelly flicks sparkling dewdrops on snappy taps!
    if (toyId === 'peach-jelly') {
      emitMaterialSurprise(localPoint, localNormal, 0.85, 220);
    }
  };

  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const mesh = meshRef.current;
    const group = groupRef.current;
    if (!mesh || !group) return;

    if (Math.abs(entranceScaleRef.current - 1) > 0.001) {
      entranceScaleRef.current += (1 - entranceScaleRef.current) * Math.min(1, dt * 11);
      group.scale.setScalar(entranceScaleRef.current);
    }

    if (isHoldingRef.current) {
      holdTimeRef.current += dt;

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
      {toyId === 'purple-yam-cream' && <CreamPearlAccents deformer={deformer} />}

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
const CreamPearlAccents: React.FC<{ deformer: SoftBodyDeformer }> = ({ deformer }) => {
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

  const anchorIndices = useMemo(
    () => pearlSpecs.map((p) => deformer.findNearestVertex(p.pos)),
    [deformer, pearlSpecs],
  );
  const meshRefs = useRef<Array<THREE.Mesh | null>>([]);
  const livePos = useMemo(() => new THREE.Vector3(), []);
  const liveNorm = useMemo(() => new THREE.Vector3(), []);

  useFrame(() => {
    for (let i = 0; i < pearlSpecs.length; i++) {
      const m = meshRefs.current[i];
      if (!m) continue;
      deformer.getLiveVertexPosition(anchorIndices[i], livePos);
      deformer.getLiveVertexNormal(anchorIndices[i], liveNorm);
      m.position.copy(livePos).addScaledVector(liveNorm, pearlSpecs[i].r * 0.55);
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
