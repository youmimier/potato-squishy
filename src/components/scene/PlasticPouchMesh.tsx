import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { SoftBodyDeformer } from '../../engine/softBodyDeformer';
import {
  createPlasticPouchGeometry,
  createPlasticPouchTextures,
} from '../../engine/plasticPouchGeometry';
import { useGameStore } from '../../store/useGameStore';
import type { ToyPhysicsParams } from '../../types/toy';

export interface PouchTouchBridge {
  active: boolean;
  worldPoint: THREE.Vector3;
  worldNormal: THREE.Vector3;
  pendingDrag: THREE.Vector3;
  holdTime: number;
  pulseImpulse: number;
  pulsePoint: THREE.Vector3;
}

export function createPouchTouchBridge(): PouchTouchBridge {
  return {
    active: false,
    worldPoint: new THREE.Vector3(0, 0.7, 0),
    worldNormal: new THREE.Vector3(0, 1, 0),
    pendingDrag: new THREE.Vector3(),
    holdTime: 0,
    pulseImpulse: 0,
    pulsePoint: new THREE.Vector3(0, 0.7, 0),
  };
}

interface PlasticPouchMeshProps {
  visible: boolean;
  bridgeRef: React.MutableRefObject<PouchTouchBridge>;
}

const POUCH_PHYSICS: ToyPhysicsParams = {
  softness: 0.78,
  elasticity: 0.72,
  viscosity: 0.24,
  resistance: 0.22,
  recovery: 0.76,
  friction: 0.28,
  brittleness: 0,
};

/**
 * Independent 3D Soft Clear Square Heat-Sealed Plastic Pouch (正方形透明软塑料袋).
 *
 * Runs its OWN independent SoftBodyDeformer with:
 * - Immediate crisp fingertip denting & radial film ripples on touch
 * - Delayed viscous drag-follow (lagged film pull) over the sweet potato underneath!
 * - Ribbed heat-seal perimeter flanges, organic folded corners, and grazing-angle specular reflections!
 */
export const PlasticPouchMesh: React.FC<PlasticPouchMeshProps> = ({
  visible,
  bridgeRef,
}) => {
  const meshRef = useRef<THREE.Mesh>(null);
  const resetSignal = useGameStore((s) => s.resetSignal);

  const geometry = useMemo(() => createPlasticPouchGeometry(1.48), []);
  const textures = useMemo(() => createPlasticPouchTextures(), []);
  // Independent thin-film soft-body deformer (strict floor above desk, never blocks inner raycasts!)
  const bagDeformer = useMemo(
    () => new SoftBodyDeformer(geometry, 0.008, { maxAllowedIndent: 0.22 }),
    [geometry],
  );

  // Delayed drag-follow state so the plastic film visibly lags & glides over the sweet potato!
  const laggedDragRef = useRef(new THREE.Vector3());
  const localPtScratch = useMemo(() => new THREE.Vector3(), []);
  const localNormScratch = useMemo(() => new THREE.Vector3(0, 1, 0), []);
  const localDragScratch = useMemo(() => new THREE.Vector3(), []);

  useEffect(() => {
    return () => {
      geometry.dispose();
      textures.map.dispose();
      textures.normalMap.dispose();
      textures.roughnessMap.dispose();
      textures.alphaMap.dispose();
    };
  }, [geometry, textures]);

  useEffect(() => {
    bagDeformer.reset(false);
    laggedDragRef.current.set(0, 0, 0);
  }, [bagDeformer, resetSignal, visible]);

  useFrame((_, rawDelta) => {
    if (!visible) return;
    const dt = Math.min(rawDelta, 0.045);
    const b = bridgeRef.current;

    // 1. Instant crinkle impulse when finger taps potato, cracks crust, or crunches a trapped shard!
    if (b.pulseImpulse > 0.001) {
      localPtScratch.copy(b.pulsePoint);
      localNormScratch.set(0, 1, 0);
      bagDeformer.applyTapImpulse(localPtScratch, localNormScratch, b.pulseImpulse * 0.9, POUCH_PHYSICS);
      b.pulseImpulse = 0;
    }

    // 2. Sustained finger press + delayed viscous film follow on drag!
    if (b.active) {
      // Smoothly lag incoming finger drag so the plastic film trails & wrinkles organically over the inner toy
      laggedDragRef.current.lerp(b.pendingDrag, Math.min(1, dt * 11));
      b.pendingDrag.multiplyScalar(Math.exp(-16 * dt));

      localPtScratch.copy(b.worldPoint);
      localPtScratch.y = Math.max(0.24, localPtScratch.y + 0.04);
      localNormScratch.copy(b.worldNormal).normalize();
      localDragScratch.copy(laggedDragRef.current).multiplyScalar(1.35);

      bagDeformer.applyPressAndDrag(
        localPtScratch,
        localNormScratch,
        localDragScratch,
        b.holdTime,
        POUCH_PHYSICS,
        dt,
      );
    } else {
      laggedDragRef.current.multiplyScalar(Math.exp(-10 * dt));
    }

    bagDeformer.step(dt, POUCH_PHYSICS, b.active);
  });

  if (!visible) return null;

  return (
    <mesh
      ref={meshRef}
      geometry={geometry}
      raycast={() => null}
      renderOrder={12}
    >
      <meshPhysicalMaterial
        map={textures.map}
        alphaMap={textures.alphaMap}
        normalMap={textures.normalMap}
        normalScale={new THREE.Vector2(1.15, 1.15)}
        roughnessMap={textures.roughnessMap}
        roughness={0.48}
        metalness={0.04}
        clearcoat={1.0}
        clearcoatRoughness={0.04}
        reflectivity={1.0}
        envMapIntensity={2.15}
        transparent
        opacity={0.96}
        depthWrite={false}
        side={THREE.DoubleSide}
      />
    </mesh>
  );
};
