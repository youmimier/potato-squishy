import * as THREE from 'three';
import {
  createRealisticCrispyCorePBRMaps,
  createRealisticSweetPotatoGeometry,
  createRealisticSweetPotatoPBRMaps,
} from './sweetPotatoModel';
import type { ToyId } from '../types/toy';
import {
  applyVariantToColorAttribute,
  applyVariantToTexture,
  type ToyVariant,
} from '../data/variants';

function hash2(x: number, y: number): number {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

function vnoise2(x: number, y: number): number {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);
  const a = hash2(ix, iy);
  const b = hash2(ix + 1, iy);
  const c = hash2(ix, iy + 1);
  const d = hash2(ix + 1, iy + 1);
  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
}

function fbm2(x: number, y: number): number {
  return (
    vnoise2(x, y) * 0.52 +
    vnoise2(x * 2.07 + 11.3, y * 2.07 - 4.7) * 0.27 +
    vnoise2(x * 4.19 - 7.1, y * 4.19 + 19.2) * 0.14 +
    vnoise2(x * 8.43 + 3.5, y * 8.43 + 8.9) * 0.07
  );
}

function hash3(x: number, y: number, z: number): number {
  const n = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453123;
  return n - Math.floor(n);
}

function smoothNoise3(x: number, y: number, z: number): number {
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
    smoothNoise3(x, y, z) * 0.56 +
    smoothNoise3(x * 2.08 + 13.1, y * 2.08 + 7.4, z * 2.08 - 5.2) * 0.27 +
    smoothNoise3(x * 4.25 - 3.7, y * 4.25 + 19.2, z * 4.25 + 11.3) * 0.12 +
    smoothNoise3(x * 8.4 + 2.3, y * 8.4 - 9.1, z * 8.4 + 4.7) * 0.05
  );
}

/**
 * 1:1 Organic Roasted Sweet Potato Tuber Evaluator (compact palm-sized proportions fitting cleanly inside the square pouch!):
 * - Natural asymmetric fusiform root body (~2.15 length, ~0.78 height, ~0.88 depth)
 * - Left end blunt snapped stem-neck; right end organic curved tapered root-tail
 * - Natural baking shrinkage grooves, tuber knuckles, and a recessed upper-front cracked honey seam!
 */
export function evaluateSweetPotatoPoint(
  ux: number,
  uy: number,
  uz: number,
  scaleOffset = 1.0,
): THREE.Vector3 {
  const absX = Math.abs(ux);
  const theta = Math.atan2(uy, uz);

  const sideAsym = ux < 0 ? 0.94 : 1.06;
  const taperBase = Math.max(0.018, 1 - Math.pow(absX, 2.08) * (ux > 0 ? 0.9 : 0.83));
  const taper = Math.pow(taperBase, 0.52) * (1.03 - ux * 0.08);

  const tipPinch = THREE.MathUtils.smoothstep(absX, 0.86, 1.0);
  const tipRadiusScale = 1 - tipPinch * (ux > 0 ? 0.42 : 0.26);

  const bendY = (ux * ux - 0.34) * 0.14 + Math.sin(ux * 2.4 + 0.3) * 0.035;
  const bendZ = Math.sin(ux * 2.6 - 0.35) * 0.075;

  // Natural tuber knuckles & longitudinal roasted shrinkage ridges
  const lump = (fbm3(ux * 2.3 + 0.7, uy * 2.3 - 1.1, uz * 2.3 + 2.3) - 0.5) * 0.17;
  const groove =
    Math.sin(theta * 6 + ux * 1.2 + fbm3(ux * 3, uy * 3, uz * 3) * 2.0) *
    0.028 *
    (1 - absX * 0.65);
  const wrinkle = (fbm3(ux * 8.5 + 2.1, theta * 2.4, uz * 6.5) - 0.5) * 0.026 * (1 - tipPinch * 0.7);

  let x = ux * 1.08 * sideAsym;
  let y = uy * 0.44 * taper * tipRadiusScale + bendY;
  let z = uz * 0.5 * taper * tipRadiusScale + bendZ;

  // Subtle recessed split seam on upper-front shoulder where golden moist flesh peeks out
  const su = (ux - 0.05) / 0.46;
  const sv = (uy - 0.66) / 0.26;
  const sw = (uz - 0.36) / 0.36;
  const splitR2 = su * su + sv * sv + sw * sw;
  let splitDent = 0;
  if (splitR2 < 1.0 && scaleOffset <= 1.01) {
    const t = 1 - splitR2;
    splitDent = -0.055 * t * t;
  }

  // Gentle flattened resting underside
  if (y < -0.3) {
    y = -0.3 + (y + 0.3) * 0.3;
  }

  const radial = (1 + lump + groove + wrinkle + splitDent) * scaleOffset;
  x *= (1 + lump * 0.18) * scaleOffset;
  y *= radial;
  z *= radial;

  return new THREE.Vector3(x, y, z);
}

