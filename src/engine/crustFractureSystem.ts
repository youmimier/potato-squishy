import * as THREE from 'three';
import {
  evaluateRealisticSweetPotato,
  paintSeamlessAmberShellBase,
} from './sweetPotatoModel';

/**
 * Dynamic UV crack canvas generator for the Crispy Sugar-Glass Sweet Potato.
 * Each press at a specific UV hit point propagates unique branching fissures
 * with realistic crystallized sugar stress-whitening halos and bump depth!
 */
export class CrustCrackCanvas {
  public readonly width = 512;
  public readonly height = 512;

  private readonly colorCanvas: HTMLCanvasElement;
  private readonly colorCtx: CanvasRenderingContext2D;
  private readonly bumpCanvas: HTMLCanvasElement;
  private readonly bumpCtx: CanvasRenderingContext2D;

  public readonly colorTexture: THREE.CanvasTexture;
  public readonly bumpTexture: THREE.CanvasTexture;

  constructor() {
    this.colorCanvas = document.createElement('canvas');
    this.colorCanvas.width = this.width;
    this.colorCanvas.height = this.height;
    this.colorCtx = this.colorCanvas.getContext('2d')!;

    this.bumpCanvas = document.createElement('canvas');
    this.bumpCanvas.width = this.width;
    this.bumpCanvas.height = this.height;
    this.bumpCtx = this.bumpCanvas.getContext('2d')!;

    this.colorTexture = new THREE.CanvasTexture(this.colorCanvas);
    this.colorTexture.wrapS = THREE.RepeatWrapping;
    this.colorTexture.wrapT = THREE.ClampToEdgeWrapping;
    this.colorTexture.colorSpace = THREE.SRGBColorSpace;

    this.bumpTexture = new THREE.CanvasTexture(this.bumpCanvas);
    this.bumpTexture.wrapS = THREE.RepeatWrapping;
    this.bumpTexture.wrapT = THREE.ClampToEdgeWrapping;

    this.clear();
  }

  public clear(): void {
    paintSeamlessAmberShellBase(this.colorCtx, this.bumpCtx, this.width, this.height);
    this.colorTexture.needsUpdate = true;
    this.bumpTexture.needsUpdate = true;
  }

  public addCrackAtUV(u: number, v: number, intensity: number, totalDamage: number): void {
    const cx = (((u % 1) + 1) % 1) * this.width;
    const cy = (1 - Math.max(0.02, Math.min(0.98, v))) * this.height;

    const scale = 0.72 + intensity * 0.58 + totalDamage * 0.65;
    const branches = 4 + Math.floor(Math.random() * 4 + intensity * 2);

    const drawAtOffset = (ox: number) => {
      const bruiseRad = (14 + intensity * 20) * scale;
      const grad = this.colorCtx.createRadialGradient(cx + ox, cy, 1, cx + ox, cy, bruiseRad);
      grad.addColorStop(0, 'rgba(255, 250, 238, 0.72)');
      grad.addColorStop(0.5, 'rgba(255, 232, 188, 0.28)');
      grad.addColorStop(1, 'rgba(255, 232, 188, 0)');
      this.colorCtx.fillStyle = grad;
      this.colorCtx.beginPath();
      this.colorCtx.arc(cx + ox, cy, bruiseRad, 0, Math.PI * 2);
      this.colorCtx.fill();
    };

    drawAtOffset(0);
    if (cx < 70) drawAtOffset(this.width);
    if (cx > this.width - 70) drawAtOffset(-this.width);

    for (let b = 0; b < branches; b++) {
      const baseAngle = (b / branches) * Math.PI * 2 + (Math.random() - 0.5) * 0.65;
      const length = (28 + Math.random() * 58) * scale;
      const width = 1.15 + intensity * 1.15;
      this.traceFissure(cx, cy, baseAngle, length, width, 2);
    }

    this.colorTexture.needsUpdate = true;
    this.bumpTexture.needsUpdate = true;
  }

