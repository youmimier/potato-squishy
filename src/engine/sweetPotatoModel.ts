import * as THREE from 'three';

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
    vnoise3(x * 2.07 + 11.4, y * 2.07 - 7.2, z * 2.07 + 5.8) * 0.27 +
    vnoise3(x * 4.19 - 4.3, y * 4.19 + 17.6, z * 4.19 - 9.1) * 0.13 +
    vnoise3(x * 8.37 + 6.1, y * 8.37 + 3.9, z * 8.37 + 13.7) * 0.06
  );
}

/**
 * Exact 3D unit-sphere direction matching Three.js SphereGeometry UV with polar axis along X
 * and UV seam strictly hidden underneath (-Y).
 */
export function uvToSweetPotatoUnitDir(u: number, v: number, out: THREE.Vector3): THREE.Vector3 {
  const phi = u * Math.PI * 2;
  const theta = (1 - v) * Math.PI;
  const sinT = Math.sin(theta);
  const cosT = Math.cos(theta);

  const x0 = -Math.cos(phi) * sinT;
  const y0 = cosT;
  const z0 = Math.sin(phi) * sinT;

  // Right-handed rotation (det = +1!) so ALL triangle normals face OUTWARD and UV seam stays hidden at -Y!
  return out.set(y0, x0, -z0);
}

/**
 * Shared exact 3D evaluator for the natural oven-burst split across the upper-front crown of the
 * roasted sweet potato (centered at elevation ~56° toward the 3/4 camera, matching the real photo!).
 */
function evaluateRoastedSplit(ux: number, uy: number, uz: number): {
  fleshMask: number;
  lipMask: number;
  cavityDepth: number;
} {
  // Elevation angle on the YZ cross-section: +Z = 0 rad, +Y = PI/2 rad (1.57 rad)
  // Center the split at ~1.02 rad (~58° upper-front) so BOTH 3/4 hero & top-down views clearly see the glowing golden flesh!
  const crossAngle = Math.atan2(uy, uz);
  const splitCenterAng = 1.02 + Math.sin(ux * 3.0 + 0.3) * 0.08;
  const jag =
    (fbm3(ux * 8.2 + 3.2, uy * 8.2 - 1.4, uz * 8.2 + 2.1) - 0.5) * 0.22 +
    (vnoise3(ux * 18.0 - 4.1, uy * 18.0, uz * 18.0 + 6.3) - 0.5) * 0.08;

  // Taper split length naturally along the tuber body (ux in -0.68..+0.64)
  const along = THREE.MathUtils.clamp((ux + 0.02) / 0.66, -1.5, 1.5);
  const lengthEnvelope = Math.max(0, 1 - along * along);
  const halfAngWidth = 0.07 + 0.34 * Math.pow(lengthEnvelope, 0.65);

  const angDiff = Math.abs(crossAngle - splitCenterAng + jag);
  const normDist = angDiff / Math.max(0.03, halfAngWidth);

  if (lengthEnvelope <= 0.01 || normDist > 1.45) {
    return { fleshMask: 0, lipMask: 0, cavityDepth: 0 };
  }

  // Crisp jagged torn papery-skin edge opening onto glowing moist golden-orange baked yam flesh!
  const fleshMask =
    (1 - THREE.MathUtils.smoothstep(normDist, 0.78, 1.0)) *
    THREE.MathUtils.smoothstep(lengthEnvelope, 0.02, 0.14);
  // Curled dark-charred crispy skin lip rim hugging normDist ~ 0.96..1.32
  const lipMask =
    Math.exp(-Math.pow((normDist - 1.06) / 0.16, 2)) *
    THREE.MathUtils.smoothstep(lengthEnvelope, 0.04, 0.18);
  // Real recessed split cavity depth
  const cavityDepth = Math.pow(Math.max(0, 1 - normDist), 0.72) * Math.pow(lengthEnvelope, 0.5);

  return { fleshMask, lipMask, cavityDepth };
}

