import type {
  MaterialBehaviorMode,
  MaterialKind,
  MaterialPresetId,
  ToyId,
  ToyPhysicsParams,
} from '../types/toy';

/**
 * Unified 14-parameter normalized (0..1) core physics & optical specification (V2.5 Section 3.1).
 * Independent dimensions — high softness does not imply high stretchability, high elasticity
 * does not imply fast recovery, and high viscosity does not imply high stiffness.
 */
export interface MaterialCoreParams {
  softness: number;
  stiffness: number;
  elasticity: number;
  damping: number;
  recoverySpeed: number;
  stretchability: number;
  viscosity: number;
  cohesion: number;
  friction: number;
  volumePreservation: number;
  surfaceGloss: number;
  translucency: number;
  granularity: number;
  internalMobility: number;
}

export interface VisualProfile {
  roughnessBase: number;
  roughnessScale: number;
  clearcoat: number;
  clearcoatRoughness: number;
  transmission: number;
  thickness: number;
  ior: number;
  sheen: number;
  sheenRoughness: number;
  sheenColor: string;
  emissiveTint: string;
  emissiveIntensity: number;
  attenuationColor: string;
  attenuationDistance: number;
  envMapIntensity: number;
  /** Subtle darkening in compressed pores/crevices (slow-foam, kinetic-sand) */
  pressDarkening: number;
  /** Rim light translucency boost on edges & stretched bulges (jelly, crystal, slime) */
  rimTranslucency: number;
  /** Subtle material surface tint overlay (never replaces toy identity, only imparts optical finish) */
  surfaceTint: string;
  surfaceTintStrength: number;
  /** Saturation & lightness optical modulation (e.g. cloud-mousse low-saturation matte bloom) */
  saturationScale: number;
  lightnessShift: number;
}

export interface SurfaceProfile {
  microTextureId: MaterialPresetId;
  primaryTextureLabel: string;
  secondaryTextureLabel: string;
  /** Blend intensity of the material's procedural micro-normal map over base toy normal */
  microNormalStrength: number;
  /** Triplanar world-space UV scale for crisp close-up micro-texture without UV stretching */
  triplanarScale: number;
  /** How strongly micro-roughness modulates PBR roughness */
  microRoughnessWeight: number;
  /** How strongly micro-albedo/pore shadow modulates surface color */
  microAlbedoWeight: number;
  /** Base toy normal retention (0..1) so toy identity stays recognizable */
  baseNormalRetention: number;
  wetness: number;
  friction: number;
  granularity: number;
}

export interface DeformationProfile {
  behaviorMode: MaterialBehaviorMode;
  indentDepthScale: number;
  indentRadiusScale: number;
  bulgeRatio: number;
  wholeBodySquash: number;
  /** Permanent/semi-permanent shape retention (0..1) until restored (cream, kinetic sand) */
  plasticRetention: number;
  /** Softness vs crispness of depression rim (0 = very wide soft pillow, 1 = crisp localized rim) */
  rimCrispness: number;
  /** Drag stretch displacement multiplier */
  stretchScale: number;
  /** Sticky elastic ridge retention during drag */
  stickyTether: number;
}

export interface RecoveryProfile {
  /** Target recovery window [minSec, maxSec] for acceptance verification */
  recoveryDurationSec: [number, number];
  dampingBoost: number;
  jiggleCycles: number;
  /** Harmonic overshoot amplitude on release (jelly, crystal) */
  overshoot: number;
  /** Gentle secondary puff rebound after slow rise (slow-foam 3-stage recovery) */
  secondaryRebound: number;
  /** Viscous reflow rate for plastic/tethered deformation */
  reflowRate: number;
}

export type InternalStructureKind =
  | 'foam-pores'
  | 'jelly-flow'
  | 'slime-strands'
  | 'mochi-gluten'
  | 'cream-whirl'
  | 'sand-grains'
  | 'crystal-bubbles'
  | 'mousse-cells';

export interface InternalProfile {
  structureKind: InternalStructureKind;
  internalMobility: number;
  /** Suspended internal bubbles / crystal inclusions (0 if none) */
  bubbleCount: number;
  /** Internal translucent core flow intensity (jelly / slime / crystal) */
  flowIntensity: number;
  /** Subsurface / internal light scattering amplitude */
  scatterIntensity: number;
  /** Multi-strand viscous tether count (stretchy-slime) */
  strandCount: number;
  strandMaxLength: number;
  strandBreakLength: number;
}

export interface AudioProfile {
  kind: MaterialKind;
  presetId: MaterialPresetId;
  summary: string;
  pitchBias: number;
  /** Per-material loudness trim (0.7..1.2) for balanced headphone playback */
  loudnessTrim: number;
  wetnessGain: number;
  stretchGain: number;
  granularityGain: number;
  airGain: number;
  actions: {
    lightPress: string;
    heavyPress: string;
    drag: string;
    release: string;
  };
}