export function createToyGeometry(toyId: ToyId, variant?: ToyVariant): THREE.BufferGeometry {
  let geo: THREE.BufferGeometry;
  if (toyId === 'roasted-sweet-potato') {
    geo = createRealisticSweetPotatoGeometry(1.0, true);
  } else if (toyId === 'crispy-sweet-potato') {
    // Share the natural irregular sweet-potato geometry for the soft core inside the candied sugar shell!
    geo = createRealisticSweetPotatoGeometry(0.985, false);
  } else if (toyId === 'purple-yam-cream') {
    geo = buildPurpleYamMontBlancGeometry();
  } else {
    geo = buildRealPeachJellyGeometry();
  }

  if (variant) {
    applyVariantToColorAttribute(geo, variant);
  }
  return geo;
}

export function createCrispyShellGeometry(): THREE.BufferGeometry {
  // Thin amber sugar shell tightly wrapping the natural irregular sweet potato silhouette (strictly inside the bag!)
  return createRealisticSweetPotatoGeometry(1.055);
}

function buildPurpleYamMontBlancGeometry(): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(1, 76, 56);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const colors = new Float32Array(pos.count * 3);

  const cYamDark = new THREE.Color('#4A2859');
  const cYamMid = new THREE.Color('#6E4380');
  const cYamLight = new THREE.Color('#8E64A0');
  const cChantilly = new THREE.Color('#F5EEE3');
  const tmp = new THREE.Color();

  for (let i = 0; i < pos.count; i++) {
    const ux = pos.getX(i);
    const uy = pos.getY(i);
    const uz = pos.getZ(i);

    const h = (uy + 1) * 0.5;
    const theta = Math.atan2(uz, ux);

    const lowerBelly = Math.sin(Math.pow(h, 0.8) * Math.PI);
    const envelope =
      h < 0.44
        ? 0.96 * Math.pow(lowerBelly, 0.68)
        : (1.0 - Math.pow((h - 0.44) / 0.56, 1.42)) * 0.88 + 0.035;

    const twist = h * 4.8;
    const flute = Math.cos(theta * 8 - twist);
    const fluteMask =
      THREE.MathUtils.smoothstep(h, 0.2, 0.58) * (1 - THREE.MathUtils.smoothstep(h, 0.89, 1.0));
    const microGrain = (fbm3(ux * 9, uy * 9, uz * 9) - 0.5) * 0.022;
    const radial = Math.max(0.028, envelope * (1.02 + flute * 0.095 * fluteMask + microGrain));

    const tipDrift = Math.pow(Math.max(0, h - 0.74) / 0.26, 2.1) * 0.14;
    const rHoriz = Math.sqrt(ux * ux + uz * uz) || 1e-4;

    const x = (ux / rHoriz) * radial * 0.54 + tipDrift * 0.48;
    let y = (h - 0.46) * 0.68;
    const z = (uz / rHoriz) * radial * 0.54 + tipDrift * 0.15;

    if (h < 0.14) y = -0.31 + h * 0.21;

    pos.setXYZ(i, x, y, z);

    const grain = fbm3(ux * 11.2, uy * 11.2, uz * 11.2);
    const creamRibbon =
      THREE.MathUtils.smoothstep(flute, 0.05, 0.8) * THREE.MathUtils.smoothstep(h, 0.3, 0.62);
    const topCream = THREE.MathUtils.smoothstep(h, 0.68, 0.96);

    tmp.copy(cYamDark).lerp(cYamMid, THREE.MathUtils.smoothstep(h, 0.04, 0.48) * 0.8 + grain * 0.2);
    tmp.lerp(cYamLight, THREE.MathUtils.smoothstep(h, 0.4, 0.75) * 0.45);
    tmp.lerp(cChantilly, Math.min(0.95, creamRibbon * 0.78 + topCream * 0.74));

    colors[i * 3] = tmp.r;
    colors[i * 3 + 1] = tmp.g;
    colors[i * 3 + 2] = tmp.b;
  }

  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  recenterAbovePlate(geo);
  geo.computeVertexNormals();
  return geo;
}

