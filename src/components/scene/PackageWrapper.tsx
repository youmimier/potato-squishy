import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import {
  PlasticBagDeformer,
  SweetPotatoSurfaceField,
  createPlasticFilmMaps,
} from '../../engine/plasticBagEngine';
import { useGameStore } from '../../store/useGameStore';
import { useDebugStore } from '../../store/useDebugStore';
import {
  DEFAULT_TOY_MATERIAL_PRESET,
  MATERIAL_PRESET_MAP,
  type BagInteractionProfile,
} from '../../data/materialPresets';
import { lerpBagInteractionProfile } from '../../engine/materialPresetRegistry';

export interface PouchTouchBridge {
  active: boolean;
  worldPoint: THREE.Vector3;
  worldNormal: THREE.Vector3;
  pendingDrag: THREE.Vector3;
  holdTime: number;
  pulseImpulse: number;
  pulsePoint: THREE.Vector3;
  /** Live sand mound / cream pile lift reported by active inner material */
  extraMoundHeight: number;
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
    extraMoundHeight: 0,
  };
}

interface PackageWrapperProps {
  bagged: boolean;
  bridgeRef: React.MutableRefObject<PouchTouchBridge>;
  surfaceFieldRef: React.MutableRefObject<SweetPotatoSurfaceField>;
  children: React.ReactNode;
}

/**
 * Unified 3D Transparent Square Plastic Bag Wrapper (`PackageWrapper`).
 *
 * Explicit layered 3D spatial hierarchy shared by ALL 4 toys:
 *   PackageWrapper
 *     ├── BackFilm        (renderOrder 1 — thin clear bottom sheet beneath food & fragments)
 *     ├── FoodModel       (children — live deformable 3D food model in true world depth)
 *     ├── FoodFragments   (children — crispy sugar shell & shards strictly inside chamber)
 *     ├── FrontFilm       (renderOrder 10 — live-draped top polyethylene film with Fresnel & wrinkles)
 *     └── HeatSealEdges   (renderOrder 11 — perimeter frosted double-weld heat-seal flange)
 *
 * Supports smooth animated unbagging (`UNBAGGED`) & rebagging (`SEALED`/`RESET`) — NEVER hides abruptly
 * and NEVER disappears or jumps when switching toys!
 */
