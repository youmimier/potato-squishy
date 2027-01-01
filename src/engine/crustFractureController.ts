import * as THREE from 'three';
import { CrustSurfaceDetail } from './crustSurfaceDetail';
import type { CrustPhase } from '../types/toy';

/**
 * Module 2 (P0-2): CrustFractureController
 * Dedicated directional fracture state & stress-crack synthesizer for candied sugar glass:
 * - Decoupled from CrustSurfaceDetail (bubbles/blisters) and CrustFragmentGeometry (3D shards)
 * - Propagates branching glass-sugar fissures biased along the actual finger press/swipe direction
 * - Naturally attracts fracture tips toward nearby CrustSurfaceDetail trapped micro-bubbles!
 * - Renders photorealistic amber-glass internal reflection fissures (dark caramelized fracture core +
 *   delicate golden-ivory internal grazing glint, NEVER opaque white spider-web paint lines!)
 */
export class CrustFractureController {
  public readonly width = 512;
  public readonly height = 512;
  public readonly surfaceDetail: CrustSurfaceDetail;

  private readonly colorCanvas: HTMLCanvasElement;
  private readonly colorCtx: CanvasRenderingContext2D;
  private readonly bumpCanvas: HTMLCanvasElement;
  private readonly bumpCtx: CanvasRenderingContext2D;
  private readonly roughCanvas: HTMLCanvasElement;
  private readonly roughCtx: CanvasRenderingContext2D;

  public readonly colorTexture: THREE.CanvasTexture;
  public readonly bumpTexture: THREE.CanvasTexture;
  public readonly roughnessTexture: THREE.CanvasTexture;

  public crackCount = 0;

  constructor() {
    this.surfaceDetail = new CrustSurfaceDetail(this.width, this.height);

    this.colorCanvas = document.createElement('canvas');
    this.colorCanvas.width = this.width;
    this.colorCanvas.height = this.height;
    this.colorCtx = this.colorCanvas.getContext('2d')!;

    this.bumpCanvas = document.createElement('canvas');
    this.bumpCanvas.width = this.width;
    this.bumpCanvas.height = this.height;
    this.bumpCtx = this.bumpCanvas.getContext('2d')!;

    this.roughCanvas = document.createElement('canvas');
    this.roughCanvas.width = this.width;
    this.roughCanvas.height = this.height;
    this.roughCtx = this.roughCanvas.getContext('2d')!;

    this.colorTexture = new THREE.CanvasTexture(this.colorCanvas);
    this.colorTexture.wrapS = THREE.RepeatWrapping;
    this.colorTexture.wrapT = THREE.ClampToEdgeWrapping;
    this.colorTexture.colorSpace = THREE.SRGBColorSpace;
    this.colorTexture.anisotropy = 8;

    this.bumpTexture = new THREE.CanvasTexture(this.bumpCanvas);
    this.bumpTexture.wrapS = THREE.RepeatWrapping;
    this.bumpTexture.wrapT = THREE.ClampToEdgeWrapping;
    this.bumpTexture.anisotropy = 8;

    this.roughnessTexture = new THREE.CanvasTexture(this.roughCanvas);
    this.roughnessTexture.wrapS = THREE.RepeatWrapping;
    this.roughnessTexture.wrapT = THREE.ClampToEdgeWrapping;
    this.roughnessTexture.anisotropy = 4;

    this.clear();
  }

  public static computeStage(integrity: number): CrustPhase {
    if (integrity <= 0.01) return 'shattered';
    if (integrity < 0.36) return 'lifting';
    if (integrity < 0.99) return 'cracking';
    return 'intact';
  }

  public clear(): void {
    this.crackCount = 0;
    this.surfaceDetail.paintBase(this.colorCtx, this.bumpCtx, this.roughCtx);
    this.colorTexture.needsUpdate = true;
    this.bumpTexture.needsUpdate = true;
    this.roughnessTexture.needsUpdate = true;
  }