/**
 * Photorealistic Blunt-Ended, Gnarled, Oven-Split Roasted Sweet Potato 3D Silhouette:
 * - NO sharp lemon/football tips! Both ends are organic chunky blunt snapped root-ends
 * - Authentic lumpy asymmetric Beniharuka sweet potato body (~1.72 length, ~0.76 depth, ~0.62 height)
 * - Real crumpled roasted-skin folds sculpted into the 3D surface
 * - Real jagged open oven-split cleft on top-center exposing fibrous golden-orange honey yam flesh
 */
export function evaluateRealisticSweetPotato(
  ux: number,
  uy: number,
  uz: number,
  out: THREE.Vector3,
  scaleOffset = 1.0,
  withBakedSplit = false,
): THREE.Vector3 {
  const t = ux;
  const absT = Math.abs(t);
  const radPerp = Math.sqrt(Math.max(1e-6, uy * uy + uz * uz));
  const dirY = uy / radPerp;
  const dirZ = uz / radPerp;
  const ang = Math.atan2(dirY, dirZ);

  // Chunky, rounded blunt-ended root profile (high power exponent keeps ends organic & stubby, NOT pointy!)
  const profileBase =
    t < 0
      ? Math.pow(Math.max(0.045, 1 - Math.pow(absT, 3.15) * 0.8), 0.36)
      : Math.pow(Math.max(0.038, 1 - Math.pow(absT, 2.75) * 0.84), 0.4);

  // Asymmetric tuber fullness (left shoulder slightly chunkier, gentle organic waist bend)
  const waistUndulation =
    1.0 +
    0.075 * Math.sin(t * 3.2 - 0.3) -
    0.055 * Math.exp(-Math.pow((t - 0.22) / 0.28, 2)) +
    0.055 * Math.exp(-Math.pow((t + 0.36) / 0.34, 2));

  // Snapped organic stem-scar dimple right at both blunt tips
  const tipCap = THREE.MathUtils.smoothstep(absT, 0.91, 1.0);
  const endStub = 1.0 - tipCap * 0.14;

  // Non-circular irregular vegetable cross-section (knobby lobes!)
  const crossLobing =
    1.0 +
    0.062 * Math.cos(ang * 2 + 0.4 + t * 0.65) +
    0.048 * Math.sin(ang * 3 - 0.9 + t * 1.1) +
    0.028 * Math.cos(ang * 5 + 1.4 - t * 0.8);

  // Real organic tuber knuckles + crumpled baked papery-skin shrinkage folds!
  const macroLump = (fbm3(ux * 2.3 + 1.7, uy * 2.3 - 0.9, uz * 2.3 + 2.4) - 0.5) * 0.21;
  const crumpleFold =
    (fbm3(ux * 3.8 - 2.1, uy * 7.8 + 1.8, uz * 7.8 - 2.5) - 0.5) * 0.048 * (1 - absT * 0.55);

  // Real 3D sculpted open oven-split cavity + curled papery skin lips (on roasted sweet potato!)
  let splitDisp = 0;
  if (withBakedSplit) {
    const split = evaluateRoastedSplit(ux, uy, uz);
    const fleshLump = (fbm3(ux * 14.0 + 5.1, uy * 14.0, uz * 14.0 - 3.2) - 0.5) * 0.032;
    splitDisp = -0.095 * split.cavityDepth + 0.034 * split.lipMask + fleshLump * split.fleshMask;
  }

  // Gentle organic root curvature
  const spineY = 0.042 * (t * t - 0.34) + 0.024 * Math.sin(t * 2.6 - 0.3);
  const spineZ = 0.082 * Math.sin(t * 2.4 + 0.45) - 0.032 * (t * t - 0.3);

  const baseRadius = 0.375 * profileBase * waistUndulation * endStub * crossLobing;
  const surfaceMod = (1.0 + macroLump + crumpleFold + splitDisp) * scaleOffset;

  // Compact realistic chunky blunt-ended length (~1.68 total) — superellipsoid power rounds BOTH ends naturally!
  const x = Math.sign(t) * Math.pow(absT, 0.86) * 0.84 * (1.0 + macroLump * 0.08) * scaleOffset;
  let y = dirY * radPerp * baseRadius * 0.88 * surfaceMod + spineY * scaleOffset;
  const z = dirZ * radPerp * baseRadius * 1.06 * surfaceMod + spineZ * scaleOffset;

  const bellyFloor = -0.23 * scaleOffset;
  if (y < bellyFloor) {
    y = bellyFloor + (y - bellyFloor) * 0.26;
  }

  return out.set(x, y, z);
}

