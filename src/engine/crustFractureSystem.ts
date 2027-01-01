import * as THREE from 'three';
import { evaluateRealisticSweetPotato } from './sweetPotatoModel';
import { CrustFractureController } from './crustFractureController';
import {
  computeFrostedEdgeColor,
  createRealisticShardVariantGeometries,
  createRealisticSmallChipGeometry,
  createRealisticSugarCrumbGeometry,
} from './crustFragmentGeometry';

export { CrustSurfaceDetail } from './crustSurfaceDetail';
export { CrustFractureController } from './crustFractureController';
export { computeFrostedEdgeColor };

/**
 * Backwards-compatible alias pointing cleanly to the decoupled P0-2 CrustFractureController
 * (combining CrustSurfaceDetail micro-bubbles/blisters + directional bubble-snapping cracks!).
 */
export class CrustCrackCanvas extends CrustFractureController {}

/**
 * Interactive Rigid-Body Shards (Tier 0 = Large Curved Shell Plates, Tier 1 = Medium Irregular Shards).
 * Full collision, piling, bag containment, and clickable secondary crushing!
 */
export interface CrispyShardData {
  id: number;
  position: THREE.Vector3;
  velocity: THREE.Vector3;
  rotation: THREE.Euler;
  angularVelocity: THREE.Vector3;
  scale: number;
  /** 0 = 一级大块弧形糖壳 (8-15), 1 = 二级中型不规则糖片 (20-35) */
  tier: 0 | 1;
  variant: number;
  color: string;
  opacity: number;
  /** Wave-propagated detachment delay (seconds) radiating outward from impact site */
  releaseDelay: number;
  released: boolean;
  settled: boolean;
  bounceCount: number;
}

/**
 * High-performance Instanced Shards (Tier 2 = 小型薄透糖片, Tier 3 = 细小糖屑颗粒).
 * Rendered via InstancedMesh with lightweight tiered physics + strict bag containment!
 */
export interface InstancedCrumbData {
  id: number;
  position: THREE.Vector3;
  velocity: THREE.Vector3;
  rotation: THREE.Euler;
  angularVelocity: THREE.Vector3;
  scale: THREE.Vector3;
  /** 2 = 三级小型薄透糖片 (30-50), 3 = 四级细小糖屑颗粒 (40-80+) */
  tier: 2 | 3;
  color: THREE.Color;
  releaseDelay: number;
  released: boolean;
  settled: boolean;
}

// Rich translucent light-honey-amber to deep-burnt-caramel sugar glass hues!
const SHARD_COLORS = [
  '#C95A10',
  '#E07B1A',
  '#A53B09',
  '#EE9828',
  '#B8480C',
  '#8B2B06',
  '#D86C14',
  '#F2AC38',
  '#CC6212',
  '#9E3608',
];

const CRUMB_COLORS = ['#F4B644', '#E58A20', '#CF6412', '#F8CC6C', '#B94D0C', '#FFE099'];

/**
 * Generates 14 distinct THIN, SHARP, IRREGULAR fractured amber sugar-glass shard geometries:
 * - Indices 0..5: Tier 0 large curved shell plates (higher arc curvature & slightly thicker edge)
 * - Indices 6..13: Tier 1 irregular jagged fractured medium shards (varied thickness & concave snaps)
 */
export function createShardVariantGeometries(): THREE.BufferGeometry[] {
  return createRealisticShardVariantGeometries();
}

export function createSmallChipGeometry(): THREE.BufferGeometry {
  return createRealisticSmallChipGeometry();
}

export function createSugarCrumbGeometry(): THREE.BufferGeometry {
  return createRealisticSugarCrumbGeometry();
}

let nextShardId = 1;
let nextCrumbId = 1;

/**
 * Spawns localized cracking / lifting flakes, small chips, and fine sugar crumbs RIGHT at the
 * finger impact site during Stages 2 (细小裂纹) & 3 (局部翘起) — progressive fracture from hit point!
 */
