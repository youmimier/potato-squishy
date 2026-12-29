import * as THREE from 'three';
import {
  evaluateRealisticSweetPotato,
  paintSeamlessAmberShellBase,
} from './sweetPotatoModel';

/**
 * Dynamic UV crack canvas generator for the Crispy Wax-Coated Sweet Potato.
 * Each press at a specific UV hit point propagates unique branching fissures
 * with realistic wax stress-whitening halos and bump depth!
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
    // 100% seamless 3D-object-space translucent caramelized amber sugar-shell base (ZERO UV seams!)
    paintSeamlessAmberShellBase(this.colorCtx, this.bumpCtx, this.width, this.height);
    this.colorTexture.needsUpdate = true;
    this.bumpTexture.needsUpdate = true;
  }

  /**
   * Draws an organic branching crack network originating from exact click UV (u, v).
   */
  public addCrackAtUV(u: number, v: number, intensity: number, totalDamage: number): void {
    const cx = ((u % 1) + 1) % 1 * this.width;
    // Canvas Y is inverted relative to WebGL V
    const cy = (1 - Math.max(0.02, Math.min(0.98, v))) * this.height;

    const scale = 0.75 + intensity * 0.65 + totalDamage * 0.55;
    const branches = 4 + Math.floor(Math.random() * 3 + intensity * 2);

    // Subtle pale stress-blush bruising right where thumb crushed the wax
    const drawAtOffset = (ox: number) => {
      const bruiseRad = (18 + intensity * 26) * scale;
      const grad = this.colorCtx.createRadialGradient(cx + ox, cy, 1, cx + ox, cy, bruiseRad);
      grad.addColorStop(0, 'rgba(255, 248, 232, 0.68)');
      grad.addColorStop(0.55, 'rgba(255, 232, 188, 0.25)');
      grad.addColorStop(1, 'rgba(255, 232, 188, 0)');
      this.colorCtx.fillStyle = grad;
      this.colorCtx.beginPath();
      this.colorCtx.arc(cx + ox, cy, bruiseRad, 0, Math.PI * 2);
      this.colorCtx.fill();
    };

    drawAtOffset(0);
    if (cx < 90) drawAtOffset(this.width);
    if (cx > this.width - 90) drawAtOffset(-this.width);

    for (let b = 0; b < branches; b++) {
      const baseAngle = (b / branches) * Math.PI * 2 + (Math.random() - 0.5) * 0.65;
      const length = (45 + Math.random() * 88) * scale;
      const width = 1.6 + intensity * 1.4;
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
    const segments = Math.max(4, Math.floor(remainingLen / 14));
    const stepLen = remainingLen / segments;

    const pts: Array<[number, number]> = [[x, y]];

    for (let s = 0; s < segments; s++) {
      curAngle += (Math.random() - 0.5) * 0.72;
      x += Math.cos(curAngle) * stepLen;
      y += Math.sin(curAngle) * stepLen;
      y = Math.max(4, Math.min(this.height - 4, y));
      pts.push([x, y]);

      // Spawn realistic secondary fracture forks along the fissure
      if (depth > 0 && s > 0 && s < segments - 1 && Math.random() < 0.42) {
        const forkSign = Math.random() > 0.5 ? 1 : -1;
        const forkAngle = curAngle + forkSign * (0.45 + Math.random() * 0.65);
        this.traceFissure(
          x,
          y,
          forkAngle,
          remainingLen * (0.35 + Math.random() * 0.35),
          lineWidth * 0.65,
          depth - 1,
        );
      }
    }

    const strokeWrapped = (offsetX: number) => {
      // 1. Pale wax stress-whitening halo along fracture edge
      this.colorCtx.beginPath();
      this.colorCtx.moveTo(pts[0][0] + offsetX, pts[0][1]);
      for (let i = 1; i < pts.length; i++) {
        this.colorCtx.lineTo(pts[i][0] + offsetX, pts[i][1]);
      }
      this.colorCtx.strokeStyle = 'rgba(255, 249, 236, 0.85)';
      this.colorCtx.lineWidth = lineWidth + 2.8;
      this.colorCtx.lineCap = 'round';
      this.colorCtx.lineJoin = 'round';
      this.colorCtx.stroke();

      // 2. Crisp dark amber deep fracture canyon inside the white halo
      this.colorCtx.beginPath();
      this.colorCtx.moveTo(pts[0][0] + offsetX, pts[0][1]);
      for (let i = 1; i < pts.length; i++) {
        this.colorCtx.lineTo(pts[i][0] + offsetX, pts[i][1]);
      }
      this.colorCtx.strokeStyle = 'rgba(112, 48, 16, 0.92)';
      this.colorCtx.lineWidth = Math.max(0.9, lineWidth * 0.78);
      this.colorCtx.stroke();

      // 3. Matching recessed bump trench + bright raised edge
      this.bumpCtx.beginPath();
      this.bumpCtx.moveTo(pts[0][0] + offsetX, pts[0][1]);
      for (let i = 1; i < pts.length; i++) {
        this.bumpCtx.lineTo(pts[i][0] + offsetX, pts[i][1]);
      }
      this.bumpCtx.strokeStyle = 'rgba(230, 230, 230, 0.8)';
      this.bumpCtx.lineWidth = lineWidth + 2.4;
      this.bumpCtx.stroke();

      this.bumpCtx.beginPath();
      this.bumpCtx.moveTo(pts[0][0] + offsetX, pts[0][1]);
      for (let i = 1; i < pts.length; i++) {
        this.bumpCtx.lineTo(pts[i][0] + offsetX, pts[i][1]);
      }
      this.bumpCtx.strokeStyle = 'rgba(18, 18, 18, 0.95)';
      this.bumpCtx.lineWidth = Math.max(1.0, lineWidth);
      this.bumpCtx.stroke();
    };

    strokeWrapped(0);
    // Seam wrap so cracks near u=0 or u=1 stay seamlessly connected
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

export interface CrispyShardData {
  id: number;
  position: THREE.Vector3;
  velocity: THREE.Vector3;
  rotation: THREE.Euler;
  angularVelocity: THREE.Vector3;
  scale: number;
  /** 0 = large wax shell shard, 1 = medium broken piece, 2 = fine crispy crumb */
  tier: 0 | 1 | 2;
  /** Which polygonal variant shape index to render (0..5) */
  variant: number;
  color: string;
  settled: boolean;
  bounceCount: number;
}

export interface SparkleDustParticle {
  id: number;
  position: THREE.Vector3;
  velocity: THREE.Vector3;
  life: number;
  maxLife: number;
  size: number;
}

// Translucent light-amber to deep-caramel sugar glass hues (thin fractured hard candy!)
const SHARD_COLORS = [
  '#C95A10',
  '#E07B1A',
  '#A53B09',
  '#EE9828',
  '#B8480C',
  '#8B2B06',
  '#D86C14',
  '#F2AC38',
];

/**
 * Generates 12 distinct THIN, SHARP, IRREGULAR fractured amber sugar-glass shards
 * with varied thickness (0.009..0.015), beveled broken edges, and organic curvature!
 */
export function createShardVariantGeometries(): THREE.BufferGeometry[] {
  const outlines: Array<Array<[number, number]>> = [
    // 0: Sharp jagged triangle splinter
    [
      [-0.22, -0.09],
      [0.04, -0.13],
      [0.25, -0.03],
      [0.11, 0.08],
      [-0.08, 0.14],
      [-0.19, 0.03],
    ],
    // 1: Curved thin shell plate with notched fracture edge
    [
      [-0.24, -0.11],
      [-0.02, -0.16],
      [0.18, -0.09],
      [0.24, 0.04],
      [0.09, 0.12],
      [-0.03, 0.07],
      [-0.16, 0.14],
    ],
    // 2: Elongated sharp caramel dagger shard
    [
      [-0.28, -0.05],
      [0.02, -0.09],
      [0.27, -0.01],
      [0.14, 0.07],
      [-0.12, 0.08],
    ],
    // 3: Asymmetric chipped crescent flake
    [
      [-0.2, -0.12],
      [0.06, -0.1],
      [0.22, -0.02],
      [0.14, 0.13],
      [-0.04, 0.09],
      [-0.18, 0.05],
    ],
    // 4: Small sharp angular candy chip
    [
      [-0.16, -0.09],
      [0.08, -0.12],
      [0.18, 0.02],
      [0.02, 0.13],
      [-0.14, 0.06],
    ],
    // 5: Irregular snapped-glass shard with concave bite
    [
      [-0.23, -0.08],
      [-0.05, -0.15],
      [0.15, -0.12],
      [0.24, 0.02],
      [0.06, 0.05],
      [0.09, 0.15],
      [-0.15, 0.1],
    ],
    // 6: Tapered glass wedge
    [
      [-0.21, -0.06],
      [0.12, -0.11],
      [0.25, 0.03],
      [-0.04, 0.11],
    ],
    // 7: Wide jagged sugar crust flake
    [
      [-0.26, -0.07],
      [-0.08, -0.14],
      [0.16, -0.1],
      [0.22, 0.06],
      [0.04, 0.15],
      [-0.19, 0.11],
    ],
    // 8: Narrow hooked sugar sliver
    [
      [-0.25, -0.03],
      [-0.04, -0.08],
      [0.19, -0.11],
      [0.23, 0.01],
      [0.04, 0.04],
      [-0.16, 0.09],
    ],
    // 9: Jagged quadrilateral caramel plate
    [
      [-0.19, -0.13],
      [0.11, -0.14],
      [0.21, 0.05],
      [0.03, 0.12],
      [-0.12, 0.08],
      [-0.21, -0.02],
    ],
    // 10: Asymmetric fractured arrowhead
    [
      [-0.24, -0.04],
      [0.01, -0.13],
      [0.22, -0.06],
      [0.12, 0.06],
      [0.18, 0.13],
      [-0.09, 0.09],
    ],
    // 11: Delicate serrated crumb chip
    [
      [-0.15, -0.08],
      [0.02, -0.11],
      [0.16, -0.04],
      [0.13, 0.08],
      [-0.03, 0.12],
      [-0.17, 0.03],
    ],
  ];

  return outlines.map((pts, v) => {
    const shape = new THREE.Shape();
    shape.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) {
      shape.lineTo(pts[i][0], pts[i][1]);
    }
    shape.closePath();

    // Realistic thin fractured sugar-glass shell thickness with subtle per-piece variation
    const shellDepth = 0.009 + (v % 4) * 0.002;
    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: shellDepth,
      bevelEnabled: true,
      bevelThickness: 0.0032 + (v % 3) * 0.0008,
      bevelSize: 0.0042,
      bevelSegments: 2,
    });

    // Subtle organic shell curvature + slight edge warp so every shard catches specular highlights uniquely
    const pos = geo.attributes.position as THREE.BufferAttribute;
    const curveStrength = 0.24 + (v % 4) * 0.085;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const z = pos.getZ(i);
      const curve = -(x * x + y * y) * curveStrength + x * y * 0.085 * (v % 2 === 0 ? 1 : -1);
      pos.setZ(i, z + curve);
    }

    geo.center();
    geo.computeVertexNormals();
    return geo;
  });
}