  /**
   * Propagates realistic amber sugar-glass fractures radiating from the exact impact UV,
   * biased along optional `forceDirUV` (finger swipe / push vector) and snapping through
   * nearby micro-bubble weak points in CrustSurfaceDetail!
   */
  public addCrackAtUV(
    u: number,
    v: number,
    intensity: number,
    totalDamage: number,
    forceDirUV?: { du: number; dv: number },
  ): void {
    this.crackCount++;
    const cx = (((u % 1) + 1) % 1) * this.width;
    const cy = (1 - Math.max(0.02, Math.min(0.98, v))) * this.height;

    const scale = 0.72 + intensity * 0.54 + totalDamage * 0.62;
    const branches = 4 + Math.floor(Math.random() * 3 + intensity * 2);

    // Subtle localized internal stress-crazing halo (golden translucent amber, NOT harsh opaque white!)
    const drawStressHalo = (ox: number) => {
      const bruiseRad = (10 + intensity * 14) * scale;
      const grad = this.colorCtx.createRadialGradient(cx + ox, cy, 0.8, cx + ox, cy, bruiseRad);
      grad.addColorStop(0, 'rgba(255, 234, 186, 0.44)');
      grad.addColorStop(0.45, 'rgba(244, 186, 98, 0.22)');
      grad.addColorStop(1, 'rgba(220, 140, 48, 0)');
      this.colorCtx.fillStyle = grad;
      this.colorCtx.beginPath();
      this.colorCtx.arc(cx + ox, cy, bruiseRad, 0, Math.PI * 2);
      this.colorCtx.fill();

      // Localized frosted roughness increase right around impact stress craze
      const rGrad = this.roughCtx.createRadialGradient(cx + ox, cy, 0.8, cx + ox, cy, bruiseRad * 0.9);
      rGrad.addColorStop(0, 'rgba(135, 135, 135, 0.55)');
      rGrad.addColorStop(1, 'rgba(135, 135, 135, 0)');
      this.roughCtx.fillStyle = rGrad;
      this.roughCtx.beginPath();
      this.roughCtx.arc(cx + ox, cy, bruiseRad * 0.9, 0, Math.PI * 2);
      this.roughCtx.fill();
    };

    drawStressHalo(0);
    if (cx < 64) drawStressHalo(this.width);
    if (cx > this.width - 64) drawStressHalo(-this.width);

    const hasForceDir =
      forceDirUV && Math.hypot(forceDirUV.du, forceDirUV.dv) > 0.005;
    const primaryForceAngle = hasForceDir
      ? Math.atan2(-forceDirUV.dv, forceDirUV.du)
      : Math.random() * Math.PI * 2;

    for (let b = 0; b < branches; b++) {
      let baseAngle: number;
      let lengthMult = 1.0;
      if (hasForceDir && b < 2) {
        // Primary fissures propagate forward & backward along actual finger force vector!
        baseAngle = primaryForceAngle + b * Math.PI + (Math.random() - 0.5) * 0.34;
        lengthMult = 1.32;
      } else {
        baseAngle =
          primaryForceAngle + (b / branches) * Math.PI * 2 + (Math.random() - 0.5) * 0.58;
      }
      const length = (26 + Math.random() * 54) * scale * lengthMult;
      const width = 0.9 + intensity * 0.95;
      this.traceFissure(cx, cy, baseAngle, length, width, 2);
    }

    this.colorTexture.needsUpdate = true;
    this.bumpTexture.needsUpdate = true;
    this.roughnessTexture.needsUpdate = true;
  }

