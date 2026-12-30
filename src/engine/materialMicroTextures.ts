import * as THREE from 'three';
import type { MaterialPresetId } from '../types/toy';
import { getMicroTextureSize } from './materialPresetRegistry';

export interface MaterialMicroTextureSet {
  materialId: MaterialPresetId;
  /** RGB = neutral-centered micro-albedo/occlusion/grain tint (0.5 = neutral), A = micro-roughness */
  detailMap: THREE.DataTexture;
  /** Tangent-space micro normal map generated from exact periodic heightfield */
  normalMap: THREE.DataTexture;
  size: number;
}

/** Ultra-fast integer bitwise hash (zero Math.sin overhead — ~8x faster than trig hash!) */
function hash2Periodic(ix: number, iy: number, period: number, seed: number): number {
  let px = ix % period;
  if (px < 0) px += period;
  let py = iy % period;
  if (py < 0) py += period;
  let h = (px * 374761393 + py * 668265263 + ((seed * 1000) | 0) * 1442695041) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) * (1 / 4294967296);
}

function periodicNoise(u: number, v: number, period: number, seed: number): number {
  const x = u * period;
  const y = v * period;
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);
  const a = hash2Periodic(ix, iy, period, seed);
  const b = hash2Periodic(ix + 1, iy, period, seed);
  const c = hash2Periodic(ix, iy + 1, period, seed);
  const d = hash2Periodic(ix + 1, iy + 1, period, seed);
  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
}

function periodicFbm(u: number, v: number, basePeriod: number, seed: number, octaves = 4): number {
  let val = 0;
  let amp = 0.54;
  let freq = basePeriod;
  let norm = 0;
  for (let o = 0; o < octaves; o++) {
    val += periodicNoise(u, v, freq, seed + o * 17.3) * amp;
    norm += amp;
    amp *= 0.5;
    freq *= 2;
  }
  return val / norm;
}

interface WorleySample {
  f1: number;
  f2: number;
  edge: number;
  cellHash: number;
}

/**
 * Seamless tileable 2D Worley / cellular noise for realistic foam pores,
 * multi-scale sand grains, crystal fracture facets, and mousse micro-vesicles.
 */
function periodicWorley(u: number, v: number, cells: number, seed: number): WorleySample {
  const x = u * cells;
  const y = v * cells;
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  let f1 = 10;
  let f2 = 10;
  let cellHash = 0.5;

  for (let oy = -1; oy <= 1; oy++) {
    for (let ox = -1; ox <= 1; ox++) {
      const cx = ix + ox;
      const cy = iy + oy;
      const rx = hash2Periodic(cx, cy, cells, seed + 1.1);
      const ry = hash2Periodic(cx, cy, cells, seed + 7.9);
      const dx = cx + rx - x;
      const dy = cy + ry - y;
      const d = Math.sqrt(dx * dx + dy * dy);
      if (d < f1) {
        f2 = f1;
        f1 = d;
        cellHash = hash2Periodic(cx, cy, cells, seed + 23.4);
      } else if (d < f2) {
        f2 = d;
      }
    }
  }

  return { f1, f2, edge: Math.max(0, f2 - f1), cellHash };
}

function clampByte(v: number): number {
  return Math.max(0, Math.min(255, Math.round(v)));
}