export interface BagInteractionProfile {
  /** How fast FrontFilm follows material depression (higher = tighter instant sync) */
  filmFollowRate: number;
  /** Relative film recovery speed vs internal material (>1 means bag rebounds before foam rises!) */
  filmRecoveryBoost: number;
  /** Subtle release lag/ripple coupling (jelly phase difference) */
  filmPhaseLag: number;
  /** Local film wrinkle amplitude during press & drag (mochi soft creases, crystal crisp contact) */
  filmWrinkleScale: number;
  /** Lateral film drag traction (slime/mochi pull film slightly; sand barely pulls) */
  filmDragCoupling: number;
  /** Extra upward tenting when internal material piles up (cream & kinetic sand) */
  bulgeLiftScale: number;
  /** Minimum clearance so inner material/grains/strands never pierce FrontFilm */
  containPadding: number;
}

export interface MaterialUiMeta {
  shortTag: string;
  badge?: string;
  description: string;
  experienceTip: string;
  surfaceTextureSummary: string;
  audioSummary: string;
  swatchGradient: string;
  swatchPattern:
    | 'pores'
    | 'jelly'
    | 'slime'
    | 'powder'
    | 'cream'
    | 'sand'
    | 'crystal'
    | 'mousse';
}

export interface MaterialPreset {
  materialId: MaterialPresetId;
  name: string;
  coreParams: MaterialCoreParams;
  visualProfile: VisualProfile;
  surfaceProfile: SurfaceProfile;
  deformationProfile: DeformationProfile;
  recoveryProfile: RecoveryProfile;
  internalProfile: InternalProfile;
  audioProfile: AudioProfile;
  bagInteractionProfile: BagInteractionProfile;
  uiMeta: MaterialUiMeta;
}