function buildRealPeachJellyGeometry(): THREE.BufferGeometry {
  // Soft, plump, slightly asymmetric white-peach jelly cushion fitting naturally inside the square pouch!
  const geo = new THREE.SphereGeometry(1, 76, 56);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const colors = new Float32Array(pos.count * 3);

  // Soft translucent Japanese white-peach jelly palette: milky peach-ivory -> soft peach pink -> coral blush
  const cIvory = new THREE.Color('#FBF2EB');
  const cSoftPeach = new THREE.Color('#F8C9C3');
  const cCoralBlush = new THREE.Color('#F09B9E');
  const cTipBlush = new THREE.Color('#E37C87');
  const tmp = new THREE.Color();

  for (let i = 0; i < pos.count; i++) {
    const ux = pos.getX(i);
    const uy = pos.getY(i);
    const uz = pos.getZ(i);

    const h = (uy + 1) * 0.5;
    // Gentle organic peach crown & subtle natural softness/asymmetry (never a plain sphere!)
    const tipPinch = Math.pow(Math.max(0, h - 0.62) / 0.38, 2.0);
    const tipLift = tipPinch * 0.085;
    const organicAsym = (fbm3(ux * 2.4 + 2.8, uy * 2.4 - 1.1, uz * 2.4 + 4.2) - 0.5) * 0.048;
    const softDimple = -0.025 * Math.exp(-Math.pow(ux - 0.34, 2) / 0.09 - Math.pow(uy - 0.12, 2) / 0.12 - Math.pow(uz - 0.72, 2) / 0.18);
    const widthProfile = 1.0 - tipPinch * 0.16 + Math.sin(h * Math.PI) * 0.07 + organicAsym + softDimple;

    // Signature soft peach suture cleft running down the front (+Z)
    const frontMask = THREE.MathUtils.smoothstep(uz, -0.05, 0.85);
    const seamGauss = Math.exp(-(ux * ux) / 0.058);
    const heightMask = Math.sin(Math.pow(h, 0.82) * Math.PI);
    const cleftDepth = 0.095 * seamGauss * frontMask * heightMask;

    const cheekFull = 0.04 * Math.exp(-Math.pow(Math.abs(ux) - 0.44, 2) / 0.14) * heightMask;

    // Plump soft cushion proportions (~0.98 wide, ~0.64 tall, ~0.92 deep) fitting snugly inside the compact square bag!
    const x = ux * (0.49 * widthProfile + cheekFull * 0.85);
    let y = uy * 0.33 + tipLift * 0.85;
    const z = uz * (0.46 * widthProfile) - cleftDepth * 0.85;

    if (y < -0.26) y = -0.26 + (y + 0.26) * 0.22;

    pos.setXYZ(i, x, y, z);

    const n = fbm3(ux * 4.2, uy * 4.2, uz * 4.2);
    const blushT = THREE.MathUtils.smoothstep(h, 0.18, 0.82);
    const tipT = THREE.MathUtils.smoothstep(h, 0.64, 1.0);
    const cleftTint = seamGauss * frontMask * 0.24;

    tmp.copy(cIvory).lerp(cSoftPeach, blushT * 0.78 + n * 0.1);
    tmp.lerp(cCoralBlush, Math.min(1, THREE.MathUtils.smoothstep(h, 0.42, 0.92) * 0.72 + cleftTint));
    tmp.lerp(cTipBlush, tipT * 0.45);

    colors[i * 3] = tmp.r;
    colors[i * 3 + 1] = tmp.g;
    colors[i * 3 + 2] = tmp.b;
  }

  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  recenterAbovePlate(geo);
  geo.computeVertexNormals();
  return geo;
}