export function createRealisticSweetPotatoGeometry(
  scaleOffset = 1.0,
  withBakedSplit = false,
): THREE.BufferGeometry {
  // High mesh density (96 x 68) so the jagged oven-split lip & crumpled baked skin deform smoothly!
  const geo = new THREE.SphereGeometry(1, 96, 68);
  const posAttr = geo.attributes.position as THREE.BufferAttribute;
  const uvAttr = geo.attributes.uv as THREE.BufferAttribute;
  const count = posAttr.count;

  const colors = new Float32Array(count * 3);
  const unitDir = new THREE.Vector3();
  const pt = new THREE.Vector3();

  for (let i = 0; i < count; i++) {
    const u = uvAttr.getX(i);
    const v = uvAttr.getY(i);
    uvToSweetPotatoUnitDir(u, v, unitDir);
    evaluateRealisticSweetPotato(unitDir.x, unitDir.y, unitDir.z, pt, scaleOffset, withBakedSplit);
    posAttr.setXYZ(i, pt.x, pt.y, pt.z);

    colors[i * 3] = 1.0;
    colors[i * 3 + 1] = 1.0;
    colors[i * 3 + 2] = 1.0;
  }

  posAttr.needsUpdate = true;
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geo.setAttribute('uv1', new THREE.BufferAttribute(new Float32Array(uvAttr.array as Float32Array), 2));

  geo.computeBoundingBox();
  const box = geo.boundingBox!;
  const cx = (box.min.x + box.max.x) * 0.5;
  const cz = (box.min.z + box.max.z) * 0.5;
  geo.translate(-cx, -box.min.y + 0.02, -cz);
  geo.computeBoundingBox();
  geo.computeBoundingSphere();
  geo.computeVertexNormals();

  return geo;
}

export interface SweetPotatoPBRMaps {
  map: THREE.CanvasTexture;
  normalMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
  aoMap: THREE.CanvasTexture;
}

/**
 * Photorealistic 768x768 Multi-Layer PBR Suite for Oven-Split Roasted Sweet Potato:
 * - Authentic dry papery crumpled reddish-purple-brown roasted skin (#9C3E34 / #7A2B28 / #BC623D)
 * - Natural dark oven-blister char spots on flanks & along torn split lips
 * - Glowing, moist, fibrous golden-orange honey roasted yam flesh inside the open top-center split!
 * - Sharp roughness contrast: dry papery matte skin (0.90) vs glistening honey yam flesh (0.24)!
 */