  private traceFissure(
    startX: number,
    startY: number,
    angle: number,
    remainingLen: number,
    lineWidth: number,
    depth: number,
  ): void {
    let x = startX;
    let y = startY;
    let curAngle = angle;
    const segments = Math.max(4, Math.floor(remainingLen / 10));
    const stepLen = remainingLen / segments;

    const pts: Array<[number, number]> = [[x, y]];

    for (let s = 0; s < segments; s++) {
      curAngle += (Math.random() - 0.5) * 0.76;
      x += Math.cos(curAngle) * stepLen;
      y += Math.sin(curAngle) * stepLen;
      y = Math.max(4, Math.min(this.height - 4, y));
      pts.push([x, y]);

      if (depth > 0 && s > 0 && s < segments - 1 && Math.random() < 0.45) {
        const forkSign = Math.random() > 0.5 ? 1 : -1;
        const forkAngle = curAngle + forkSign * (0.45 + Math.random() * 0.68);
        this.traceFissure(
          x,
          y,
          forkAngle,
          remainingLen * (0.36 + Math.random() * 0.34),
          lineWidth * 0.65,
          depth - 1,
        );
      }
    }

    const strokeWrapped = (offsetX: number) => {
      this.colorCtx.beginPath();
      this.colorCtx.moveTo(pts[0][0] + offsetX, pts[0][1]);
      for (let i = 1; i < pts.length; i++) {
        this.colorCtx.lineTo(pts[i][0] + offsetX, pts[i][1]);
      }
      this.colorCtx.strokeStyle = 'rgba(255, 250, 238, 0.88)';
      this.colorCtx.lineWidth = lineWidth + 2.2;
      this.colorCtx.lineCap = 'round';
      this.colorCtx.lineJoin = 'round';
      this.colorCtx.stroke();

      this.colorCtx.beginPath();
      this.colorCtx.moveTo(pts[0][0] + offsetX, pts[0][1]);
      for (let i = 1; i < pts.length; i++) {
        this.colorCtx.lineTo(pts[i][0] + offsetX, pts[i][1]);
      }
      this.colorCtx.strokeStyle = 'rgba(104, 40, 12, 0.92)';
      this.colorCtx.lineWidth = Math.max(0.8, lineWidth * 0.75);
      this.colorCtx.stroke();

      this.bumpCtx.beginPath();
      this.bumpCtx.moveTo(pts[0][0] + offsetX, pts[0][1]);
      for (let i = 1; i < pts.length; i++) {
        this.bumpCtx.lineTo(pts[i][0] + offsetX, pts[i][1]);
      }
      this.bumpCtx.strokeStyle = 'rgba(232, 232, 232, 0.82)';
      this.bumpCtx.lineWidth = lineWidth + 2.0;
      this.bumpCtx.stroke();

      this.bumpCtx.beginPath();
      this.bumpCtx.moveTo(pts[0][0] + offsetX, pts[0][1]);
      for (let i = 1; i < pts.length; i++) {
        this.bumpCtx.lineTo(pts[i][0] + offsetX, pts[i][1]);
      }
      this.bumpCtx.strokeStyle = 'rgba(18, 18, 18, 0.95)';
      this.bumpCtx.lineWidth = Math.max(0.9, lineWidth);
      this.bumpCtx.stroke();
    };

    strokeWrapped(0);
    const minX = Math.min(...pts.map((p) => p[0]));
    const maxX = Math.max(...pts.map((p) => p[0]));
    if (minX < 10) strokeWrapped(this.width);
    if (maxX > this.width - 10) strokeWrapped(-this.width);
  }

