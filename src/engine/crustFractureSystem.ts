import * as THREE from 'three';
import { evaluateSweetPotatoPoint } from './proceduralGeometries';
import { paintCrispyShellPhotoBase } from './photoSweetPotatoTexture';

/**
 * Dynamic UV crack canvas generator for the Crispy Wax-Coated Sweet Potato.
 * Each press at a specific UV hit point propagates unique branching fissures
 * with realistic wax stress-whitening halos and bump depth!
 */
export class CrustCrackCanvas {
  public readonly width = 1024;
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
    // Immediate deep ruby-amber base fallback while photo pixels paint
    this.colorCtx.clearRect(0, 0, this.width, this.height);
    this.colorCtx.fillStyle = '#B54510';
    this.colorCtx.fillRect(0, 0, this.width, this.height);

    this.bumpCtx.fillStyle = '#808080';
    this.bumpCtx.fillRect(0, 0, this.width, this.height);

    this.colorTexture.needsUpdate = true;
    this.bumpTexture.needsUpdate = true;

    // Paint the exact crystallized burnt-amber candied sugar shell directly from the user's photo!
    paintCrispyShellPhotoBase(this.colorCtx, this.bumpCtx, this.width, this.height, () => {
      this.colorTexture.needsUpdate = true;
      this.bumpTexture.needsUpdate = true;
    });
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

// Deep ruby-amber to glowing candied-orange glass shard hues matching the user's reference photo!
const SHARD_COLORS = ['#C4480D', '#DC6612', '#AE390A', '#E68018', '#B8400C', '#D25810'];

/**
 * Generates 6 distinct irregular beveled polygonal 3D wax-crust shard geometries
 * (with real crispy shell thickness!) reused across fallen and crushed shards.
 */
export function createShardVariantGeometries(): THREE.BufferGeometry[] {
  const variants: THREE.BufferGeometry[] = [];

  for (let v = 0; v < 6; v++) {
    const sides = 5 + (v % 3); // 5, 6, or 7 irregular jagged edges
    const shape = new THREE.Shape();
    const baseRadius = 0.24;

    for (let s = 0; s < sides; s++) {
      const a = (s / sides) * Math.PI * 2 + (v * 0.73 + s * 0.21);
      const jitterR = baseRadius * (0.62 + (((s * 37 + v * 53) % 100) / 100) * 0.56);
      const px = Math.cos(a) * jitterR;
      const py = Math.sin(a) * jitterR;
      if (s === 0) shape.moveTo(px, py);
      else shape.lineTo(px, py);
    }
    shape.closePath();

    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.048,
      bevelEnabled: true,
      bevelThickness: 0.014,
      bevelSize: 0.012,
      bevelSegments: 2,
    });

    // Gently curve the shard like a real peeled wax-crust flake!
    const pos = geo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const z = pos.getZ(i);
      const curve = -(x * x + y * y) * 0.55;
      pos.setZ(i, z + curve);
    }

    geo.center();
    geo.computeVertexNormals();
    variants.push(geo);
  }

  return variants;
}

let nextShardId = 1;
let nextParticleId = 1;

/**
 * Spawns 26 irregular 3D wax shards distributed directly across the sweet potato's
 * real outer surface, bursting outward from the final impact point!
 */
export function spawnShatterShards(
  impactPoint: THREE.Vector3,
  plateTopY: number,
  coreCenterY: number,
): CrispyShardData[] {
  const count = 26;
  const shards: CrispyShardData[] = [];
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));

  for (let i = 0; i < count; i++) {
    const yNorm = 1 - (i / (count - 1)) * 1.72;
    const radiusAtY = Math.sqrt(Math.max(0.02, 1 - yNorm * yNorm));
    const theta = goldenAngle * i + (Math.random() - 0.5) * 0.45;
    const ux = Math.cos(theta) * radiusAtY;
    const uz = Math.sin(theta) * radiusAtY;
    const uy = Math.max(-0.55, yNorm);

    const p = evaluateSweetPotatoPoint(ux, uy, uz, 1.07);
    p.y += coreCenterY;
    p.y = Math.max(plateTopY + 0.08, p.y);

    // Directional outward shatter away from the exact finger impact site!
    const fromCenter = new THREE.Vector3(p.x, p.y - coreCenterY, p.z).normalize();
    const fromImpact = p.clone().sub(impactPoint);
    const impactDist = Math.max(0.22, fromImpact.length());
    fromImpact.normalize();

    const speed = 1.15 + Math.random() * 1.3 + 0.85 / impactDist;
    const velocity = fromCenter
      .multiplyScalar(speed * 0.65)
      .addScaledVector(fromImpact, speed * 0.6);
    velocity.y = Math.max(0.75, velocity.y + 0.95 + Math.random() * 0.85);

    // Realistic varied shard sizes: big curved shell plates, medium chunks, and small splinters!
    const sizeRoll = Math.random();
    const variedScale =
      sizeRoll < 0.28
        ? 1.08 + Math.random() * 0.34 // Large curved shell plate
        : sizeRoll < 0.72
          ? 0.66 + Math.random() * 0.34 // Medium irregular fragment
          : 0.38 + Math.random() * 0.24; // Small crisp splinter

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
        (Math.random() - 0.5) * 11,
        (Math.random() - 0.5) * 11,
        (Math.random() - 0.5) * 11,
      ),
      scale: variedScale,
      tier: variedScale < 0.55 ? 1 : 0,
      variant: i % 6,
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
  impactWorld: THREE.Vector3,
  normalWorld: THREE.Vector3,
): CrispyShardData[] {
  const count = 2 + Math.floor(Math.random() * 2);
  const flakes: CrispyShardData[] = [];
  for (let i = 0; i < count; i++) {
    const tangent = new THREE.Vector3(
      (Math.random() - 0.5) * 1.4,
      0.55 + Math.random() * 0.65,
      (Math.random() - 0.5) * 1.4,
    );
    const vel = normalWorld.clone().multiplyScalar(0.85 + Math.random() * 0.6).add(tangent);
    flakes.push({
      id: nextShardId++,
      position: impactWorld.clone().addScaledVector(normalWorld, 0.05),
      velocity: vel,
      rotation: new THREE.Euler(Math.random() * 3, Math.random() * 3, Math.random() * 3),
      angularVelocity: new THREE.Vector3(
        (Math.random() - 0.5) * 13,
        (Math.random() - 0.5) * 13,
        (Math.random() - 0.5) * 13,
      ),
      scale: 0.48 + Math.random() * 0.36,
      tier: 1,
      variant: Math.floor(Math.random() * 6),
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
    const spd = 0.85 + Math.random() * 1.15;
    children.push({
      id: nextShardId++,
      position: shard.position
        .clone()
        .add(new THREE.Vector3(Math.cos(angle) * 0.06, 0.05, Math.sin(angle) * 0.06)),
      velocity: new THREE.Vector3(
        Math.cos(angle) * spd,
        1.1 + Math.random() * 0.9,
        Math.sin(angle) * spd,
      ),
      rotation: new THREE.Euler(
        Math.random() * Math.PI * 2,
        Math.random() * Math.PI * 2,
        Math.random() * Math.PI * 2,
      ),
      angularVelocity: new THREE.Vector3(
        (Math.random() - 0.5) * 14,
        (Math.random() - 0.5) * 14,
        (Math.random() - 0.5) * 14,
      ),
      scale: shard.scale * (0.56 + Math.random() * 0.14),
      tier: nextTier,
      variant: (shard.variant + i + 1) % 6,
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
