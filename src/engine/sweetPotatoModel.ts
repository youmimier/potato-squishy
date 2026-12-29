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

  return out.set(y0, x0, z0);
}

/**
 * Natural, Plump, Asymmetric Roasted Sweet Potato Silhouette (V2.1 Fix):
 * - Warm organic root silhouette with GENTLY ROUNDED tapered ends (NO sharp needle horns!)
 * - Asymmetric fullness: left side fuller blunt stem shoulder, right side gently tapered
 * - Soft multi-lobe non-circular cross-section + natural tuber knuckles & gentle spine curve
 * - Recessed natural oven-split seam on the upper-front ridge showing golden-amber honey flesh
 */
export function evaluateRealisticSweetPotato(
  ux: number,
  uy: number,
  uz: number,
  out: THREE.Vector3,
  scaleOffset = 1.0,
): THREE.Vector3 {
  const t = ux;
  const absT = Math.abs(t);
  const radPerp = Math.sqrt(Math.max(1e-6, uy * uy + uz * uz));
  const dirY = uy / radPerp;
  const dirZ = uz / radPerp;
  const ang = Math.atan2(dirY, dirZ);

  // Softly rounded asymmetric spindle (both ends gently blunt & organic, NEVER pointy spikes!)
  const asymShift = t + 0.1 * (1 - t * t);
  const profileBase =
    t < 0
      ? Math.pow(Math.max(0.055, 1 - Math.pow(absT, 2.65) * 0.84), 0.42)
      : Math.pow(Math.max(0.045, 1 - Math.pow(absT, 2.35) * 0.87), 0.46);

  const waistUndulation =
    1.0 +
    0.065 * Math.sin(t * 3.5 + 0.5) -
    0.045 * Math.exp(-Math.pow((t - 0.24) / 0.3, 2)) +
    0.04 * Math.exp(-Math.pow((t + 0.34) / 0.32, 2));

  // Softly rounded organic ends (no sharp horn!)
  const leftBlunt = 1 - THREE.MathUtils.smoothstep(t, -1.0, -0.84);
  const rightTaper = THREE.MathUtils.smoothstep(t, 0.82, 1.0);
  const endSoft = 1.0 - rightTaper * 0.08 - leftBlunt * 0.05;

  // Natural non-circular cross-section
  const crossLobing =
    1.0 +
    0.048 * Math.cos(ang * 2 + 0.3 + t * 0.5) +
    0.036 * Math.sin(ang * 3 - 0.8 + t * 0.9) +
    0.02 * Math.cos(ang * 5 + 1.2 - t * 0.7);

  // Soft organic tuber lumps & gentle roasted skin shrinkage ripples (NOT rough bark!)
  const macroLump = (fbm3(ux * 2.0 + 1.3, uy * 2.0 - 0.7, uz * 2.0 + 2.6) - 0.5) * 0.17;
  const softCrease =
    (fbm3(ux * 2.4 - 4.1, uy * 6.5 + 2.2, uz * 6.5 - 1.9) - 0.5) * 0.026 * (1 - absT * 0.65);

  // Natural upper-front roasted crack indentation (cleanly visible in 3/4 hero camera!)
  const crackU = (ux - 0.03) / 0.44;
  const crackV = (uy - 0.72) / 0.24;
  const crackW = (uz - 0.68) / 0.28;
  const crackWarp = (fbm3(ux * 6.2 + 3.1, uy * 6.2, uz * 6.2) - 0.5) * 0.32;
  const crackR = Math.sqrt(crackU * crackU + crackV * crackV + crackW * crackW) + crackWarp;
  const crackIndent =
    crackR < 0.74 && scaleOffset <= 1.01 ? -0.042 * Math.pow(1 - crackR / 0.74, 1.5) : 0;

  // Gentle organic banana-S curve
  const spineY = 0.055 * (t * t - 0.32) + 0.026 * Math.sin(t * 2.3 - 0.4);
  const spineZ = 0.072 * Math.sin(t * 2.25 + 0.5) - 0.028 * (t * t - 0.3);

  const baseRadius = 0.41 * profileBase * waistUndulation * endSoft * crossLobing;
  const surfaceMod = (1.0 + macroLump + softCrease + crackIndent) * scaleOffset;

  const x = (t * 0.94 - asymShift * 0.03) * (1.0 + macroLump * 0.12) * scaleOffset;
  let y = dirY * radPerp * baseRadius * 0.92 * surfaceMod + spineY * scaleOffset;
  const z = dirZ * radPerp * baseRadius * 1.08 * surfaceMod + spineZ * scaleOffset;

  const bellyFloor = -0.26 * scaleOffset;
  if (y < bellyFloor) {
    y = bellyFloor + (y - bellyFloor) * 0.28;
  }

  return out.set(x, y, z);
}