  public dispose(): void {
    this.colorTexture.dispose();
    this.bumpTexture.dispose();
  }
}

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
  const outlines: Array<{ pts: Array<[number, number]>; depth: number; curve: number }> = [
    // 0..5: Tier 0 Curved Large Shell Plates (preserve authentic sweet potato curvature!)
    {
      pts: [
        [-0.27, -0.11],
        [-0.04, -0.17],
        [0.2, -0.12],
        [0.28, 0.03],
        [0.14, 0.14],
        [-0.02, 0.1],
        [-0.2, 0.16],
      ],
      depth: 0.015,
      curve: 0.48,
    },
    {
      pts: [
        [-0.25, -0.14],
        [0.05, -0.16],
        [0.27, -0.06],
        [0.21, 0.09],
        [0.04, 0.16],
        [-0.16, 0.12],
        [-0.26, 0.01],
      ],
      depth: 0.014,
      curve: 0.44,
    },
    {
      pts: [
        [-0.3, -0.08],
        [-0.08, -0.15],
        [0.17, -0.11],
        [0.29, 0.02],
        [0.12, 0.12],
        [-0.11, 0.15],
        [-0.24, 0.06],
      ],
      depth: 0.016,
      curve: 0.52,
    },
    {
      pts: [
        [-0.24, -0.12],
        [0.02, -0.18],
        [0.24, -0.08],
        [0.19, 0.11],
        [-0.05, 0.15],
        [-0.23, 0.04],
      ],
      depth: 0.014,
      curve: 0.42,
    },
    {
      pts: [
        [-0.28, -0.06],
        [-0.03, -0.14],
        [0.22, -0.13],
        [0.26, 0.04],
        [0.06, 0.08],
        [0.09, 0.17],
        [-0.18, 0.12],
      ],
      depth: 0.015,
      curve: 0.46,
    },
    {
      pts: [
        [-0.26, -0.1],
        [0.09, -0.15],
        [0.28, -0.02],
        [0.15, 0.14],
        [-0.1, 0.13],
        [-0.25, 0.02],
      ],
      depth: 0.013,
      curve: 0.4,
    },
    // 6..13: Tier 1 Irregular Fractured Medium Polygons (sharp snaps, varied thickness & notches)
    {
      pts: [
        [-0.22, -0.09],
        [0.04, -0.13],
        [0.25, -0.03],
        [0.11, 0.08],
        [-0.08, 0.14],
        [-0.19, 0.03],
      ],
      depth: 0.01,
      curve: 0.24,
    },
    {
      pts: [
        [-0.28, -0.05],
        [0.02, -0.09],
        [0.27, -0.01],
        [0.14, 0.07],
        [-0.12, 0.08],
      ],
      depth: 0.009,
      curve: 0.22,
    },
    {
      pts: [
        [-0.2, -0.12],
        [0.06, -0.1],
        [0.22, -0.02],
        [0.14, 0.13],
        [-0.04, 0.09],
        [-0.18, 0.05],
      ],
      depth: 0.011,
      curve: 0.28,
    },
    {
      pts: [
        [-0.17, -0.09],
        [0.08, -0.12],
        [0.19, 0.02],
        [0.02, 0.13],
        [-0.15, 0.06],
      ],
      depth: 0.0085,
      curve: 0.18,
    },
    {
      pts: [
        [-0.24, -0.04],
        [0.01, -0.13],
        [0.22, -0.06],
        [0.12, 0.06],
        [0.18, 0.13],
        [-0.09, 0.09],
      ],
      depth: 0.0105,
      curve: 0.26,
    },
    {
      pts: [
        [-0.25, -0.03],
        [-0.04, -0.08],
        [0.19, -0.11],
        [0.23, 0.01],
        [0.04, 0.04],
        [-0.16, 0.09],
      ],
      depth: 0.009,
      curve: 0.2,
    },
    {
      pts: [
        [-0.19, -0.13],
        [0.11, -0.14],
        [0.21, 0.05],
        [0.03, 0.12],
        [-0.12, 0.08],
        [-0.21, -0.02],
      ],
      depth: 0.011,
      curve: 0.3,
    },
    {
      pts: [
        [-0.21, -0.06],
        [0.12, -0.11],
        [0.25, 0.03],
        [-0.04, 0.11],
      ],
      depth: 0.0085,
      curve: 0.18,
    },
  ];

  return outlines.map((spec, v) => {
    const shape = new THREE.Shape();
    shape.moveTo(spec.pts[0][0], spec.pts[0][1]);
    for (let i = 1; i < spec.pts.length; i++) {
      shape.lineTo(spec.pts[i][0], spec.pts[i][1]);
    }
    shape.closePath();

    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: spec.depth,
      bevelEnabled: true,
      bevelThickness: spec.depth * 0.28,
      bevelSize: 0.004,
      bevelSegments: 2,
    });

    const pos = geo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const z = pos.getZ(i);
      const curve = -(x * x + y * y) * spec.curve + x * y * 0.09 * (v % 2 === 0 ? 1 : -1);
      pos.setZ(i, z + curve);
    }

    geo.center();
    geo.computeVertexNormals();
    return geo;
  });
}

/**
 * Thin jagged irregular amber splinter geometry shared by Tier 2 InstancedMesh (30–50 small chips).
 */
export function createSmallChipGeometry(): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(-0.085, -0.038);
  shape.lineTo(0.018, -0.055);
  shape.lineTo(0.095, -0.012);
  shape.lineTo(0.045, 0.048);
  shape.lineTo(-0.035, 0.056);
  shape.lineTo(-0.078, 0.015);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.006,
    bevelEnabled: true,
    bevelThickness: 0.002,
    bevelSize: 0.0025,
    bevelSegments: 1,
  });
  geo.center();
  geo.computeVertexNormals();
  return geo;
}

/**
 * Faceted irregular crystalline sugar crumb geometry shared by Tier 3 InstancedMesh (40–80+ fine grains).
 */
export function createSugarCrumbGeometry(): THREE.BufferGeometry {
  const geo = new THREE.IcosahedronGeometry(0.022, 0);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const jitter = 0.72 + ((i * 37) % 100) * 0.0055;
    pos.setXYZ(i, x * jitter * 1.15, y * jitter * 0.72, z * jitter * 0.95);
  }
  geo.computeVertexNormals();
  return geo;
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
      scale: 0.7 + Math.random() * 0.26,
      tier: 0,
      variant: i % 6, // Curved large shell plate variants 0..5
      color: SHARD_COLORS[i % SHARD_COLORS.length],
      opacity: 0.56 + Math.random() * 0.14,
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
      scale: 0.36 + Math.random() * 0.24,
      tier: 1,
      variant: 6 + (i % 8), // Medium jagged polygon variants 6..13
      color: SHARD_COLORS[(i + 3) % SHARD_COLORS.length],
      opacity: 0.46 + Math.random() * 0.2,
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