export const MATERIAL_PRESETS: MaterialPreset[] = [
  {
    materialId: 'slow-foam',
    name: '慢回弹海绵',
    coreParams: {
      softness: 0.9,
      stiffness: 0.18,
      elasticity: 0.48,
      damping: 0.88,
      recoverySpeed: 0.22,
      stretchability: 0.55,
      viscosity: 0.65,
      cohesion: 0.82,
      friction: 0.68,
      volumePreservation: 0.68,
      surfaceGloss: 0.06,
      translucency: 0.0,
      granularity: 0.32,
      internalMobility: 0.18,
    },
    visualProfile: {
      roughnessBase: 0.93,
      roughnessScale: 1.0,
      clearcoat: 0.02,
      clearcoatRoughness: 0.82,
      transmission: 0.0,
      thickness: 0.0,
      ior: 1.38,
      sheen: 0.22,
      sheenRoughness: 0.92,
      sheenColor: '#F4E6D6',
      emissiveTint: '#000000',
      emissiveIntensity: 0.0,
      attenuationColor: '#FFFFFF',
      attenuationDistance: 2.0,
      envMapIntensity: 0.68,
      pressDarkening: 0.26,
      rimTranslucency: 0.0,
      surfaceTint: '#EFE3D4',
      surfaceTintStrength: 0.06,
      saturationScale: 0.96,
      lightnessShift: 0.0,
    },
    surfaceProfile: {
      microTextureId: 'slow-foam',
      primaryTextureLabel: '不规则开孔微泡',
      secondaryTextureLabel: '细微纤维哑光',
      microNormalStrength: 0.92,
      triplanarScale: 6.2,
      microRoughnessWeight: 0.32,
      microAlbedoWeight: 0.28,
      baseNormalRetention: 0.78,
      wetness: 0.04,
      friction: 0.68,
      granularity: 0.32,
    },
    deformationProfile: {
      behaviorMode: 'foam',
      indentDepthScale: 1.18,
      indentRadiusScale: 1.08,
      bulgeRatio: 0.38,
      wholeBodySquash: 0.92,
      plasticRetention: 0.04,
      rimCrispness: 0.28,
      stretchScale: 0.68,
      stickyTether: 0.08,
    },
    recoveryProfile: {
      recoveryDurationSec: [1.2, 2.5],
      dampingBoost: 1.42,
      jiggleCycles: 0.32,
      overshoot: 0.0,
      secondaryRebound: 0.24,
      reflowRate: 0.32,
    },
    internalProfile: {
      structureKind: 'foam-pores',
      internalMobility: 0.18,
      bubbleCount: 0,
      flowIntensity: 0.0,
      scatterIntensity: 0.06,
      strandCount: 0,
      strandMaxLength: 0,
      strandBreakLength: 0,
    },
    audioProfile: {
      kind: 'soft-dough',
      presetId: 'slow-foam',
      summary: '轻柔海绵压缩 · 缓慢纤维回弹',
      pitchBias: 0.95,
      loudnessTrim: 1.0,
      wetnessGain: 0.06,
      stretchGain: 0.7,
      granularityGain: 0.12,
      airGain: 0.86,
      actions: {
        lightPress: '轻柔海绵压缩',
        heavyPress: '低沉开孔挤压',
        drag: '柔软纤维摩擦',
        release: '缓慢回弹吸气摩擦',
      },
    },
    bagInteractionProfile: {
      filmFollowRate: 11.5,
      filmRecoveryBoost: 1.55,
      filmPhaseLag: 0.08,
      filmWrinkleScale: 0.95,
      filmDragCoupling: 0.45,
      bulgeLiftScale: 0.92,
      containPadding: 0.017,
    },
    uiMeta: {
      shortTag: '微孔哑光 · 三段慢回弹',
      description: '自然哑光开孔微泡质地，按压深陷且受压微暗，松手后经历缓慢回升与轻微二次回弹。',
      experienceTip: '长按感受深陷与缓慢三段恢复',
      surfaceTextureSummary: '细密不规则微孔 + 轻纤维哑光',
      audioSummary: '柔和海绵压缩 + 缓慢恢复摩擦',
      swatchGradient: 'radial-gradient(circle at 30% 28%, #E6B084, #A96342 68%, #733A26)',
      swatchPattern: 'pores',
    },
  },
  {
    materialId: 'bouncy-jelly',
    name: 'Q弹果冻',
    coreParams: {
      softness: 0.82,
      stiffness: 0.25,
      elasticity: 0.92,
      damping: 0.22,
      recoverySpeed: 0.92,
      stretchability: 0.55,
      viscosity: 0.35,
      cohesion: 0.92,
      friction: 0.14,
      volumePreservation: 0.94,
      surfaceGloss: 0.84,
      translucency: 0.76,
      granularity: 0.04,
      internalMobility: 0.78,
    },
    visualProfile: {
      roughnessBase: 0.11,
      roughnessScale: 0.16,
      clearcoat: 0.74,
      clearcoatRoughness: 0.11,
      transmission: 0.66,
      thickness: 1.35,
      ior: 1.36,
      sheen: 0.0,
      sheenRoughness: 0.35,
      sheenColor: '#FFE8EE',
      emissiveTint: '#F9A9B5',
      emissiveIntensity: 0.065,
      attenuationColor: '#FF92A2',
      attenuationDistance: 1.4,
      envMapIntensity: 1.55,
      pressDarkening: 0.04,
      rimTranslucency: 0.58,
      surfaceTint: '#FFDCE2',
      surfaceTintStrength: 0.16,
      saturationScale: 1.08,
      lightnessShift: 0.05,
    },
    surfaceProfile: {
      microTextureId: 'bouncy-jelly',
      primaryTextureLabel: '半透明内色深浅',
      secondaryTextureLabel: '微气泡散射层',
      microNormalStrength: 0.24,
      triplanarScale: 4.0,
      microRoughnessWeight: 0.12,
      microAlbedoWeight: 0.14,
      baseNormalRetention: 0.34,
      wetness: 0.86,
      friction: 0.14,
      granularity: 0.04,
    },
    deformationProfile: {
      behaviorMode: 'jelly',
      indentDepthScale: 1.02,
      indentRadiusScale: 0.96,
      bulgeRatio: 0.58,
      wholeBodySquash: 1.42,
      plasticRetention: 0.0,
      rimCrispness: 0.55,
      stretchScale: 0.76,
      stickyTether: 0.02,
    },
    recoveryProfile: {
      recoveryDurationSec: [0.25, 0.65],
      dampingBoost: 0.52,
      jiggleCycles: 1.65,
      overshoot: 0.38,
      secondaryRebound: 0.0,
      reflowRate: 1.85,
    },
    internalProfile: {
      structureKind: 'jelly-flow',
      internalMobility: 0.78,
      bubbleCount: 16,
      flowIntensity: 0.82,
      scatterIntensity: 0.78,
      strandCount: 0,
      strandMaxLength: 0,
      strandBreakLength: 0,
    },
    audioProfile: {
      kind: 'jelly',
      presetId: 'bouncy-jelly',
      summary: '湿润轻挤压 · Q弹高频晃动回弹',
      pitchBias: 1.05,
      loudnessTrim: 0.96,
      wetnessGain: 0.84,
      stretchGain: 0.82,
      granularityGain: 0.0,
      airGain: 0.18,
      actions: {
        lightPress: '湿润轻响触感',
        heavyPress: '饱满Q弹挤压',
        drag: '内部果冻晃动',
        release: '快速弹性过冲回弹',
      },
    },
    bagInteractionProfile: {
      filmFollowRate: 18.0,
      filmRecoveryBoost: 0.88,
      filmPhaseLag: 0.34,
      filmWrinkleScale: 0.82,
      filmDragCoupling: 0.32,
      bulgeLiftScale: 1.12,
      containPadding: 0.016,
    },
    uiMeta: {
      shortTag: '半透边缘散射 · 快速过冲回弹',
      description: '边缘透光且含动态内部流动层，按压周围明显鼓起、松手快速弹性过冲并连绵晃动。',
      experienceTip: '快速按压并松手，观察弹性过冲与内部晃动',
      surfaceTextureSummary: '半透明内层流动 + 柔和湿润高光',
      audioSummary: '润泽挤压 + 弹性晃动回弹',
      swatchGradient: 'radial-gradient(circle at 28% 26%, #FFF1F4, #F8B0BC 52%, #DE6F82)',
      swatchPattern: 'jelly',
    },
  },
  {
    materialId: 'stretchy-slime',
    name: '拉丝黏液',
    coreParams: {
      softness: 0.95,
      stiffness: 0.08,
      elasticity: 0.3,
      damping: 0.85,
      recoverySpeed: 0.28,
      stretchability: 0.98,
      viscosity: 0.95,
      cohesion: 0.78,
      friction: 0.2,
      volumePreservation: 0.86,
      surfaceGloss: 0.96,
      translucency: 0.38,
      granularity: 0.02,
      internalMobility: 0.94,
    },
    visualProfile: {
      roughnessBase: 0.075,
      roughnessScale: 0.12,
      clearcoat: 1.0,
      clearcoatRoughness: 0.03,
      transmission: 0.34,
      thickness: 0.9,
      ior: 1.44,
      sheen: 0.0,
      sheenRoughness: 0.22,
      sheenColor: '#FFF5E4',
      emissiveTint: '#F2C07E',
      emissiveIntensity: 0.04,
      attenuationColor: '#EEB065',
      attenuationDistance: 1.55,
      envMapIntensity: 2.05,
      pressDarkening: 0.06,
      rimTranslucency: 0.42,
      surfaceTint: '#FFE9C6',
      surfaceTintStrength: 0.12,
      saturationScale: 1.06,
      lightnessShift: 0.03,
    },
    surfaceProfile: {
      microTextureId: 'stretchy-slime',
      primaryTextureLabel: '连续湿润流动纹路',
      secondaryTextureLabel: '镜面水润反光膜',
      microNormalStrength: 0.46,
      triplanarScale: 3.6,
      microRoughnessWeight: 0.1,
      microAlbedoWeight: 0.16,
      baseNormalRetention: 0.38,
      wetness: 1.0,
      friction: 0.2,
      granularity: 0.02,
    },
    deformationProfile: {
      behaviorMode: 'slime',
      indentDepthScale: 1.12,
      indentRadiusScale: 1.18,
      bulgeRatio: 0.56,
      wholeBodySquash: 0.82,
      plasticRetention: 0.14,
      rimCrispness: 0.24,
      stretchScale: 2.25,
      stickyTether: 0.92,
    },
    recoveryProfile: {
      recoveryDurationSec: [1.0, 2.5],
      dampingBoost: 1.24,
      jiggleCycles: 0.52,
      overshoot: 0.06,
      secondaryRebound: 0.0,
      reflowRate: 0.34,
    },
    internalProfile: {
      structureKind: 'slime-strands',
      internalMobility: 0.94,
      bubbleCount: 10,
      flowIntensity: 0.92,
      scatterIntensity: 0.44,
      strandCount: 5,
      strandMaxLength: 0.62,
      strandBreakLength: 0.56,
    },
    audioProfile: {
      kind: 'slime',
      presetId: 'stretchy-slime',
      summary: '细腻黏连拉伸 · 断丝轻响回流',
      pitchBias: 1.0,
      loudnessTrim: 0.94,
      wetnessGain: 0.95,
      stretchGain: 1.32,
      granularityGain: 0.0,
      airGain: 0.24,
      actions: {
        lightPress: '细腻湿润黏连',
        heavyPress: '柔软黏液扩散挤压',
        drag: '拉丝延展与断丝分离',
        release: '缓慢聚拢回流',
      },
    },
    bagInteractionProfile: {
      filmFollowRate: 13.5,
      filmRecoveryBoost: 1.18,
      filmPhaseLag: 0.16,
      filmWrinkleScale: 0.92,
      filmDragCoupling: 0.72,
      bulgeLiftScale: 1.04,
      containPadding: 0.02,
    },
    uiMeta: {
      shortTag: '水润流纹 · 多股黏丝拉扯',
      badge: '高延展',
      description: '表面湿润连续反光，按压向四周摊开，拖动拉出粗细不一的黏液连接并在极限处自然断开回缩。',
      experienceTip: '按住拖动，体验多股黏性拉丝与断丝回流',
      surfaceTextureSummary: '流动纹路 + 湿润连续高光',
      audioSummary: '细腻黏连 + 柔韧拉丝 + 短促断丝',
      swatchGradient: 'radial-gradient(circle at 26% 24%, #FFF2CF, #EBA74D 56%, #B86E1D)',
      swatchPattern: 'slime',
    },
  },
  {
    materialId: 'mochi-dough',
    name: '糯米团子',
    coreParams: {
      softness: 0.85,
      stiffness: 0.22,
      elasticity: 0.68,
      damping: 0.62,
      recoverySpeed: 0.54,
      stretchability: 0.82,
      viscosity: 0.55,
      cohesion: 0.94,
      friction: 0.54,
      volumePreservation: 0.9,
      surfaceGloss: 0.14,
      translucency: 0.08,
      granularity: 0.18,
      internalMobility: 0.42,
    },
    visualProfile: {
      roughnessBase: 0.84,
      roughnessScale: 0.92,
      clearcoat: 0.06,
      clearcoatRoughness: 0.58,
      transmission: 0.0,
      thickness: 0.0,
      ior: 1.39,
      sheen: 0.82,
      sheenRoughness: 0.78,
      sheenColor: '#FFFDF7',
      emissiveTint: '#FFF6E8',
      emissiveIntensity: 0.015,
      attenuationColor: '#FFF7EC',
      attenuationDistance: 1.9,
      envMapIntensity: 0.8,
      pressDarkening: 0.1,
      rimTranslucency: 0.12,
      surfaceTint: '#FFFBF3',
      surfaceTintStrength: 0.18,
      saturationScale: 0.88,
      lightnessShift: 0.07,
    },
    surfaceProfile: {
      microTextureId: 'mochi-dough',
      primaryTextureLabel: '细腻糯米粉感哑光',
      secondaryTextureLabel: '局部柔润微粒',
      microNormalStrength: 0.62,
      triplanarScale: 8.5,
      microRoughnessWeight: 0.28,
      microAlbedoWeight: 0.2,
      baseNormalRetention: 0.58,
      wetness: 0.1,
      friction: 0.54,
      granularity: 0.18,
    },
    deformationProfile: {
      behaviorMode: 'mochi',
      indentDepthScale: 0.98,
      indentRadiusScale: 1.04,
      bulgeRatio: 0.56,
      wholeBodySquash: 1.04,
      plasticRetention: 0.16,
      rimCrispness: 0.26,
      stretchScale: 1.56,
      stickyTether: 0.46,
    },
    recoveryProfile: {
      recoveryDurationSec: [0.7, 1.4],
      dampingBoost: 1.02,
      jiggleCycles: 0.82,
      overshoot: 0.08,
      secondaryRebound: 0.06,
      reflowRate: 0.68,
    },
    internalProfile: {
      structureKind: 'mochi-gluten',
      internalMobility: 0.42,
      bubbleCount: 0,
      flowIntensity: 0.22,
      scatterIntensity: 0.22,
      strandCount: 0,
      strandMaxLength: 0,
      strandBreakLength: 0,
    },
    audioProfile: {
      kind: 'mochi',
      presetId: 'mochi-dough',
      summary: '柔韧筋道挤压 · 细微黏弹摩擦',
      pitchBias: 0.94,
      loudnessTrim: 1.0,
      wetnessGain: 0.18,
      stretchGain: 0.96,
      granularityGain: 0.1,
      airGain: 0.35,
      actions: {
        lightPress: '细腻粉感轻压',
        heavyPress: '圆润柔韧压缩',
        drag: '筋道黏弹拉扯摩擦',
        release: '软弹缓和回正',
      },
    },
    bagInteractionProfile: {
      filmFollowRate: 13.0,
      filmRecoveryBoost: 1.12,
      filmPhaseLag: 0.12,
      filmWrinkleScale: 1.28,
      filmDragCoupling: 0.68,
      bulgeLiftScale: 1.06,
      containPadding: 0.017,
    },
    uiMeta: {
      shortTag: '柔粉哑光 · 圆润韧性拉扯',
      description: '细腻糯米粉质感与局部微润光泽，按压形成圆润凹陷并保留轻微指印，拉扯柔韧不断面。',
      experienceTip: '轻按后向一侧缓慢拉扯，感受粉感韧性缩回',
      surfaceTextureSummary: '细腻粉感哑光 + 局部柔润微粒',
      audioSummary: '柔和挤压 + 细微黏弹摩擦',
      swatchGradient: 'radial-gradient(circle at 32% 28%, #FFFFFF, #F3E8D8 65%, #D9C4AA)',
      swatchPattern: 'powder',
    },
  },
  {
    materialId: 'whipped-cream',
    name: '绵密奶油',
    coreParams: {
      softness: 0.88,
      stiffness: 0.15,
      elasticity: 0.2,
      damping: 0.9,
      recoverySpeed: 0.26,
      stretchability: 0.65,
      viscosity: 0.82,
      cohesion: 0.72,
      friction: 0.28,
      volumePreservation: 0.88,
      surfaceGloss: 0.28,
      translucency: 0.02,
      granularity: 0.14,
      internalMobility: 0.64,
    },
    visualProfile: {
      roughnessBase: 0.54,
      roughnessScale: 0.68,
      clearcoat: 0.14,
      clearcoatRoughness: 0.48,
      transmission: 0.0,
      thickness: 0.0,
      ior: 1.4,
      sheen: 0.58,
      sheenRoughness: 0.62,
      sheenColor: '#FFF7EE',
      emissiveTint: '#000000',
      emissiveIntensity: 0.0,
      attenuationColor: '#FAF2E8',
      attenuationDistance: 2.0,
      envMapIntensity: 0.96,
      pressDarkening: 0.12,
      rimTranslucency: 0.04,
      surfaceTint: '#FBF5EE',
      surfaceTintStrength: 0.15,
      saturationScale: 0.9,
      lightnessShift: 0.04,
    },
    surfaceProfile: {
      microTextureId: 'whipped-cream',
      primaryTextureLabel: '自然裱花丝滑纹',
      secondaryTextureLabel: '细密微泡体积感',
      microNormalStrength: 0.84,
      triplanarScale: 5.4,
      microRoughnessWeight: 0.24,
      microAlbedoWeight: 0.18,
      baseNormalRetention: 0.52,
      wetness: 0.28,
      friction: 0.28,
      granularity: 0.14,
    },
    deformationProfile: {
      behaviorMode: 'cream',
      indentDepthScale: 1.16,
      indentRadiusScale: 1.06,
      bulgeRatio: 0.68,
      wholeBodySquash: 0.88,
      plasticRetention: 0.54,
      rimCrispness: 0.48,
      stretchScale: 1.08,
      stickyTether: 0.32,
    },
    recoveryProfile: {
      recoveryDurationSec: [1.0, 2.0],
      dampingBoost: 1.56,
      jiggleCycles: 0.28,
      overshoot: 0.0,
      secondaryRebound: 0.0,
      reflowRate: 0.24,
    },
    internalProfile: {
      structureKind: 'cream-whirl',
      internalMobility: 0.64,
      bubbleCount: 0,
      flowIntensity: 0.32,
      scatterIntensity: 0.14,
      strandCount: 0,
      strandMaxLength: 0,
      strandBreakLength: 0,
    },
    audioProfile: {
      kind: 'cream',
      presetId: 'whipped-cream',
      summary: '低沉绵密挤压 · 柔滑堆积摩擦',
      pitchBias: 0.98,
      loudnessTrim: 1.02,
      wetnessGain: 0.36,
      stretchGain: 0.88,
      granularityGain: 0.06,
      airGain: 0.46,
      actions: {
        lightPress: '绵密丝滑摩擦',
        heavyPress: '低沉柔软挤压堆积',
        drag: '短距柔滑奶油抹推',
        release: '轻微形态滞留回复',
      },
    },
    bagInteractionProfile: {
      filmFollowRate: 12.0,
      filmRecoveryBoost: 1.25,
      filmPhaseLag: 0.1,
      filmWrinkleScale: 1.1,
      filmDragCoupling: 0.54,
      bulgeLiftScale: 1.24,
      containPadding: 0.018,
    },
    uiMeta: {
      shortTag: '裱花微泡 · 挤压堆积留形',
      description: '丝绒细腻奶油裱花纹理，按压局部塌陷并向四周柔软堆积起褶，保留部分挤压形态直至重捏。',
      experienceTip: '重压并轻推，感受奶油塌陷堆积与留形',
      surfaceTextureSummary: '自然裱花纹路 + 细密气泡体积感',
      audioSummary: '低沉柔软挤压 + 绵密堆积摩擦',
      swatchGradient: 'radial-gradient(circle at 30% 28%, #FFFDFB, #EAE0F2 56%, #B494C8)',
      swatchPattern: 'cream',
    },
  },
  {
    materialId: 'kinetic-sand',
    name: '动力流沙',
    coreParams: {
      softness: 0.55,
      stiffness: 0.6,
      elasticity: 0.12,
      damping: 0.8,
      recoverySpeed: 0.08,
      stretchability: 0.18,
      viscosity: 0.45,
      cohesion: 0.42,
      friction: 0.88,
      volumePreservation: 0.72,
      surfaceGloss: 0.04,
      translucency: 0.0,
      granularity: 0.98,
      internalMobility: 0.85,
    },
    visualProfile: {
      roughnessBase: 0.96,
      roughnessScale: 1.05,
      clearcoat: 0.0,
      clearcoatRoughness: 0.95,
      transmission: 0.0,
      thickness: 0.0,
      ior: 1.48,
      sheen: 0.24,
      sheenRoughness: 0.94,
      sheenColor: '#FDE6BE',
      emissiveTint: '#000000',
      emissiveIntensity: 0.0,
      attenuationColor: '#DFB274',
      attenuationDistance: 2.0,
      envMapIntensity: 0.64,
      pressDarkening: 0.34,
      rimTranslucency: 0.0,
      surfaceTint: '#E8C690',
      surfaceTintStrength: 0.26,
      saturationScale: 0.92,
      lightnessShift: 0.02,
    },
    surfaceProfile: {
      microTextureId: 'kinetic-sand',
      primaryTextureLabel: '多尺度不规则石英沙粒',
      secondaryTextureLabel: '颗粒间自然阴影与压实感',
      microNormalStrength: 1.55,
      triplanarScale: 11.5,
      microRoughnessWeight: 0.36,
      microAlbedoWeight: 0.46,
      baseNormalRetention: 0.42,
      wetness: 0.02,
      friction: 0.88,
      granularity: 0.98,
    },
    deformationProfile: {
      behaviorMode: 'sand',
      indentDepthScale: 1.24,
      indentRadiusScale: 0.92,
      bulgeRatio: 0.74,
      wholeBodySquash: 0.52,
      plasticRetention: 0.94,
      rimCrispness: 0.86,
      stretchScale: 0.28,
      stickyTether: 0.02,
    },
    recoveryProfile: {
      recoveryDurationSec: [2.2, 4.0],
      dampingBoost: 2.1,
      jiggleCycles: 0.08,
      overshoot: 0.0,
      secondaryRebound: 0.0,
      reflowRate: 0.04,
    },
    internalProfile: {
      structureKind: 'sand-grains',
      internalMobility: 0.85,
      bubbleCount: 0,
      flowIntensity: 0.0,
      scatterIntensity: 0.0,
      strandCount: 0,
      strandMaxLength: 0,
      strandBreakLength: 0,
    },
    audioProfile: {
      kind: 'sand',
      presetId: 'kinetic-sand',
      summary: '细腻沙沙颗粒摩擦 · 压实低沉沙响',
      pitchBias: 1.0,
      loudnessTrim: 0.95,
      wetnessGain: 0.02,
      stretchGain: 1.15,
      granularityGain: 1.0,
      airGain: 0.1,
      actions: {
        lightPress: '细小颗粒轻触沙响',
        heavyPress: '颗粒压实低沉挤压',
        drag: '细腻沙沙颗粒摩擦',
        release: '细碎颗粒滑动与重塑流动',
      },
    },
    bagInteractionProfile: {
      filmFollowRate: 14.5,
      filmRecoveryBoost: 1.35,
      filmPhaseLag: 0.04,
      filmWrinkleScale: 1.05,
      filmDragCoupling: 0.22,
      bulgeLiftScale: 1.32,
      containPadding: 0.02,
    },
    uiMeta: {
      shortTag: '分级颗粒 · 压实定型不弹回',
      badge: '可压成沙',
      description: '哑光多尺度细沙颗粒结构，按压发生颗粒位移、受压压实与边缘堆沙且保留指印，点「重捏」聚沙复原。',
      experienceTip: '按压压实成型，再点「重捏」观察颗粒聚拢复原',
      surfaceTextureSummary: '分级不规则沙粒 + 颗粒间自然阴影',
      audioSummary: '细沙沙沙摩擦 + 压实颗粒声',
      swatchGradient: 'radial-gradient(circle at 30% 28%, #F8DFB4, #D5A362 62%, #9A6733)',
      swatchPattern: 'sand',
    },
  },
  {
    materialId: 'crystal-putty',
    name: '水晶冰泥',
    coreParams: {
      softness: 0.72,
      stiffness: 0.42,
      elasticity: 0.7,
      damping: 0.42,
      recoverySpeed: 0.66,
      stretchability: 0.52,
      viscosity: 0.4,
      cohesion: 0.9,
      friction: 0.18,
      volumePreservation: 0.88,
      surfaceGloss: 0.95,
      translucency: 0.82,
      granularity: 0.26,
      internalMobility: 0.56,
    },
    visualProfile: {
      roughnessBase: 0.055,
      roughnessScale: 0.1,
      clearcoat: 1.0,
      clearcoatRoughness: 0.025,
      transmission: 0.74,
      thickness: 1.48,
      ior: 1.49,
      sheen: 0.0,
      sheenRoughness: 0.18,
      sheenColor: '#F0FAFF',
      emissiveTint: '#BCE4FA',
      emissiveIntensity: 0.048,
      attenuationColor: '#A9D6F2',
      attenuationDistance: 1.75,
      envMapIntensity: 2.15,
      pressDarkening: 0.05,
      rimTranslucency: 0.68,
      surfaceTint: '#DFF3FF',
      surfaceTintStrength: 0.22,
      saturationScale: 0.96,
      lightnessShift: 0.07,
    },
    surfaceProfile: {
      microTextureId: 'crystal-putty',
      primaryTextureLabel: '细微冰晶折光纹',
      secondaryTextureLabel: '不规则内嵌气泡折射',
      microNormalStrength: 0.54,
      triplanarScale: 6.8,
      microRoughnessWeight: 0.16,
      microAlbedoWeight: 0.22,
      baseNormalRetention: 0.3,
      wetness: 0.9,
      friction: 0.18,
      granularity: 0.26,
    },
    deformationProfile: {
      behaviorMode: 'crystal',
      indentDepthScale: 0.84,
      indentRadiusScale: 0.82,
      bulgeRatio: 0.46,
      wholeBodySquash: 0.76,
      plasticRetention: 0.04,
      rimCrispness: 0.78,
      stretchScale: 0.78,
      stickyTether: 0.22,
    },
    recoveryProfile: {
      recoveryDurationSec: [0.5, 1.0],
      dampingBoost: 0.84,
      jiggleCycles: 1.05,
      overshoot: 0.18,
      secondaryRebound: 0.0,
      reflowRate: 0.94,
    },
    internalProfile: {
      structureKind: 'crystal-bubbles',
      internalMobility: 0.56,
      bubbleCount: 42,
      flowIntensity: 0.42,
      scatterIntensity: 0.88,
      strandCount: 0,
      strandMaxLength: 0,
      strandBreakLength: 0,
    },
    audioProfile: {
      kind: 'crystal',
      presetId: 'crystal-putty',
      summary: '轻微晶体摩擦 · 紧实柔韧挤压',
      pitchBias: 1.14,
      loudnessTrim: 0.94,
      wetnessGain: 0.62,
      stretchGain: 0.9,
      granularityGain: 0.44,
      airGain: 0.14,
      actions: {
        lightPress: '清冽微晶轻触摩擦',
        heavyPress: '紧实柔韧冰泥挤压',
        drag: '细腻冰晶滑移摩擦',
        release: '清透弹性微颤恢复',
      },
    },
    bagInteractionProfile: {
      filmFollowRate: 16.5,
      filmRecoveryBoost: 1.02,
      filmPhaseLag: 0.18,
      filmWrinkleScale: 1.24,
      filmDragCoupling: 0.48,
      bulgeLiftScale: 0.98,
      containPadding: 0.017,
    },
    uiMeta: {
      shortTag: '冰晶气泡 · 紧实清透微脆感',
      description: '晶莹半透且内部悬浮大小不一的灵动气泡与冰晶细纹，按压比果冻更紧实明确，恢复带轻微弹性晃动。',
      experienceTip: '慢压并近距离观察内部不规则气泡随形变滑移',
      surfaceTextureSummary: '冰晶细纹 + 不规则内部气泡折射',
      audioSummary: '轻微晶体摩擦 + 紧实挤压微弹',
      swatchGradient: 'radial-gradient(circle at 26% 24%, #F4FBFF, #A8D9F6 54%, #5A9AC8)',
      swatchPattern: 'crystal',
    },
  },
  {
    materialId: 'cloud-mousse',
    name: '云朵慕斯',
    coreParams: {
      softness: 0.96,
      stiffness: 0.12,
      elasticity: 0.4,
      damping: 0.8,
      recoverySpeed: 0.25,
      stretchability: 0.42,
      viscosity: 0.7,
      cohesion: 0.68,
      friction: 0.36,
      volumePreservation: 0.46,
      surfaceGloss: 0.04,
      translucency: 0.06,
      granularity: 0.24,
      internalMobility: 0.32,
    },
    visualProfile: {
      roughnessBase: 0.9,
      roughnessScale: 0.98,
      clearcoat: 0.0,
      clearcoatRoughness: 0.9,
      transmission: 0.0,
      thickness: 0.0,
      ior: 1.34,
      sheen: 0.95,
      sheenRoughness: 0.86,
      sheenColor: '#FFFDF9',
      emissiveTint: '#FFF6EF',
      emissiveIntensity: 0.045,
      attenuationColor: '#FFF8F2',
      attenuationDistance: 2.0,
      envMapIntensity: 0.62,
      pressDarkening: 0.14,
      rimTranslucency: 0.16,
      surfaceTint: '#FFF8F2',
      surfaceTintStrength: 0.3,
      saturationScale: 0.72,
      lightnessShift: 0.12,
    },
    surfaceProfile: {
      microTextureId: 'cloud-mousse',
      primaryTextureLabel: '超细空气微泡孔',
      secondaryTextureLabel: '轻盈蓬松起伏肌理',
      microNormalStrength: 0.58,
      triplanarScale: 9.2,
      microRoughnessWeight: 0.24,
      microAlbedoWeight: 0.22,
      baseNormalRetention: 0.4,
      wetness: 0.03,
      friction: 0.36,
      granularity: 0.24,
    },
    deformationProfile: {
      behaviorMode: 'mousse',
      indentDepthScale: 1.28,
      indentRadiusScale: 1.34,
      bulgeRatio: 0.24,
      wholeBodySquash: 1.12,
      plasticRetention: 0.08,
      rimCrispness: 0.12,
      stretchScale: 0.52,
      stickyTether: 0.12,
    },
    recoveryProfile: {
      recoveryDurationSec: [1.2, 2.2],
      dampingBoost: 1.48,
      jiggleCycles: 0.24,
      overshoot: 0.0,
      secondaryRebound: 0.05,
      reflowRate: 0.36,
    },
    internalProfile: {
      structureKind: 'mousse-cells',
      internalMobility: 0.32,
      bubbleCount: 0,
      flowIntensity: 0.12,
      scatterIntensity: 0.34,
      strandCount: 0,
      strandMaxLength: 0,
      strandBreakLength: 0,
    },
    audioProfile: {
      kind: 'mousse',
      presetId: 'cloud-mousse',
      summary: '轻盈空气压缩 · 绵软慢恢复声',
      pitchBias: 0.9,
      loudnessTrim: 1.04,
      wetnessGain: 0.08,
      stretchGain: 0.72,
      granularityGain: 0.08,
      airGain: 1.0,
      actions: {
        lightPress: '轻盈空气微孔压缩',
        heavyPress: '蓬松大范围轻柔下陷',
        drag: '云感柔软绵密摩擦',
        release: '轻柔空气回充慢复原',
      },
    },
    bagInteractionProfile: {
      filmFollowRate: 10.5,
      filmRecoveryBoost: 0.96,
      filmPhaseLag: 0.14,
      filmWrinkleScale: 0.76,
      filmDragCoupling: 0.36,
      bulgeLiftScale: 0.86,
      containPadding: 0.017,
    },
    uiMeta: {
      shortTag: '低饱和微泡 · 极软云感慢压',
      description: '低饱和柔光云朵慕斯，超细微泡孔结构受压发生大范围平滑塌陷，松手轻柔回充不弹跳。',
      experienceTip: '轻触长按，感受大范围蓬松空气压缩与温柔回升',
      surfaceTextureSummary: '超细微小泡孔 + 轻盈不规则起伏',
      audioSummary: '柔和空气压缩 + 轻盈绵密慢恢复',
      swatchGradient: 'radial-gradient(circle at 32% 28%, #FFFFFF, #FBF0E9 58%, #E6CFC2)',
      swatchPattern: 'mousse',
    },
  },
];

export const MATERIAL_PRESET_MAP: Record<MaterialPresetId, MaterialPreset> =
  MATERIAL_PRESETS.reduce(
    (acc, preset) => {
      acc[preset.materialId] = preset;
      return acc;
    },
    {} as Record<MaterialPresetId, MaterialPreset>,
  );

export const DEFAULT_TOY_MATERIAL_PRESET: Record<ToyId, MaterialPresetId> = {
  'roasted-sweet-potato': 'slow-foam',
  'crispy-sweet-potato': 'mochi-dough',
  'purple-yam-cream': 'whipped-cream',
  'peach-jelly': 'bouncy-jelly',
};

export function materialPresetToPhysics(
  preset: MaterialPreset,
  brittleness = 0,
): ToyPhysicsParams {
  const cp = preset.coreParams;
  return {
    softness: cp.softness,
    elasticity: cp.elasticity,
    viscosity: cp.viscosity,
    resistance: cp.stiffness,
    recovery: cp.recoverySpeed,
    friction: cp.friction,
    brittleness,
  };
}