export function createRealisticSweetPotatoPBRMaps(): SweetPotatoPBRMaps {
  const size = 768;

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

  const aoCanvas = document.createElement('canvas');
  aoCanvas.width = size;
  aoCanvas.height = size;
  const aoCtx = aoCanvas.getContext('2d')!;
  const aoImg = aoCtx.createImageData(size, size);
  const aoData = aoImg.data;

  const heights = new Float32Array(size * size);
  const dir = new THREE.Vector3();

  // Natural sparse oven-blister char spots matching real roasted sweet potato photo
  const charSpots: Array<[number, number, number, number]> = [
    [-0.42, 0.44, 0.72, 0.24],
    [0.24, 0.36, 0.84, 0.28],
    [0.52, 0.56, 0.42, 0.19],
    [-0.18, 0.68, -0.58, 0.22],
    [0.08, 0.22, 0.92, 0.18],
  ];

  // Subtle botanical root-bud eyes
  const eyes: Array<[number, number, number, number]> = [];
  for (let e = 0; e < 18; e++) {
    const phi = e * 2.399963 + 0.5;
    const ex = -0.78 + (e / 17) * 1.56;
    const er = Math.sqrt(Math.max(0.05, 1 - ex * ex));
    eyes.push([ex, Math.cos(phi) * er, Math.sin(phi) * er, 0.042 + (e % 3) * 0.011]);
  }

  for (let y = 0; y < size; y++) {
    const v = 1 - y / (size - 1);
    for (let x = 0; x < size; x++) {
      const u = x / (size - 1);
      uvToSweetPotatoUnitDir(u, v, dir);
      const ux = dir.x;
      const uy = dir.y;
      const uz = dir.z;

      const split = evaluateRoastedSplit(ux, uy, uz);

      // Crumpled papery roasted skin noise layers
      const macroVar = fbm3(ux * 2.6 + 1.4, uy * 2.6 - 2.1, uz * 2.6 + 3.2);
      const purpleShift = fbm3(ux * 3.8 - 5.1, uy * 3.8 + 4.3, uz * 3.8 - 1.9);
      const crumpleA = fbm3(ux * 5.2 + 0.7, uy * 13.5 - 3.4, uz * 13.5 + 2.8);
      const crumpleB = fbm3(ux * 14.5 - 2.6, uy * 6.4 + 4.1, uz * 6.4 - 1.5);
      const paperyMicro = fbm3(ux * 28.0 + 3.1, uy * 28.0 - 2.3, uz * 28.0 + 5.7);

      // Dry papery dusty skin highlight ridges vs reddish-purple-brown troughs (exact reference photo tone!)
      let r = 158 + (macroVar - 0.5) * 34 + (crumpleA - 0.5) * 28;
      let g = 66 + (macroVar - 0.5) * 26 + (crumpleA - 0.5) * 20;
      let b = 52 + (purpleShift - 0.5) * 24 + (crumpleB - 0.5) * 14;

      // Subtle warm golden-brown caramel blush near shoulders
      const caramelBlush = THREE.MathUtils.smoothstep(macroVar, 0.52, 0.84) * 0.48;
      r = r * (1 - caramelBlush) + 194 * caramelBlush;
      g = g * (1 - caramelBlush) + 104 * caramelBlush;
      b = b * (1 - caramelBlush) + 54 * caramelBlush;

      // Subtle dry floury papery creases on ridges
      const dryCrease = THREE.MathUtils.smoothstep(crumpleA, 0.62, 0.88) * 0.24;
      r = r * (1 - dryCrease) + 196 * dryCrease;
      g = g * (1 - dryCrease) + 128 * dryCrease;
      b = b * (1 - dryCrease) + 108 * dryCrease;

      // Sparse localized dark brown oven-blister char spots (organic warped boundary)
      let charFactor = 0;
      const charWarp = (fbm3(ux * 7.2, uy * 7.2, uz * 7.2) - 0.5) * 0.14;
      for (let c = 0; c < charSpots.length; c++) {
        const [cx, cy, cz, crad] = charSpots[c];
        const d = Math.hypot(ux - cx, uy - cy, uz - cz) + charWarp;
        if (d < crad) {
          const w = 1 - THREE.MathUtils.smoothstep(d, crad * 0.35, crad);
          if (w > charFactor) charFactor = w;
        }
      }
      // Subtle burnt dark crispy edge right along the torn split lip!
      charFactor = Math.max(charFactor, split.lipMask * 0.82);

      r = r * (1 - charFactor * 0.68) + 46 * charFactor * 0.68;
      g = g * (1 - charFactor * 0.72) + 21 * charFactor * 0.72;
      b = b * (1 - charFactor * 0.7) + 17 * charFactor * 0.7;

      // Subtle root-bud eyes & shallow height relief
      let eyeDip = 0;
      for (let e = 0; e < eyes.length; e++) {
        const [ex, ey, ez, erad] = eyes[e];
        const d = Math.hypot(ux - ex, uy - ey, uz - ez);
        if (d < erad) {
          eyeDip = Math.max(eyeDip, 1 - d / erad);
        }
      }
      r *= 1 - eyeDip * 0.25;
      g *= 1 - eyeDip * 0.28;
      b *= 1 - eyeDip * 0.24;

      let heightVal =
        0.5 +
        (crumpleA - 0.5) * 0.34 +
        (crumpleB - 0.5) * 0.22 +
        (paperyMicro - 0.5) * 0.12 -
        eyeDip * 0.2 +
        split.lipMask * 0.18;

      let roughVal = THREE.MathUtils.clamp(
        0.86 + (1 - macroVar) * 0.1 - charFactor * 0.14 + dryCrease * 0.08,
        0.62,
        0.96,
      );
      let aoVal = THREE.MathUtils.clamp(
        0.84 + (crumpleA - 0.5) * 0.26 - eyeDip * 0.22 - split.lipMask * 0.18,
        0.48,
        1.0,
      );

      // Inside the open oven-baked split: glowing moist fibrous golden-orange sweet potato flesh
      // with deep caramelized amber cavity shading & glistening honey highlights!
      if (split.fleshMask > 0.01) {
        const fm = split.fleshMask;
        const fleshFiber = fbm3(ux * 5.2 + 1.2, uy * 24.0 - 4.1, uz * 24.0 + 3.7);
        const fineStrand = fbm3(ux * 18.0 - 1.5, uy * 36.0 + 2.2, uz * 36.0);
        const fleshMottle = fbm3(ux * 12.0 - 2.3, uy * 12.0 + 5.2, uz * 12.0);
        const syrupGlaze = THREE.MathUtils.smoothstep(fleshMottle, 0.48, 0.84);
        // Deep caramelized honey-amber walls near the jagged skin lip -> bright luminous golden flesh core
        const wallDepth = 1 - THREE.MathUtils.smoothstep(split.cavityDepth, 0.18, 0.72);

        const fr = 246 + (fleshFiber - 0.5) * 28 + syrupGlaze * 9 - wallDepth * 28;
        const fg = 152 + (fleshFiber - 0.5) * 48 + (fineStrand - 0.5) * 22 + syrupGlaze * 24 - wallDepth * 44;
        const fb = 16 + (fleshMottle - 0.5) * 14 + syrupGlaze * 10 - wallDepth * 8;

        r = r * (1 - fm) + fr * fm;
        g = g * (1 - fm) + fg * fm;
        b = b * (1 - fm) + fb * fm;

        const fleshH = 0.42 + (fleshFiber - 0.5) * 0.4 + (fineStrand - 0.5) * 0.22;
        heightVal = heightVal * (1 - fm) + fleshH * fm;
        // Moist glistening baked honey flesh vs dry matte papery skin!
        const fleshRough = THREE.MathUtils.clamp(0.4 - syrupGlaze * 0.2 + wallDepth * 0.08, 0.18, 0.52);
        roughVal = roughVal * (1 - fm) + fleshRough * fm;
        aoVal = aoVal * (1 - fm) + (0.72 + (fleshFiber - 0.5) * 0.26 - wallDepth * 0.18) * fm;
      } else {
        // Subtle glistening caramelized honey-oil ooze streaks weeping down skin flanks near the split!
        const oozeNoise = fbm3(ux * 9.0 + 2.4, uy * 4.5 - 1.2, uz * 9.0 + 3.1);
        const nearFrontFlank = THREE.MathUtils.smoothstep(uz, 0.15, 0.75) * THREE.MathUtils.smoothstep(uy, -0.35, 0.65);
        const syrupStreak = THREE.MathUtils.smoothstep(oozeNoise, 0.66, 0.84) * nearFrontFlank * 0.75;
        if (syrupStreak > 0.02) {
          r = r * (1 - syrupStreak * 0.42) + 128 * syrupStreak * 0.42;
          g = g * (1 - syrupStreak * 0.48) + 46 * syrupStreak * 0.48;
          b = b * (1 - syrupStreak * 0.55) + 12 * syrupStreak * 0.55;
          roughVal = roughVal * (1 - syrupStreak * 0.78) + 0.16 * syrupStreak * 0.78;
        }
      }

      const idx = y * size + x;
      const p = idx * 4;
      heights[idx] = heightVal;

      aData[p] = Math.round(THREE.MathUtils.clamp(r, 0, 255));
      aData[p + 1] = Math.round(THREE.MathUtils.clamp(g, 0, 255));
      aData[p + 2] = Math.round(THREE.MathUtils.clamp(b, 0, 255));
      aData[p + 3] = 255;

      const rByte = Math.round(roughVal * 255);
      rData[p] = rByte;
      rData[p + 1] = rByte;
      rData[p + 2] = rByte;
      rData[p + 3] = 255;

      const aoByte = Math.round(aoVal * 255);
      aoData[p] = aoByte;
      aoData[p + 1] = aoByte;
      aoData[p + 2] = aoByte;
      aoData[p + 3] = 255;
    }
  }

  aCtx.putImageData(aImg, 0, 0);
  rCtx.putImageData(rImg, 0, 0);
  aoCtx.putImageData(aoImg, 0, 0);

  // Crisp natural papery skin & fleshy fiber Sobel normal map
  const normCanvas = document.createElement('canvas');
  normCanvas.width = size;
  normCanvas.height = size;
  const nCtx = normCanvas.getContext('2d')!;
  const nImg = nCtx.createImageData(size, size);
  const nData = nImg.data;
  const strength = 2.8;

  const sampleH = (x: number, y: number): number => {
    const cx = ((x % size) + size) % size;
    const cy = Math.max(0, Math.min(size - 1, y));
    return heights[cy * size + cx];
  };

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const dX =
        (sampleH(x + 1, y - 1) +
          2 * sampleH(x + 1, y) +
          sampleH(x + 1, y + 1) -
          (sampleH(x - 1, y - 1) + 2 * sampleH(x - 1, y) + sampleH(x - 1, y + 1))) *
        strength;
      const dY =
        (sampleH(x - 1, y + 1) +
          2 * sampleH(x, y + 1) +
          sampleH(x + 1, y + 1) -
          (sampleH(x - 1, y - 1) + 2 * sampleH(x, y - 1) + sampleH(x + 1, y - 1))) *
        strength;
      const invLen = 1 / Math.sqrt(dX * dX + dY * dY + 1);
      const idx = (y * size + x) * 4;
      nData[idx] = Math.round((-dX * invLen * 0.5 + 0.5) * 255);
      nData[idx + 1] = Math.round((-dY * invLen * 0.5 + 0.5) * 255);
      nData[idx + 2] = Math.round((invLen * 0.5 + 0.5) * 255);
      nData[idx + 3] = 255;
    }
  }
  nCtx.putImageData(nImg, 0, 0);

  const map = new THREE.CanvasTexture(albedoCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.ClampToEdgeWrapping;
  map.anisotropy = 8;

  const normalMap = new THREE.CanvasTexture(normCanvas);
  normalMap.wrapS = THREE.RepeatWrapping;
  normalMap.wrapT = THREE.ClampToEdgeWrapping;
  normalMap.anisotropy = 8;

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.ClampToEdgeWrapping;
  roughnessMap.anisotropy = 8;

  const aoMap = new THREE.CanvasTexture(aoCanvas);
  aoMap.wrapS = THREE.RepeatWrapping;
  aoMap.wrapT = THREE.ClampToEdgeWrapping;
  aoMap.anisotropy = 4;

  return { map, normalMap, roughnessMap, aoMap };
}

