import * as THREE from 'three';
import { uvToSweetPotatoUnitDir } from './sweetPotatoModel';

export interface SugarBubbleSpot {
  u: number;
  v: number;
  radiusPx: number;
  strength: number;
}

function hash3(x: number, y: number, z: number): number {
  const n = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453123;
  return n - Math.floor(n);
}

function vnoise3(x: number, y: number, z: number): number {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const iz = Math.floor(z);
  const fx = x - ix;
  const fy = y - iy;
  const fz = z - iz;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);
  const uz = fz * fz * (3 - 2 * fz);
  const n000 = hash3(ix, iy, iz);
  const n100 = hash3(ix + 1, iy, iz);
  const n010 = hash3(ix, iy + 1, iz);
  const n110 = hash3(ix + 1, iy + 1, iz);
  const n001 = hash3(ix, iy, iz + 1);
  const n101 = hash3(ix + 1, iy, iz + 1);
  const n011 = hash3(ix, iy + 1, iz + 1);
  const n111 = hash3(ix + 1, iy + 1, iz + 1);
  const nx00 = n000 + (n100 - n000) * ux;
  const nx10 = n010 + (n110 - n010) * ux;
  const nx01 = n001 + (n101 - n001) * ux;
  const nx11 = n011 + (n111 - n011) * ux;
  const nxy0 = nx00 + (nx10 - nx00) * uy;
  const nxy1 = nx01 + (nx11 - nx01) * uy;
  return nxy0 + (nxy1 - nxy0) * uz;
}

function fbm3(x: number, y: number, z: number): number {
  return (
    vnoise3(x, y, z) * 0.54 +
    vnoise3(x * 2.09 + 9.2, y * 2.09 - 6.1, z * 2.09 + 4.8) * 0.28 +
    vnoise3(x * 4.21 - 3.7, y * 4.21 + 14.3, z * 4.21 - 8.4) * 0.13 +
    vnoise3(x * 8.43 + 5.1, y * 8.43 + 2.9, z * 8.43 + 11.7) * 0.05
  );
}

/**
 * Module 1 (P0-2): CrustSurfaceDetail
 * Dedicated optical & micro-topography synthesizer for hardened candied amber sugar glaze:
 * - Natural uneven amber-to-burnt-caramel pooling & cooling ripples (NO flat orange plastic!)
 * - Real trapped micro-bubbles & pinpoint air pockets inside solidified syrup
 * - Organic burnt-caramel blister spots & matching roughness/bump maps
 * - Exposes weak bubble UV coordinates so CrustFractureController snaps real cracks through bubbles!
 */
export class CrustSurfaceDetail {
  public readonly width: number;
  public readonly height: number;
  public readonly bubbles: SugarBubbleSpot[] = [];

  constructor(width = 512, height = 512) {
    this.width = width;
    this.height = height;
    this.seedMicroBubbles();
  }

  private seedMicroBubbles(): void {
    this.bubbles.length = 0;
    // Deterministic golden-ratio distribution of realistic trapped caramelized sugar micro-bubbles
    for (let i = 0; i < 64; i++) {
      const u = (i * 0.6180339887 + 0.13) % 1;
      const v = 0.14 + ((i * 0.3819660113 + 0.07) % 0.72);
      const isCluster = i % 5 === 0;
      const radiusPx = isCluster ? 3.5 + (i % 4) * 1.4 : 1.4 + (i % 3) * 0.85;
      this.bubbles.push({
        u,
        v,
        radiusPx,
        strength: isCluster ? 0.85 : 0.55,
      });
    }
  }