  private findNearbyBubblePull(px: number, py: number, curAngle: number): number {
    let bestDelta = 0;
    let bestDistSq = 34 * 34;
    for (const bub of this.surfaceDetail.bubbles) {
      const bx = bub.u * this.width;
      const by = (1 - bub.v) * this.height;
      const dx = bx - px;
      const dy = by - py;
      const dSq = dx * dx + dy * dy;
      if (dSq > 16 && dSq < bestDistSq) {
        const angToBub = Math.atan2(dy, dx);
        let diff = angToBub - curAngle;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        if (Math.abs(diff) < 0.85) {
          bestDistSq = dSq;
          bestDelta = diff * 0.34;
        }
      }
    }
    return bestDelta;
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
    const segments = Math.max(4, Math.floor(remainingLen / 9));
    const stepLen = remainingLen / segments;

    const pts: Array<[number, number]> = [[x, y]];

    for (let s = 0; s < segments; s++) {
      // Natural brittle conchoidal glass snap + subtle pull toward weak micro-bubbles!
      const bubblePull = this.findNearbyBubblePull(x, y, curAngle);
      curAngle += (Math.random() - 0.5) * 0.64 + bubblePull;
      x += Math.cos(curAngle) * stepLen;
      y += Math.sin(curAngle) * stepLen;
      y = Math.max(4, Math.min(this.height - 4, y));
      pts.push([x, y]);

      if (depth > 0 && s > 0 && s < segments - 1 && Math.random() < 0.42) {
        const forkSign = Math.random() > 0.5 ? 1 : -1;
        const forkAngle = curAngle + forkSign * (0.48 + Math.random() * 0.62);
        this.traceFissure(
          x,
          y,
          forkAngle,
          remainingLen * (0.35 + Math.random() * 0.32),
          lineWidth * 0.66,
          depth - 1,
        );
      }
    }

    const strokeWrapped = (offsetX: number) => {
      // 1. Subtle golden-amber total-internal-reflection fracture sheen (offset by 0.8px, NOT thick white paint!)
      this.colorCtx.beginPath();
      this.colorCtx.moveTo(pts[0][0] + offsetX + 0.8, pts[0][1] - 0.7);
      for (let i = 1; i < pts.length; i++) {
        this.colorCtx.lineTo(pts[i][0] + offsetX + 0.8, pts[i][1] - 0.7);
      }
      this.colorCtx.strokeStyle = 'rgba(255, 236, 186, 0.56)';
      this.colorCtx.lineWidth = lineWidth + 0.9;
      this.colorCtx.lineCap = 'round';
      this.colorCtx.lineJoin = 'round';
      this.colorCtx.stroke();

      // 2. Razor-crisp dark caramelized fissure seam
      this.colorCtx.beginPath();
      this.colorCtx.moveTo(pts[0][0] + offsetX, pts[0][1]);
      for (let i = 1; i < pts.length; i++) {
        this.colorCtx.lineTo(pts[i][0] + offsetX, pts[i][1]);
      }
      this.colorCtx.strokeStyle = 'rgba(78, 26, 6, 0.88)';
      this.colorCtx.lineWidth = Math.max(0.65, lineWidth * 0.72);
      this.colorCtx.stroke();

      // 3. Sharp physical cliff relief in bump map (raised curled edge + recessed crack groove)
      this.bumpCtx.beginPath();
      this.bumpCtx.moveTo(pts[0][0] + offsetX + 1.0, pts[0][1] - 0.8);
      for (let i = 1; i < pts.length; i++) {
        this.bumpCtx.lineTo(pts[i][0] + offsetX + 1.0, pts[i][1] - 0.8);
      }
      this.bumpCtx.strokeStyle = 'rgba(230, 230, 230, 0.78)';
      this.bumpCtx.lineWidth = lineWidth + 1.4;
      this.bumpCtx.stroke();

      this.bumpCtx.beginPath();
      this.bumpCtx.moveTo(pts[0][0] + offsetX, pts[0][1]);
      for (let i = 1; i < pts.length; i++) {
        this.bumpCtx.lineTo(pts[i][0] + offsetX, pts[i][1]);
      }
      this.bumpCtx.strokeStyle = 'rgba(16, 16, 16, 0.96)';
      this.bumpCtx.lineWidth = Math.max(0.85, lineWidth * 0.95);
      this.bumpCtx.stroke();

      // 4. Frosted micro-roughness along fracture seam
      this.roughCtx.beginPath();
      this.roughCtx.moveTo(pts[0][0] + offsetX, pts[0][1]);
      for (let i = 1; i < pts.length; i++) {
        this.roughCtx.lineTo(pts[i][0] + offsetX, pts[i][1]);
      }
      this.roughCtx.strokeStyle = 'rgba(168, 168, 168, 0.7)';
      this.roughCtx.lineWidth = lineWidth + 1.2;
      this.roughCtx.stroke();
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
    this.roughnessTexture.dispose();
  }
}