function recenterAbovePlate(geo: THREE.BufferGeometry): void {
  geo.computeBoundingBox();
  const box = geo.boundingBox;
  if (!box) return;
  const cx = (box.min.x + box.max.x) * 0.5;
  const cz = (box.min.z + box.max.z) * 0.5;
  const minY = box.min.y;
  geo.translate(-cx, -minY + 0.025, -cz);
  geo.computeBoundingBox();
  geo.computeBoundingSphere();
}

function heightBufferToNormalTexture(
  heights: Float32Array,
  size: number,
  strength = 4.2,
  wrapV = true,
): THREE.CanvasTexture {
  const normCanvas = document.createElement('canvas');
  normCanvas.width = size;
  normCanvas.height = size;
  const nCtx = normCanvas.getContext('2d')!;
  const dstImg = nCtx.createImageData(size, size);
  const dst = dstImg.data;

  const sample = (x: number, y: number): number => {
    const cx = Math.max(0, Math.min(size - 1, x));
    const cy = wrapV ? ((y % size) + size) % size : Math.max(0, Math.min(size - 1, y));
    return heights[cy * size + cx];
  };

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const dX =
        (sample(x + 1, y - 1) +
          2 * sample(x + 1, y) +
          sample(x + 1, y + 1) -
          (sample(x - 1, y - 1) + 2 * sample(x - 1, y) + sample(x - 1, y + 1))) *
        strength;
      const dY =
        (sample(x - 1, y + 1) +
          2 * sample(x, y + 1) +
          sample(x + 1, y + 1) -
          (sample(x - 1, y - 1) + 2 * sample(x, y - 1) + sample(x + 1, y - 1))) *
        strength;
      const invLen = 1 / Math.sqrt(dX * dX + dY * dY + 1);
      const idx = (y * size + x) * 4;
      dst[idx] = Math.round((-dX * invLen * 0.5 + 0.5) * 255);
      dst[idx + 1] = Math.round((-dY * invLen * 0.5 + 0.5) * 255);
      dst[idx + 2] = Math.round((invLen * 0.5 + 0.5) * 255);
      dst[idx + 3] = 255;
    }
  }

  nCtx.putImageData(dstImg, 0, 0);
  const tex = new THREE.CanvasTexture(normCanvas);
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = wrapV ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
  tex.anisotropy = 8;
  return tex;
}

export interface PhotorealTextureSet {
  map: THREE.CanvasTexture | null;
  normalMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
  aoMap?: THREE.CanvasTexture;
}

export function createMicroSurfaceTextures(
  toyId: ToyId,
  variant?: ToyVariant,
): PhotorealTextureSet {
  let set: PhotorealTextureSet;
  if (toyId === 'roasted-sweet-potato') {
    // V2.0 Seamless 3D-Object-Space Multi-Layer PBR Suite (BaseColor + Normal + Roughness + AO)
    set = createRealisticSweetPotatoPBRMaps();
  } else if (toyId === 'crispy-sweet-potato') {
    set = createRealisticCrispyCorePBRMaps();
  } else if (toyId === 'purple-yam-cream') {
    set = buildPurpleYamCreamTextures();
  } else {
    set = buildPeachJellyTextures();
  }

  if (variant) {
    applyVariantToTexture(set.map, variant);
  }
  return set;
}

/**
 * True Pixel-by-Pixel Continuous Multi-Octave Domain-Warped Photographic PBR Synthesis!
 * Zero cartoonish airbrushed ctx.arc blobs — every pixel evaluates real botanical noise:
 * - Maroon-purple-brown roasted papery skin with continuous longitudinal shrinkage creases
 * - Natural dusty dry matte skin mottling + oven-charred black-brown blister patches
 * - Sharp recessed root-pore lenticels & sunken root-bud eyes
 * - Realistic irregular burst fissure revealing fibrous golden-orange moist baked yam flesh
 * - Mirror-glossy caramelized honey-oil ooze (`roughness 0.05`) vs dry papery skin (`roughness 0.90`)!
 */