  /**
   * Paints authentic candied amber sugar-glass albedo, bump, and optional roughness canvases.
   */
  public paintBase(
    colorCtx: CanvasRenderingContext2D,
    bumpCtx: CanvasRenderingContext2D,
    roughCtx?: CanvasRenderingContext2D,
  ): void {
    const w = this.width;
    const h = this.height;
    const cImg = colorCtx.createImageData(w, h);
    const bImg = bumpCtx.createImageData(w, h);
    const rImg = roughCtx ? roughCtx.createImageData(w, h) : null;
    const cd = cImg.data;
    const bd = bImg.data;
    const rd = rImg ? rImg.data : null;
    const dir = new THREE.Vector3();

    // Organic deep caramelized sugar-blister spots
    const blisters: Array<[number, number, number, number]> = [
      [-0.36, 0.52, 0.68, 0.22],
      [0.28, 0.44, 0.78, 0.25],
      [-0.08, 0.84, 0.22, 0.19],
      [0.48, 0.34, 0.52, 0.18],
      [-0.52, 0.28, -0.44, 0.21],
      [0.14, 0.58, -0.66, 0.2],
    ];

    for (let y = 0; y < h; y++) {
      const v = 1 - y / (h - 1);
      for (let x = 0; x < w; x++) {
        const u = x / (w - 1);
        uvToSweetPotatoUnitDir(u, v, dir);
        const ux = dir.x;
        const uy = dir.y;
        const uz = dir.z;

        const swirl = fbm3(ux * 3.9 + 2.1, uy * 3.9 - 1.4, uz * 3.9 + 5.2);
        const ripple = fbm3(ux * 11.2 - 3.3, uy * 11.2 + 4.1, uz * 11.2 - 2.7);
        const microCrystal = fbm3(ux * 26.0, uy * 26.0, uz * 26.0);

        const topGlow = THREE.MathUtils.smoothstep(uy, -0.18, 0.85);
        const endDeep = THREE.MathUtils.smoothstep(Math.abs(ux), 0.56, 1.0);
        const tAmber = THREE.MathUtils.clamp(
          0.26 + swirl * 0.48 + topGlow * 0.26 - endDeep * 0.38,
          0,
          1,
        );

        // Rich honey-amber to deep caramelized mahogany sugar glaze
        let r = 148 + tAmber * 92 + (ripple - 0.5) * 20;
        let g = 46 + tAmber * 84 + (ripple - 0.5) * 18;
        let b = 8 + tAmber * 18 + (microCrystal - 0.5) * 7;

        // Deep caramelized blister spots
        let blisterW = 0;
        const bWarp = (fbm3(ux * 8.5, uy * 8.5, uz * 8.5) - 0.5) * 0.12;
        for (let k = 0; k < blisters.length; k++) {
          const [bx, by, bz, brad] = blisters[k];
          const d = Math.hypot(ux - bx, uy - by, uz - bz) + bWarp;
          if (d < brad) {
            const bw = 1 - THREE.MathUtils.smoothstep(d, brad * 0.28, brad);
            if (bw > blisterW) blisterW = bw;
          }
        }
        r = r * (1 - blisterW * 0.44) + 74 * blisterW * 0.44;
        g = g * (1 - blisterW * 0.54) + 22 * blisterW * 0.54;
        b = b * (1 - blisterW * 0.58) + 4 * blisterW * 0.58;

        const bumpVal =
          128 + (ripple - 0.5) * 58 + (microCrystal - 0.5) * 24 + blisterW * 18;
        const roughVal = THREE.MathUtils.clamp(
          0.065 + (1 - tAmber) * 0.05 + blisterW * 0.12 + (microCrystal - 0.5) * 0.03,
          0.04,
          0.26,
        );

        const p = (y * w + x) * 4;
        cd[p] = Math.round(THREE.MathUtils.clamp(r, 0, 255));
        cd[p + 1] = Math.round(THREE.MathUtils.clamp(g, 0, 255));
        cd[p + 2] = Math.round(THREE.MathUtils.clamp(b, 0, 255));
        cd[p + 3] = 255;

        const bb = Math.round(THREE.MathUtils.clamp(bumpVal, 48, 212));
        bd[p] = bb;
        bd[p + 1] = bb;
        bd[p + 2] = bb;
        bd[p + 3] = 255;

        if (rd) {
          const rb = Math.round(roughVal * 255);
          rd[p] = rb;
          rd[p + 1] = rb;
          rd[p + 2] = rb;
          rd[p + 3] = 255;
        }
      }
    }

    colorCtx.putImageData(cImg, 0, 0);
    bumpCtx.putImageData(bImg, 0, 0);
    if (roughCtx && rImg) {
      roughCtx.putImageData(rImg, 0, 0);
    }

    // Paint delicate trapped caramelized sugar micro-bubbles (refractive rim + tiny recessed dome!)
    for (const bub of this.bubbles) {
      const cx = bub.u * w;
      const cy = (1 - bub.v) * h;
      const rad = bub.radiusPx;

      const drawBubble = (ox: number) => {
        // Warm golden translucent center (thinner glaze over trapped air pocket)
        const gCol = colorCtx.createRadialGradient(
          cx + ox - rad * 0.25,
          cy - rad * 0.25,
          rad * 0.1,
          cx + ox,
          cy,
          rad,
        );
        gCol.addColorStop(0, `rgba(255, 226, 152, ${0.42 * bub.strength})`);
        gCol.addColorStop(0.55, `rgba(222, 128, 34, ${0.22 * bub.strength})`);
        gCol.addColorStop(0.88, `rgba(98, 32, 6, ${0.34 * bub.strength})`);
        gCol.addColorStop(1, 'rgba(98, 32, 6, 0)');
        colorCtx.fillStyle = gCol;
        colorCtx.beginPath();
        colorCtx.arc(cx + ox, cy, rad, 0, Math.PI * 2);
        colorCtx.fill();

        // Subtle refractive rim dome in bump map
        const gBump = bumpCtx.createRadialGradient(cx + ox, cy, rad * 0.15, cx + ox, cy, rad * 1.15);
        gBump.addColorStop(0, 'rgba(176, 176, 176, 0.55)');
        gBump.addColorStop(0.75, 'rgba(92, 92, 92, 0.45)');
        gBump.addColorStop(1, 'rgba(128, 128, 128, 0)');
        bumpCtx.fillStyle = gBump;
        bumpCtx.beginPath();
        bumpCtx.arc(cx + ox, cy, rad * 1.15, 0, Math.PI * 2);
        bumpCtx.fill();
      };

      drawBubble(0);
      if (cx < rad * 2) drawBubble(w);
      if (cx > w - rad * 2) drawBubble(-w);
    }
  }
}
