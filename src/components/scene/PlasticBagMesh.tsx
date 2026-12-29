import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import {
  PlasticBagDeformer,
  SweetPotatoSurfaceField,
  createPlasticFilmMaps,
} from '../../engine/plasticBagEngine';
import { useGameStore } from '../../store/useGameStore';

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
    worldPoint: new THREE.Vector3(0, 0.5, 0),
    worldNormal: new THREE.Vector3(0, 1, 0),
    pendingDrag: new THREE.Vector3(),
    holdTime: 0,
    pulseImpulse: 0,
    pulsePoint: new THREE.Vector3(0, 0.5, 0),
  };
}

interface PlasticBagMeshProps {
  visible: boolean;
  bridgeRef: React.MutableRefObject<PouchTouchBridge>;
  surfaceFieldRef: React.MutableRefObject<SweetPotatoSurfaceField>;
}

/**
 * Independent 3D Soft Transparent Plastic Bag (`PlasticBagMesh`).
 *
 * - Reads the inner SweetPotatoMesh's LIVE deformed surface heightfield every frame
 * - Truly drapes over the irregular sweet potato silhouette (no floating square outline!)
 * - Renders authentic thin-film Fresnel reflections (IOR 1.48), non-repeating tension/slack/corner
 *   wrinkles, and subtle milky heat-sealed borders
 * - Responds to finger press & drag with independent spring-damper delay and strict anti-clipping!
 */
export const PlasticBagMesh: React.FC<PlasticBagMeshProps> = ({
  visible,
  bridgeRef,
  surfaceFieldRef,
}) => {
  const resetSignal = useGameStore((s) => s.resetSignal);

  const bagDeformer = useMemo(() => new PlasticBagDeformer(), []);
  const filmMaps = useMemo(() => createPlasticFilmMaps(), []);

  // Custom Physical Thin-Film Material (IOR 1.48 polyethylene/OPP film, ZERO milky diffuse haze!)
  // Uses near-black diffuse base so ONLY pure physical specular/clearcoat reflections & Fresnel
  // rim glints contribute brightness — just like crystal-clear thin plastic wrapping!
  const filmMaterial = useMemo(() => {
    const mat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#0E1012'),
      normalMap: filmMaps.normalMap,
      normalScale: new THREE.Vector2(1.05, 1.05),
      roughnessMap: filmMaps.roughnessMap,
      roughness: 0.16,
      metalness: 0.0,
      ior: 1.48,
      reflectivity: 1.0,
      clearcoat: 1.0,
      clearcoatRoughness: 0.065,
      envMapIntensity: 2.5,
      transparent: true,
      opacity: 1.0,
      depthWrite: false,
      side: THREE.DoubleSide,
    });

    mat.onBeforeCompile = (shader) => {
      shader.uniforms.uSealMask = { value: filmMaps.sealMaskMap };
      shader.fragmentShader =
        `uniform sampler2D uSealMask;\n` + shader.fragmentShader;

      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <dithering_fragment>',
        `
        {
          vec3 N = normalize(vNormal);
          vec3 V = normalize(vViewPosition);
          float ndotv = clamp(abs(dot(N, V)), 0.0, 1.0);
          float fresnel = pow(1.0 - ndotv, 2.85);

          float seal = texture2D(uSealMask, vNormalMapUv).r;

          // Because base diffuse is near-black, gl_FragColor.rgb is PURE physical specular/clearcoat reflection!
          float specLum = max(gl_FragColor.r, max(gl_FragColor.g, gl_FragColor.b));
          float crispGlint = smoothstep(0.22, 0.85, specLum);

          // Crystal-clear bright white-neutral film tint (NO smoky dark gray cast on grazing back slopes!)
          vec3 clearFilmTint = vec3(0.965, 0.955, 0.94);
          vec3 sealTint = vec3(0.98, 0.97, 0.95);
          vec3 outRgb = mix(clearFilmTint, vec3(1.0), crispGlint);
          outRgb = mix(outRgb, sealTint, seal * 0.55);

          // Subtle warm micro-shadow ONLY at extreme 85° grazing edge silhouette so the rounded bag reads cleanly on cream
          float edgeHairline = smoothstep(0.78, 0.98, fresnel) * 0.07;
          outRgb *= (1.0 - edgeHairline);

          // Ultra-clear flat center (0.025) -> luminous white slender crease ribbons + silky grazing curves + frosted heat seals!
          float filmAlpha = clamp(0.025 + fresnel * 0.34 + crispGlint * 0.62 + seal * 0.28, 0.02, 0.78);

          gl_FragColor = vec4(outRgb, filmAlpha);
        }
        #include <dithering_fragment>
        `,
      );
    };
    mat.customProgramCacheKey = () => 'plastic-thin-film-v3';
    return mat;
  }, [filmMaps]);

  const laggedDragRef = useRef(new THREE.Vector3());

  useEffect(() => {
    return () => {
      bagDeformer.dispose();
      filmMaps.normalMap.dispose();
      filmMaps.roughnessMap.dispose();
      filmMaps.sealMaskMap.dispose();
      filmMaterial.dispose();
    };
  }, [bagDeformer, filmMaps, filmMaterial]);

  useEffect(() => {
    bagDeformer.reset();
    laggedDragRef.current.set(0, 0, 0);
  }, [bagDeformer, resetSignal, visible]);

  useFrame((_, rawDelta) => {
    if (!visible) return;
    const dt = Math.min(rawDelta, 0.045);
    const b = bridgeRef.current;

    if (b.pulseImpulse > 0.001) {
      bagDeformer.applyTapPulse(b.pulsePoint, b.pulseImpulse);
      b.pulseImpulse = 0;
    }

    if (b.active) {
      // Viscous delayed follow when dragging across the thin plastic film!
      laggedDragRef.current.lerp(b.pendingDrag, Math.min(1, dt * 10));
      b.pendingDrag.multiplyScalar(Math.exp(-15 * dt));
    } else {
      laggedDragRef.current.multiplyScalar(Math.exp(-9 * dt));
    }

    bagDeformer.step(
      dt,
      surfaceFieldRef.current,
      b.active,
      b.worldPoint,
      laggedDragRef.current,
      b.holdTime,
    );
  });

  if (!visible) return null;

  return (
    <mesh
      geometry={bagDeformer.geometry}
      material={filmMaterial}
      raycast={() => null}
      renderOrder={12}
    />
  );
};