export function createRealisticSweetPotatoGeometry(scaleOffset = 1.0): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(1, 88, 60);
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
    evaluateRealisticSweetPotato(unitDir.x, unitDir.y, unitDir.z, pt, scaleOffset);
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
 * Natural Warm Reddish-Brown Roasted Sweet Potato PBR Maps (V2.1 Charcoal Fix):
 * - Warm appetizing reddish-brown (#B0523D) primary skin + purplish-reddish brown (#944248) secondary
 *   + warm caramel-brown (#C6713E) roasted zones + sparse subtle dark-brown roast spots (#4F2418)
 * - ZERO black charcoal appearance, ZERO tree-bark roughness!
 * - Soft, slightly shrunken thin roasted skin wrinkles, sparse delicate lenticels,
 *   and a warm natural golden-amber roasted flesh burst seam along the upper-front ridge!
 */
export function createRealisticSweetPotatoPBRMaps(): SweetPotatoPBRMaps {
  const size = 512;

  // Sparse, subtle natural sweet-potato root-bud eyes (16 subtle pits — not densely speckled!)
  const eyePits: Array<{ x: number; y: number; z: number; rad: number }> = [];
  for (let i = 0; i < 16; i++) {
    const u = hash3(i * 1.9 + 3.1, i * 2.7, 9.4) * 2 - 1;
    const ang = hash3(i * 4.3, 7.2, i * 2.1) * Math.PI * 2;
    const rPerp = Math.sqrt(Math.max(0.08, 1 - u * u));
    const ex = u * 0.8;
    const ey = Math.sin(ang) * rPerp;
    const ez = Math.cos(ang) * rPerp;
    const len = Math.hypot(ex, ey, ez) || 1;
    eyePits.push({
      x: ex / len,
      y: ey / len,
      z: ez / len,
      rad: 0.038 + hash3(i, 11.3, 2.7) * 0.024,
    });
  }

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
  const unitDir = new THREE.Vector3();

  for (let y = 0; y < size; y++) {
    const v = 1 - (y + 0.5) / size;
    for (let x = 0; x < size; x++) {
      const u = (x + 0.5) / size;
      uvToSweetPotatoUnitDir(u, v, unitDir);

      const ux = unitDir.x;
      const uy = unitDir.y;
      const uz = unitDir.z;

      // Soft organic 3D domain warp
      const wX = (fbm3(ux * 2.6 + 1.2, uy * 2.6 - 2.4, uz * 2.6 + 0.8) - 0.5) * 0.22;
      const wY = (fbm3(ux * 2.6 - 4.7, uy * 2.6 + 1.9, uz * 2.6 - 3.3) - 0.5) * 0.22;
      const wZ = (fbm3(ux * 2.6 + 6.5, uy * 2.6 + 4.1, uz * 2.6 + 2.2) - 0.5) * 0.22;

      const px = ux + wX;
      const py = uy + wY;
      const pz = uz + wZ;

      // 1. Natural warm roasted sweet-potato color layers (NO dark charcoal!)
      const mottleA = fbm3(px * 2.1 + 3.1, py * 2.1 - 1.5, pz * 2.1 + 4.2);
      const mottleB = fbm3(px * 4.4 - 6.8, py * 4.4 + 2.7, pz * 4.4 - 3.4);

      // Gentle soft baking-shrinkage wrinkles (smooth thin papery skin — NOT coarse tree bark!)
      const wrinkle = fbm3(px * 2.8 + 9.1, py * 11.5 - 3.2, pz * 11.5 + 5.7);
      const fineSkin = fbm3(px * 6.5 - 2.3, py * 20.0 + 7.1, pz * 20.0 - 4.8);
      const microGrain = vnoise3(ux * 42.0, uy * 42.0, uz * 42.0);

      // Sparse subtle root-bud eyes & delicate lenticels
      let eyePit = 0;
      for (let e = 0; e < eyePits.length; e++) {
        const ep = eyePits[e];
        const dx = ux - ep.x;
        const dy = uy - ep.y;
        const dz = uz - ep.z;
        const d2 = dx * dx + dy * dy + dz * dz;
        const r2 = ep.rad * ep.rad;
        if (d2 < r2) {
          const pit = 1 - Math.sqrt(d2) / ep.rad;
          if (pit * pit > eyePit) eyePit = pit * pit;
        }
      }

      const poreRaw = vnoise3(ux * 26.0 - 4.5, uy * 10.0 + 2.8, uz * 10.0 - 1.6);
      const skinPore = THREE.MathUtils.smoothstep(poreRaw, 0.83, 0.94);

      // Sparse, natural dark-brown roast marks (strictly small localized patches — NEVER large black areas!)
      const charNoise = fbm3(px * 3.6 + 14.2, py * 3.6 - 8.6, pz * 3.6 + 11.3);
      const topBias = THREE.MathUtils.clamp((uy + 0.2) * 0.25, 0, 0.2);
      const charMask = THREE.MathUtils.smoothstep(charNoise + topBias, 0.74, 0.89);

      // Subtle warm dry toasted skin bloom on gentle ridges
      const dryBloom = THREE.MathUtils.smoothstep(wrinkle * 0.55 + mottleB * 0.45, 0.62, 0.84);

      // Primary: natural warm reddish-brown (#B35440) <-> Secondary: purplish-reddish brown (#96424A)
      let r = 148 + mottleA * 46 + (mottleB - 0.5) * 24;
      let g = 66 + mottleA * 32 + (mottleB - 0.5) * 18;
      let b = 60 + (1 - mottleA) * 26 + (mottleB - 0.5) * 14;

      // Local warm caramelized golden-brown zones (#C87340)
      const caramelT = THREE.MathUtils.smoothstep(mottleA * 0.6 + (1 - mottleB) * 0.4, 0.52, 0.8);
      r = r * (1 - caramelT * 0.46) + 198 * caramelT * 0.46;
      g = g * (1 - caramelT * 0.46) + 112 * caramelT * 0.46;
      b = b * (1 - caramelT * 0.46) + 64 * caramelT * 0.46;

      // Soft light dry skin dust
      r += dryBloom * 22;
      g += dryBloom * 17;
      b += dryBloom * 14;

      // Gentle shading in thin skin creases & subtle eyes (no black bark trenches!)
      const creaseShadow = (1 - wrinkle) * 0.13 + eyePit * 0.26 + skinPore * 0.14;
      r *= 1 - creaseShadow;
      g *= 1 - creaseShadow * 1.03;
      b *= 1 - creaseShadow * 1.03;

      // Sparse localized deep brown roast spots (#502518 — dark brown, NEVER pure charcoal black!)
      r = r * (1 - charMask * 0.62) + 74 * charMask * 0.62;
      g = g * (1 - charMask * 0.65) + 34 * charMask * 0.65;
      b = b * (1 - charMask * 0.65) + 24 * charMask * 0.65;

      // Soft natural stem-end tint
      const endMask =
        (1 - THREE.MathUtils.smoothstep(ux, -0.99, -0.86)) +
        THREE.MathUtils.smoothstep(ux, 0.88, 0.99);
      if (endMask > 0) {
        const e = Math.min(1, endMask);
        r = r * (1 - e * 0.45) + 132 * e * 0.45;
        g = g * (1 - e * 0.45) + 88 * e * 0.45;
        b = b * (1 - e * 0.45) + 66 * e * 0.45;
      }

      // Smooth thin roasted skin heightfield (subtle gentle wrinkles — NOT rugged bark!)
      let hVal =
        0.5 +
        (wrinkle - 0.5) * 0.28 +
        (fineSkin - 0.5) * 0.14 +
        (microGrain - 0.5) * 0.06 -
        eyePit * 0.24 -
        skinPore * 0.1 +
        charMask * 0.06;
      // Natural matte roasted skin (0.78 - 0.87) with slight sheen on roasted spots
      let roughVal = 0.82 + dryBloom * 0.05 - charMask * 0.16 + (microGrain - 0.5) * 0.04;
      let aoVal = 1.0 - (1 - wrinkle) * 0.12 - eyePit * 0.24 - skinPore * 0.1;

      if (uy < -0.35) {
        aoVal *= 1 - (1 - THREE.MathUtils.smoothstep(uy, -0.95, -0.35)) * 0.22;
      }

      // 2. Natural oven-baked burst crack along upper-front ridge exposing moist golden sweet-potato flesh!
      const crackU = (ux - 0.03) / 0.44;
      const crackV = (uy - 0.72) / 0.24;
      const crackW = (uz - 0.68) / 0.28;
      const crackWarp = (fbm3(ux * 6.2 + 3.1, uy * 6.2, uz * 6.2) - 0.5) * 0.32;
      const crackR = Math.sqrt(crackU * crackU + crackV * crackV + crackW * crackW) + crackWarp;

      if (crackR < 0.9) {
        const lipRoast = 1 - THREE.MathUtils.smoothstep(crackR, 0.66, 0.9);
        const insideFlesh = 1 - THREE.MathUtils.smoothstep(crackR, 0.52, 0.7);

        // Gently browned roasted skin lip around the split opening
        r = r * (1 - lipRoast * 0.55) + 68 * lipRoast * 0.55;
        g = g * (1 - lipRoast * 0.58) + 32 * lipRoast * 0.58;
        b = b * (1 - lipRoast * 0.58) + 22 * lipRoast * 0.58;
        hVal += lipRoast * (1 - insideFlesh) * 0.16;

        if (insideFlesh > 0.01) {
          const fiber = fbm3(px * 4.5 + 21.3, py * 26.0 - 4.1, pz * 26.0 + 9.2);
          const moist = fbm3(ux * 9.0 - 3.2, uy * 9.0 + 5.1, uz * 9.0);
          const fR = 248 + (fiber - 0.5) * 20 - moist * 16;
          const fG = 166 + (fiber - 0.5) * 38 - moist * 26;
          const fB = 26 + (fiber - 0.5) * 16;

          r = r * (1 - insideFlesh) + fR * insideFlesh;
          g = g * (1 - insideFlesh) + fG * insideFlesh;
          b = b * (1 - insideFlesh) + fB * insideFlesh;

          hVal = hVal * (1 - insideFlesh) + (0.34 + fiber * 0.24) * insideFlesh;
          roughVal = roughVal * (1 - insideFlesh) + (0.28 + (1 - moist) * 0.14) * insideFlesh;
          aoVal = aoVal * (1 - insideFlesh) + (0.9 + fiber * 0.1) * insideFlesh;
        }
      }

      // 3. Subtle localized caramelized honey-oil dampness right near the natural burst crack
      const syrupNoise = fbm3(px * 6.5 + 31.4, py * 6.5 - 12.1, pz * 6.5 + 6.3);
      const nearCrack = crackR < 1.3 ? (1.3 - crackR) * 0.52 : 0;
      const oilPatch = THREE.MathUtils.smoothstep(syrupNoise + nearCrack * 0.55, 0.76, 0.9);
      if (oilPatch > 0.02) {
        r = r * (1 - oilPatch * 0.25) + 174 * oilPatch * 0.25;
        g = g * (1 - oilPatch * 0.28) + 84 * oilPatch * 0.28;
        b = b * (1 - oilPatch * 0.34) + 26 * oilPatch * 0.34;
        roughVal = roughVal * (1 - oilPatch * 0.65) + 0.26 * oilPatch * 0.65;
      }

      const pIdx = y * size + x;
      const o = pIdx * 4;
      aData[o] = Math.min(255, Math.max(0, Math.round(r)));
      aData[o + 1] = Math.min(255, Math.max(0, Math.round(g)));
      aData[o + 2] = Math.min(255, Math.max(0, Math.round(b)));
      aData[o + 3] = 255;

      heights[pIdx] = THREE.MathUtils.clamp(hVal, 0, 1);

      const rByte = Math.min(255, Math.max(48, Math.round(roughVal * 255)));
      rData[o] = rByte;
      rData[o + 1] = rByte;
      rData[o + 2] = rByte;
      rData[o + 3] = 255;

      const aoByte = Math.min(255, Math.max(120, Math.round(aoVal * 255)));
      aoData[o] = aoByte;
      aoData[o + 1] = aoByte;
      aoData[o + 2] = aoByte;
      aoData[o + 3] = 255;
    }
  }

  aCtx.putImageData(aImg, 0, 0);
  rCtx.putImageData(rImg, 0, 0);
  aoCtx.putImageData(aoImg, 0, 0);

  // Softer Sobel normal strength (2.2 instead of 4.4 -> genuine thin roasted skin, NOT rugged tree bark!)
  const normCanvas = document.createElement('canvas');
  normCanvas.width = size;
  normCanvas.height = size;
  const nCtx = normCanvas.getContext('2d')!;
  const nImg = nCtx.createImageData(size, size);
  const nData = nImg.data;
  const strength = 2.2;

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
 * Seamless 3D Object-Space PBR Texture Suite for the Exposed Crispy Sweet Potato Inner Core
 * (moist fibrous golden-orange honey yam flesh with ZERO UV seams or pale blotches!).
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

      const macro = fbm3(ux * 2.8 + 4.1, uy * 2.8 - 2.3, uz * 2.8 + 1.5);
      // Fine longitudinal baked yam fibers
      const fiber = fbm3(ux * 3.4 - 1.2, uy * 18.0 + 3.1, uz * 18.0 - 2.4);
      const micro = fbm3(ux * 22.0 + 7.2, uy * 22.0 - 5.1, uz * 22.0 + 2.8);
      const caramelEdge = THREE.MathUtils.smoothstep(Math.abs(ux), 0.55, 0.98) * 0.45 +
        THREE.MathUtils.smoothstep(fbm3(ux * 4.5, uy * 4.5, uz * 4.5), 0.62, 0.85) * 0.35;

      // Rich appetizing moist golden-amber baked sweet potato flesh (#D9781A -> #F2A832 -> caramelized #B24C10)
      let r = 224 + (macro - 0.5) * 32 + (fiber - 0.5) * 20;
      let g = 136 + (macro - 0.5) * 34 + (fiber - 0.5) * 18;
      let b = 28 + (macro - 0.5) * 14 + (micro - 0.5) * 10;

      // Deeper warm honey-amber caramelization near ends & natural syrup pockets
      r = r * (1 - caramelEdge * 0.22) + 165 * caramelEdge * 0.22;
      g = g * (1 - caramelEdge * 0.32) + 74 * caramelEdge * 0.32;
      b = b * (1 - caramelEdge * 0.35) + 16 * caramelEdge * 0.35;

      const hVal = 0.5 + (fiber - 0.5) * 0.24 + (micro - 0.5) * 0.14;
      const roughVal = THREE.MathUtils.clamp(0.46 + (1 - macro) * 0.22 - caramelEdge * 0.16, 0.24, 0.78);
      const aoVal = THREE.MathUtils.clamp(0.84 + (fiber - 0.5) * 0.18, 0.65, 1.0);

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
  const strength = 2.0;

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
 * Paints a 100% seamless 3D object-space translucent amber sugar-glass shell base onto
 * CrustCrackCanvas (ZERO UV seams!) with caramelized amber-to-golden gradient and crystallized ripples.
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

      const swirl = fbm3(ux * 3.8 + 2.1, uy * 3.8 - 1.4, uz * 3.8 + 5.2);
      const ripple = fbm3(ux * 9.2 - 3.3, uy * 9.2 + 4.1, uz * 9.2 - 2.7);
      const microCrystal = fbm3(ux * 22.0, uy * 22.0, uz * 22.0);

      // Warm golden-amber center transitioning to deeper burnt-caramel glaze along flanks & ends
      const topGlow = THREE.MathUtils.smoothstep(uy, -0.2, 0.85);
      const endDeep = THREE.MathUtils.smoothstep(Math.abs(ux), 0.55, 1.0);
      const tAmber = THREE.MathUtils.clamp(0.32 + swirl * 0.45 + topGlow * 0.25 - endDeep * 0.35, 0, 1);

      const r = 148 + tAmber * 84 + (ripple - 0.5) * 18;
      const g = 52 + tAmber * 76 + (ripple - 0.5) * 16;
      const b = 10 + tAmber * 18 + (microCrystal - 0.5) * 6;

      const bumpByte = Math.round(
        THREE.MathUtils.clamp(128 + (ripple - 0.5) * 44 + (microCrystal - 0.5) * 20, 60, 200),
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
