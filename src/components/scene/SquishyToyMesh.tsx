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

  // Build unique high-density 3D geometry + micro-surface textures + soft-body deformer per toy
  const geometry = useMemo(() => createToyGeometry(toyId), [toyId]);
  const textures = useMemo(() => createMicroSurfaceTextures(toyId), [toyId]);
  const deformer = useMemo(() => new SoftBodyDeformer(geometry, 0.0), [geometry]);

  // Cleanup GPU resources on toy switch
  useEffect(() => {
    return () => {
      geometry.dispose();
      textures.bumpMap.dispose();
      textures.roughnessMap.dispose();
    };
  }, [geometry, textures]);

  // Entrance bounce animation on mount / toy switch / restore
  const entranceScaleRef = useRef(0.86);
  useEffect(() => {
    entranceScaleRef.current = 0.84;
    deformer.reset(true);
  }, [deformer, resetSignal]);

  // Soft juicy pop when crispy shell shatters off the honey core!
  useEffect(() => {
    if (shatterPopCount > 0) {
      deformer.applyGlobalWobble(new THREE.Vector3(0, 1, 0), 2.1);
    }
  }, [shatterPopCount, deformer]);

  // Pointer interaction state (refs for zero re-renders during 60fps squishing)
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

  // Reusable scratch objects (zero per-frame GC allocation)
  const scratchRaycaster = useMemo(() => new THREE.Raycaster(), []);
  const scratchNdc = useMemo(() => new THREE.Vector2(), []);
  const scratchIntersect = useMemo(() => new THREE.Vector3(), []);
  const scratchLocalDelta = useMemo(() => new THREE.Vector3(), []);
  const scratchInvMatrix = useMemo(() => new THREE.Matrix4(), []);
  const scratchCamDir = useMemo(() => new THREE.Vector3(), []);

  // Ensure pointer release always works even if finger leaves the mesh or canvas
  useEffect(() => {
    const finishDrag = () => {
      if (!isHoldingRef.current) return;
      isHoldingRef.current = false;
      activePointerIdRef.current = null;
      pendingDragDeltaWorldRef.current.set(0, 0, 0);
      onToyDragStateChange(false);

      const releaseEnergy = deformer.applyReleaseBounce(physics);
      const soundMat = toyId === 'crispy-sweet-potato' ? 'soft-dough' : toyDef.materialKind;
      asmrAudio.playRelease(soundMat, Math.max(0.22, releaseEnergy));
    };

    const handleWindowPointerMove = (ev: PointerEvent) => {
      if (!isHoldingRef.current) return;
      if (activePointerIdRef.current !== null && ev.pointerId !== activePointerIdRef.current) return;

      const canvas = gl.domElement;
      const rect = canvas.getBoundingClientRect();
      scratchNdc.set(
        ((ev.clientX - rect.left) / rect.width) * 2 - 1,
        -((ev.clientY - rect.top) / rect.height) * 2 + 1,
      );

      scratchRaycaster.setFromCamera(scratchNdc, camera);
      if (scratchRaycaster.ray.intersectPlane(dragPlaneRef.current, scratchIntersect)) {
        const delta = scratchIntersect.clone().sub(lastWorldDragPointRef.current);
        // Clamp extreme single-frame jumps on touch resume
        if (delta.length() < 1.2) {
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
    // Only single-finger / left-click squishes; allow multi-touch pinch zoom to pass to OrbitControls
    if (e.button !== 0 && e.pointerType === 'mouse') return;

    e.stopPropagation();
    markInteracted();

    const mesh = meshRef.current;
    if (!mesh) return;

    isHoldingRef.current = true;
    activePointerIdRef.current = e.pointerId;
    holdTimeRef.current = 0;
    onToyDragStateChange(true);

    // Convert exact world raycast point & normal into mesh local coordinates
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

    // Camera-facing drag plane anchored at the exact touch point for intuitive stretching
    camera.getWorldDirection(scratchCamDir);
    dragPlaneRef.current.setFromNormalAndCoplanarPoint(scratchCamDir.negate(), e.point);
    lastWorldDragPointRef.current.copy(e.point);
    pendingDragDeltaWorldRef.current.set(0, 0, 0);

    // Immediate crisp poke impulse + ASMR squish feedback
    const energy = deformer.applyTapImpulse(localPoint, localNormal, 0.72, physics);
    const soundMat = toyId === 'crispy-sweet-potato' ? 'soft-dough' : toyDef.materialKind;
    asmrAudio.playSquish(soundMat, Math.max(0.42, energy + 0.32));
    recordSquish(toyId);
  };

  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const mesh = meshRef.current;
    const group = groupRef.current;
    if (!mesh || !group) return;

    // Smooth soft entrance scale spring
    if (Math.abs(entranceScaleRef.current - 1) > 0.001) {
      entranceScaleRef.current += (1 - entranceScaleRef.current) * Math.min(1, dt * 11);
      group.scale.setScalar(entranceScaleRef.current);
    }

    if (isHoldingRef.current) {
      holdTimeRef.current += dt;

      // Convert accumulated world drag delta into mesh local space
      scratchLocalDelta.copy(pendingDragDeltaWorldRef.current);
      if (scratchLocalDelta.lengthSq() > 1e-8) {
        scratchInvMatrix.copy(mesh.matrixWorld).invert();
        scratchLocalDelta.transformDirection(scratchInvMatrix).multiplyScalar(
          pendingDragDeltaWorldRef.current.length(),
        );
        // Shift local focus gently along the drag so kneading travels across the surface!
        localHitPointRef.current.addScaledVector(scratchLocalDelta, 0.32);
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

      // Dynamic velocity-mapped stretching & deep-squeeze ASMR triggers
      const now = performance.now();
      const soundMat = toyId === 'crispy-sweet-potato' ? 'soft-dough' : toyDef.materialKind;
      if (stretchEnergy > 0.09 && now - lastAudioTimeRef.current > 125) {
        asmrAudio.playStretch(soundMat, Math.min(1, stretchEnergy * 2.2));
        lastAudioTimeRef.current = now;
      } else if (
        holdTimeRef.current > 0.24 &&
        holdTimeRef.current < 0.7 &&
        indentEnergy > 0.06 &&
        now - lastAudioTimeRef.current > 240
      ) {
        asmrAudio.playSquish(soundMat, 0.48);
        lastAudioTimeRef.current = now;
      }
    }

    // Advance soft-body spring-damper physics
    const activeEnergy = deformer.step(dt, physics, isHoldingRef.current);

    // Subtle cozy breathing motion only when resting untouched
    if (!isHoldingRef.current && activeEnergy < 0.02) {
      idleClockRef.current += dt;
      const breath = Math.sin(idleClockRef.current * 1.9) * 0.012;
      group.scale.set(
        entranceScaleRef.current * (1 + breath * 0.4),
        entranceScaleRef.current * (1 - breath * 0.55),
        entranceScaleRef.current * (1 + breath * 0.4),
      );
    }
  });

  // Per-toy bespoke physical material configuration
  const materialProps = useMemo(() => {
    if (toyId === 'roasted-sweet-potato') {
      return {
        vertexColors: true,
        roughness: 0.72,
        metalness: 0.0,
        bumpMap: textures.bumpMap,
        bumpScale: 0.024,
        roughnessMap: textures.roughnessMap,
        clearcoat: 0.18,
        clearcoatRoughness: 0.42,
        sheen: 0.48,
        sheenRoughness: 0.75,
        sheenColor: new THREE.Color('#F5CFA0'),
      };
    }

    if (toyId === 'crispy-sweet-potato') {
      // Exposed glossy honey-sweet soft core underneath the caramel wax shell
      return {
        vertexColors: true,
        roughness: 0.24,
        metalness: 0.0,
        bumpMap: textures.bumpMap,
        bumpScale: 0.012,
        roughnessMap: textures.roughnessMap,
        clearcoat: 0.88,
        clearcoatRoughness: 0.14,
        sheen: 0.42,
        sheenRoughness: 0.45,
        sheenColor: new THREE.Color('#FFF0B8'),
      };
    }

    if (toyId === 'purple-yam-cream') {
      // Fluffy velvety piped buttercream & taro mousse
      return {
        vertexColors: true,
        roughness: 0.42,
        metalness: 0.0,
        bumpMap: textures.bumpMap,
        bumpScale: 0.014,
        roughnessMap: textures.roughnessMap,
        clearcoat: 0.24,
        clearcoatRoughness: 0.36,
        sheen: 0.78,
        sheenRoughness: 0.55,
        sheenColor: new THREE.Color('#FFF6F0'),
      };
    }

    // Peach Jelly: crystal-translucent juicy glossy jelly!
    return {
      vertexColors: true,
      roughness: 0.07,
      metalness: 0.0,
      bumpMap: textures.bumpMap,
      bumpScale: 0.008,
      transmission: 0.54,
      thickness: 1.5,
      ior: 1.38,
      attenuationColor: new THREE.Color('#FF9CA6'),
      attenuationDistance: 1.85,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      sheen: 0.22,
      sheenColor: new THREE.Color('#FFF2F2'),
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

      {/* Boutique miniature accent details that ride along dynamically with soft-body deformation */}
      {toyId === 'peach-jelly' && <PeachLeafAccent deformer={deformer} />}
      {toyId === 'purple-yam-cream' && <CreamPearlAccents deformer={deformer} />}
    </group>
  );
};

/**
 * Two cute translucent mint-green jelly leaves nestled at the peach crown,
 * dynamically bobbing and tilting with the peach's soft-body jiggle!
 */
const PeachLeafAccent: React.FC<{ deformer: SoftBodyDeformer }> = ({ deformer }) => {
  const leafGroupRef = useRef<THREE.Group>(null);
  const basePos = useMemo(() => new THREE.Vector3(0.04, 1.82, -0.06), []);
  const anchorIdx = useMemo(() => deformer.findNearestVertex(basePos), [deformer, basePos]);
  const dispScratch = useMemo(() => new THREE.Vector3(), []);

  useFrame(() => {
    if (!leafGroupRef.current) return;
    deformer.getVertexDisplacement(anchorIdx, dispScratch);
    leafGroupRef.current.position.set(
      basePos.x + dispScratch.x,
      basePos.y + dispScratch.y,
      basePos.z + dispScratch.z,
    );
    leafGroupRef.current.rotation.set(
      0.15 + dispScratch.z * 0.9,
      0.4,
      -0.1 - dispScratch.x * 0.9,
    );
  });

  return (
    <group ref={leafGroupRef} position={[basePos.x, basePos.y, basePos.z]} rotation={[0.15, 0.4, -0.1]}>
      <mesh position={[0.16, 0.02, 0.05]} rotation={[0.35, 0.2, -0.55]} scale={[0.24, 0.06, 0.13]} castShadow>
        <sphereGeometry args={[1, 20, 14]} />
        <meshPhysicalMaterial
          color="#96CF9B"
          roughness={0.14}
          clearcoat={0.9}
          transmission={0.35}
          thickness={0.4}
        />
      </mesh>
      <mesh position={[-0.14, 0.0, -0.02]} rotation={[0.2, -0.4, 0.62]} scale={[0.18, 0.05, 0.1]} castShadow>
        <sphereGeometry args={[1, 20, 14]} />
        <meshPhysicalMaterial
          color="#A9DBA4"
          roughness={0.16}
          clearcoat={0.85}
          transmission={0.35}
          thickness={0.4}
        />
      </mesh>
    </group>
  );
};

/**
 * Tiny dainty pearl-sugar accents tucked into the purple yam cream swirl,
 * sinking & rebounding right along with the cream!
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
  const dispScratch = useMemo(() => new THREE.Vector3(), []);

  useFrame(() => {
    for (let i = 0; i < pearlSpecs.length; i++) {
      const m = meshRefs.current[i];
      if (!m) continue;
      deformer.getVertexDisplacement(anchorIndices[i], dispScratch);
      m.position.set(
        pearlSpecs[i].pos.x + dispScratch.x,
        pearlSpecs[i].pos.y + dispScratch.y,
        pearlSpecs[i].pos.z + dispScratch.z,
      );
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
            roughness={0.18}
            metalness={0.12}
            clearcoat={0.9}
          />
        </mesh>
      ))}
    </group>
  );
};
