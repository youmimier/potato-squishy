import type { MaterialKind, MaterialPresetId, ToyId, ToyPhysicsParams } from '../types/toy';

export interface MaterialPreset {
  materialId: MaterialPresetId;
  name: string;
  shortTag: string;
  badge?: string;
  description: string;
  swatchGradient: string;
  visualParameters: {
    roughnessOverride: number | null;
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
  };
  deformationParameters: {
    softness: number;
    resistance: number;
    indentDepthScale: number;
    bulgeRatio: number;
    wholeBodySquash: number;
  };
  recoveryParameters: {
    elasticity: number;
    recovery: number;
    viscosity: number;
    dampingBoost: number;
    jiggleCycles: number;
  };
  stretchParameters: {
    /** Pull amplitude multiplier during drag (slime = 2.15, mochi = 1.45, foam = 0.72) */
    stretchability: number;
    /** Sticky tether cohesion (0..1) — slime forms visible elastic pull ridges */
    stickyTether: number;
    /** Viscous reflow speed after release (lower = slower gooey melt-back) */
    reflowRate: number;
  };
  surfaceProperties: {
    friction: number;
    normalIntensity: number;
    wetness: number;
  };
  audioProfile: {
    kind: MaterialKind;
    pitchBias: number;
    wetnessGain: number;
    stretchGain: number;
  };
}