export function buildPixelPhotorealSweetPotato(isPeeledHoneyCore: boolean): PhotorealTextureSet {
  const size = 512; // Pixel-by-pixel domain-warped FBM at 512x512 (~262k px) = ~45ms load, razor sharp!
  const albedoCanvas = document.createElement('canvas');
  albedoCanvas.width = size;
  albedoCanvas.height = size;
  const aCtx = albedoCanvas.getContext('2d')!;
  const aImg = aCtx.createImageData(size, size);
  const aData = aImg.data;

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rCtx = roughCanvas.getContext('2d')!;
  const rImg = rCtx.createImageData(size, size);
  const rData = rImg.data;

  const heights = new Float32Array(size * size);

  // Seamless periodic wrap helper for V (theta circumference)
  const samplePeriodicFbm = (u: number, v: number, freqU: number, freqV: number, seed: number) => {
    const ang = v * Math.PI * 2;
    const cx = Math.cos(ang) * freqV * 0.32 + seed;
    const cy = Math.sin(ang) * freqV * 0.32 - seed * 0.7;
    return fbm3(u * freqU + seed * 0.3, cx, cy);
  };

  for (let y = 0; y < size; y++) {
    const v = y / size;
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const pIdx = y * size + x;
      const o = pIdx * 4;

      if (isPeeledHoneyCore) {
        // Peeled moist fibrous golden-orange baked yam flesh (for inside crispy caramel shell)
        const warp = samplePeriodicFbm(u, v, 5.5, 4.5, 3.1) * 0.16;
        const fiber = samplePeriodicFbm(u + warp * 0.4, v + warp, 4.2, 34.0, 9.4);
        const honeyPocket = samplePeriodicFbm(u, v, 6.0, 6.0, 17.2);
        const grain = fbm2(u * 48, v * 48);

        // Deep roasted amber-orange to bright moist golden yam
        const tCol = THREE.MathUtils.clamp(fiber * 0.55 + honeyPocket * 0.45, 0, 1);
        let r = 192 + tCol * 56;
        let g = 96 + tCol * 78;
        let b = 18 + tCol * 28;

        // Deeper caramelized honey-soaked pockets
        const darkHoney = THREE.MathUtils.smoothstep(honeyPocket, 0.62, 0.85);
        r = r * (1 - darkHoney * 0.25) + 150 * darkHoney * 0.25;
        g = g * (1 - darkHoney * 0.38) + 64 * darkHoney * 0.38;
        b = b * (1 - darkHoney * 0.45) + 10 * darkHoney * 0.45;

        aData[o] = Math.min(255, Math.max(0, Math.round(r)));
        aData[o + 1] = Math.min(255, Math.max(0, Math.round(g)));
        aData[o + 2] = Math.min(255, Math.max(0, Math.round(b)));
        aData[o + 3] = 255;

        heights[pIdx] = fiber * 0.55 + grain * 0.25 + honeyPocket * 0.2;

        // Wet juicy baked flesh roughness (0.18 - 0.38)
        const rough = Math.round((0.36 - darkHoney * 0.18 - (1 - fiber) * 0.08) * 255);
        rData[o] = rough;
        rData[o + 1] = rough;
        rData[o + 2] = rough;
        rData[o + 3] = 255;
      } else {
        // =========================================================================
        // 1:1 REAL ROASTED SWEET POTATO SKIN + CHARRED BLISTERS + CRACKED GOLDEN FLESH + SYRUP
        // =========================================================================
        const warpU = (samplePeriodicFbm(u, v, 5.0, 5.0, 1.7) - 0.5) * 0.09;
        const warpV = (samplePeriodicFbm(u, v, 5.0, 5.0, 8.3) - 0.5) * 0.09;

        const baseMottle = samplePeriodicFbm(u + warpU, v + warpV, 4.5, 4.5, 2.4);
        // Longitudinal papery oven-shrinkage wrinkles (stretched along U axis!)
        const wrinkle = samplePeriodicFbm(u + warpU * 0.5, v + warpV * 0.6, 5.5, 42.0, 12.1);
        const fineGrain = samplePeriodicFbm(u, v, 36.0, 36.0, 23.7);
        // Horizontal root lenticels / pores (sharp short circumferential flecks)
        const lenticelRaw = samplePeriodicFbm(u, v, 46.0, 12.0, 31.5);
        const lenticel = THREE.MathUtils.smoothstep(lenticelRaw, 0.72, 0.84);

        // Oven-charred dark blister patches
        const charField = samplePeriodicFbm(u + warpU, v + warpV, 6.2, 6.2, 41.2);
        const charMask = THREE.MathUtils.smoothstep(charField, 0.63, 0.82);

        // Glossy caramelized honey-oil ooze streaks
        const syrupField = samplePeriodicFbm(u + warpU * 0.8, v, 7.5, 11.0, 53.8);
        const syrupMask = THREE.MathUtils.smoothstep(syrupField, 0.68, 0.8);

        // Authentic roasted purple-burgundy-mahogany skin color (NOT cartoon bright orange!)
        let r = 82 + baseMottle * 52 + wrinkle * 16 - lenticel * 38;
        let g = 34 + baseMottle * 26 + wrinkle * 10 - lenticel * 20;
        let b = 36 + baseMottle * 24 + wrinkle * 8 - lenticel * 18;

        // Subtle dry dusty pale-tan papery bloom on dry ridges
        const dust = THREE.MathUtils.smoothstep(wrinkle * 0.6 + baseMottle * 0.4, 0.64, 0.82);
        r += dust * 34;
        g += dust * 26;
        b += dust * 20;

        // Charred dark espresso-brown oven scorch blisters
        r = r * (1 - charMask * 0.76) + 22 * charMask * 0.76;
        g = g * (1 - charMask * 0.78) + 10 * charMask * 0.78;
        b = b * (1 - charMask * 0.78) + 8 * charMask * 0.78;

        // Woody dry snapped stem ends (u near 0 and 1)
        const endMask =
          THREE.MathUtils.smoothstep(0.09, 0.0, u) + THREE.MathUtils.smoothstep(0.91, 1.0, u);
        if (endMask > 0) {
          const e = Math.min(1, endMask);
          r = r * (1 - e * 0.65) + 92 * e * 0.65;
          g = g * (1 - e * 0.65) + 64 * e * 0.65;
          b = b * (1 - e * 0.65) + 46 * e * 0.65;
        }

        // Physical heightfield: papery longitudinal creases + recessed lenticels + raised blisters
        let hVal = wrinkle * 0.52 + fineGrain * 0.16 + baseMottle * 0.18 - lenticel * 0.36 + charMask * 0.14;
        // Dry papery skin roughness (~0.88), slightly smoother on charred blisters (~0.56)
        let roughVal = 0.89 - charMask * 0.28 + dust * 0.06;

        // Natural irregular cracked-open burst fissure along upper-front shoulder (u ≈ 0.52, v ≈ 0.16)
        // Domain-warped jagged tear outline so it looks organically burst in the oven, NEVER a smooth oval!
        const du = (u - 0.52) / 0.21;
        const dvRaw = Math.min(Math.abs(v - 0.16), 1 - Math.abs(v - 0.16));
        const dv = dvRaw / 0.085;
        const tearDist = Math.sqrt(du * du + dv * dv) + (samplePeriodicFbm(u, v, 14, 14, 77.1) - 0.5) * 0.48;

        if (tearDist < 1.08) {
          const edgeChar = THREE.MathUtils.smoothstep(1.08, 0.82, tearDist);
          const insideFlesh = THREE.MathUtils.smoothstep(0.86, 0.66, tearDist);

          // Dark crisp charred curled skin rim right around the burst opening
          r = r * (1 - edgeChar * 0.65) + 24 * edgeChar * 0.65;
          g = g * (1 - edgeChar * 0.68) + 10 * edgeChar * 0.68;
          b = b * (1 - edgeChar * 0.68) + 7 * edgeChar * 0.68;
          hVal += edgeChar * (1 - insideFlesh) * 0.22;

          if (insideFlesh > 0.01) {
            // Moist fibrous golden-orange honey yam meat inside the oven-burst crack!
            const fFiber = samplePeriodicFbm(u + warpU * 0.3, v + warpV * 0.5, 8.0, 52.0, 61.3);
            const fMoist = samplePeriodicFbm(u, v, 12.0, 12.0, 68.9);
            const fR = 224 + fFiber * 30 - fMoist * 24;
            const fG = 136 + fFiber * 56 - fMoist * 34;
            const fB = 18 + fFiber * 24;

            r = r * (1 - insideFlesh) + fR * insideFlesh;
            g = g * (1 - insideFlesh) + fG * insideFlesh;
            b = b * (1 - insideFlesh) + fB * insideFlesh;

            hVal = hVal * (1 - insideFlesh) + (0.28 + fFiber * 0.32) * insideFlesh;
            roughVal = roughVal * (1 - insideFlesh) + (0.22 + (1 - fMoist) * 0.14) * insideFlesh;
          }
        }

        // Glistening sticky dark-amber caramelized honey ooze (mirror-wet roughness 0.05!)
        const nearBurstBoost = tearDist < 1.55 ? (1.55 - tearDist) * 0.45 : 0;
        const wetSyrup = THREE.MathUtils.clamp(syrupMask + nearBurstBoost * syrupField * 0.7, 0, 1);
        if (wetSyrup > 0.15) {
          const sT = THREE.MathUtils.smoothstep(wetSyrup, 0.15, 0.75);
          r = r * (1 - sT * 0.52) + 148 * sT * 0.52;
          g = g * (1 - sT * 0.52) + 64 * sT * 0.52;
          b = b * (1 - sT * 0.58) + 8 * sT * 0.58;
          roughVal = roughVal * (1 - sT) + 0.055 * sT;
          hVal += sT * 0.08;
        }

        aData[o] = Math.min(255, Math.max(0, Math.round(r)));
        aData[o + 1] = Math.min(255, Math.max(0, Math.round(g)));
        aData[o + 2] = Math.min(255, Math.max(0, Math.round(b)));
        aData[o + 3] = 255;

        heights[pIdx] = THREE.MathUtils.clamp(hVal, 0, 1);

        const rByte = Math.min(255, Math.max(10, Math.round(roughVal * 255)));
        rData[o] = rByte;
        rData[o + 1] = rByte;
        rData[o + 2] = rByte;
        rData[o + 3] = 255;
      }
    }
  }

  aCtx.putImageData(aImg, 0, 0);
  rCtx.putImageData(rImg, 0, 0);

  const map = new THREE.CanvasTexture(albedoCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.ClampToEdgeWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.anisotropy = 8;

  const normalMap = heightBufferToNormalTexture(heights, size, isPeeledHoneyCore ? 3.0 : 4.6, true);

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.wrapS = THREE.ClampToEdgeWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.anisotropy = 8;

  return { map, normalMap, roughnessMap };
}