/**
 * Vibrant Moist Fibrous Golden-Orange Roasted Honey Yam Core PBR for Crispy Sweet Potato
 * (looks like juicy hand-baked golden honey yam flesh rather than a smooth brown football!).
 */
export function createRealisticCrispyCorePBRMaps(): SweetPotatoPBRMaps {
  const size = 512;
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

  const aoCanvas = document.createElement('canvas');
  aoCanvas.width = size;
  aoCanvas.height = size;
  const aoCtx = aoCanvas.getContext('2d')!;
  const aoImg = aoCtx.createImageData(size, size);
  const aoData = aoImg.data;

  const heights = new Float32Array(size * size);
  const dir = new THREE.Vector3();

  for (let y = 0; y < size; y++) {
    const v = 1 - y / (size - 1);
    for (let x = 0; x < size; x++) {
      const u = x / (size - 1);
      uvToSweetPotatoUnitDir(u, v, dir);
      const ux = dir.x;
      const uy = dir.y;
      const uz = dir.z;

      const macro = fbm3(ux * 3.4 + 4.1, uy * 3.4 - 2.3, uz * 3.4 + 1.5);
      const fiber = fbm3(ux * 5.2 - 1.2, uy * 20.0 + 3.1, uz * 20.0 - 2.4);
      const micro = fbm3(ux * 24.0 + 7.2, uy * 24.0 - 5.1, uz * 24.0 + 2.8);
      // Caramelized deeper amber along outer flanks & ends, bright glowing golden-orange flesh across top!
      const topGlow = THREE.MathUtils.smoothstep(uy, -0.1, 0.72);
      const caramelEdge =
        (1 - topGlow * 0.65) * 0.45 + THREE.MathUtils.smoothstep(Math.abs(ux), 0.58, 0.98) * 0.35;

      let r = 245 + (macro - 0.5) * 24 + (fiber - 0.5) * 18;
      let g = 160 + (macro - 0.5) * 38 + (fiber - 0.5) * 24 + topGlow * 26;
      let b = 22 + (macro - 0.5) * 14 + (micro - 0.5) * 12;

      r = r * (1 - caramelEdge * 0.25) + 186 * caramelEdge * 0.25;
      g = g * (1 - caramelEdge * 0.42) + 84 * caramelEdge * 0.42;
      b = b * (1 - caramelEdge * 0.4) + 14 * caramelEdge * 0.4;

      const hVal = 0.5 + (fiber - 0.5) * 0.36 + (micro - 0.5) * 0.22;
      const roughVal = THREE.MathUtils.clamp(0.38 + (1 - macro) * 0.22 - topGlow * 0.08, 0.2, 0.66);
      const aoVal = THREE.MathUtils.clamp(0.82 + (fiber - 0.5) * 0.24, 0.58, 1.0);

      const idx = y * size + x;
      const p = idx * 4;
      heights[idx] = hVal;
      aData[p] = Math.round(THREE.MathUtils.clamp(r, 0, 255));
      aData[p + 1] = Math.round(THREE.MathUtils.clamp(g, 0, 255));
      aData[p + 2] = Math.round(THREE.MathUtils.clamp(b, 0, 255));
      aData[p + 3] = 255;

      const rByte = Math.round(roughVal * 255);
      rData[p] = rByte;
      rData[p + 1] = rByte;
      rData[p + 2] = rByte;
      rData[p + 3] = 255;

      const aoByte = Math.round(aoVal * 255);
      aoData[p] = aoByte;
      aoData[p + 1] = aoByte;
      aoData[p + 2] = aoByte;
      aoData[p + 3] = 255;
    }
  }

  aCtx.putImageData(aImg, 0, 0);
  rCtx.putImageData(rImg, 0, 0);
  aoCtx.putImageData(aoImg, 0, 0);

  const normCanvas = document.createElement('canvas');
  normCanvas.width = size;
  normCanvas.height = size;
  const nCtx = normCanvas.getContext('2d')!;
  const nImg = nCtx.createImageData(size, size);
  const nData = nImg.data;
  const strength = 2.6;

  const sampleH = (x: number, y: number): number => {
    const cx = ((x % size) + size) % size;
    const cy = Math.max(0, Math.min(size - 1, y));
    return heights[cy * size + cx];
  };

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const dX =
        (sampleH(x + 1, y - 1) +
          2 * sampleH(x + 1, y) +
          sampleH(x + 1, y + 1) -
          (sampleH(x - 1, y - 1) + 2 * sampleH(x - 1, y) + sampleH(x - 1, y + 1))) *
        strength;
      const dY =
        (sampleH(x - 1, y + 1) +
          2 * sampleH(x, y + 1) +
          sampleH(x + 1, y + 1) -
          (sampleH(x - 1, y - 1) + 2 * sampleH(x, y - 1) + sampleH(x + 1, y - 1))) *
        strength;
      const invLen = 1 / Math.sqrt(dX * dX + dY * dY + 1);
      const idx = (y * size + x) * 4;
      nData[idx] = Math.round((-dX * invLen * 0.5 + 0.5) * 255);
      nData[idx + 1] = Math.round((-dY * invLen * 0.5 + 0.5) * 255);
      nData[idx + 2] = Math.round((invLen * 0.5 + 0.5) * 255);
      nData[idx + 3] = 255;
    }
  }
  nCtx.putImageData(nImg, 0, 0);

  const map = new THREE.CanvasTexture(albedoCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.ClampToEdgeWrapping;
  map.anisotropy = 8;

  const normalMap = new THREE.CanvasTexture(normCanvas);
  normalMap.wrapS = THREE.RepeatWrapping;
  normalMap.wrapT = THREE.ClampToEdgeWrapping;
  normalMap.anisotropy = 8;

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.ClampToEdgeWrapping;
  roughnessMap.anisotropy = 8;

  const aoMap = new THREE.CanvasTexture(aoCanvas);
  aoMap.wrapS = THREE.RepeatWrapping;
  aoMap.wrapT = THREE.ClampToEdgeWrapping;
  aoMap.anisotropy = 4;

  return { map, normalMap, roughnessMap, aoMap };
}