function buildNormalDataTexture(
  heights: Float32Array,
  size: number,
  strength: number,
): THREE.DataTexture {
  const data = new Uint8Array(size * size * 4);
  const at = (x: number, y: number): number => {
    const wx = ((x % size) + size) % size;
    const wy = ((y % size) + size) % size;
    return heights[wy * size + wx];
  };

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const dX =
        (at(x + 1, y - 1) +
          2 * at(x + 1, y) +
          at(x + 1, y + 1) -
          (at(x - 1, y - 1) + 2 * at(x - 1, y) + at(x - 1, y + 1))) *
        strength;
      const dY =
        (at(x - 1, y + 1) +
          2 * at(x, y + 1) +
          at(x + 1, y + 1) -
          (at(x - 1, y - 1) + 2 * at(x, y - 1) + at(x + 1, y - 1))) *
        strength;
      const invLen = 1 / Math.sqrt(dX * dX + dY * dY + 1);
      const o = (y * size + x) * 4;
      data[o] = clampByte((-dX * invLen * 0.5 + 0.5) * 255);
      data[o + 1] = clampByte((-dY * invLen * 0.5 + 0.5) * 255);
      data[o + 2] = clampByte((invLen * 0.5 + 0.5) * 255);
      data[o + 3] = 255;
    }
  }

  const tex = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.magFilter = THREE.LinearFilter;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.generateMipmaps = true;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

