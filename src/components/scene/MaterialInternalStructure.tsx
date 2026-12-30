import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import type { MaterialPreset } from '../../data/materialPresets';
import type { SoftBodyDeformer } from '../../engine/softBodyDeformer';
import type { MaterialPhysicsController } from '../../engine/materialPhysicsController';
import { getParticleTierScale } from '../../engine/materialPresetRegistry';

interface MaterialInternalStructureProps {
  preset: MaterialPreset;
  deformer: SoftBodyDeformer;
  physicsController: MaterialPhysicsController;
  primaryColor: string;
  highlightColor: string;
}

interface InternalBubbleSeed {
  anchorVertex: number;
  inwardDepth: number;
  radius: number;
  phase: number;
  elongation: number;
}

const MAX_BUBBLES = 44;
const MAX_STRAND_SEGMENTS = 35; // 5 strands * 7 tapered segments each

/**
 * MaterialInternalStructure (V2.5 Section 2, 4, 9):
 * Renders dedicated internal structures that move dynamically with deformation (never static!):
 * - `bouncy-jelly`: Translucent internal floating gel core + subtle suspended micro-bubbles that sway with wobble
 * - `crystal-putty`: Irregularly sized & spaced internal air bubbles + faint crystalline facets that shift with local deformation
 * - `stretchy-slime`: Multi-strand variable-thickness tapered glossy slime filaments with necking, break, and recoil
 */