export const PackageWrapper: React.FC<PackageWrapperProps> = ({
  bagged,
  bridgeRef,
  surfaceFieldRef,
  children,
}) => {
  const resetSignal = useGameStore((s) => s.resetSignal);
  const currentToyId = useGameStore((s) => s.currentToyId);
  const setBagTransitioning = useGameStore((s) => s.setBagTransitioning);
  const activeMaterialId = useGameStore(
    (s) => s.materialPresets[s.currentToyId] ?? DEFAULT_TOY_MATERIAL_PRESET[s.currentToyId],
  );
  const bagInspect = useDebugStore((s) => (import.meta.env.DEV ? s.bagInspect : false));

  const bagDeformer = useMemo(() => new PlasticBagDeformer(), []);
  const filmMaps = useMemo(() => createPlasticFilmMaps(), []);
  const liveBagInteractionRef = useRef<BagInteractionProfile>({
    ...MATERIAL_PRESET_MAP[activeMaterialId].bagInteractionProfile,
  });

  const frontMeshRef = useRef<THREE.Mesh>(null);
  const backMeshRef = useRef<THREE.Mesh>(null);
  const sealMeshRef = useRef<THREE.Mesh>(null);

  // Shared opacity uniform driven smoothly by animated unbagProgress (0 = sealed, 1 = unbagged)
  const opacityUniformRef = useRef({ value: 1.0 });
  const unbagProgressRef = useRef(bagged ? 0 : 1);
  const laggedDragRef = useRef(new THREE.Vector3());

  // 1. FrontFilm material — crystal-clear IOR 1.48 OPP/PE thin film with bright Fresnel glints & creases
  const frontFilmMaterial = useMemo(() => {
    const mat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#0E1012'),
      normalMap: filmMaps.normalMap,
      normalScale: new THREE.Vector2(0.72, 0.72),
      roughnessMap: filmMaps.roughnessMap,
      roughness: 0.18,
      metalness: 0.0,
      ior: 1.48,
      reflectivity: 0.95,
      clearcoat: 0.95,
      clearcoatRoughness: 0.11,
      envMapIntensity: 2.15,
      transparent: true,
      opacity: 1.0,
      depthWrite: false,
      side: THREE.DoubleSide,
    });

    mat.onBeforeCompile = (shader) => {
      shader.uniforms.uSealMask = { value: filmMaps.sealMaskMap };
      shader.uniforms.uOpacityScale = opacityUniformRef.current;
      shader.fragmentShader =
        `uniform sampler2D uSealMask;\nuniform float uOpacityScale;\n` + shader.fragmentShader;

      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <dithering_fragment>',
        `
        {
          vec3 N = normalize(vNormal);
          vec3 V = normalize(vViewPosition);
          float ndotv = clamp(abs(dot(N, V)), 0.0, 1.0);
          float fresnel = pow(1.0 - ndotv, 2.75);

          float seal = texture2D(uSealMask, vNormalMapUv).r;

          float specLum = max(gl_FragColor.r, max(gl_FragColor.g, gl_FragColor.b));
          // Softer highlight shoulder keeps thin-film glints silky without harsh solid white patches at low angles
          float crispGlint = smoothstep(0.24, 1.08, specLum) * 0.84;

          // Delicate view-angle-dependent OPP thin-film optical tint (subtle cool-to-warm grazing sheen!)
          vec3 grazingShift = mix(vec3(0.955, 0.962, 0.975), vec3(0.985, 0.965, 0.942), smoothstep(0.18, 0.85, fresnel));
          vec3 sealTint = vec3(0.988, 0.978, 0.96);
          vec3 outRgb = mix(grazingShift, vec3(1.0), crispGlint * 0.82);
          outRgb = mix(outRgb, sealTint, seal * 0.48);

          float edgeHairline = smoothstep(0.78, 0.98, fresnel) * 0.06;
          outRgb *= (1.0 - edgeHairline);

          float filmAlpha = clamp(0.02 + fresnel * 0.28 + crispGlint * 0.36 + seal * 0.20, 0.02, 0.56);
          gl_FragColor = vec4(outRgb, filmAlpha * uOpacityScale);
        }
        #include <dithering_fragment>
        `,
      );
    };
    mat.customProgramCacheKey = () => 'package-front-film-v4';
    return mat;
  }, [filmMaps]);

  // 2. BackFilm material — subtle clear bottom film resting directly beneath food & fragments
  const backFilmMaterial = useMemo(() => {
    const mat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#0E1012'),
      normalMap: filmMaps.normalMap,
      normalScale: new THREE.Vector2(0.55, 0.55),
      roughness: 0.22,
      metalness: 0.0,
      ior: 1.48,
      clearcoat: 0.8,
      clearcoatRoughness: 0.12,
      envMapIntensity: 1.4,
      transparent: true,
      opacity: 1.0,
      depthWrite: false,
      side: THREE.DoubleSide,
    });

    mat.onBeforeCompile = (shader) => {
      shader.uniforms.uOpacityScale = opacityUniformRef.current;
      shader.fragmentShader = `uniform float uOpacityScale;\n` + shader.fragmentShader;

      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <dithering_fragment>',
        `
        {
          vec3 N = normalize(vNormal);
          vec3 V = normalize(vViewPosition);
          float ndotv = clamp(abs(dot(N, V)), 0.0, 1.0);
          float fresnel = pow(1.0 - ndotv, 2.5);
          float specLum = max(gl_FragColor.r, max(gl_FragColor.g, gl_FragColor.b));
          float glint = smoothstep(0.28, 0.85, specLum);

          vec3 outRgb = mix(vec3(0.955, 0.94, 0.92), vec3(1.0), glint);
          float alpha = clamp(0.045 + fresnel * 0.14 + glint * 0.28, 0.03, 0.38);
          gl_FragColor = vec4(outRgb, alpha * uOpacityScale);
        }
        #include <dithering_fragment>
        `,
      );
    };
    mat.customProgramCacheKey = () => 'package-back-film-v4';
    return mat;
  }, [filmMaps]);

  // 3. HeatSealEdges material — dedicated frosted knurled perimeter heat-seal rim
  const heatSealMaterial = useMemo(() => {
    const mat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#F7F1E8'),
      normalMap: filmMaps.normalMap,
      normalScale: new THREE.Vector2(1.25, 1.25),
      roughnessMap: filmMaps.roughnessMap,
      roughness: 0.36,
      metalness: 0.0,
      ior: 1.48,
      clearcoat: 0.75,
      clearcoatRoughness: 0.22,
      envMapIntensity: 1.5,
      transparent: true,
      opacity: 1.0,
      depthWrite: false,
      side: THREE.DoubleSide,
    });

    mat.onBeforeCompile = (shader) => {
      shader.uniforms.uSealMask = { value: filmMaps.sealMaskMap };
      shader.uniforms.uOpacityScale = opacityUniformRef.current;
      shader.fragmentShader =
        `uniform sampler2D uSealMask;\nuniform float uOpacityScale;\n` + shader.fragmentShader;

      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <dithering_fragment>',
        `
        {
          float seal = texture2D(uSealMask, vNormalMapUv).r;
          vec3 N = normalize(vNormal);
          vec3 V = normalize(vViewPosition);
          float fresnel = pow(1.0 - clamp(abs(dot(N, V)), 0.0, 1.0), 2.2);

          vec3 outRgb = mix(vec3(0.96, 0.945, 0.925), vec3(1.0), seal * 0.65 + fresnel * 0.3);
          float alpha = clamp(seal * 0.36 + fresnel * 0.12, 0.0, 0.56);
          gl_FragColor = vec4(outRgb, alpha * uOpacityScale);
        }
        #include <dithering_fragment>
        `,
      );
    };
    mat.customProgramCacheKey = () => 'package-heat-seal-v4';
    return mat;
  }, [filmMaps]);

  useEffect(() => {
    return () => {
      bagDeformer.dispose();
      filmMaps.normalMap.dispose();
      filmMaps.roughnessMap.dispose();
      filmMaps.sealMaskMap.dispose();
      frontFilmMaterial.dispose();
      backFilmMaterial.dispose();
      heatSealMaterial.dispose();
    };
  }, [bagDeformer, filmMaps, frontFilmMaterial, backFilmMaterial, heatSealMaterial]);

  // Reset film spring state cleanly on explicit Reset (never unmount the bag on toy switch!)
  useEffect(() => {
    bagDeformer.reset();
    laggedDragRef.current.set(0, 0, 0);
  }, [bagDeformer, resetSignal]);

  // Gently wake FrontFilm when switching toys so it conforms cleanly over the new toy silhouette
  useEffect(() => {
    bagDeformer.reset();
    laggedDragRef.current.set(0, 0, 0);
  }, [bagDeformer, currentToyId]);

  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.045);

    // Smooth animated unbagging / rebagging transition (~0.6s)
    const targetUnbag = bagged ? 0 : 1;
    const prevUnbag = unbagProgressRef.current;
    if (Math.abs(targetUnbag - prevUnbag) > 0.001) {
      const rate = bagged ? 6.5 : 4.2;
      unbagProgressRef.current += (targetUnbag - prevUnbag) * Math.min(1, dt * rate);
      if (Math.abs(targetUnbag - unbagProgressRef.current) < 0.008) {
        unbagProgressRef.current = targetUnbag;
      }
    }
    setBagTransitioning(Math.abs(targetUnbag - unbagProgressRef.current) > 0.02);

    const p = unbagProgressRef.current;
    const ease = 1 - Math.pow(1 - p, 3); // smooth cubic peel
    const vis = p < 0.994;
    opacityUniformRef.current.value = Math.max(0, 1 - ease);

    if (frontMeshRef.current) {
      frontMeshRef.current.visible = vis;
      frontMeshRef.current.position.set(0, ease * 0.44, -ease * 0.24);
      frontMeshRef.current.rotation.set(-ease * 0.22, 0, ease * 0.04);
      const liftScale = 1 + ease * 0.045;
      frontMeshRef.current.scale.set(liftScale, 1, liftScale);
    }
    if (backMeshRef.current) {
      backMeshRef.current.visible = vis;
      backMeshRef.current.position.set(0, -ease * 0.04, -ease * 0.14);
    }
    if (sealMeshRef.current) {
      sealMeshRef.current.visible = vis;
      sealMeshRef.current.position.set(0, ease * 0.12, -ease * 0.18);
      sealMeshRef.current.rotation.set(-ease * 0.08, 0, 0);
    }

    if (!vis) return;

    const b = bridgeRef.current;
    if (b.pulseImpulse > 0.001) {
      bagDeformer.applyTapPulse(b.pulsePoint, b.pulseImpulse);
      b.pulseImpulse = 0;
    }

    if (b.active) {
      laggedDragRef.current.lerp(b.pendingDrag, Math.min(1, dt * 10));
      b.pendingDrag.multiplyScalar(Math.exp(-15 * dt));
    } else {
      laggedDragRef.current.multiplyScalar(Math.exp(-9 * dt));
    }

    const targetProfile = MATERIAL_PRESET_MAP[activeMaterialId].bagInteractionProfile;
    liveBagInteractionRef.current = lerpBagInteractionProfile(
      liveBagInteractionRef.current,
      targetProfile,
      Math.min(1, dt * 6.5),
    );

    bagDeformer.step(
      dt,
      surfaceFieldRef.current,
      b.active && bagged,
      b.worldPoint,
      laggedDragRef.current,
      b.holdTime,
      liveBagInteractionRef.current,
      b.extraMoundHeight,
    );
  });

  return (
    <group name="PackageWrapper">
      {/* Layer 1: BackFilm — thin clear lower sheet resting under food & shards */}
      <mesh
        ref={backMeshRef}
        name="BackFilm"
        geometry={bagDeformer.backGeometry}
        material={backFilmMaterial}
        raycast={() => null}
        renderOrder={1}
      />

      {/* Layer 2 & 3: FoodModel + FoodFragments (true 3D interior of the bag!) */}
      <group name="PackageInterior">{children}</group>

      {/* Layer 4: FrontFilm — live-draped upper thin film over active food silhouette */}
      <mesh
        ref={frontMeshRef}
        name="FrontFilm"
        geometry={bagDeformer.frontGeometry}
        material={frontFilmMaterial}
        raycast={() => null}
        renderOrder={10}
      />

      {/* Layer 5: HeatSealEdges — dedicated frosted perimeter heat-weld flange */}
      <mesh
        ref={sealMeshRef}
        name="HeatSealEdges"
        geometry={bagDeformer.sealEdgesGeometry}
        material={heatSealMaterial}
        raycast={() => null}
        renderOrder={11}
      />

      {/* Dev-only Bag Inspection Wireframe Overlay (tree-shaken in production builds!) */}
      {import.meta.env.DEV && bagInspect && (
        <mesh
          geometry={bagDeformer.frontGeometry}
          raycast={() => null}
          renderOrder={20}
        >
          <meshBasicMaterial color="#2563EB" wireframe transparent opacity={0.42} depthWrite={false} />
        </mesh>
      )}
    </group>
  );
};
