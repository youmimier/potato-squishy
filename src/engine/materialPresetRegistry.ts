import * as THREE from 'three';
import {
  DEFAULT_TOY_MATERIAL_PRESET,
  MATERIAL_PRESETS,
  MATERIAL_PRESET_MAP,
  materialPresetToPhysics,
  type BagInteractionProfile,
  type MaterialCoreParams,
  type MaterialPreset,
  type VisualProfile,
} from '../data/materialPresets';
import type { MaterialPresetId, ToyId, ToyPhysicsParams } from '../types/toy';

export type DevicePerfTier = 'high' | 'medium' | 'low';

let cachedPerfTier: DevicePerfTier | null = null;

/**
 * Detects device graphics/CPU tier so micro-textures & instanced internal particles
 * scale cleanly on lower-power mobile devices (V2.5 Section 5 & 9.2).
 */
export function detectDevicePerfTier(): DevicePerfTier {
  if (cachedPerfTier) return cachedPerfTier;
  if (typeof navigator === 'undefined') {
    cachedPerfTier = 'high';
    return cachedPerfTier;
  }
  const cores = navigator.hardwareConcurrency ?? 8;
  const mem = (navigator as unknown as { deviceMemory?: number }).deviceMemory ?? 8;
  const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
  if (cores <= 4 || mem <= 2) {
    cachedPerfTier = 'low';
  } else if (isMobile || cores <= 6 || mem <= 4) {
    cachedPerfTier = 'medium';
  } else {
    cachedPerfTier = 'high';
  }
  return cachedPerfTier;
}

export function getMicroTextureSize(tier = detectDevicePerfTier()): number {
  if (tier === 'low') return 128;
  return 256;
}

export function getParticleTierScale(tier = detectDevicePerfTier()): number {
  if (tier === 'low') return 0.45;
  if (tier === 'medium') return 0.72;
  return 1.0;
}

const lerp = THREE.MathUtils.lerp;

export function lerpCoreParams(
  a: MaterialCoreParams,
  b: MaterialCoreParams,
  t: number,
): MaterialCoreParams {
  return {
    softness: lerp(a.softness, b.softness, t),
    stiffness: lerp(a.stiffness, b.stiffness, t),
    elasticity: lerp(a.elasticity, b.elasticity, t),
    damping: lerp(a.damping, b.damping, t),
    recoverySpeed: lerp(a.recoverySpeed, b.recoverySpeed, t),
    stretchability: lerp(a.stretchability, b.stretchability, t),
    viscosity: lerp(a.viscosity, b.viscosity, t),
    cohesion: lerp(a.cohesion, b.cohesion, t),
    friction: lerp(a.friction, b.friction, t),
    volumePreservation: lerp(a.volumePreservation, b.volumePreservation, t),
    surfaceGloss: lerp(a.surfaceGloss, b.surfaceGloss, t),
    translucency: lerp(a.translucency, b.translucency, t),
    granularity: lerp(a.granularity, b.granularity, t),
    internalMobility: lerp(a.internalMobility, b.internalMobility, t),
  };
}

export function lerpPhysicsParams(
  a: ToyPhysicsParams,
  b: ToyPhysicsParams,
  t: number,
): ToyPhysicsParams {
  return {
    softness: lerp(a.softness, b.softness, t),
    elasticity: lerp(a.elasticity, b.elasticity, t),
    viscosity: lerp(a.viscosity, b.viscosity, t),
    resistance: lerp(a.resistance, b.resistance, t),
    recovery: lerp(a.recovery, b.recovery, t),
    friction: lerp(a.friction, b.friction, t),
    brittleness: lerp(a.brittleness, b.brittleness, t),
  };
}

export function lerpBagInteractionProfile(
  a: BagInteractionProfile,
  b: BagInteractionProfile,
  t: number,
): BagInteractionProfile {
  return {
    filmFollowRate: lerp(a.filmFollowRate, b.filmFollowRate, t),
    filmRecoveryBoost: lerp(a.filmRecoveryBoost, b.filmRecoveryBoost, t),
    filmPhaseLag: lerp(a.filmPhaseLag, b.filmPhaseLag, t),
    filmWrinkleScale: lerp(a.filmWrinkleScale, b.filmWrinkleScale, t),
    filmDragCoupling: lerp(a.filmDragCoupling, b.filmDragCoupling, t),
    bulgeLiftScale: lerp(a.bulgeLiftScale, b.bulgeLiftScale, t),
    containPadding: lerp(a.containPadding, b.containPadding, t),
  };
}

export interface LiveVisualNumbers {
  roughness: number;
  clearcoat: number;
  clearcoatRoughness: number;
  transmission: number;
  thickness: number;
  ior: number;
  sheen: number;
  sheenRoughness: number;
  emissiveIntensity: number;
  attenuationDistance: number;
  envMapIntensity: number;
  pressDarkening: number;
  rimTranslucency: number;
  surfaceTintStrength: number;
  saturationScale: number;
  lightnessShift: number;
}

export function visualProfileToNumbers(vp: VisualProfile): LiveVisualNumbers {
  return {
    roughness: vp.roughnessBase,
    clearcoat: vp.clearcoat,
    clearcoatRoughness: vp.clearcoatRoughness,
    transmission: vp.transmission,
    thickness: vp.thickness,
    ior: vp.ior,
    sheen: vp.sheen,
    sheenRoughness: vp.sheenRoughness,
    emissiveIntensity: vp.emissiveIntensity,
    attenuationDistance: vp.attenuationDistance,
    envMapIntensity: vp.envMapIntensity,
    pressDarkening: vp.pressDarkening,
    rimTranslucency: vp.rimTranslucency,
    surfaceTintStrength: vp.surfaceTintStrength,
    saturationScale: vp.saturationScale,
    lightnessShift: vp.lightnessShift,
  };
}

/**
 * Central MaterialPresetRegistry (V2.5 Section 9).
 */
export const MaterialPresetRegistry = {
  getAll(): readonly MaterialPreset[] {
    return MATERIAL_PRESETS;
  },

  getById(id: MaterialPresetId): MaterialPreset {
    return MATERIAL_PRESET_MAP[id] ?? MATERIAL_PRESET_MAP['slow-foam'];
  },

  getDefaultIdForToy(toyId: ToyId): MaterialPresetId {
    return DEFAULT_TOY_MATERIAL_PRESET[toyId];
  },

  getDefaultForToy(toyId: ToyId): MaterialPreset {
    return this.getById(DEFAULT_TOY_MATERIAL_PRESET[toyId]);
  },

  toPhysics(id: MaterialPresetId, brittleness = 0): ToyPhysicsParams {
    return materialPresetToPhysics(this.getById(id), brittleness);
  },
};