let nextShardId = 1;
let nextParticleId = 1;

/**
 * Spawns 26 thin irregular amber sugar-glass shards directly along the real sweet potato shell,
 * bursting with controlled indoor-bag energy so shards stay realistically inside the plastic pouch!
 */
export function spawnShatterShards(
  impactPoint: THREE.Vector3,
  plateTopY: number,
  coreCenterY: number,
): CrispyShardData[] {
  const count = 26;
  const shards: CrispyShardData[] = [];
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));
  const ptScratch = new THREE.Vector3();

  for (let i = 0; i < count; i++) {
    const yNorm = 1 - (i / (count - 1)) * 1.65;
    const radiusAtY = Math.sqrt(Math.max(0.02, 1 - yNorm * yNorm));
    const theta = goldenAngle * i + (Math.random() - 0.5) * 0.45;
    const ux = Math.cos(theta) * radiusAtY;
    const uz = Math.sin(theta) * radiusAtY;
    const uy = Math.max(-0.45, yNorm);

    const p = evaluateRealisticSweetPotato(ux, uy, uz, ptScratch, 1.05).clone();
    // Match resting Y offset of createRealisticSweetPotatoGeometry (bottom at ~0.025)
    p.y += coreCenterY;
    p.y = Math.max(plateTopY + 0.06, p.y);

    // Natural gravity-led crack-and-tumble release (avoids unnatural explosive scatter!)
    const fromCenter = new THREE.Vector3(p.x, Math.max(0.05, p.y - coreCenterY), p.z).normalize();
    const fromImpact = p.clone().sub(impactPoint);
    const impactDist = Math.max(0.32, fromImpact.length());
    fromImpact.normalize();

    const speed = 0.34 + Math.random() * 0.42 + 0.22 / impactDist;
    const velocity = fromCenter
      .multiplyScalar(speed * 0.68)
      .addScaledVector(fromImpact, speed * 0.36);
    velocity.y = Math.max(0.18, Math.min(0.76, velocity.y + 0.28 + Math.random() * 0.25));

    // Realistic varied delicate fractured sugar-glass sizes: medium plates, chips, and fine glass splinters
    const sizeRoll = Math.random();
    const variedScale =
      sizeRoll < 0.24
        ? 0.64 + Math.random() * 0.22
        : sizeRoll < 0.72
          ? 0.4 + Math.random() * 0.22
          : 0.24 + Math.random() * 0.16;

    shards.push({
      id: nextShardId++,
      position: p,
      velocity,
      rotation: new THREE.Euler(
        Math.random() * Math.PI * 2,
        Math.random() * Math.PI * 2,
        Math.random() * Math.PI * 2,
      ),
      angularVelocity: new THREE.Vector3(
        (Math.random() - 0.5) * 6.5,
        (Math.random() - 0.5) * 6.5,
        (Math.random() - 0.5) * 6.5,
      ),
      scale: variedScale,
      tier: variedScale < 0.5 ? 1 : 0,
      variant: Math.floor(Math.random() * 12),
      color: SHARD_COLORS[i % SHARD_COLORS.length],
      settled: false,
      bounceCount: 0,
    });
  }

  return shards;
}

