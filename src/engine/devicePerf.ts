export type DevicePerfTier = 'high' | 'medium' | 'low';

export interface DevicePerfProfile {
  tier: DevicePerfTier;
  dpr: [number, number];
  enableDirectionalShadows: boolean;
  shadowMapSize: number;
  envResolution: number;
  contactShadowResolution: number;
  /** Sync 64x64 plastic-bag heightfield every N frames (1 = every frame, 2 = alternate frames on low-end phones) */
  heightfieldStride: number;
}

let cachedProfile: DevicePerfProfile | null = null;

/**
 * Classifies device rendering budget automatically so older mobile phones stay cool & smooth
 * while desktop & modern flagship phones enjoy crisp soft shadows and reflections.
 */
export function getDevicePerfProfile(): DevicePerfProfile {
  if (cachedProfile) return cachedProfile;

  if (typeof window === 'undefined' || typeof navigator === 'undefined') {
    cachedProfile = {
      tier: 'high',
      dpr: [1, 1.5],
      enableDirectionalShadows: true,
      shadowMapSize: 1024,
      envResolution: 256,
      contactShadowResolution: 256,
      heightfieldStride: 1,
    };
    return cachedProfile;
  }

  const ua = navigator.userAgent || '';
  const isMobile =
    /Android|iPhone|iPad|iPod|Mobile|HarmonyOS|MicroMessenger/i.test(ua) ||
    (window.matchMedia?.('(pointer: coarse)').matches ?? false);
  const cores = navigator.hardwareConcurrency || 4;
  const memGB = (navigator as unknown as { deviceMemory?: number }).deviceMemory ?? (isMobile ? 4 : 8);

  let tier: DevicePerfTier = 'high';
  if (isMobile) {
    if (cores <= 4 || memGB <= 3) {
      tier = 'low';
    } else if (cores <= 6 || memGB <= 4) {
      tier = 'medium';
    } else {
      // Modern flagship phones still cap at medium-high shadow cost to prevent thermal throttling
      tier = 'medium';
    }
  } else if (cores <= 2 || memGB <= 2) {
    tier = 'low';
  }

  if (tier === 'low') {
    cachedProfile = {
      tier: 'low',
      dpr: [1, 1],
      enableDirectionalShadows: false,
      shadowMapSize: 512,
      envResolution: 128,
      contactShadowResolution: 128,
      heightfieldStride: 2,
    };
  } else if (tier === 'medium') {
    cachedProfile = {
      tier: 'medium',
      dpr: [1, 1.25],
      enableDirectionalShadows: true,
      shadowMapSize: 512,
      envResolution: 128,
      contactShadowResolution: 192,
      heightfieldStride: 1,
    };
  } else {
    cachedProfile = {
      tier: 'high',
      dpr: [1, 1.5],
      enableDirectionalShadows: true,
      shadowMapSize: 1024,
      envResolution: 256,
      contactShadowResolution: 256,
      heightfieldStride: 1,
    };
  }

  return cachedProfile;
}