/**
 * Seamless 3D object-space translucent caramelized amber sugar-glass shell base.
 */
export function paintSeamlessAmberShellBase(
  colorCtx: CanvasRenderingContext2D,
  bumpCtx: CanvasRenderingContext2D,
  width: number,
  height: number,
): void {
  const cImg = colorCtx.createImageData(width, height);
  const bImg = bumpCtx.createImageData(width, height);
  const cd = cImg.data;
  const bd = bImg.data;
  const dir = new THREE.Vector3();

  for (let y = 0; y < height; y++) {
    const v = 1 - y / (height - 1);
    for (let x = 0; x < width; x++) {
      const u = x / (width - 1);
      uvToSweetPotatoUnitDir(u, v, dir);
      const ux = dir.x;
      const uy = dir.y;
      const uz = dir.z;

      const swirl = fbm3(ux * 4.2 + 2.1, uy * 4.2 - 1.4, uz * 4.2 + 5.2);
      const ripple = fbm3(ux * 10.5 - 3.3, uy * 10.5 + 4.1, uz * 10.5 - 2.7);
      const microCrystal = fbm3(ux * 22.0, uy * 22.0, uz * 22.0);

      const topGlow = THREE.MathUtils.smoothstep(uy, -0.2, 0.85);
      const endDeep = THREE.MathUtils.smoothstep(Math.abs(ux), 0.55, 1.0);
      const tAmber = THREE.MathUtils.clamp(0.3 + swirl * 0.46 + topGlow * 0.24 - endDeep * 0.36, 0, 1);

      const r = 152 + tAmber * 84 + (ripple - 0.5) * 18;
      const g = 50 + tAmber * 78 + (ripple - 0.5) * 16;
      const b = 10 + tAmber * 16 + (microCrystal - 0.5) * 6;

      const bumpByte = Math.round(
        THREE.MathUtils.clamp(128 + (ripple - 0.5) * 50 + (microCrystal - 0.5) * 22, 56, 204),
      );

      const p = (y * width + x) * 4;
      cd[p] = Math.round(THREE.MathUtils.clamp(r, 0, 255));
      cd[p + 1] = Math.round(THREE.MathUtils.clamp(g, 0, 255));
      cd[p + 2] = Math.round(THREE.MathUtils.clamp(b, 0, 255));
      cd[p + 3] = 255;

      bd[p] = bumpByte;
      bd[p + 1] = bumpByte;
      bd[p + 2] = bumpByte;
      bd[p + 3] = 255;
    }
  }

  colorCtx.putImageData(cImg, 0, 0);
  bumpCtx.putImageData(bImg, 0, 0);
}