/**
 * Spawns 2-3 early lifting/peeling chipped caramel flakes right at the finger crack site
 * BEFORE full shatter so the crust visibly sheds real pieces as cracks spread!
 */
export function spawnEarlyChippedFlakes(
  impactLocal: THREE.Vector3,
  normalLocal: THREE.Vector3,
): CrispyShardData[] {
  const count = 2 + Math.floor(Math.random() * 2);
  const flakes: CrispyShardData[] = [];
  for (let i = 0; i < count; i++) {
    const tangent = new THREE.Vector3(
      (Math.random() - 0.5) * 0.85,
      0.32 + Math.random() * 0.4,
      (Math.random() - 0.5) * 0.85,
    );
    const vel = normalLocal.clone().multiplyScalar(0.45 + Math.random() * 0.35).add(tangent);
    flakes.push({
      id: nextShardId++,
      position: impactLocal.clone().addScaledVector(normalLocal, 0.03),
      velocity: vel,
      rotation: new THREE.Euler(Math.random() * 3, Math.random() * 3, Math.random() * 3),
      angularVelocity: new THREE.Vector3(
        (Math.random() - 0.5) * 10,
        (Math.random() - 0.5) * 10,
        (Math.random() - 0.5) * 10,
      ),
      scale: 0.3 + Math.random() * 0.24,
      tier: 1,
      variant: Math.floor(Math.random() * 12),
      color: SHARD_COLORS[Math.floor(Math.random() * SHARD_COLORS.length)],
      settled: false,
      bounceCount: 0,
    });
  }
  return flakes;
}