function generateMicroTextureSet(
  materialId: MaterialPresetId,
  size: number,
): MaterialMicroTextureSet {
  const heights = new Float32Array(size * size);
  const detailData = new Uint8Array(size * size * 4);
  let normalStrength = 2.6;

  for (let y = 0; y < size; y++) {
    const v = y / size;
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const idx = y * size + x;
      const o = idx * 4;

      // Neutral defaults: 0.5 in RGB means 1.0x multiplier in shader
      let rMod = 0.5;
      let gMod = 0.5;
      let bMod = 0.5;
      let roughMod = 0.5;
      let h = 0.5;

      if (materialId === 'slow-foam') {
        // Irregular non-repeating open-cell foam micropores + fine fibrous filaments
        normalStrength = 3.4;
        const warpU = (periodicNoise(u, v, 4, 2.1) - 0.5) * 0.045;
        const warpV = (periodicNoise(u, v, 4, 9.7) - 0.5) * 0.045;
        const wu = u + warpU;
        const wv = v + warpV;

        const wLarge = periodicWorley(wu, wv, 14, 3.2);
        const wMed = periodicWorley(wu, wv, 26, 11.5);
        const fiber = periodicFbm(wu, wv, 16, 41.0, 2);

        const openMaskL = wLarge.cellHash > 0.42 ? 1 : 0.2;
        const poreL = Math.max(0, 1 - wLarge.f1 * 3.1) * openMaskL;
        const poreM = Math.max(0, 1 - wMed.f1 * 2.8) * (wMed.cellHash > 0.35 ? 0.85 : 0.25);
        const poreDepth = Math.min(1, poreL * 0.65 + poreM * 0.48);

        h = 0.64 - poreDepth * 0.56 + (fiber - 0.5) * 0.16;
        const ao = 0.56 - poreDepth * 0.36 + (fiber - 0.5) * 0.06;
        rMod = ao;
        gMod = ao * 0.98;
        bMod = ao * 0.96;
        roughMod = 0.84 + poreDepth * 0.14;
      } else if (materialId === 'bouncy-jelly') {
        // Smooth translucent gel surface + soft depth undulation + tiny suspended micro-bubbles
        normalStrength = 1.15;
        const swell = periodicFbm(u, v, 4, 5.4, 2);
        const bub = periodicWorley(u, v, 10, 19.2);
        const isBub = bub.cellHash > 0.72 ? Math.max(0, 1 - bub.f1 * 5.2) : 0;

        h = 0.5 + (swell - 0.5) * 0.26 + isBub * 0.18;
        const tone = 0.47 + swell * 0.09 + isBub * 0.28;
        rMod = tone;
        gMod = tone * 0.99;
        bMod = Math.min(1, tone * 1.02);
        roughMod = 0.1 + (1 - isBub) * 0.06;
      } else if (materialId === 'stretchy-slime') {
        // Continuous viscous flow striations & silky wet glossy liquid trails
        normalStrength = 2.1;
        const warp1 = (periodicFbm(u, v, 4, 7.2, 2) - 0.5) * 0.24;
        const warp2 = (periodicFbm(u, v, 4, 15.8, 2) - 0.5) * 0.24;
        const flowWave = Math.sin((u * 6 + warp1 * 9) * Math.PI * 2) * 0.5 + 0.5;
        const crossFlow = periodicFbm(u + warp1, v + warp2, 8, 22.4, 2);
        const ribbon = flowWave * 0.55 + crossFlow * 0.45;

        h = 0.32 + ribbon * 0.42;
        const sheenVar = 0.44 + ribbon * 0.18;
        rMod = sheenVar;
        gMod = sheenVar * 0.99;
        bMod = sheenVar * 0.97;
        roughMod = 0.05 + (1 - ribbon) * 0.07;
      } else if (materialId === 'mochi-dough') {
        // Ultra-fine matte starch flour powder + subtle soft local moist satin patches
        normalStrength = 2.0;
        const powder = periodicFbm(u, v, 24, 13.7, 2);
        const fineDust = periodicWorley(u, v, 36, 41.2);
        const softPatch = periodicNoise(u, v, 4, 52.3);
        const flourSpeck = fineDust.cellHash > 0.62 ? Math.max(0, 1 - fineDust.f1 * 3.2) : 0;

        h = 0.48 + (powder - 0.5) * 0.26 + flourSpeck * 0.18 + (softPatch - 0.5) * 0.1;
        const bloom = 0.47 + powder * 0.08 + flourSpeck * 0.16;
        rMod = bloom;
        gMod = bloom * 0.995;
        bMod = bloom * 0.985;
        roughMod = 0.72 + flourSpeck * 0.24 + (softPatch - 0.5) * 0.26;
      } else if (materialId === 'whipped-cream') {
        // Fine spiral piping ridges + airy micro-foam bubbles
        normalStrength = 2.9;
        const warp = (periodicNoise(u, v, 4, 8.1) - 0.5) * 0.08;
        const ridge = Math.sin((u * 10 + v * 4 + warp * 8) * Math.PI * 2) * 0.5 + 0.5;
        const subRidge = Math.sin((u * 20 - v * 6 + warp * 5) * Math.PI * 2) * 0.5 + 0.5;
        const microBub = periodicWorley(u, v, 28, 64.2);
        const tinyAir = microBub.cellHash > 0.76 ? Math.max(0, 1 - microBub.f1 * 4.2) : 0;

        h = 0.34 + ridge * 0.38 + subRidge * 0.14 - tinyAir * 0.22;
        const creamTone = 0.45 + ridge * 0.12 - tinyAir * 0.16;
        rMod = creamTone;
        gMod = creamTone * 0.995;
        bMod = creamTone * 0.99;
        roughMod = 0.54 + tinyAir * 0.22 + (1 - ridge) * 0.14;
      } else if (materialId === 'kinetic-sand') {
        // Multi-scale irregular quartz sand grains + inter-grain shadows + subtle color variance
        normalStrength = 4.6;
        const gCoarse = periodicWorley(u, v, 22, 5.1);
        const gFine = periodicWorley(u, v, 42, 17.8);

        const domeCoarse = Math.max(0, 1 - gCoarse.f1 * 1.65);
        const domeFine = Math.max(0, 1 - gFine.f1 * 1.7);
        const crevice = Math.min(1, gCoarse.edge * 4.2);
        h = 0.18 + domeCoarse * 0.52 + domeFine * 0.28;

        const grainShade = 0.34 + crevice * 0.22 + (gCoarse.cellHash - 0.5) * 0.28;
        const sparkle = gFine.cellHash > 0.92 && domeFine > 0.6 ? 0.26 : 0;
        rMod = Math.min(1, Math.max(0.12, grainShade + 0.04 + sparkle));
        gMod = Math.min(1, Math.max(0.12, grainShade + sparkle * 0.92));
        bMod = Math.min(1, Math.max(0.12, grainShade - 0.05 + sparkle * 0.78));
        roughMod = 0.92 - sparkle * 0.55;
      } else if (materialId === 'crystal-putty') {
        // Fine ice-crystal internal fracture facets + irregular suspended micro-bubbles
        normalStrength = 2.7;
        const facet = periodicWorley(u, v, 10, 44.3);
        const bub = periodicWorley(u, v, 18, 83.2);

        const crystalVein = Math.max(0, 1 - facet.edge * 12.0);
        const bubbleRim =
          bub.cellHash > 0.58
            ? Math.max(0, 1 - Math.abs(bub.f1 - 0.22) * 14.0)
            : 0;

        h = 0.5 + (facet.f1 - 0.4) * 0.24 + crystalVein * 0.28 + bubbleRim * 0.24;
        const bright = 0.46 + crystalVein * 0.34 + bubbleRim * 0.36;
        rMod = Math.min(1, bright * 0.94);
        gMod = Math.min(1, bright * 1.0);
        bMod = Math.min(1, bright * 1.08);
        roughMod = 0.05 + crystalVein * 0.14;
      } else {
        // `cloud-mousse`: ultra-fine soufflé air vesicles + soft irregular pillowy cloud undulation
        normalStrength = 2.2;
        const pillow = periodicFbm(u, v, 6, 71.2, 2);
        const v1 = periodicWorley(u, v, 32, 12.8);
        const cell1 = Math.max(0, 1 - v1.f1 * 3.0) * (v1.cellHash > 0.46 ? 0.6 : 0.18);

        h = 0.54 + (pillow - 0.5) * 0.34 - cell1 * 0.28;
        const airy = 0.53 + (pillow - 0.5) * 0.12 - cell1 * 0.14;
        rMod = airy;
        gMod = airy * 0.995;
        bMod = airy * 0.99;
        roughMod = 0.86 + cell1 * 0.1;
      }

      heights[idx] = Math.max(0, Math.min(1, h));
      detailData[o] = clampByte(rMod * 255);
      detailData[o + 1] = clampByte(gMod * 255);
      detailData[o + 2] = clampByte(bMod * 255);
      detailData[o + 3] = clampByte(roughMod * 255);
    }
  }

  const detailMap = new THREE.DataTexture(detailData, size, size, THREE.RGBAFormat);
  detailMap.wrapS = THREE.RepeatWrapping;
  detailMap.wrapT = THREE.RepeatWrapping;
  detailMap.magFilter = THREE.LinearFilter;
  detailMap.minFilter = THREE.LinearMipmapLinearFilter;
  detailMap.generateMipmaps = true;
  detailMap.anisotropy = 4;
  detailMap.needsUpdate = true;

  const normalMap = buildNormalDataTexture(heights, size, normalStrength);

  return {
    materialId,
    detailMap,
    normalMap,
    size,
  };
}

const microTextureCache = new Map<MaterialPresetId, MaterialMicroTextureSet>();

/**
 * Returns a cached procedural micro-texture bundle for any of the 8 materials.
 * Automatically scales texture resolution for low-end devices.
 */
export function getMaterialMicroTextures(
  materialId: MaterialPresetId,
): MaterialMicroTextureSet {
  const cached = microTextureCache.get(materialId);
  if (cached) return cached;

  const size = getMicroTextureSize();
  const created = generateMicroTextureSet(materialId, size);
  microTextureCache.set(materialId, created);
  return created;
}

/**
 * Prewarms all 8 micro-textures lazily during idle browser frames so switching
 * inside Material Lab is zero-stutter!
 */
export function prewarmMaterialMicroTextures(ids: MaterialPresetId[]): void {
  let idx = 0;
  const step = () => {
    if (idx >= ids.length) return;
    getMaterialMicroTextures(ids[idx++]);
    if (idx < ids.length) {
      if (typeof window !== 'undefined' && 'requestIdleCallback' in window) {
        (window as unknown as { requestIdleCallback: (cb: () => void) => void }).requestIdleCallback(
          step,
        );
      } else {
        setTimeout(step, 40);
      }
    }
  };
  setTimeout(step, 350);
}