export function spawnProgressiveImpactPieces(
  impactLocal: THREE.Vector3,
  normalLocal: THREE.Vector3,
  isLiftingStage: boolean,
): { shards: CrispyShardData[]; crumbs: InstancedCrumbData[] } {
  const shards: CrispyShardData[] = [];
  const crumbs: InstancedCrumbData[] = [];

  // Lifting stage peels off 2–3 medium curved flakes; early cracking sheds 1–2 tiny chips
  const mediumCount = isLiftingStage ? 2 + Math.floor(Math.random() * 2) : 1;
  for (let i = 0; i < mediumCount; i++) {
    const tangent = new THREE.Vector3(
      (Math.random() - 0.5) * 0.65,
      0.28 + Math.random() * 0.34,
      (Math.random() - 0.5) * 0.65,
    );
    const vel = normalLocal.clone().multiplyScalar(0.32 + Math.random() * 0.28).add(tangent);
    shards.push({
      id: nextShardId++,
      position: impactLocal.clone().addScaledVector(normalLocal, 0.028),
      velocity: vel,
      rotation: new THREE.Euler(Math.random() * 3, Math.random() * 3, Math.random() * 3),
      angularVelocity: new THREE.Vector3(
        (Math.random() - 0.5) * 7.5,
        (Math.random() - 0.5) * 7.5,
        (Math.random() - 0.5) * 7.5,
      ),
      scale: isLiftingStage ? 0.42 + Math.random() * 0.22 : 0.28 + Math.random() * 0.14,
      tier: 1,
      variant: 6 + Math.floor(Math.random() * 8),
      color: SHARD_COLORS[Math.floor(Math.random() * SHARD_COLORS.length)],
      opacity: 0.48 + Math.random() * 0.2,
      releaseDelay: 0,
      released: true,
      settled: false,
      bounceCount: 0,
    });
  }

  // Tier 2 small chips + Tier 3 crystalline sugar crumbs right at crack origin
  const smallCount = isLiftingStage ? 4 : 3;
  for (let i = 0; i < smallCount; i++) {
    crumbs.push({
      id: nextCrumbId++,
      position: impactLocal
        .clone()
        .addScaledVector(normalLocal, 0.025)
        .add(new THREE.Vector3((Math.random() - 0.5) * 0.12, 0.02, (Math.random() - 0.5) * 0.12)),
      velocity: normalLocal
        .clone()
        .multiplyScalar(0.3 + Math.random() * 0.35)
        .add(new THREE.Vector3((Math.random() - 0.5) * 0.7, 0.3 + Math.random() * 0.35, (Math.random() - 0.5) * 0.7)),
      rotation: new THREE.Euler(Math.random() * 6, Math.random() * 6, Math.random() * 6),
      angularVelocity: new THREE.Vector3(
        (Math.random() - 0.5) * 10,
        (Math.random() - 0.5) * 10,
        (Math.random() - 0.5) * 10,
      ),
      scale: new THREE.Vector3(
        0.75 + Math.random() * 0.65,
        0.7 + Math.random() * 0.5,
        0.75 + Math.random() * 0.65,
      ),
      tier: 2,
      color: new THREE.Color(SHARD_COLORS[Math.floor(Math.random() * SHARD_COLORS.length)]),
      releaseDelay: i * 0.015,
      released: i === 0,
      settled: false,
    });
  }

  const grainCount = isLiftingStage ? 10 : 6;
  for (let i = 0; i < grainCount; i++) {
    crumbs.push({
      id: nextCrumbId++,
      position: impactLocal
        .clone()
        .addScaledVector(normalLocal, 0.02)
        .add(new THREE.Vector3((Math.random() - 0.5) * 0.16, 0.02, (Math.random() - 0.5) * 0.16)),
      velocity: normalLocal
        .clone()
        .multiplyScalar(0.25 + Math.random() * 0.4)
        .add(new THREE.Vector3((Math.random() - 0.5) * 0.85, 0.25 + Math.random() * 0.4, (Math.random() - 0.5) * 0.85)),
      rotation: new THREE.Euler(Math.random() * 6, Math.random() * 6, Math.random() * 6),
      angularVelocity: new THREE.Vector3(
        (Math.random() - 0.5) * 12,
        (Math.random() - 0.5) * 12,
        (Math.random() - 0.5) * 12,
      ),
      scale: new THREE.Vector3().setScalar(0.6 + Math.random() * 0.9),
      tier: 3,
      color: new THREE.Color(CRUMB_COLORS[Math.floor(Math.random() * CRUMB_COLORS.length)]),
      releaseDelay: 0.02 + i * 0.012,
      released: false,
      settled: false,
    });
  }

  return { shards, crumbs };
}