export const MATERIAL_PRESETS: MaterialPreset[] = [
  {
    materialId: 'slow-foam',
    name: '慢回弹海绵',
    shortTag: '哑光软糯 · 记忆慢回弹',
    description: '高柔软度、较大深陷形变与高阻尼慢速恢复，哑光细腻手感，适合烤红薯。',
    swatchGradient: 'linear-gradient(135deg, #D89464, #8D4934)',
    visualParameters: {
      roughnessOverride: null,
      roughnessScale: 1.0,
      clearcoat: 0.08,
      clearcoatRoughness: 0.54,
      transmission: 0.0,
      thickness: 0.0,
      ior: 1.42,
      sheen: 0.12,
      sheenRoughness: 0.85,
      sheenColor: '#F6E8D8',
      emissiveTint: '#000000',
      emissiveIntensity: 0.0,
      attenuationColor: '#FFFFFF',
      attenuationDistance: 2.0,
      envMapIntensity: 0.9,
    },
    deformationParameters: {
      softness: 0.9,
      resistance: 0.34,
      indentDepthScale: 1.16,
      bulgeRatio: 0.44,
      wholeBodySquash: 0.95,
    },
    recoveryParameters: {
      elasticity: 0.2,
      recovery: 0.16,
      viscosity: 0.93,
      dampingBoost: 1.32,
      jiggleCycles: 0.4,
    },
    stretchParameters: {
      stretchability: 0.74,
      stickyTether: 0.1,
      reflowRate: 0.48,
    },
    surfaceProperties: {
      friction: 0.64,
      normalIntensity: 1.0,
      wetness: 0.08,
    },
    audioProfile: {
      kind: 'soft-dough',
      pitchBias: 0.96,
      wetnessGain: 0.12,
      stretchGain: 0.72,
    },
  },
  {
    materialId: 'bouncy-jelly',
    name: 'Q弹果冻',
    shortTag: '晶透散射 · 高频回弹',
    description: '半透明动态透光质感、中高形变幅度、快速回弹与连绵内部晃动。',
    swatchGradient: 'linear-gradient(135deg, #FFD8DC, #EB8B98)',
    visualParameters: {
      roughnessOverride: 0.1,
      roughnessScale: 0.18,
      clearcoat: 0.62,
      clearcoatRoughness: 0.13,
      transmission: 0.62,
      thickness: 1.25,
      ior: 1.36,
      sheen: 0.0,
      sheenRoughness: 0.4,
      sheenColor: '#FFE8EC',
      emissiveTint: '#F8A9B2',
      emissiveIntensity: 0.055,
      attenuationColor: '#FF96A4',
      attenuationDistance: 1.45,
      envMapIntensity: 1.45,
    },
    deformationParameters: {
      softness: 0.78,
      resistance: 0.38,
      indentDepthScale: 0.98,
      bulgeRatio: 0.5,
      wholeBodySquash: 1.35,
    },
    recoveryParameters: {
      elasticity: 0.98,
      recovery: 0.96,
      viscosity: 0.07,
      dampingBoost: 0.7,
      jiggleCycles: 1.48,
    },
    stretchParameters: {
      stretchability: 0.85,
      stickyTether: 0.04,
      reflowRate: 1.5,
    },
    surfaceProperties: {
      friction: 0.12,
      normalIntensity: 0.36,
      wetness: 0.88,
    },
    audioProfile: {
      kind: 'jelly',
      pitchBias: 1.06,
      wetnessGain: 0.92,
      stretchGain: 0.85,
    },
  },
  {
    materialId: 'stretchy-slime',
    name: '拉丝黏液',
    shortTag: '湿润高光 · 黏稠拉丝',
    description: '超高延展性与粘性连接，拖动拉出丝滑黏峰，松手后缓慢回流，表面湿润透亮。',
    swatchGradient: 'linear-gradient(135deg, #FFE4B5, #E49A42)',
    visualParameters: {
      roughnessOverride: 0.09,
      roughnessScale: 0.14,
      clearcoat: 1.0,
      clearcoatRoughness: 0.035,
      transmission: 0.3,
      thickness: 0.85,
      ior: 1.44,
      sheen: 0.0,
      sheenRoughness: 0.25,
      sheenColor: '#FFF5E2',
      emissiveTint: '#F5C487',
      emissiveIntensity: 0.035,
      attenuationColor: '#F2B872',
      attenuationDistance: 1.6,
      envMapIntensity: 2.0,
    },
    deformationParameters: {
      softness: 0.96,
      resistance: 0.12,
      indentDepthScale: 1.12,
      bulgeRatio: 0.42,
      wholeBodySquash: 0.78,
    },
    recoveryParameters: {
      elasticity: 0.28,
      recovery: 0.24,
      viscosity: 0.88,
      dampingBoost: 1.18,
      jiggleCycles: 0.55,
    },
    stretchParameters: {
      stretchability: 2.15,
      stickyTether: 0.88,
      reflowRate: 0.38,
    },
    surfaceProperties: {
      friction: 0.18,
      normalIntensity: 0.42,
      wetness: 1.0,
    },
    audioProfile: {
      kind: 'slime',
      pitchBias: 1.0,
      wetnessGain: 1.0,
      stretchGain: 1.25,
    },
  },
  {
    materialId: 'mochi-dough',
    name: '糯米团子',
    shortTag: '柔粉哑光 · 软糯有韧性',
    description: '细腻粉感哑光表皮，按压柔软且富有筋道韧性，拉扯顺滑、柔弹回正。',
    swatchGradient: 'linear-gradient(135deg, #FFFDF8, #EBDCC8)',
    visualParameters: {
      roughnessOverride: 0.86,
      roughnessScale: 0.95,
      clearcoat: 0.02,
      clearcoatRoughness: 0.72,
      transmission: 0.0,
      thickness: 0.0,
      ior: 1.38,
      sheen: 0.78,
      sheenRoughness: 0.82,
      sheenColor: '#FFFDF8',
      emissiveTint: '#000000',
      emissiveIntensity: 0.0,
      attenuationColor: '#FFF8EE',
      attenuationDistance: 2.0,
      envMapIntensity: 0.78,
    },
    deformationParameters: {
      softness: 0.84,
      resistance: 0.46,
      indentDepthScale: 0.94,
      bulgeRatio: 0.52,
      wholeBodySquash: 1.05,
    },
    recoveryParameters: {
      elasticity: 0.58,
      recovery: 0.52,
      viscosity: 0.62,
      dampingBoost: 1.05,
      jiggleCycles: 0.85,
    },
    stretchParameters: {
      stretchability: 1.48,
      stickyTether: 0.42,
      reflowRate: 0.82,
    },
    surfaceProperties: {
      friction: 0.56,
      normalIntensity: 0.72,
      wetness: 0.05,
    },
    audioProfile: {
      kind: 'mochi',
      pitchBias: 0.94,
      wetnessGain: 0.18,
      stretchGain: 0.95,
    },
  },
  {
    materialId: 'whipped-cream',
    name: '绵密奶油',
    shortTag: '丝绒微泡 · 柔滑堆积',
    description: '空气感绵密奶油质地，极低按压阻力与自然挤压堆积，释放细腻轻盈气泡感。',
    swatchGradient: 'linear-gradient(135deg, #F6EFFA, #9C72B3)',
    visualParameters: {
      roughnessOverride: 0.6,
      roughnessScale: 0.75,
      clearcoat: 0.08,
      clearcoatRoughness: 0.56,
      transmission: 0.0,
      thickness: 0.0,
      ior: 1.4,
      sheen: 0.52,
      sheenRoughness: 0.68,
      sheenColor: '#FAF2E8',
      emissiveTint: '#000000',
      emissiveIntensity: 0.0,
      attenuationColor: '#FAF2E8',
      attenuationDistance: 2.0,
      envMapIntensity: 0.95,
    },
    deformationParameters: {
      softness: 0.92,
      resistance: 0.14,
      indentDepthScale: 1.08,
      bulgeRatio: 0.48,
      wholeBodySquash: 0.92,
    },
    recoveryParameters: {
      elasticity: 0.46,
      recovery: 0.44,
      viscosity: 0.64,
      dampingBoost: 1.0,
      jiggleCycles: 0.72,
    },
    stretchParameters: {
      stretchability: 1.32,
      stickyTether: 0.3,
      reflowRate: 0.74,
    },
    surfaceProperties: {
      friction: 0.24,
      normalIntensity: 0.85,
      wetness: 0.25,
    },
    audioProfile: {
      kind: 'cream',
      pitchBias: 1.02,
      wetnessGain: 0.45,
      stretchGain: 0.92,
    },
  },
  {
    materialId: 'kinetic-sand',
    name: '动力流沙',
    shortTag: '颗粒哑光 · 可压成沙',
    badge: '可压成沙',
    description: '按压即刻塌陷碎散成细腻流沙颗粒，可在袋内反复揉捏成沙堆，点「重捏」重新压实成型。',
    swatchGradient: 'linear-gradient(135deg, #F3D4A0, #B87B44)',
    visualParameters: {
      roughnessOverride: 0.96,
      roughnessScale: 1.05,
      clearcoat: 0.0,
      clearcoatRoughness: 0.9,
      transmission: 0.0,
      thickness: 0.0,
      ior: 1.48,
      sheen: 0.34,
      sheenRoughness: 0.92,
      sheenColor: '#FFE8C2',
      emissiveTint: '#000000',
      emissiveIntensity: 0.0,
      attenuationColor: '#E5B97C',
      attenuationDistance: 2.0,
      envMapIntensity: 0.72,
    },
    deformationParameters: {
      softness: 0.94,
      resistance: 0.42,
      indentDepthScale: 1.32,
      bulgeRatio: 0.62,
      wholeBodySquash: 1.22,
    },
    recoveryParameters: {
      elasticity: 0.06,
      recovery: 0.07,
      viscosity: 0.98,
      dampingBoost: 1.65,
      jiggleCycles: 0.2,
    },
    stretchParameters: {
      stretchability: 0.55,
      stickyTether: 0.05,
      reflowRate: 0.14,
    },
    surfaceProperties: {
      friction: 0.86,
      normalIntensity: 1.65,
      wetness: 0.02,
    },
    audioProfile: {
      kind: 'sand',
      pitchBias: 1.0,
      wetnessGain: 0.05,
      stretchGain: 1.15,
    },
  },
  {
    materialId: 'crystal-putty',
    name: '水晶冰泥',
    shortTag: '清透高折 · 紧实 Q 韧',
    description: '高透亮玻璃感起泡冰泥，按压有清凉紧实阻力与缓慢回弹光泽。',
    swatchGradient: 'linear-gradient(135deg, #E2F5FF, #93C5E8)',
    visualParameters: {
      roughnessOverride: 0.05,
      roughnessScale: 0.1,
      clearcoat: 1.0,
      clearcoatRoughness: 0.02,
      transmission: 0.72,
      thickness: 1.4,
      ior: 1.48,
      sheen: 0.0,
      sheenRoughness: 0.2,
      sheenColor: '#F0FAFF',
      emissiveTint: '#C8E6FA',
      emissiveIntensity: 0.04,
      attenuationColor: '#B8DCF2',
      attenuationDistance: 1.8,
      envMapIntensity: 2.1,
    },
    deformationParameters: {
      softness: 0.62,
      resistance: 0.64,
      indentDepthScale: 0.86,
      bulgeRatio: 0.45,
      wholeBodySquash: 0.82,
    },
    recoveryParameters: {
      elasticity: 0.68,
      recovery: 0.58,
      viscosity: 0.54,
      dampingBoost: 0.95,
      jiggleCycles: 0.9,
    },
    stretchParameters: {
      stretchability: 1.38,
      stickyTether: 0.35,
      reflowRate: 0.72,
    },
    surfaceProperties: {
      friction: 0.14,
      normalIntensity: 0.25,
      wetness: 0.92,
    },
    audioProfile: {
      kind: 'jelly',
      pitchBias: 1.12,
      wetnessGain: 0.85,
      stretchGain: 0.95,
    },
  },
  {
    materialId: 'cloud-mousse',
    name: '云朵慕斯',
    shortTag: '蓬松空气 · 轻盈绵软',
    description: '像棉花糖云朵般极轻蓬松的发泡慕斯质地，轻轻一按便温柔下陷。',
    swatchGradient: 'linear-gradient(135deg, #FFFFFF, #F5DFD6)',
    visualParameters: {
      roughnessOverride: 0.88,
      roughnessScale: 0.96,
      clearcoat: 0.0,
      clearcoatRoughness: 0.8,
      transmission: 0.0,
      thickness: 0.0,
      ior: 1.36,
      sheen: 0.9,
      sheenRoughness: 0.85,
      sheenColor: '#FFFDF9',
      emissiveTint: '#FFF6EE',
      emissiveIntensity: 0.03,
      attenuationColor: '#FFF8F0',
      attenuationDistance: 2.0,
      envMapIntensity: 0.7,
    },
    deformationParameters: {
      softness: 0.97,
      resistance: 0.1,
      indentDepthScale: 1.2,
      bulgeRatio: 0.38,
      wholeBodySquash: 1.05,
    },
    recoveryParameters: {
      elasticity: 0.34,
      recovery: 0.38,
      viscosity: 0.72,
      dampingBoost: 1.24,
      jiggleCycles: 0.55,
    },
    stretchParameters: {
      stretchability: 1.15,
      stickyTether: 0.18,
      reflowRate: 0.65,
    },
    surfaceProperties: {
      friction: 0.34,
      normalIntensity: 0.55,
      wetness: 0.04,
    },
    audioProfile: {
      kind: 'cream',
      pitchBias: 0.92,
      wetnessGain: 0.25,
      stretchGain: 0.8,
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
  return {
    softness: preset.deformationParameters.softness,
    elasticity: preset.recoveryParameters.elasticity,
    viscosity: preset.recoveryParameters.viscosity,
    resistance: preset.deformationParameters.resistance,
    recovery: preset.recoveryParameters.recovery,
    friction: preset.surfaceProperties.friction,
    brittleness,
  };
}