/**
 * Breaks a clicked/pressed shard into 2–3 smaller crispy crumbs (or pulverizes tier-2 crumbs into dust).
 */
export function splitShardIntoCrumbs(shard: CrispyShardData): {
  children: CrispyShardData[];
  dust: SparkleDustParticle[];
} {
  const dust: SparkleDustParticle[] = [];
  const dustCount = shard.tier === 2 ? 12 : 7;

  for (let i = 0; i < dustCount; i++) {
    const angle = Math.random() * Math.PI * 2;
    const spd = 0.6 + Math.random() * 1.6;
    dust.push({
      id: nextParticleId++,
      position: shard.position.clone().add(
        new THREE.Vector3(
          (Math.random() - 0.5) * 0.08,
          0.03 + Math.random() * 0.05,
          (Math.random() - 0.5) * 0.08,
        ),
      ),
      velocity: new THREE.Vector3(
        Math.cos(angle) * spd,
        1.2 + Math.random() * 1.5,
        Math.sin(angle) * spd,
      ),
      life: 0,
      maxLife: 0.35 + Math.random() * 0.3,
      size: 0.02 + Math.random() * 0.025,
    });
  }

  if (shard.tier >= 2) {
    return { children: [], dust };
  }

  const nextTier = (shard.tier + 1) as 1 | 2;
  const pieceCount = shard.tier === 0 ? 3 : 2;
  const children: CrispyShardData[] = [];

  for (let i = 0; i < pieceCount; i++) {
    const angle = (i / pieceCount) * Math.PI * 2 + Math.random() * 0.8;
    const spd = 0.42 + Math.random() * 0.52;
    children.push({
      id: nextShardId++,
      position: shard.position
        .clone()
        .add(new THREE.Vector3(Math.cos(angle) * 0.05, 0.03, Math.sin(angle) * 0.05)),
      velocity: new THREE.Vector3(
        Math.cos(angle) * spd,
        0.48 + Math.random() * 0.38,
        Math.sin(angle) * spd,
      ),
      rotation: new THREE.Euler(
        Math.random() * Math.PI * 2,
        Math.random() * Math.PI * 2,
        Math.random() * Math.PI * 2,
      ),
      angularVelocity: new THREE.Vector3(
        (Math.random() - 0.5) * 9,
        (Math.random() - 0.5) * 9,
        (Math.random() - 0.5) * 9,
      ),
      scale: shard.scale * (0.56 + Math.random() * 0.14),
      tier: nextTier,
      variant: (shard.variant + i + 3) % 12,
      color: SHARD_COLORS[(shard.id + i) % SHARD_COLORS.length],
      settled: false,
      bounceCount: 0,
    });
  }

  return { children, dust };
}

export function spawnShatterDust(origin: THREE.Vector3, count = 24): SparkleDustParticle[] {
  const dust: SparkleDustParticle[] = [];
  for (let i = 0; i < count; i++) {
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.random() * Math.PI * 0.7;
    const spd = 1.4 + Math.random() * 2.4;
    dust.push({
      id: nextParticleId++,
      position: origin.clone().add(
        new THREE.Vector3(
          (Math.random() - 0.5) * 0.6,
          (Math.random() - 0.5) * 0.4,
          (Math.random() - 0.5) * 0.6,
        ),
      ),
      velocity: new THREE.Vector3(
        Math.sin(phi) * Math.cos(theta) * spd,
        0.9 + Math.cos(phi) * spd * 0.85,
        Math.sin(phi) * Math.sin(theta) * spd,
      ),
      life: 0,
      maxLife: 0.48 + Math.random() * 0.45,
      size: 0.025 + Math.random() * 0.032,
    });
  }
  return dust;
}