/**
 * Full 4-Tier Wave-Propagated Shatter radiating organically from the finger `impactPoint`:
 * - Tier 0 (一级 大块弧形糖壳): 11 curved large plates -> detach & fall FIRST
 * - Tier 1 (二级 中型不规则糖片): 24 irregular medium shards -> follow SECOND
 * - Tier 2 (三级 小型薄透糖片): 38 small thin translucent chips (InstancedMesh) -> fall THIRD
 * - Tier 3 (四级 细小糖屑颗粒): 68 fine crystalline sugar crumbs (InstancedMesh) -> settle LAST!
 * Total: ~141 rich multi-scale pieces with staggered gravity waves & ZERO explosive flying!
 */
export function spawnFourTierShatter(
  impactPoint: THREE.Vector3,
  bagFloorY: number,
  coreCenterY: number,
): { shards: CrispyShardData[]; crumbs: InstancedCrumbData[] } {
  const shards: CrispyShardData[] = [];
  const crumbs: InstancedCrumbData[] = [];
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));
  const ptScratch = new THREE.Vector3();

  const sampleShellPoint = (i: number, total: number, jitterAmt = 0.45): THREE.Vector3 => {
    const yNorm = 1 - (i / Math.max(1, total - 1)) * 1.65;
    const radAtY = Math.sqrt(Math.max(0.02, 1 - yNorm * yNorm));
    const theta = goldenAngle * i + (Math.random() - 0.5) * jitterAmt;
    const ux = Math.cos(theta) * radAtY;
    const uz = Math.sin(theta) * radAtY;
    const uy = Math.max(-0.42, yNorm);
    const p = evaluateRealisticSweetPotato(ux, uy, uz, ptScratch, 1.052).clone();
    p.y += coreCenterY;
    p.y = Math.max(bagFloorY + 0.06, p.y);
    return p;
  };

  // Tier 0: 11 Large Curved Shell Plates (fall FIRST!)
  const tier0Count = 11;
  for (let i = 0; i < tier0Count; i++) {
    const p = sampleShellPoint(i, tier0Count, 0.35);
    const distImpact = p.distanceTo(impactPoint);
    const fromCenter = new THREE.Vector3(p.x, Math.max(0.05, p.y - coreCenterY), p.z).normalize();
    const fromImpact = p.clone().sub(impactPoint).normalize();
    const spd = 0.28 + Math.random() * 0.28 + 0.14 / Math.max(0.35, distImpact);
    const velocity = fromCenter.multiplyScalar(spd * 0.72).addScaledVector(fromImpact, spd * 0.32);
    velocity.y = Math.max(0.12, Math.min(0.54, velocity.y + 0.2 + Math.random() * 0.16));

    shards.push({
      id: nextShardId++,
      position: p,
      velocity,
      rotation: new THREE.Euler(Math.random() * 6, Math.random() * 6, Math.random() * 6),
      angularVelocity: new THREE.Vector3(
        (Math.random() - 0.5) * 5.2,
        (Math.random() - 0.5) * 5.2,
        (Math.random() - 0.5) * 5.2,
      ),
      scale: 0.46 + Math.random() * 0.19,
      tier: 0,
      variant: i % 6, // Curved large shell plate variants 0..5
      color: SHARD_COLORS[i % SHARD_COLORS.length],
      opacity: 0.52 + Math.random() * 0.14,
      releaseDelay: Math.min(0.09, distImpact * 0.055),
      released: distImpact < 0.45,
      settled: false,
      bounceCount: 0,
    });
  }

  // Tier 1: 24 Irregular Medium Shards (fall SECOND!)
  const tier1Count = 24;
  for (let i = 0; i < tier1Count; i++) {
    const p = sampleShellPoint(i, tier1Count, 0.55);
    const distImpact = p.distanceTo(impactPoint);
    const fromCenter = new THREE.Vector3(p.x, Math.max(0.05, p.y - coreCenterY), p.z).normalize();
    const fromImpact = p.clone().sub(impactPoint).normalize();
    const spd = 0.34 + Math.random() * 0.36 + 0.18 / Math.max(0.32, distImpact);
    const velocity = fromCenter.multiplyScalar(spd * 0.68).addScaledVector(fromImpact, spd * 0.38);
    velocity.y = Math.max(0.16, Math.min(0.68, velocity.y + 0.26 + Math.random() * 0.22));

    shards.push({
      id: nextShardId++,
      position: p,
      velocity,
      rotation: new THREE.Euler(Math.random() * 6, Math.random() * 6, Math.random() * 6),
      angularVelocity: new THREE.Vector3(
        (Math.random() - 0.5) * 7.2,
        (Math.random() - 0.5) * 7.2,
        (Math.random() - 0.5) * 7.2,
      ),
      scale: 0.26 + Math.random() * 0.18,
      tier: 1,
      variant: 6 + (i % 8), // Medium jagged polygon variants 6..13
      color: SHARD_COLORS[(i + 3) % SHARD_COLORS.length],
      opacity: 0.44 + Math.random() * 0.18,
      releaseDelay: 0.05 + Math.min(0.16, distImpact * 0.09),
      released: false,
      settled: false,
      bounceCount: 0,
    });
  }

  // Tier 2: 38 Small Thin Amber Chips (InstancedMesh — fall THIRD!)
  const tier2Count = 38;
  for (let i = 0; i < tier2Count; i++) {
    const p = sampleShellPoint(i, tier2Count, 0.72);
    const distImpact = p.distanceTo(impactPoint);
    const fromCenter = new THREE.Vector3(p.x, Math.max(0.05, p.y - coreCenterY), p.z).normalize();
    const spd = 0.38 + Math.random() * 0.44;
    const velocity = fromCenter.multiplyScalar(spd);
    velocity.x += (Math.random() - 0.5) * 0.35;
    velocity.z += (Math.random() - 0.5) * 0.35;
    velocity.y = 0.22 + Math.random() * 0.45;

    crumbs.push({
      id: nextCrumbId++,
      position: p,
      velocity,
      rotation: new THREE.Euler(Math.random() * 6, Math.random() * 6, Math.random() * 6),
      angularVelocity: new THREE.Vector3(
        (Math.random() - 0.5) * 9,
        (Math.random() - 0.5) * 9,
        (Math.random() - 0.5) * 9,
      ),
      scale: new THREE.Vector3(
        0.72 + Math.random() * 0.75,
        0.65 + Math.random() * 0.6,
        0.72 + Math.random() * 0.75,
      ),
      tier: 2,
      color: new THREE.Color(SHARD_COLORS[i % SHARD_COLORS.length]),
      releaseDelay: 0.11 + Math.min(0.22, distImpact * 0.12) + Math.random() * 0.04,
      released: false,
      settled: false,
    });
  }

  // Tier 3: 68 Fine Sugar Crumbs (InstancedMesh — settle LAST to fill gaps on bag floor!)
  const tier3Count = 68;
  for (let i = 0; i < tier3Count; i++) {
    const p = sampleShellPoint(i, tier3Count, 0.9);
    const distImpact = p.distanceTo(impactPoint);
    const fromCenter = new THREE.Vector3(p.x, Math.max(0.05, p.y - coreCenterY), p.z).normalize();
    const spd = 0.35 + Math.random() * 0.52;
    const velocity = fromCenter.multiplyScalar(spd);
    velocity.x += (Math.random() - 0.5) * 0.48;
    velocity.z += (Math.random() - 0.5) * 0.48;
    velocity.y = 0.24 + Math.random() * 0.52;

    const sBase = 0.55 + Math.random() * 0.95;
    crumbs.push({
      id: nextCrumbId++,
      position: p,
      velocity,
      rotation: new THREE.Euler(Math.random() * 6, Math.random() * 6, Math.random() * 6),
      angularVelocity: new THREE.Vector3(
        (Math.random() - 0.5) * 12,
        (Math.random() - 0.5) * 12,
        (Math.random() - 0.5) * 12,
      ),
      scale: new THREE.Vector3(sBase, sBase * 0.75, sBase * (0.8 + Math.random() * 0.4)),
      tier: 3,
      color: new THREE.Color(CRUMB_COLORS[i % CRUMB_COLORS.length]),
      releaseDelay: 0.18 + Math.min(0.26, distImpact * 0.14) + Math.random() * 0.06,
      released: false,
      settled: false,
    });
  }

  return { shards, crumbs };
}

