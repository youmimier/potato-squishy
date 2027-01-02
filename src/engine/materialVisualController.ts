import * as THREE from 'three';
import type { MaterialPreset } from '../data/materialPresets';
import type { PhotorealTextureSet } from './proceduralGeometries';
import { getMaterialMicroTextures } from './materialMicroTextures';
import type { ToyId } from '../types/toy';
import type { ToyVariant } from '../data/variants';

interface MicroShaderUniforms {
  uMicroDetailMap: { value: THREE.Texture };
  uMicroNormalMap: { value: THREE.Texture };
  uTriplanarScale: { value: number };
  uMicroNormalStrength: { value: number };
  uMicroAlbedoWeight: { value: number };
  uMicroRoughnessWeight: { value: number };
  uPressDarkening: { value: number };
  uRimTranslucency: { value: number };
  uSurfaceTint: { value: THREE.Color };
  uSurfaceTintStrength: { value: number };
  uSaturationScale: { value: number };
  uLightnessShift: { value: number };
  uFlowIntensity: { value: number };
  uTime: { value: number };
  uCompressionGlobal: { value: number };
  uTransitionGlow: { value: number };
}

/**
 * MaterialVisualController (V2.5 Section 9):
 * Manages a single persistent MeshPhysicalMaterial per toy with triplanar
 * object-space procedural micro-textures & live deformation-responsive shading.
 *
 * Key guarantees:
 * - Zero material remounting / zero mesh flash when switching between the 8 materials!
 * - Smooth PBR + shader uniform interpolation over ~0.35s on material switch.
 * - Triplanar object-space rest coordinates ensure micro-pores, sand grains, crystal veins,
 *   flour dust, piping swirls, and flow striations conform to curved 3D geometry with zero UV stretching.
 * - Dynamically reacts to vertex strain (`aStrain` updated every frame by SoftBodyDeformer).
 */
export class MaterialVisualController {
  public readonly material: THREE.MeshPhysicalMaterial;
  private readonly uniforms: MicroShaderUniforms;

  private readonly targetSheenColor = new THREE.Color('#FFFFFF');
  private readonly targetEmissiveColor = new THREE.Color('#000000');
  private readonly targetAttenuationColor = new THREE.Color('#FFFFFF');
  private readonly targetSurfaceTint = new THREE.Color('#FFFFFF');

  private targetRoughness = 0.85;
  private targetClearcoat = 0.1;
  private targetClearcoatRoughness = 0.5;
  private targetTransmission = 0.0;
  private targetThickness = 0.0;
  private targetIor = 1.4;
  private targetSheen = 0.15;
  private targetSheenRoughness = 0.8;
  private targetEmissiveIntensity = 0.0;
  private targetAttenuationDistance = 2.0;
  private targetEnvMapIntensity = 0.9;
  private targetBaseNormal = 0.8;
  private targetAoIntensity = 0.42;

  private targetTriplanarScale = 6.0;
  private targetMicroNormalStrength = 0.7;
  private targetMicroAlbedoWeight = 0.25;
  private targetMicroRoughnessWeight = 0.22;
  private targetPressDarkening = 0.16;
  private targetRimTranslucency = 0.0;
  private targetSurfaceTintStrength = 0.08;
  private targetSaturationScale = 1.0;
  private targetLightnessShift = 0.0;
  private targetFlowIntensity = 0.0;

  private initialized = false;
  private transitionPulse = 0;

