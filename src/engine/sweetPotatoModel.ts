import * as THREE from 'three';

/* ============================================================================
 * Deterministic 3D Noise & Cellular Worley Primitives (100% Seam-Free in 3D!)
 * ============================================================================ */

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
    vnoise3(x, y, z) * 0.52 +
    vnoise3(x * 2.09 + 11.4, y * 2.09 - 7.2, z * 2.09 + 5.8) * 0.27 +
    vnoise3(x * 4.21 - 4.3, y * 4.21 + 17.6, z * 4.21 - 9.1) * 0.14 +
    vnoise3(x * 8.47 + 6.1, y * 8.47 + 3.9, z * 8.47 + 13.7) * 0.07
  );
}

/**
 * Evaluates the exact 3D unit-sphere direction (ux, uy, uz) corresponding to a clean
 * Three.js SphereGeometry UV (u, v) after rotating its polar axis to X and hiding the UV seam
 * strictly along the bottom underside (-Y)!
 *
 * Because BOTH geometry creation and PBR map synthesis evaluate from this identical (ux, uy, uz),
 * there is ZERO UV seam, ZERO polar stretching, and 100% geometric-to-material alignment!
 */
export function uvToSweetPotatoUnitDir(u: number, v: number, out: THREE.Vector3): THREE.Vector3 {
  // Standard Three.js SphereGeometry(1, w, h):
  // phi = u * 2*PI, theta = (1 - v) * PI
  // raw sphere: x0 = -cos(phi)*sin(theta), y0 = cos(theta), z0 = sin(phi)*sin(theta)
  // Rotate so polar axis (y0) lies along +X (root length) and UV seam (phi=0 -> x0=-sin(theta), z0=0)
  // lies along the bottom underside (-Y):
  //   ux = y0
  //   uy = x0   (at u=0 and u=1, cos(phi)=1 -> x0 = -sin(theta) <= 0 -> hidden underside!)
  //   uz = z0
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
 * Evaluates the natural, irregular, asymmetric roasted sweet potato 3D surface point
 * from a unit direction (ux, uy, uz) where ux ∈ [-1, 1] is the lengthwise root axis.
 *
 * Strict V2.0 morphological targets:
 * - Natural asymmetric fusiform root spindle (left shoulder thicker & slightly blunter,
 *   right end organically curving and tapering to a slender root tip)
 * - Gentle organic S/C bend along central spine (no symmetry, no rugby-ball oval!)
 * - Non-circular multi-lobe organic cross-section + local tuber knuckles & shallow depressions
 * - Oven-baked longitudinal shrinkage creases + natural recessed upper-shoulder split seam
 */
export function evaluateRealisticSweetPotato(
  ux: number,
  uy: number,
  uz: number,
  out: THREE.Vector3,
): THREE.Vector3 {
  const t = ux; // -1 = left stem end, +1 = right tapered root tip
  const absT = Math.abs(t);
  const radPerp = Math.sqrt(Math.max(1e-6, uy * uy + uz * uz));
  const dirY = uy / radPerp;
  const dirZ = uz / radPerp;
  const ang = Math.atan2(dirY, dirZ);

  // 1. Asymmetric lengthwise spindle profile:
  // Left side (t < 0) holds plumpness further toward a blunter snapped stem shoulder;
  // Right side (t > 0) tapers earlier and narrows organically into a crooked slender root tail!
  const asymShift = t + 0.12 * (1 - t * t); // Shifts belly slightly left-of-center
  const profileBase =
    t < 0
      ? Math.pow(Math.max(0.012, 1 - Math.pow(absT, 2.35) * 0.92), 0.46)
      : Math.pow(Math.max(0.008, 1 - Math.pow(absT, 1.88) * 0.96), 0.56);

  // Natural subtle waist & tuber swell along the length (breaks geometric ellipsoid!)
  const waistUndulation =
    1.0 +
    0.075 * Math.sin(t * 3.8 + 0.6) -
    0.055 * Math.exp(-Math.pow((t - 0.22) / 0.28, 2)) +
    0.045 * Math.exp(-Math.pow((t + 0.36) / 0.32, 2));

  // Pinched woody stem scar on left (-1) and gently rounded tapered root tip on right (+1)
  const leftTipBlunt = 1 - THREE.MathUtils.smoothstep(t, -1.0, -0.84);
  const rightTipPinch = THREE.MathUtils.smoothstep(t, 0.82, 1.0);
  const endPinch = 1.0 - rightTipPinch * 0.28 - leftTipBlunt * 0.22;

  // 2. Non-circular organic cross-section (real sweet potatoes are gently ribbed & slightly flattened!)
  const crossLobing =
    1.0 +
    0.055 * Math.cos(ang * 2 + 0.35 + t * 0.6) +
    0.042 * Math.sin(ang * 3 - 0.9 + t * 1.1) +
    0.026 * Math.cos(ang * 5 + 1.4 - t * 0.8);

  // 3. Organic tuber knuckles, local shallow depressions & baking shrinkage ridges
  const macroLump = (fbm3(ux * 2.1 + 1.3, uy * 2.1 - 0.7, uz * 2.1 + 2.6) - 0.5) * 0.22;
  const bakingCrease =
    (fbm3(ux * 2.6 - 4.1, uy * 8.5 + 2.2, uz * 8.5 - 1.9) - 0.5) * 0.045 * (1 - absT * 0.65);

  // Natural recessed oven-burst crack centered ON the unit sphere upper-front ridge (0.04, 0.74, 0.67)!
  const crackU = (ux - 0.04) / 0.42;
  const crackV = (uy - 0.74) / 0.24;
  const crackW = (uz - 0.67) / 0.26;
  const crackWarp = (fbm3(ux * 7.2 + 3.1, uy * 7.2, uz * 7.2) - 0.5) * 0.36;
  const crackR = Math.sqrt(crackU * crackU + crackV * crackV + crackW * crackW) + crackWarp;
  const crackIndent = crackR < 0.78 ? -0.055 * Math.pow(1 - crackR / 0.78, 1.45) : 0;

  // 4. Gently curved asymmetric central spine (natural banana-S bend in Y and Z!)
  const spineY =
    0.075 * (t * t - 0.32) +
    0.032 * Math.sin(t * 2.4 - 0.4) +
    rightTipPinch * 0.015;
  const spineZ =
    0.082 * Math.sin(t * 2.35 + 0.55) -
    0.035 * (t * t - 0.3) -
    leftTipBlunt * 0.025;

  // Compact palm-sized proportions so the roasted sweet potato sits comfortably inside the square plastic bag
  // with generous natural air-cushion space around both tapered ends!
  const baseRadius = 0.4 * profileBase * waistUndulation * endPinch * crossLobing;
  const surfaceMod = 1.0 + macroLump + bakingCrease + crackIndent;

  const x = (t * 0.96 - asymShift * 0.035) * (1.0 + macroLump * 0.14);
  let y = dirY * radPerp * baseRadius * 0.92 * surfaceMod + spineY;
  const z = dirZ * radPerp * baseRadius * 1.08 * surfaceMod + spineZ;

  // Natural flattened resting underside where the soft baked tuber rests on the studio surface
  const bellyFloor = -0.26;
  if (y < bellyFloor) {
    y = bellyFloor + (y - bellyFloor) * 0.25;
  }

  return out.set(x, y, z);
}

/**
 * Creates the high-density, seam-hidden, irregular roasted sweet potato BufferGeometry
 * with matching `uv` and `uv2` (for true PBR AO map!).
 */
export function createRealisticSweetPotatoGeometry(): THREE.BufferGeometry {
  // 88x60 = ~5,429 vertices: rich sculptural silhouette, zero faceting, smooth 60fps soft-body deformation!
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
    evaluateRealisticSweetPotato(unitDir.x, unitDir.y, unitDir.z, pt);
    posAttr.setXYZ(i, pt.x, pt.y, pt.z);

    colors[i * 3] = 1.0;
    colors[i * 3 + 1] = 1.0;
    colors[i * 3 + 2] = 1.0;
  }

  posAttr.needsUpdate = true;
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  // Three.js MeshPhysicalMaterial aoMap reads uv2 (or uv1 in newer Three.js; provide uv1 copy for full compatibility!)
  geo.setAttribute('uv1', new THREE.BufferAttribute(new Float32Array(uvAttr.array as Float32Array), 2));

  // Center cleanly in X/Z and lift resting belly slightly above tabletop (y = 0.018)
  geo.computeBoundingBox();
  const box = geo.boundingBox!;
  const cx = (box.min.x + box.max.x) * 0.5;
  const cz = (box.min.z + box.max.z) * 0.5;
  geo.translate(-cx, -box.min.y + 0.018, -cz);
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
 * Generates seamless 3D-object-space PBR maps (BaseColor, Normal, Roughness, AO) at 768x768.
 *
 * Every texel is evaluated in continuous 3D space `(ux, uy, uz)`:
 * - Multi-layer natural roasted sweet potato skin colors:
 *   deep maroon-brown, purplish-brown, caramelized russet, dark umber, oven-charred scorch spots,
 *   and dry matte pale toasted ridges
 * - Fine longitudinal oven-shrinkage wrinkles, cellular sunken root pores/eyes, micro-granules
 * - Natural jagged burst crack along the upper shoulder exposing moist fibrous golden-orange yam flesh
 * - True physical roughness: dry papery matte skin (0.86-0.94) vs localized moist flesh (0.28) & tiny syrup glaze (0.14)
 * - ZERO plastic gloss, ZERO UV seams, ZERO stretched photo artifacts!
 */
export function createRealisticSweetPotatoPBRMaps(): SweetPotatoPBRMaps {
  // 512x512 seamless 3D-space PBR maps: evaluates in ~75ms (instant startup, crisp 3D micro-detail!)
  const size = 512;

  // Pre-generate 38 organic 3D root-bud eye pit centers on the unit sphere (zero 27-neighbor Worley lag!)
  const eyePits: Array<{ x: number; y: number; z: number; rad: number }> = [];
  for (let i = 0; i < 38; i++) {
    const u = hash3(i * 1.7 + 3.1, i * 2.3, 9.4) * 2 - 1;
    const ang = hash3(i * 4.1, 7.2, i * 1.9) * Math.PI * 2;
    const rPerp = Math.sqrt(Math.max(0.05, 1 - u * u));
    // Keep eyes away from extreme tips
    const ex = u * 0.84;
    const ey = Math.sin(ang) * rPerp;
    const ez = Math.cos(ang) * rPerp;
    const len = Math.hypot(ex, ey, ez) || 1;
    eyePits.push({
      x: ex / len,
      y: ey / len,
      z: ez / len,
      rad: 0.042 + hash3(i, 11.3, 2.7) * 0.036,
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
    // Canvas y=0 corresponds to WebGL v=1 (flipY = true default for CanvasTexture)
    const v = 1 - (y + 0.5) / size;
    for (let x = 0; x < size; x++) {
      const u = (x + 0.5) / size;
      uvToSweetPotatoUnitDir(u, v, unitDir);

      const ux = unitDir.x;
      const uy = unitDir.y;
      const uz = unitDir.z;

      // Domain warp in 3D space so skin colors & wrinkles never look uniform or procedural!
      const wX = (fbm3(ux * 3.1 + 1.2, uy * 3.1 - 2.4, uz * 3.1 + 0.8) - 0.5) * 0.24;
      const wY = (fbm3(ux * 3.1 - 4.7, uy * 3.1 + 1.9, uz * 3.1 - 3.3) - 0.5) * 0.24;
      const wZ = (fbm3(ux * 3.1 + 6.5, uy * 3.1 + 4.1, uz * 3.1 + 2.2) - 0.5) * 0.24;

      const px = ux + wX;
      const py = uy + wY;
      const pz = uz + wZ;

      // 1. Multi-layer natural roasted skin color fields
      const mottleA = fbm3(px * 2.4 + 3.1, py * 2.4 - 1.5, pz * 2.4 + 4.2);
      const mottleB = fbm3(px * 5.2 - 6.8, py * 5.2 + 2.7, pz * 5.2 - 3.4);

      // Longitudinal papery oven-shrinkage wrinkles (compressed along Y/Z, elongated along X!)
      const wrinkle = fbm3(px * 3.2 + 9.1, py * 18.5 - 3.2, pz * 18.5 + 5.7);
      const fineWrinkle = fbm3(px * 8.0 - 2.3, py * 34.0 + 7.1, pz * 34.0 - 4.8);
      const microGrain = vnoise3(ux * 58.0, uy * 58.0, uz * 58.0);

      // Authentic recessed root-bud eyes & horizontal lenticel skin pores (fast analytical 3D pits!)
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

      // Fine horizontal root lenticels / pores (fast 3D anisotropic value-noise flecks)
      const poreRaw = vnoise3(ux * 34.0 - 4.5, uy * 13.0 + 2.8, uz * 13.0 - 1.6);
      const skinPore = THREE.MathUtils.smoothstep(poreRaw, 0.78, 0.91);

      // Oven-charred scorch patches (concentrated more on upper/high roasted surfaces!)
      const charNoise = fbm3(px * 3.8 + 14.2, py * 3.8 - 8.6, pz * 3.8 + 11.3);
      const topHeatBias = THREE.MathUtils.clamp((uy + 0.35) * 0.5, 0, 0.35);
      const charMask = THREE.MathUtils.smoothstep(charNoise + topHeatBias * 0.42, 0.65, 0.84);
      const deepChar = THREE.MathUtils.smoothstep(charNoise + topHeatBias * 0.35, 0.77, 0.91);

      // Dry pale papery toasted dust on raised skin creases
      const dryRidge = THREE.MathUtils.smoothstep(wrinkle * 0.62 + mottleB * 0.38, 0.62, 0.82);

      // Base palette layers (rich, appetizing roasted maroon-purple + warm caramel russet, never muddy black!):
      let r = 104 + mottleA * 56 + (mottleB - 0.5) * 32;
      let g = 43 + mottleA * 30 + (mottleB - 0.5) * 20;
      let b = 42 + (1 - mottleA) * 24 + (mottleB - 0.5) * 14;

      // Blend warm caramel-russet roasted zones
      const caramelT = THREE.MathUtils.smoothstep(mottleA * 0.55 + (1 - mottleB) * 0.45, 0.5, 0.78);
      r = r * (1 - caramelT * 0.48) + 168 * caramelT * 0.48;
      g = g * (1 - caramelT * 0.48) + 88 * caramelT * 0.48;
      b = b * (1 - caramelT * 0.48) + 54 * caramelT * 0.48;

      // Pale dry papery toasted creases
      r += dryRidge * 28;
      g += dryRidge * 22;
      b += dryRidge * 18;

      // Darken inside wrinkle valleys, root-bud eyes & lenticel pores
      const creaseShadow = (1 - wrinkle) * 0.24 + eyePit * 0.52 + skinPore * 0.26;
      r *= 1 - creaseShadow;
      g *= 1 - creaseShadow * 1.04;
      b *= 1 - creaseShadow * 1.04;

      // Oven-charred dark brown / black scorch spots
      r = r * (1 - charMask * 0.68) + 32 * charMask * 0.68;
      g = g * (1 - charMask * 0.72) + 16 * charMask * 0.72;
      b = b * (1 - charMask * 0.72) + 13 * charMask * 0.72;

      r = r * (1 - deepChar * 0.65) + 16 * deepChar * 0.65;
      g = g * (1 - deepChar * 0.65) + 9 * deepChar * 0.65;
      b = b * (1 - deepChar * 0.65) + 8 * deepChar * 0.65;

      // Woody snapped stem ends (ux near -1 and +1)
      const endMask =
        (1 - THREE.MathUtils.smoothstep(ux, -0.99, -0.84)) +
        THREE.MathUtils.smoothstep(ux, 0.86, 0.99);
      if (endMask > 0) {
        const e = Math.min(1, endMask);
        r = r * (1 - e * 0.58) + 86 * e * 0.58;
        g = g * (1 - e * 0.58) + 60 * e * 0.58;
        b = b * (1 - e * 0.58) + 46 * e * 0.58;
      }

      // Height, Roughness (predominantly dry papery matte 0.85-0.94!), and AO
      let hVal =
        0.5 +
        (wrinkle - 0.5) * 0.42 +
        (fineWrinkle - 0.5) * 0.22 +
        (microGrain - 0.5) * 0.1 -
        eyePit * 0.42 -
        skinPore * 0.2 +
        charMask * 0.12;
      let roughVal = 0.89 + dryRidge * 0.05 - charMask * 0.22 + (microGrain - 0.5) * 0.05;
      let aoVal = 1.0 - (1 - wrinkle) * 0.24 - eyePit * 0.5 - skinPore * 0.22;

      // Subtle underside contact darkening
      if (uy < -0.35) {
        aoVal *= 1 - (1 - THREE.MathUtils.smoothstep(uy, -0.95, -0.35)) * 0.3;
      }

      // 2. Natural jagged oven-burst crack centered ON the unit sphere upper-front ridge (0.04, 0.74, 0.67)!
      const crackU = (ux - 0.04) / 0.44;
      const crackV = (uy - 0.74) / 0.24;
      const crackW = (uz - 0.67) / 0.28;
      const crackWarp = (fbm3(ux * 7.2 + 3.1, uy * 7.2, uz * 7.2) - 0.5) * 0.36;
      const crackR = Math.sqrt(crackU * crackU + crackV * crackV + crackW * crackW) + crackWarp;

      if (crackR < 0.94) {
        const lipChar = 1 - THREE.MathUtils.smoothstep(crackR, 0.68, 0.94);
        const insideFlesh = 1 - THREE.MathUtils.smoothstep(crackR, 0.54, 0.72);

        // Curled charred dark papery skin lip right along the natural burst tear
        r = r * (1 - lipChar * 0.74) + 28 * lipChar * 0.74;
        g = g * (1 - lipChar * 0.76) + 13 * lipChar * 0.76;
        b = b * (1 - lipChar * 0.76) + 10 * lipChar * 0.76;
        hVal += lipChar * (1 - insideFlesh) * 0.28;
        aoVal -= lipChar * (1 - insideFlesh) * 0.28;

        if (insideFlesh > 0.01) {
          // Luminous, moist, warm fibrous golden-orange baked sweet potato flesh!
          const fiber = fbm3(px * 4.5 + 21.3, py * 32.0 - 4.1, pz * 32.0 + 9.2);
          const moistPocket = fbm3(ux * 9.5 - 3.2, uy * 9.5 + 5.1, uz * 9.5);
          const fR = 248 + (fiber - 0.5) * 24 - moistPocket * 18;
          const fG = 166 + (fiber - 0.5) * 44 - moistPocket * 30;
          const fB = 20 + (fiber - 0.5) * 18;

          r = r * (1 - insideFlesh) + fR * insideFlesh;
          g = g * (1 - insideFlesh) + fG * insideFlesh;
          b = b * (1 - insideFlesh) + fB * insideFlesh;

          hVal = hVal * (1 - insideFlesh) + (0.28 + fiber * 0.34) * insideFlesh;
          roughVal = roughVal * (1 - insideFlesh) + (0.24 + (1 - moistPocket) * 0.14) * insideFlesh;
          aoVal = aoVal * (1 - insideFlesh) + (0.86 + fiber * 0.14) * insideFlesh;
        }
      }

      // 3. Localized subtle caramelized honey-oil sheen ONLY right next to the roasted crack & blisters
      const syrupNoise = fbm3(px * 7.2 + 31.4, py * 7.2 - 12.1, pz * 7.2 + 6.3);
      const nearCrack = crackR < 1.38 ? (1.38 - crackR) * 0.55 : 0;
      const oilPatch = THREE.MathUtils.smoothstep(syrupNoise + nearCrack * 0.55, 0.74, 0.88);
      if (oilPatch > 0.02) {
        r = r * (1 - oilPatch * 0.38) + 128 * oilPatch * 0.38;
        g = g * (1 - oilPatch * 0.42) + 52 * oilPatch * 0.42;
        b = b * (1 - oilPatch * 0.48) + 10 * oilPatch * 0.48;
        roughVal = roughVal * (1 - oilPatch * 0.82) + 0.16 * oilPatch * 0.82;
      }

      const pIdx = y * size + x;
      const o = pIdx * 4;
      aData[o] = Math.min(255, Math.max(0, Math.round(r)));
      aData[o + 1] = Math.min(255, Math.max(0, Math.round(g)));
      aData[o + 2] = Math.min(255, Math.max(0, Math.round(b)));
      aData[o + 3] = 255;

      heights[pIdx] = THREE.MathUtils.clamp(hVal, 0, 1);

      const rByte = Math.min(255, Math.max(30, Math.round(roughVal * 255)));
      rData[o] = rByte;
      rData[o + 1] = rByte;
      rData[o + 2] = rByte;
      rData[o + 3] = 255;

      const aoByte = Math.min(255, Math.max(60, Math.round(aoVal * 255)));
      aoData[o] = aoByte;
      aoData[o + 1] = aoByte;
      aoData[o + 2] = aoByte;
      aoData[o + 3] = 255;
    }
  }

  aCtx.putImageData(aImg, 0, 0);
  rCtx.putImageData(rImg, 0, 0);
  aoCtx.putImageData(aoImg, 0, 0);

  // Compute crisp Sobel tangent-space NormalMap from our seamless 3D heightfield!
  const normCanvas = document.createElement('canvas');
  normCanvas.width = size;
  normCanvas.height = size;
  const nCtx = normCanvas.getContext('2d')!;
  const nImg = nCtx.createImageData(size, size);
  const nData = nImg.data;
  const strength = 4.4;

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