/**
 * Secondary Crushing (二次碾碎):
 * - Tier 0 large shell plate -> splits into 2–3 Tier 1 medium shards + 3 Tier 2 small chips + 6 Tier 3 crumbs!
 * - Tier 1 medium shard -> crunches into 3 Tier 2 small chips + 9 Tier 3 crystalline sugar crumbs!
 */
export function splitShardIntoCrumbs(shard: CrispyShardData): {
  children: CrispyShardData[];
  crumbs: InstancedCrumbData[];
} {
  const children: CrispyShardData[] = [];
  const crumbs: InstancedCrumbData[] = [];

  if (shard.tier === 0) {
    const pieceCount = 2 + Math.floor(Math.random() * 2);
    for (let i = 0; i < pieceCount; i++) {
      const angle = (i / pieceCount) * Math.PI * 2 + Math.random() * 0.8;
      const spd = 0.36 + Math.random() * 0.36;
      children.push({
        id: nextShardId++,
        position: shard.position
          .clone()
          .add(new THREE.Vector3(Math.cos(angle) * 0.05, 0.025, Math.sin(angle) * 0.05)),
        velocity: new THREE.Vector3(Math.cos(angle) * spd, 0.38 + Math.random() * 0.28, Math.sin(angle) * spd),
        rotation: new THREE.Euler(Math.random() * 6, Math.random() * 6, Math.random() * 6),
        angularVelocity: new THREE.Vector3(
          (Math.random() - 0.5) * 8,
          (Math.random() - 0.5) * 8,
          (Math.random() - 0.5) * 8,
        ),
        scale: shard.scale * (0.52 + Math.random() * 0.14),
        tier: 1,
        variant: 6 + ((shard.variant + i * 2) % 8),
        color: SHARD_COLORS[(shard.id + i) % SHARD_COLORS.length],
        opacity: 0.48 + Math.random() * 0.18,
        releaseDelay: 0,
        released: true,
        settled: false,
        bounceCount: 0,
      });
    }
  }

  // Always release fine Tier 2 chips + Tier 3 crystalline sugar crumbs on secondary crush!
  const chipCount = shard.tier === 0 ? 3 : 4;
  for (let i = 0; i < chipCount; i++) {
    const angle = Math.random() * Math.PI * 2;
    const spd = 0.32 + Math.random() * 0.45;
    crumbs.push({
      id: nextCrumbId++,
      position: shard.position
        .clone()
        .add(new THREE.Vector3(Math.cos(angle) * 0.04, 0.02, Math.sin(angle) * 0.04)),
      velocity: new THREE.Vector3(Math.cos(angle) * spd, 0.35 + Math.random() * 0.35, Math.sin(angle) * spd),
      rotation: new THREE.Euler(Math.random() * 6, Math.random() * 6, Math.random() * 6),
      angularVelocity: new THREE.Vector3(
        (Math.random() - 0.5) * 11,
        (Math.random() - 0.5) * 11,
        (Math.random() - 0.5) * 11,
      ),
      scale: new THREE.Vector3(
        0.65 + Math.random() * 0.55,
        0.6 + Math.random() * 0.45,
        0.65 + Math.random() * 0.55,
      ),
      tier: 2,
      color: new THREE.Color(SHARD_COLORS[(shard.id + i) % SHARD_COLORS.length]),
      releaseDelay: 0,
      released: true,
      settled: false,
    });
  }

  const grainCount = shard.tier === 0 ? 7 : 10;
  for (let i = 0; i < grainCount; i++) {
    const angle = Math.random() * Math.PI * 2;
    const spd = 0.35 + Math.random() * 0.58;
    const s = 0.55 + Math.random() * 0.85;
    crumbs.push({
      id: nextCrumbId++,
      position: shard.position
        .clone()
        .add(new THREE.Vector3((Math.random() - 0.5) * 0.08, 0.02, (Math.random() - 0.5) * 0.08)),
      velocity: new THREE.Vector3(Math.cos(angle) * spd, 0.4 + Math.random() * 0.45, Math.sin(angle) * spd),
      rotation: new THREE.Euler(Math.random() * 6, Math.random() * 6, Math.random() * 6),
      angularVelocity: new THREE.Vector3(
        (Math.random() - 0.5) * 14,
        (Math.random() - 0.5) * 14,
        (Math.random() - 0.5) * 14,
      ),
      scale: new THREE.Vector3(s, s * 0.72, s),
      tier: 3,
      color: new THREE.Color(CRUMB_COLORS[i % CRUMB_COLORS.length]),
      releaseDelay: 0,
      released: true,
      settled: false,
    });
  }

  return { children, crumbs };
}