  constructor(
    private readonly toyId: ToyId,
    private readonly baseTextures: PhotorealTextureSet,
    initialPreset: MaterialPreset,
    variant: ToyVariant,
    isDefaultPreset: boolean,
  ) {
    const micro = getMaterialMicroTextures(initialPreset.materialId);

    this.uniforms = {
      uMicroDetailMap: { value: micro.detailMap },
      uMicroNormalMap: { value: micro.normalMap },
      uTriplanarScale: { value: initialPreset.surfaceProfile.triplanarScale },
      uMicroNormalStrength: { value: initialPreset.surfaceProfile.microNormalStrength },
      uMicroAlbedoWeight: { value: initialPreset.surfaceProfile.microAlbedoWeight },
      uMicroRoughnessWeight: { value: initialPreset.surfaceProfile.microRoughnessWeight },
      uPressDarkening: { value: initialPreset.visualProfile.pressDarkening },
      uRimTranslucency: { value: initialPreset.visualProfile.rimTranslucency },
      uSurfaceTint: { value: new THREE.Color(initialPreset.visualProfile.surfaceTint) },
      uSurfaceTintStrength: { value: initialPreset.visualProfile.surfaceTintStrength },
      uSaturationScale: { value: initialPreset.visualProfile.saturationScale },
      uLightnessShift: { value: initialPreset.visualProfile.lightnessShift },
      uFlowIntensity: { value: initialPreset.internalProfile.flowIntensity },
      uTime: { value: 0 },
      uCompressionGlobal: { value: 0 },
      uTransitionGlow: { value: 0 },
    };

    const mat = new THREE.MeshPhysicalMaterial({
      vertexColors: true,
      map: baseTextures.map,
      normalMap: baseTextures.normalMap,
      normalScale: new THREE.Vector2(0.8, 0.8),
      roughnessMap: baseTextures.roughnessMap,
      aoMap: baseTextures.aoMap ?? null,
      aoMapIntensity: 0.42,
      metalness: 0.0,
      roughness: initialPreset.visualProfile.roughnessBase,
      clearcoat: initialPreset.visualProfile.clearcoat,
      clearcoatRoughness: initialPreset.visualProfile.clearcoatRoughness,
      transmission: initialPreset.visualProfile.transmission,
      thickness: initialPreset.visualProfile.thickness,
      ior: initialPreset.visualProfile.ior,
      sheen: initialPreset.visualProfile.sheen,
      sheenRoughness: initialPreset.visualProfile.sheenRoughness,
      sheenColor: new THREE.Color(initialPreset.visualProfile.sheenColor),
      emissive: new THREE.Color(initialPreset.visualProfile.emissiveTint),
      emissiveIntensity: initialPreset.visualProfile.emissiveIntensity,
      attenuationColor: new THREE.Color(initialPreset.visualProfile.attenuationColor),
      attenuationDistance: initialPreset.visualProfile.attenuationDistance,
      envMapIntensity: initialPreset.visualProfile.envMapIntensity,
    });

    this.installMicroShader(mat);
    this.material = mat;

    this.applyPreset(initialPreset, variant, isDefaultPreset, true);
  }

  private installMicroShader(mat: THREE.MeshPhysicalMaterial): void {
    const uniforms = this.uniforms;

    mat.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, uniforms);

      // 1. Vertex shader: pass object-space rest position, rest normal, and live strain attribute
      shader.vertexShader =
        `
        attribute vec3 aRestPos;
        attribute vec3 aRestNormal;
        attribute float aStrain;
        varying vec3 vMicroRestPos;
        varying vec3 vMicroRestNormal;
        varying float vMicroStrain;
        ` + shader.vertexShader;

      shader.vertexShader = shader.vertexShader.replace(
        '#include <begin_vertex>',
        `
        #include <begin_vertex>
        vMicroRestPos = length(aRestPos) > 0.0001 ? aRestPos : position;
        vMicroRestNormal = length(aRestNormal) > 0.0001 ? normalize(aRestNormal) : normalize(normal);
        vMicroStrain = aStrain;
        `,
      );

      // 2. Fragment shader declarations + triplanar helper
      shader.fragmentShader =
        `
        uniform sampler2D uMicroDetailMap;
        uniform sampler2D uMicroNormalMap;
        uniform float uTriplanarScale;
        uniform float uMicroNormalStrength;
        uniform float uMicroAlbedoWeight;
        uniform float uMicroRoughnessWeight;
        uniform float uPressDarkening;
        uniform float uRimTranslucency;
        uniform vec3 uSurfaceTint;
        uniform float uSurfaceTintStrength;
        uniform float uSaturationScale;
        uniform float uLightnessShift;
        uniform float uFlowIntensity;
        uniform float uTime;
        uniform float uCompressionGlobal;
        uniform float uTransitionGlow;

        varying vec3 vMicroRestPos;
        varying vec3 vMicroRestNormal;
        varying float vMicroStrain;

        // Seamless non-repeating triplanar sampling on curved 3D surfaces
        vec4 sampleTriplanar(sampler2D tex, vec3 p, vec3 n, float scale, vec2 flowOffset) {
          vec3 w = pow(abs(n), vec3(4.0));
          w /= max(0.0001, w.x + w.y + w.z);
          // Irrational per-axis rotations/offsets prevent any visible tiling repeat
          vec2 uvX = p.zy * scale + vec2(0.17, 0.31) + flowOffset;
          vec2 uvY = vec2(p.x * 0.866 - p.z * 0.5, p.x * 0.5 + p.z * 0.866) * scale + vec2(0.53, 0.11) + flowOffset * 0.7;
          vec2 uvZ = p.xy * scale + vec2(0.29, 0.67) - flowOffset * 0.6;
          return texture2D(tex, uvX) * w.x + texture2D(tex, uvY) * w.y + texture2D(tex, uvZ) * w.z;
        }
        ` + shader.fragmentShader;