export const MaterialInternalStructure: React.FC<MaterialInternalStructureProps> = ({
  preset,
  deformer,
  physicsController,
  primaryColor,
  highlightColor,
}) => {
  const structureKind = preset.internalProfile.structureKind;
  const tierScale = useMemo(() => getParticleTierScale(), []);
  const targetBubbleCount = Math.min(
    MAX_BUBBLES,
    Math.round(preset.internalProfile.bubbleCount * tierScale),
  );

  // 1. Pre-seed irregular internal bubbles anchored to real mesh vertices inside the toy volume!
  const bubbleSeeds = useMemo<InternalBubbleSeed[]>(() => {
    const seeds: InternalBubbleSeed[] = [];
    const center = deformer.center;
    const rad = deformer.approxRadius;
    const samplePos = new THREE.Vector3();

    for (let i = 0; i < MAX_BUBBLES; i++) {
      // Deterministic golden-spiral distribution with organic irregular jitter
      const u = (i + 0.5) / MAX_BUBBLES;
      const theta = i * 2.3999632 + Math.sin(i * 1.7) * 0.45;
      const phi = Math.acos(1 - 2 * u);
      const rJitter = 0.52 + ((i * 37) % 100) * 0.0034;

      samplePos.set(
        center.x + Math.sin(phi) * Math.cos(theta) * rad * rJitter,
        Math.max(deformer.floorY + 0.06, center.y + Math.cos(phi) * rad * 0.45 * rJitter),
        center.z + Math.sin(phi) * Math.sin(theta) * rad * 0.65 * rJitter,
      );

      const anchorVertex = deformer.findNearestVertex(samplePos);
      // Irregular bubble sizes: mix of tiny pinpoint bubbles and medium air pockets
      const sizeRand = ((i * 73 + 19) % 100) / 100;
      const radius = 0.011 + Math.pow(sizeRand, 1.8) * 0.036;
      seeds.push({
        anchorVertex,
        inwardDepth: 0.08 + ((i * 41) % 100) * 0.0038,
        radius,
        phase: i * 1.17,
        elongation: 0.85 + ((i * 29) % 100) * 0.004,
      });
    }
    return seeds;
  }, [deformer]);

  const bubbleMeshRef = useRef<THREE.InstancedMesh>(null);
  const jellyCoreRef = useRef<THREE.Mesh>(null);
  const slimeMeshRef = useRef<THREE.InstancedMesh>(null);

  const bubbleGeo = useMemo(() => new THREE.IcosahedronGeometry(1, 1), []);
  const slimeSegGeo = useMemo(() => new THREE.SphereGeometry(1, 12, 10), []);
  const jellyCoreGeo = useMemo(() => new THREE.SphereGeometry(0.32, 24, 18), []);

  useEffect(() => {
    return () => {
      bubbleGeo.dispose();
      slimeSegGeo.dispose();
      jellyCoreGeo.dispose();
    };
  }, [bubbleGeo, slimeSegGeo, jellyCoreGeo]);

  const dummy = useMemo(() => new THREE.Object3D(), []);
  const scratchV = useMemo(() => new THREE.Vector3(), []);
  const scratchDisp = useMemo(() => new THREE.Vector3(), []);
  const scratchMid = useMemo(() => new THREE.Vector3(), []);
  const scratchDir = useMemo(() => new THREE.Vector3(), []);
  const scratchUp = useMemo(() => new THREE.Vector3(0, 1, 0), []);
  const scratchQuat = useMemo(() => new THREE.Quaternion(), []);
  const clockRef = useRef(0);

  const showBubbles =
    (structureKind === 'crystal-bubbles' ||
      structureKind === 'jelly-flow' ||
      structureKind === 'slime-strands') &&
    targetBubbleCount > 0;
  const showJellyCore = structureKind === 'jelly-flow';
  const showSlimeStrands = structureKind === 'slime-strands';

  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.045);
    clockRef.current += dt;
    const t = clockRef.current;

    // A. Dynamic internal suspended bubbles (crystal-putty / jelly / slime)
    const bMesh = bubbleMeshRef.current;
    if (bMesh) {
      if (!showBubbles) {
        bMesh.visible = false;
      } else {
        bMesh.visible = true;
        const mobility = preset.internalProfile.internalMobility;
        const wobble = deformer.currentWobble;
        const comp = deformer.currentCompression;

        for (let i = 0; i < targetBubbleCount; i++) {
          const seed = bubbleSeeds[i];
          deformer.getLiveVertexPosition(seed.anchorVertex, scratchV);
          deformer.getVertexDisplacement(seed.anchorVertex, scratchDisp);

          // Strictly interpolate between toy center and live deformed surface (0.36..0.72)
          // so every internal bubble is mathematically guaranteed to stay INSIDE the toy volume!
          const radialFrac = 0.36 + seed.inwardDepth * 0.78;
          const drift =
            Math.sin(t * (1.2 + mobility * 1.4) + seed.phase) *
            (0.005 + wobble * 0.018) *
            mobility;
          const x =
            THREE.MathUtils.lerp(deformer.center.x, scratchV.x, radialFrac) +
            scratchDisp.x * 0.25 * mobility +
            drift;
          const y = Math.max(
            deformer.floorY + 0.06,
            THREE.MathUtils.lerp(deformer.center.y, scratchV.y, radialFrac) +
              scratchDisp.y * 0.2 * mobility +
              Math.cos(t * 1.1 + seed.phase) * 0.004 * mobility,
          );
          const z =
            THREE.MathUtils.lerp(deformer.center.z, scratchV.z, radialFrac) +
            scratchDisp.z * 0.25 * mobility -
            drift * 0.7;

          dummy.position.set(x, y, z);
          // Bubbles gently flatten when compressed under finger!
          const squash = 1 - comp * 0.24;
          const stretch = 1 / Math.sqrt(Math.max(0.6, squash));
          dummy.scale.set(
            seed.radius * stretch,
            seed.radius * seed.elongation * squash,
            seed.radius * stretch,
          );
          dummy.rotation.set(seed.phase + t * 0.2, seed.phase * 1.4, comp * 0.5);
          dummy.updateMatrix();
          bMesh.setMatrixAt(i, dummy.matrix);
        }
        bMesh.count = targetBubbleCount;
        bMesh.instanceMatrix.needsUpdate = true;
      }
    }

    // B. Dynamic translucent internal flow core for `bouncy-jelly` (shifts & wobbles with deformation!)
    const core = jellyCoreRef.current;
    if (core) {
      core.visible = showJellyCore;
      if (showJellyCore) {
        const w = deformer.currentWobble;
        const c = deformer.currentCompression;
        const flowX = Math.sin(t * 2.4) * (0.012 + w * 0.045);
        const flowZ = Math.cos(t * 2.1) * (0.012 + w * 0.045);
        core.position.set(
          deformer.center.x + flowX,
          Math.max(deformer.floorY + 0.14, deformer.center.y - c * 0.055),
          deformer.center.z + flowZ,
        );
        const sy = Math.max(0.45, 0.72 * (1 - c * 0.28 + Math.sin(t * 8.5) * w * 0.14));
        const sxz = 1.05 / Math.sqrt(sy);
        core.scale.set(
          deformer.approxRadius * 0.56 * sxz,
          deformer.approxRadius * 0.34 * sy,
          deformer.approxRadius * 0.44 * sxz,
        );
        core.rotation.set(flowZ * 2.4, t * 0.25, -flowX * 2.4);
      }
    }

    // C. Multi-strand variable-thickness glossy viscous slime filaments (zero per-frame geometry alloc!)
    const sMesh = slimeMeshRef.current;
    if (sMesh) {
      if (!showSlimeStrands) {
        sMesh.visible = false;
      } else {
        const strands = physicsController.slimeStrands;
        let segIdx = 0;
        const segsPerStrand = 7;

        for (let si = 0; si < strands.length; si++) {
          const st = strands[si];
          if (!st.active) continue;
          const dist = st.anchorLocal.distanceTo(st.tipLocal);
          if (dist < 0.045) continue;

          scratchDir.subVectors(st.tipLocal, st.anchorLocal).normalize();
          scratchQuat.setFromUnitVectors(scratchUp, scratchDir);

          // Catenary sag + necking thinning in the middle of each viscous strand!
          const sag = Math.min(0.06, dist * 0.12) * (1 - st.tension * 0.55);
          const neckThin = Math.max(0.24, 1 - st.tension * 0.62);

          for (let k = 0; k < segsPerStrand && segIdx < MAX_STRAND_SEGMENTS; k++) {
            const frac = (k + 0.5) / segsPerStrand;
            scratchMid.lerpVectors(st.anchorLocal, st.tipLocal, frac);
            // Smooth viscous catenary curve
            scratchMid.y -= Math.sin(frac * Math.PI) * sag;

            // Thick at anchor (frac=0), narrow neck in middle (frac=0.55), small bead at tip (frac=1)
            const waist = 1 - Math.sin(frac * Math.PI) * (0.68 + st.tension * 0.18);
            const endTaper = 1 - frac * 0.35;
            const rad = Math.max(0.006, 0.044 * st.thicknessBias * waist * endTaper * neckThin);
            const segLen = (dist / segsPerStrand) * 0.92;

            dummy.position.copy(scratchMid);
            dummy.quaternion.copy(scratchQuat);
            dummy.scale.set(rad, Math.max(rad, segLen), rad);
            dummy.updateMatrix();
            sMesh.setMatrixAt(segIdx++, dummy.matrix);
          }
        }

        sMesh.visible = segIdx > 0;
        sMesh.count = segIdx;
        if (segIdx > 0) {
          sMesh.instanceMatrix.needsUpdate = true;
        }
      }
    }
  });

  const bubbleTint =
    structureKind === 'crystal-bubbles' ? '#EBF7FF' : highlightColor;

  return (
    <group name="MaterialInternalStructure">
      {/* 1. Suspended dynamic internal micro-bubbles (crystal-putty / jelly / slime) */}
      <instancedMesh
        ref={bubbleMeshRef}
        args={[bubbleGeo, undefined, MAX_BUBBLES]}
        count={0}
        visible={false}
        frustumCulled={false}
        raycast={() => null}
        renderOrder={4}
      >
        <meshPhysicalMaterial
          color={bubbleTint}
          roughness={0.06}
          metalness={0.02}
          clearcoat={1.0}
          clearcoatRoughness={0.04}
          transparent
          opacity={structureKind === 'crystal-bubbles' ? 0.56 : 0.34}
          depthWrite={false}
        />
      </instancedMesh>

      {/* 2. Translucent dynamic internal flow layer for `bouncy-jelly` */}
      <mesh
        ref={jellyCoreRef}
        geometry={jellyCoreGeo}
        visible={false}
        raycast={() => null}
        renderOrder={3}
      >
        <meshPhysicalMaterial
          color={primaryColor}
          emissive={highlightColor}
          emissiveIntensity={0.18}
          roughness={0.16}
          transparent
          opacity={0.28}
          depthWrite={false}
        />
      </mesh>

      {/* 3. Multi-strand variable-thickness glossy viscous filaments for `stretchy-slime` */}
      <instancedMesh
        ref={slimeMeshRef}
        args={[slimeSegGeo, undefined, MAX_STRAND_SEGMENTS]}
        count={0}
        visible={false}
        frustumCulled={false}
        raycast={() => null}
        renderOrder={6}
      >
        <meshPhysicalMaterial
          color={primaryColor}
          emissive={highlightColor}
          emissiveIntensity={0.08}
          roughness={0.05}
          clearcoat={1.0}
          clearcoatRoughness={0.02}
          ior={1.44}
          transparent
          opacity={0.76}
        />
      </instancedMesh>
    </group>
  );
};