function buildPurpleYamCreamTextures(): PhotorealTextureSet {
  const size = 256;
  const heights = new Float32Array(size * size);
  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rCtx = roughCanvas.getContext('2d')!;
  rCtx.fillStyle = '#9C9C9C';
  rCtx.fillRect(0, 0, size, size);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const v = y / size;
      heights[y * size + x] =
        0.5 + Math.sin((v * 24 + u * 6) * Math.PI) * 0.18 + (fbm2(u * 24, v * 24) - 0.5) * 0.25;
    }
  }

  const normalMap = heightBufferToNormalTexture(heights, size, 2.2, true);
  normalMap.wrapS = THREE.RepeatWrapping;
  normalMap.repeat.set(2, 2);

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;

  return { map: null, normalMap, roughnessMap };
}

function buildPeachJellyTextures(): PhotorealTextureSet {
  const size = 256;
  const heights = new Float32Array(size * size);
  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rCtx = roughCanvas.getContext('2d')!;
  rCtx.fillStyle = '#1C1C1C';
  rCtx.fillRect(0, 0, size, size);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const v = y / size;
      const n = fbm2(u * 16, v * 16);
      heights[y * size + x] = 0.5 + Math.max(0, n - 0.68) * 1.1;
    }
  }

  const normalMap = heightBufferToNormalTexture(heights, size, 1.5, true);
  normalMap.wrapS = THREE.RepeatWrapping;
  normalMap.repeat.set(2, 2);

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;

  return { map: null, normalMap, roughnessMap };
}