      // 3. Modulate albedo with micro-texture detail, saturation/tint calibration & compression darkening
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <color_fragment>',
        `
        #include <color_fragment>
        vec2 microFlow = vec2(
          sin(uTime * 0.55 + vMicroRestPos.y * 2.8) * 0.018,
          cos(uTime * 0.45 + vMicroRestPos.x * 2.4) * 0.018
        ) * uFlowIntensity * (0.45 + uCompressionGlobal * 1.4);

        // Local pore compression: scale tightens slightly inside pressed depressions!
        float strainScale = uTriplanarScale * (1.0 - clamp(vMicroStrain, -0.8, 0.8) * 0.16);
        vec4 microDetail = sampleTriplanar(uMicroDetailMap, vMicroRestPos, vMicroRestNormal, strainScale, microFlow);

        // Apply material micro-albedo contrast (pore AO, sand grains, flour specks, crystal veins, air cells)
        vec3 microContrast = 1.0 + (microDetail.rgb - vec3(0.5)) * (2.0 * uMicroAlbedoWeight);
        diffuseColor.rgb *= microContrast;

        // Saturation-preserving soft-light tinting: keeps rich caramelized food colors vibrant
        // even when switching to light-tinted materials like whipped-cream / cloud-mousse / crystal!
        float lum = dot(diffuseColor.rgb, vec3(0.299, 0.587, 0.114));
        float satBoost = max(0.94, uSaturationScale);
        diffuseColor.rgb = mix(vec3(lum), diffuseColor.rgb, satBoost);
        vec3 softTinted = diffuseColor.rgb * mix(vec3(1.0), uSurfaceTint * 1.08, 0.62) + uSurfaceTint * 0.18;
        diffuseColor.rgb = mix(diffuseColor.rgb, clamp(softTinted, 0.0, 1.0), uSurfaceTintStrength * 0.72);
        diffuseColor.rgb = clamp(diffuseColor.rgb + vec3(uLightnessShift * 0.55), 0.0, 1.0);

        // Warm cavity contact-AO inside pressed depressions (gives crisp tactile depth across all 8 materials!)
        float pressDepth = clamp(-vMicroStrain, 0.0, 1.0);
        float aoDepth = max(uPressDarkening, 0.085);
        vec3 cavityShade = mix(vec3(1.0), vec3(0.84, 0.78, 0.74), pressDepth * aoDepth * 1.45);
        diffuseColor.rgb *= cavityShade * (1.0 - pressDepth * uPressDarkening * 0.65);
        `,
      );

      // 4. Modulate roughness dynamically using micro-roughness alpha channel
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <roughnessmap_fragment>',
        `
        #include <roughnessmap_fragment>
        // Stretched/bulged rim shoulders pull slightly tauter for realistic specular catchlight!
        float bulgeTaut = clamp(vMicroStrain, 0.0, 1.0);
        float microRough = microDetail.a;
        roughnessFactor = clamp(
          mix(roughnessFactor, microRough, uMicroRoughnessWeight) - bulgeTaut * 0.09,
          0.03,
          0.99
        );
        `,
      );

      // 5. Perturb view-space normal with triplanar micro-normal relief for crisp close-up texture!
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <normal_fragment_maps>',
        `
        #include <normal_fragment_maps>
        {
          vec3 mN = sampleTriplanar(uMicroNormalMap, vMicroRestPos, vMicroRestNormal, strainScale, microFlow).xyz * 2.0 - 1.0;
          vec3 nShift = normalize(vec3(mN.xy * uMicroNormalStrength * 0.55, 1.0));
          // Blend micro-normal perturbation smoothly into current shaded normal
          vec3 upRef = abs(normal.y) < 0.98 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0);
          vec3 tVec = normalize(cross(upRef, normal));
          vec3 bVec = cross(normal, tVec);
          normal = normalize(tVec * nShift.x + bVec * nShift.y + normal * nShift.z);
        }
        `,
      );

      // 6. Dynamic edge translucency, internal flow scattering & subtle smooth switch shimmer
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <dithering_fragment>',
        `
        {
          vec3 Nv = normalize(normal);
          vec3 Vv = normalize(vViewPosition);
          float fresnel = pow(1.0 - clamp(abs(dot(Nv, Vv)), 0.0, 1.0), 2.35);
          float bulgeBoost = clamp(vMicroStrain, 0.0, 1.0) * 0.45;
          float pressThin = clamp(-vMicroStrain, 0.0, 1.0) * 0.25;
          float scatter = (fresnel * 0.72 + bulgeBoost + pressThin) * uRimTranslucency;
          vec3 rimColor = mix(uSurfaceTint, vec3(1.0), 0.35);
          gl_FragColor.rgb += rimColor * scatter * 0.34;
          gl_FragColor.rgb += vec3(1.0, 0.98, 0.94) * fresnel * uTransitionGlow * 0.22;
        }
        #include <dithering_fragment>
        `,
      );
    };

    mat.customProgramCacheKey = () => `squishy-material-lab-v25-${this.toyId}`;
  }

  public applyPreset(
    preset: MaterialPreset,
    variant: ToyVariant,
    isDefaultPreset: boolean,
    immediate = false,
  ): void {
    const vp = preset.visualProfile;
    const sp = preset.surfaceProfile;
    const micro = getMaterialMicroTextures(preset.materialId);

    this.uniforms.uMicroDetailMap.value = micro.detailMap;
    this.uniforms.uMicroNormalMap.value = micro.normalMap;

    const baseNormalForToy =
      this.toyId === 'roasted-sweet-potato'
        ? 0.86
        : this.toyId === 'crispy-sweet-potato'
          ? 0.88
          : this.toyId === 'purple-yam-cream'
            ? 0.85
            : 0.22;

    // Keep each toy's natural base visual calibration when on its default preset,
    // while ALWAYS applying the real micro-surface texture & material traits!
    if (isDefaultPreset && this.toyId === 'roasted-sweet-potato') {
      this.targetRoughness = 0.94;
      this.targetClearcoat = 0.04;
      this.targetClearcoatRoughness = 0.75;
      this.targetTransmission = 0.0;
      this.targetThickness = 0.0;
      this.targetIor = 1.38;
      this.targetSheen = 0.22;
      this.targetSheenRoughness = 0.9;
      this.targetEmissiveIntensity = 0.0;
      this.targetEnvMapIntensity = 0.72;
      this.targetBaseNormal = baseNormalForToy * 0.9;
      this.targetAoIntensity = 0.45;
      this.targetSurfaceTintStrength = 0.04;
      this.targetSaturationScale = 0.98;
      this.targetLightnessShift = 0.0;
    } else if (isDefaultPreset && this.toyId === 'peach-jelly') {
      this.targetRoughness = 0.1;
      this.targetClearcoat = 0.68;
      this.targetClearcoatRoughness = 0.12;
      this.targetTransmission = 0.65;
      this.targetThickness = 1.32;
      this.targetIor = 1.36;
      this.targetSheen = 0.0;
      this.targetSheenRoughness = 0.35;
      this.targetEmissiveIntensity = 0.06;
      this.targetEnvMapIntensity = 1.5;
      this.targetBaseNormal = baseNormalForToy;
      this.targetAoIntensity = 0.15;
      this.targetSurfaceTintStrength = 0.08;
      this.targetSaturationScale = 1.04;
      this.targetLightnessShift = 0.02;
    } else if (isDefaultPreset && this.toyId === 'purple-yam-cream') {
      this.targetRoughness = 0.56;
      this.targetClearcoat = 0.12;
      this.targetClearcoatRoughness = 0.5;
      this.targetTransmission = 0.0;
      this.targetThickness = 0.0;
      this.targetIor = 1.4;
      this.targetSheen = 0.58;
      this.targetSheenRoughness = 0.64;
      this.targetEmissiveIntensity = 0.0;
      this.targetEnvMapIntensity = 0.95;
      this.targetBaseNormal = baseNormalForToy * 0.85;
      this.targetAoIntensity = 0.35;
      this.targetSurfaceTintStrength = 0.08;
      this.targetSaturationScale = 0.98;
      this.targetLightnessShift = 0.01;
    } else {
      this.targetRoughness = vp.roughnessBase;
      this.targetClearcoat = vp.clearcoat;
      this.targetClearcoatRoughness = vp.clearcoatRoughness;
      this.targetTransmission = vp.transmission;
      this.targetThickness = vp.thickness;
      this.targetIor = vp.ior;
      this.targetSheen = vp.sheen;
      this.targetSheenRoughness = vp.sheenRoughness;
      this.targetEmissiveIntensity = vp.emissiveIntensity;
      this.targetEnvMapIntensity = vp.envMapIntensity;
      this.targetBaseNormal = baseNormalForToy * sp.baseNormalRetention;
      this.targetAoIntensity = vp.transmission > 0.2 ? 0.14 : 0.4;
      this.targetSurfaceTintStrength = vp.surfaceTintStrength;
      this.targetSaturationScale = vp.saturationScale;
      this.targetLightnessShift = vp.lightnessShift;
    }

    this.targetAttenuationDistance = vp.attenuationDistance;
    this.targetSheenColor.set(
      isDefaultPreset && variant.material?.sheenColor ? variant.material.sheenColor : vp.sheenColor,
    );
    this.targetEmissiveColor.set(
      isDefaultPreset && variant.material?.emissive ? variant.material.emissive : vp.emissiveTint,
    );
    this.targetAttenuationColor.set(
      isDefaultPreset && variant.material?.attenuationColor
        ? variant.material.attenuationColor
        : vp.attenuationColor,
    );
    this.targetSurfaceTint.set(vp.surfaceTint);

    this.targetTriplanarScale = sp.triplanarScale;
    this.targetMicroNormalStrength = sp.microNormalStrength;
    this.targetMicroAlbedoWeight = sp.microAlbedoWeight;
    this.targetMicroRoughnessWeight = sp.microRoughnessWeight;
    this.targetPressDarkening = vp.pressDarkening;
    this.targetRimTranslucency = vp.rimTranslucency;
    this.targetFlowIntensity = preset.internalProfile.flowIntensity;

    // For smooth translucent materials (jelly/slime/crystal), avoid heavy matte roughnessMap overriding smoothness
    const useBaseRoughMap = vp.transmission < 0.15 && vp.roughnessBase > 0.42;
    const nextRoughMap = useBaseRoughMap ? this.baseTextures.roughnessMap : null;
    if (this.material.roughnessMap !== nextRoughMap) {
      this.material.roughnessMap = nextRoughMap;
      this.material.needsUpdate = true;
    }

    if (immediate || !this.initialized) {
      this.snapToTargets();
      this.initialized = true;
    } else {
      // Gentle transition sheen pulse so material switching feels silky and alive
      this.transitionPulse = 0.85;
    }
  }

  private snapToTargets(): void {
    const m = this.material;
    m.roughness = this.targetRoughness;
    m.clearcoat = this.targetClearcoat;
    m.clearcoatRoughness = this.targetClearcoatRoughness;
    m.transmission = this.targetTransmission;
    m.thickness = this.targetThickness;
    m.ior = this.targetIor;
    m.sheen = this.targetSheen;
    m.sheenRoughness = this.targetSheenRoughness;
    m.sheenColor.copy(this.targetSheenColor);
    m.emissive.copy(this.targetEmissiveColor);
    m.emissiveIntensity = this.targetEmissiveIntensity;
    m.attenuationColor.copy(this.targetAttenuationColor);
    m.attenuationDistance = this.targetAttenuationDistance;
    m.envMapIntensity = this.targetEnvMapIntensity;
    m.aoMapIntensity = this.targetAoIntensity;
    m.normalScale.set(this.targetBaseNormal, this.targetBaseNormal);

    this.uniforms.uTriplanarScale.value = this.targetTriplanarScale;
    this.uniforms.uMicroNormalStrength.value = this.targetMicroNormalStrength;
    this.uniforms.uMicroAlbedoWeight.value = this.targetMicroAlbedoWeight;
    this.uniforms.uMicroRoughnessWeight.value = this.targetMicroRoughnessWeight;
    this.uniforms.uPressDarkening.value = this.targetPressDarkening;
    this.uniforms.uRimTranslucency.value = this.targetRimTranslucency;
    this.uniforms.uSurfaceTint.value.copy(this.targetSurfaceTint);
    this.uniforms.uSurfaceTintStrength.value = this.targetSurfaceTintStrength;
    this.uniforms.uSaturationScale.value = this.targetSaturationScale;
    this.uniforms.uLightnessShift.value = this.targetLightnessShift;
    this.uniforms.uFlowIntensity.value = this.targetFlowIntensity;
    this.uniforms.uTransitionGlow.value = 0;
  }

  public update(dt: number, liveCompression: number): void {
    const rate = Math.min(1, dt * 8.5);
    const m = this.material;

    m.roughness = THREE.MathUtils.lerp(m.roughness, this.targetRoughness, rate);
    m.clearcoat = THREE.MathUtils.lerp(m.clearcoat, this.targetClearcoat, rate);
    m.clearcoatRoughness = THREE.MathUtils.lerp(
      m.clearcoatRoughness,
      this.targetClearcoatRoughness,
      rate,
    );
    m.transmission = THREE.MathUtils.lerp(m.transmission, this.targetTransmission, rate);
    if (this.targetTransmission === 0 && m.transmission < 0.012) {
      m.transmission = 0;
    }
    m.thickness = THREE.MathUtils.lerp(m.thickness, this.targetThickness, rate);
    m.ior = THREE.MathUtils.lerp(m.ior, this.targetIor, rate);
    m.sheen = THREE.MathUtils.lerp(m.sheen, this.targetSheen, rate);
    m.sheenRoughness = THREE.MathUtils.lerp(m.sheenRoughness, this.targetSheenRoughness, rate);
    m.sheenColor.lerp(this.targetSheenColor, rate);
    m.emissive.lerp(this.targetEmissiveColor, rate);
    m.emissiveIntensity = THREE.MathUtils.lerp(
      m.emissiveIntensity,
      this.targetEmissiveIntensity,
      rate,
    );
    m.attenuationColor.lerp(this.targetAttenuationColor, rate);
    m.attenuationDistance = THREE.MathUtils.lerp(
      m.attenuationDistance,
      this.targetAttenuationDistance,
      rate,
    );
    m.envMapIntensity = THREE.MathUtils.lerp(m.envMapIntensity, this.targetEnvMapIntensity, rate);
    m.aoMapIntensity = THREE.MathUtils.lerp(m.aoMapIntensity, this.targetAoIntensity, rate);
    const curNorm = THREE.MathUtils.lerp(m.normalScale.x, this.targetBaseNormal, rate);
    m.normalScale.set(curNorm, curNorm);

    const u = this.uniforms;
    u.uTriplanarScale.value = THREE.MathUtils.lerp(
      u.uTriplanarScale.value,
      this.targetTriplanarScale,
      rate,
    );
    u.uMicroNormalStrength.value = THREE.MathUtils.lerp(
      u.uMicroNormalStrength.value,
      this.targetMicroNormalStrength,
      rate,
    );
    u.uMicroAlbedoWeight.value = THREE.MathUtils.lerp(
      u.uMicroAlbedoWeight.value,
      this.targetMicroAlbedoWeight,
      rate,
    );
    u.uMicroRoughnessWeight.value = THREE.MathUtils.lerp(
      u.uMicroRoughnessWeight.value,
      this.targetMicroRoughnessWeight,
      rate,
    );
    u.uPressDarkening.value = THREE.MathUtils.lerp(
      u.uPressDarkening.value,
      this.targetPressDarkening,
      rate,
    );
    u.uRimTranslucency.value = THREE.MathUtils.lerp(
      u.uRimTranslucency.value,
      this.targetRimTranslucency,
      rate,
    );
    u.uSurfaceTint.value.lerp(this.targetSurfaceTint, rate);
    u.uSurfaceTintStrength.value = THREE.MathUtils.lerp(
      u.uSurfaceTintStrength.value,
      this.targetSurfaceTintStrength,
      rate,
    );
    u.uSaturationScale.value = THREE.MathUtils.lerp(
      u.uSaturationScale.value,
      this.targetSaturationScale,
      rate,
    );
    u.uLightnessShift.value = THREE.MathUtils.lerp(
      u.uLightnessShift.value,
      this.targetLightnessShift,
      rate,
    );
    u.uFlowIntensity.value = THREE.MathUtils.lerp(
      u.uFlowIntensity.value,
      this.targetFlowIntensity,
      rate,
    );

    u.uTime.value += dt;
    u.uCompressionGlobal.value = THREE.MathUtils.lerp(
      u.uCompressionGlobal.value,
      liveCompression,
      Math.min(1, dt * 10),
    );

    if (this.transitionPulse > 0.001) {
      this.transitionPulse *= Math.exp(-5.5 * dt);
      u.uTransitionGlow.value = this.transitionPulse;
    } else {
      u.uTransitionGlow.value = 0;
    }
  }

  public dispose(): void {
    this.material.dispose();
  }
}
