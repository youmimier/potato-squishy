import * as THREE from 'three';
import type { ToyId } from '../types/toy';

// Deterministic seeded PRNG so realistic textures & tuber knuckles are consistent and rich
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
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
 * 1:1 Botanical Roasted Sweet Potato (烟薯25号 / 窑烤蜜薯) surface evaluator.
 *
 * Key real-world anatomical traits:
 * - Natural ~2.35:1 fusiform root tuber proportion (never a symmetrical cartoon oval)
 * - Asymmetric ends: left blunt stem-neck vs right slender curved root-tail
 * - Gentle natural S-curve & lumpy organic root knuckles
 * - Longitudinal baking-shrinkage furrows & subtle oven-baked skin blisters
 * - Slight recessed roasted burst-split along upper shoulder where honey flesh peeks out
 */
export function evaluateSweetPotatoPoint(
  ux: number,
  uy: number,
  uz: number,
  scaleOffset = 1.0,
): THREE.Vector3 {
  const absX = Math.abs(ux);
  const theta = Math.atan2(uy, uz);

  // Asymmetric botanical spindle taper:
  // Left side (ux < 0) is slightly fuller with a blunt snapped stem-neck;
  // Right side (ux > 0) tapers further into a real crooked root tail!
  const sideAsym = ux < 0 ? 0.92 : 1.08;
  const taperBase = Math.max(0.015, 1 - Math.pow(absX, 2.05) * (ux > 0 ? 0.91 : 0.84));
  const taper = Math.pow(taperBase, 0.54) * (1.04 - ux * 0.09);

  // Pinched realistic woody root tips at the very ends
  const tipPinch = THREE.MathUtils.smoothstep(absX, 0.88, 1.0);
  const tipRadiusScale = 1 - tipPinch * (ux > 0 ? 0.42 : 0.28);

  // Natural crooked root bend (subtle banana lift + slight horizontal S-sway)
  const bendY = (ux * ux - 0.34) * 0.19 + Math.sin(ux * 2.3 + 0.4) * 0.045;
  const bendZ = Math.sin(ux * 2.7 - 0.3) * 0.095;

  // Organic tuber lumps / knuckles + natural root waist undulations
  const lump = (fbm3(ux * 2.2 + 0.7, uy * 2.2 - 1.1, uz * 2.2 + 2.3) - 0.5) * 0.19;
  // Longitudinal root-tuber grooves & oven-roasted papery skin wrinkles
  const rootGroove =
    Math.sin(theta * 6 + ux * 1.1 + fbm3(ux * 3, uy * 3, uz * 3) * 2.2) *
    0.032 *
    (1 - absX * 0.65);
  const roastWrinkle =
    (fbm3(ux * 9.5 + 3.1, theta * 2.6, uz * 7.2) - 0.5) * 0.036 * (1 - tipPinch * 0.6);

  // Subtle roasted blister puffs on upper surface
  const blisterField = smoothNoise3(ux * 6.5 + 8.2, uy * 6.5, uz * 6.5 - 3.1);
  const blister =
    uy > 0.15 ? Math.max(0, blisterField - 0.66) * 0.14 * (1 - absX * 0.6) : 0;

  let x = ux * 1.56 * sideAsym;
  let y = uy * 0.68 * taper * tipRadiusScale + bendY;
  let z = uz * 0.74 * taper * tipRadiusScale + bendZ;

  // Realistic baked-skin burst crease along upper-front shoulder (small indented seam!)
  const splitU = (ux - 0.04) / 0.56;
  const splitV = (uy - 0.56) / 0.24;
  const splitW = (uz - 0.42) / 0.32;
  const splitR2 = splitU * splitU + splitV * splitV + splitW * splitW;
  let splitIndent = 0;
  if (splitR2 < 1.0 && scaleOffset <= 1.01) {
    const seamT = 1 - splitR2;
    splitIndent = -0.042 * seamT * seamT;
  }

  // Natural flat resting contact belly on the stoneware plate
  if (y < -0.44) {
    y = -0.44 + (y + 0.44) * 0.32;
  }

  const radial = (1 + lump + rootGroove + roastWrinkle + blister + splitIndent) * scaleOffset;
  x *= (1 + lump * 0.22) * scaleOffset;
  y *= radial;
  z *= radial;

  return new THREE.Vector3(x, y, z);
}

/**
 * High-subdivision 3D geometry builder for all 4 toys.
 * Uses neutral-white vertex colors where 1024x1024 photorealistic PBR albedo maps carry color detail,
 * allowing SoftBodyDeformer's live crevice AO / strain shading to modulate cleanly on top!
 */
export function createToyGeometry(toyId: ToyId): THREE.BufferGeometry {
  if (toyId === 'roasted-sweet-potato') {
    return buildSweetPotatoMesh(false);
  }
  if (toyId === 'crispy-sweet-potato') {
    return buildSweetPotatoMesh(true);
  }
  if (toyId === 'purple-yam-cream') {
    return buildPurpleYamMontBlancGeometry();
  }
  return buildRealPeachJellyGeometry();
}

/**
 * Outer realistic dipped amber-caramel / candied-sugar shell snugly hugging the sweet potato.
 */
export function createCrispyShellGeometry(): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(1, 72, 48);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const colors = new Float32Array(pos.count * 3);

  for (let i = 0; i < pos.count; i++) {
    const ux = pos.getX(i);
    const uy = pos.getY(i);
    const uz = pos.getZ(i);

    // Subtle pooled sugar-glaze drip thickness near the underside
    const dripPool = uy < -0.2 ? 0.025 * (-uy - 0.2) : 0;
    const glazeVar = 1.048 + dripPool + (fbm3(ux * 4.5 + 4, uy * 4.5, uz * 4.5) - 0.5) * 0.024;
    const p = evaluateSweetPotatoPoint(ux, uy, uz, glazeVar);
    pos.setXYZ(i, p.x, p.y, p.z);

    colors[i * 3] = 1;
    colors[i * 3 + 1] = 1;
    colors[i * 3 + 2] = 1;
  }

  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  recenterAbovePlate(geo);
  geo.computeVertexNormals();
  return geo;
}

function buildSweetPotatoMesh(isPeeledHoneyCore: boolean): THREE.BufferGeometry {
  // High-detail 84x56 mesh (~4,800 vertices): captures fine real root wrinkles & thumbprint creases at 60 FPS!
  const geo = new THREE.SphereGeometry(1, 84, 56);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const uvAttr = geo.attributes.uv as THREE.BufferAttribute;
  const colors = new Float32Array(pos.count * 3);

  for (let i = 0; i < pos.count; i++) {
    const ux = pos.getX(i);
    const uy = pos.getY(i);
    const uz = pos.getZ(i);

    const p = evaluateSweetPotatoPoint(ux, uy, uz, isPeeledHoneyCore ? 0.99 : 1.0);
    pos.setXYZ(i, p.x, p.y, p.z);

    // Cylindrical-axial UV mapping along the sweet potato length (X) and circumference (theta)
    // Eliminates polar pinching at the top/bottom and aligns longitudinal skin fibers & wrinkles 1:1!
    const uAxial = THREE.MathUtils.clamp((ux + 1) * 0.5, 0.002, 0.998);
    const vWrap = (Math.atan2(uy, uz) / (Math.PI * 2) + 1) % 1;
    uvAttr.setXY(i, uAxial, vWrap);

    // Neutral white base vertex color so 1024x1024 photo-real albedo map renders faithfully
    // while SoftBodyDeformer dynamically darkens pressed crevices & warms bulged rims!
    colors[i * 3] = 1.0;
    colors[i * 3 + 1] = 1.0;
    colors[i * 3 + 2] = 1.0;
  }

  uvAttr.needsUpdate = true;
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  recenterAbovePlate(geo);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Photorealistic Japanese Pâtisserie Purple Sweet Potato Mont Blanc / Cream Tart Dome.
 */
function buildPurpleYamMontBlancGeometry(): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(1, 76, 56);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const colors = new Float32Array(pos.count * 3);

  // Authentic natural purple sweet potato & fresh unbleached Chantilly cream tones (non-cartoon!)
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

    // Fine 8-flute star-tip French piping ridges + organic hand-piped slight asymmetry
    const twist = h * 4.8;
    const flute = Math.cos(theta * 8 - twist);
    const fluteMask =
      THREE.MathUtils.smoothstep(h, 0.2, 0.58) * (1 - THREE.MathUtils.smoothstep(h, 0.89, 1.0));
    const microGrain = (fbm3(ux * 9, uy * 9, uz * 9) - 0.5) * 0.022;
    const radial = Math.max(0.028, envelope * (1.02 + flute * 0.095 * fluteMask + microGrain));

    const tipDrift = Math.pow(Math.max(0, h - 0.74) / 0.26, 2.1) * 0.16;
    const rHoriz = Math.sqrt(ux * ux + uz * uz) || 1e-4;

    const x = (ux / rHoriz) * radial * 0.98 + tipDrift;
    let y = (h - 0.46) * 1.54;
    const z = (uz / rHoriz) * radial * 0.98 + tipDrift * 0.3;

    if (h < 0.14) y = -0.7 + h * 0.45;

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

/**
 * Photorealistic Japanese Hakuto White-Peach Jelly (translucent organic ripe peach form).
 */
function buildRealPeachJellyGeometry(): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(1, 72, 52);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const colors = new Float32Array(pos.count * 3);

  // Authentic natural Hakuto white-peach coloration (ivory-cream base -> natural rosy blush, never neon!)
  const cIvory = new THREE.Color('#F5EFE5');
  const cPalePeach = new THREE.Color('#EFC3BC');
  const cRipeBlush = new THREE.Color('#DC8B8E');
  const cDeepBlush = new THREE.Color('#C46670');
  const tmp = new THREE.Color();

  for (let i = 0; i < pos.count; i++) {
    const ux = pos.getX(i);
    const uy = pos.getY(i);
    const uz = pos.getZ(i);

    const h = (uy + 1) * 0.5;
    const tipPinch = Math.pow(Math.max(0, h - 0.62) / 0.38, 2.0);
    const tipLift = tipPinch * 0.2;
    const organicAsym = (fbm3(ux * 2.5 + 3, uy * 2.5, uz * 2.5) - 0.5) * 0.045;
    const widthProfile = 1.04 - tipPinch * 0.2 + Math.sin(h * Math.PI) * 0.07 + organicAsym;

    // Realistic natural peach suture cleft
    const frontMask = THREE.MathUtils.smoothstep(uz, -0.05, 0.85);
    const seamGauss = Math.exp(-(ux * ux) / 0.048);
    const heightMask = Math.sin(Math.pow(h, 0.85) * Math.PI);
    const cleftDepth = 0.135 * seamGauss * frontMask * heightMask;

    const cheekFull = 0.048 * Math.exp(-Math.pow(Math.abs(ux) - 0.44, 2) / 0.14) * heightMask;

    const x = ux * (1.03 * widthProfile + cheekFull);
    let y = uy * 0.91 + tipLift;
    const z = uz * (0.96 * widthProfile) - cleftDepth;

    if (y < -0.76) y = -0.76 + (y + 0.76) * 0.25;

    pos.setXYZ(i, x, y, z);

    const n = fbm3(ux * 4.5, uy * 4.5, uz * 4.5);
    const blushT = THREE.MathUtils.smoothstep(h, 0.22, 0.84);
    const tipT = THREE.MathUtils.smoothstep(h, 0.68, 1.0);
    const cleftTint = seamGauss * frontMask * 0.2;

    tmp.copy(cIvory).lerp(cPalePeach, blushT * 0.75 + n * 0.12);
    tmp.lerp(cRipeBlush, Math.min(1, THREE.MathUtils.smoothstep(h, 0.48, 0.94) * 0.72 + cleftTint));
    tmp.lerp(cDeepBlush, tipT * 0.48);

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
  geo.translate(-cx, -minY, -cz);
  geo.computeBoundingBox();
  geo.computeBoundingSphere();
}

/**
 * Converts a grayscale height canvas into a true tangent-space RGB NormalMap (Sobel filter)
 * so every papery roasted wrinkle, root lenticel, blister, and fiber catches real sunlight!
 */
function heightCanvasToNormalTexture(
  heightCanvas: HTMLCanvasElement,
  strength = 3.2,
): THREE.CanvasTexture {
  const w = heightCanvas.width;
  const h = heightCanvas.height;
  const hCtx = heightCanvas.getContext('2d')!;
  const src = hCtx.getImageData(0, 0, w, h).data;

  const normCanvas = document.createElement('canvas');
  normCanvas.width = w;
  normCanvas.height = h;
  const nCtx = normCanvas.getContext('2d')!;
  const dstImg = nCtx.createImageData(w, h);
  const dst = dstImg.data;

  const sample = (x: number, y: number): number => {
    const cx = ((x % w) + w) % w;
    const cy = ((y % h) + h) % h;
    return src[(cy * w + cx) * 4] / 255;
  };

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const tl = sample(x - 1, y - 1);
      const t = sample(x, y - 1);
      const tr = sample(x + 1, y - 1);
      const l = sample(x - 1, y);
      const r = sample(x + 1, y);
      const bl = sample(x - 1, y + 1);
      const b = sample(x, y + 1);
      const br = sample(x + 1, y + 1);

      const dX = (tr + 2 * r + br - (tl + 2 * l + bl)) * strength;
      const dY = (bl + 2 * b + br - (tl + 2 * t + tr)) * strength;
      const dZ = 1.0;

      const invLen = 1 / Math.sqrt(dX * dX + dY * dY + dZ * dZ);
      const idx = (y * w + x) * 4;
      dst[idx] = Math.round((-dX * invLen * 0.5 + 0.5) * 255);
      dst[idx + 1] = Math.round((-dY * invLen * 0.5 + 0.5) * 255);
      dst[idx + 2] = Math.round((dZ * invLen * 0.5 + 0.5) * 255);
      dst[idx + 3] = 255;
    }
  }

  nCtx.putImageData(dstImg, 0, 0);
  const tex = new THREE.CanvasTexture(normCanvas);
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

export interface PhotorealTextureSet {
  map: THREE.CanvasTexture | null;
  normalMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
}

/**
 * Generates high-resolution 1024x1024 PBR texture maps (Albedo + Tangent Normal + Roughness)
 * modeled 1:1 after real food photography!
 */
export function createMicroSurfaceTextures(toyId: ToyId): PhotorealTextureSet {
  if (toyId === 'roasted-sweet-potato') {
    return buildRealRoastedSweetPotatoTextures();
  }
  if (toyId === 'crispy-sweet-potato') {
    return buildRealPeeledHoneyFleshTextures();
  }
  if (toyId === 'purple-yam-cream') {
    return buildPurpleYamCreamTextures();
  }
  return buildPeachJellyTextures();
}

/**
 * 1:1 Real Oven-Baked Sweet Potato (烤红薯) 1024x1024 PBR Texture Suite:
 * - Authentic burgundy-maroon / mahogany papery roasted skin (u = axial length, v = circumference)
 * - Longitudinal papery oven-shrinkage wrinkles & fibrous root creases
 * - Recessed dark-brown root lenticels & sunken root-bud eyes (红薯芽眼)
 * - Oven-charred dark blistered scorch patches
 * - Realistic cracked-open moist golden-orange fibrous flesh peek on upper shoulder
 * - Glistening sticky dark-amber caramelized honey-oil ooze drips (roughness 0.06 vs skin 0.90!)
 */
function buildRealRoastedSweetPotatoTextures(): PhotorealTextureSet {
  const size = 1024;
  const rng = mulberry32(20261229);

  const albedoCanvas = document.createElement('canvas');
  albedoCanvas.width = size;
  albedoCanvas.height = size;
  const aCtx = albedoCanvas.getContext('2d')!;

  const heightCanvas = document.createElement('canvas');
  heightCanvas.width = size;
  heightCanvas.height = size;
  const hCtx = heightCanvas.getContext('2d')!;

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rCtx = roughCanvas.getContext('2d')!;

  // 1. Base real sweet-potato skin: earthy burgundy-mahogany-reddish brown gradient
  const baseGrad = aCtx.createLinearGradient(0, 0, size, 0);
  baseGrad.addColorStop(0.0, '#4E231D');
  baseGrad.addColorStop(0.14, '#6F2C2B');
  baseGrad.addColorStop(0.42, '#7D3532');
  baseGrad.addColorStop(0.72, '#6A2929');
  baseGrad.addColorStop(0.9, '#57231E');
  baseGrad.addColorStop(1.0, '#421C16');
  aCtx.fillStyle = baseGrad;
  aCtx.fillRect(0, 0, size, size);

  // Neutral mid-height & dry papery matte skin roughness (0.88 = #E0E0E0)
  hCtx.fillStyle = '#808080';
  hCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#DFDFDF';
  rCtx.fillRect(0, 0, size, size);

  // 2. Organic skin mottling: warm roasted sienna, dusty maroon & subtle pale papery dry skin areas
  for (let i = 0; i < 420; i++) {
    const x = rng() * size;
    const y = rng() * size;
    const rx = 22 + rng() * 95;
    const ry = 14 + rng() * 55;
    const g = aCtx.createRadialGradient(x, y, 2, x, y, rx);
    const pick = rng();
    if (pick < 0.38) {
      // Deep purplish-maroon skin patch
      g.addColorStop(0, 'rgba(72, 23, 30, 0.34)');
      g.addColorStop(1, 'rgba(72, 23, 30, 0)');
    } else if (pick < 0.72) {
      // Toasted warm russet-cinnamon skin patch
      g.addColorStop(0, 'rgba(148, 72, 46, 0.28)');
      g.addColorStop(1, 'rgba(148, 72, 46, 0)');
    } else {
      // Papery dry pale-tan toasted skin dust (authentic oven-baked look!)
      g.addColorStop(0, 'rgba(176, 122, 92, 0.22)');
      g.addColorStop(1, 'rgba(176, 122, 92, 0)');
    }
    aCtx.save();
    aCtx.translate(x, y);
    aCtx.scale(1, ry / rx);
    aCtx.fillStyle = g;
    aCtx.beginPath();
    aCtx.arc(0, 0, rx, 0, Math.PI * 2);
    aCtx.fill();
    aCtx.restore();
  }

  // 3. Longitudinal papery baked-skin shrinkage wrinkles (crucial for 1:1 roasted sweet potato realism!)
  for (let i = 0; i < 680; i++) {
    const y = rng() * size;
    const x0 = rng() * size * 0.85;
    const len = 70 + rng() * 260;
    const isCrease = rng() > 0.35;

    aCtx.beginPath();
    hCtx.beginPath();
    let cx = x0;
    let cy = y;
    aCtx.moveTo(cx, cy);
    hCtx.moveTo(cx, cy);
    const steps = 6;
    for (let s = 1; s <= steps; s++) {
      cx += len / steps;
      cy += (rng() - 0.5) * 8;
      aCtx.lineTo(cx, cy);
      hCtx.lineTo(cx, cy);
    }

    aCtx.strokeStyle = isCrease
      ? `rgba(42, 15, 13, ${0.14 + rng() * 0.22})`
      : `rgba(168, 102, 74, ${0.09 + rng() * 0.14})`;
    aCtx.lineWidth = 0.8 + rng() * 2.2;
    aCtx.stroke();

    hCtx.strokeStyle = isCrease
      ? `rgba(40, 40, 40, ${0.22 + rng() * 0.35})`
      : `rgba(215, 215, 215, ${0.18 + rng() * 0.28})`;
    hCtx.lineWidth = 1.2 + rng() * 2.8;
    hCtx.stroke();
  }

  // 4. Authentic horizontal sweet-potato skin lenticels & tiny root pores (横向皮孔)
  for (let i = 0; i < 420; i++) {
    const x = 40 + rng() * (size - 80);
    const y = rng() * size;
    const hLen = 5 + rng() * 16;

    // On axial-U / wrap-V mapping, circumferential lenticels run along V (vertical on canvas)
    aCtx.strokeStyle = `rgba(38, 14, 12, ${0.28 + rng() * 0.36})`;
    aCtx.lineWidth = 1.0 + rng() * 1.3;
    aCtx.beginPath();
    aCtx.moveTo(x, y);
    aCtx.lineTo(x + (rng() - 0.5) * 2.5, y + hLen);
    aCtx.stroke();

    hCtx.strokeStyle = 'rgba(28, 28, 28, 0.52)';
    hCtx.lineWidth = 1.6;
    hCtx.beginPath();
    hCtx.moveTo(x, y);
    hCtx.lineTo(x, y + hLen);
    hCtx.stroke();
  }

  // 5. Recessed Sweet-Potato Root-Bud Eyes (红薯芽眼 — small dark pits with faint radiating skin creases!)
  for (let i = 0; i < 32; i++) {
    const x = 90 + rng() * (size - 180);
    const y = rng() * size;
    const rad = 4.5 + rng() * 5.5;

    // Dark recessed eye pit
    const pitG = aCtx.createRadialGradient(x, y, 0.5, x, y, rad * 1.9);
    pitG.addColorStop(0, 'rgba(28, 10, 8, 0.85)');
    pitG.addColorStop(0.5, 'rgba(66, 28, 22, 0.45)');
    pitG.addColorStop(1, 'rgba(66, 28, 22, 0)');
    aCtx.fillStyle = pitG;
    aCtx.beginPath();
    aCtx.arc(x, y, rad * 1.9, 0, Math.PI * 2);
    aCtx.fill();

    // Matching deep height dimple with raised lip
    const hG = hCtx.createRadialGradient(x, y, 0.5, x, y, rad * 2.1);
    hG.addColorStop(0, 'rgba(15, 15, 15, 0.92)');
    hG.addColorStop(0.65, 'rgba(165, 165, 165, 0.42)');
    hG.addColorStop(1, 'rgba(128, 128, 128, 0)');
    hCtx.fillStyle = hG;
    hCtx.beginPath();
    hCtx.arc(x, y, rad * 2.1, 0, Math.PI * 2);
    hCtx.fill();
  }

  // 6. Oven-charred dark blistered roast patches (焦斑烤痕)
  for (let i = 0; i < 54; i++) {
    const x = 70 + rng() * (size - 140);
    const y = rng() * size;
    const rad = 14 + rng() * 44;

    const charG = aCtx.createRadialGradient(x, y, 2, x, y, rad);
    charG.addColorStop(0, 'rgba(26, 10, 7, 0.72)');
    charG.addColorStop(0.55, 'rgba(54, 21, 14, 0.42)');
    charG.addColorStop(1, 'rgba(54, 21, 14, 0)');
    aCtx.fillStyle = charG;
    aCtx.beginPath();
    aCtx.arc(x, y, rad, 0, Math.PI * 2);
    aCtx.fill();

    // Charred blister slightly puffing up in height & smoother satin roughness
    const hbG = hCtx.createRadialGradient(x, y, 2, x, y, rad * 0.85);
    hbG.addColorStop(0, 'rgba(218, 218, 218, 0.45)');
    hbG.addColorStop(1, 'rgba(128, 128, 128, 0)');
    hCtx.fillStyle = hbG;
    hCtx.beginPath();
    hCtx.arc(x, y, rad * 0.85, 0, Math.PI * 2);
    hCtx.fill();

    const rbG = rCtx.createRadialGradient(x, y, 2, x, y, rad * 0.85);
    rbG.addColorStop(0, 'rgba(135, 135, 135, 0.65)');
    rbG.addColorStop(1, 'rgba(223, 223, 223, 0)');
    rCtx.fillStyle = rbG;
    rCtx.beginPath();
    rCtx.arc(x, y, rad * 0.85, 0, Math.PI * 2);
    rCtx.fill();
  }

  // 7. Dry woody cut root-stem ends (left & right UV borders)
  for (const edgeX of [0, size]) {
    const endGrad = aCtx.createLinearGradient(
      edgeX === 0 ? 0 : size,
      0,
      edgeX === 0 ? 64 : size - 64,
      0,
    );
    endGrad.addColorStop(0, 'rgba(98, 70, 50, 0.92)');
    endGrad.addColorStop(0.5, 'rgba(64, 34, 24, 0.55)');
    endGrad.addColorStop(1, 'rgba(64, 34, 24, 0)');
    aCtx.fillStyle = endGrad;
    aCtx.fillRect(edgeX === 0 ? 0 : size - 64, 0, 64, size);
  }

  // 8. Authentic Oven-Split Burst Seam revealing Moist Fibrous Golden-Orange Honey Flesh!
  // On our axial-U / wrap-V mapping: upper-front shoulder (ux ≈ 0.04, uy ≈ 0.62, uz ≈ 0.45) -> u ≈ 0.52, v ≈ 0.15
  const splitCx = size * 0.52;
  const splitCy = size * 0.15;
  aCtx.save();
  // Dark curled-back roasted skin lip around the burst fissure
  aCtx.beginPath();
  aCtx.moveTo(splitCx - 135, splitCy + 6);
  aCtx.bezierCurveTo(splitCx - 65, splitCy - 56, splitCx + 55, splitCy - 52, splitCx + 142, splitCy - 4);
  aCtx.bezierCurveTo(splitCx + 62, splitCy + 54, splitCx - 58, splitCy + 48, splitCx - 135, splitCy + 6);
  aCtx.closePath();

  aCtx.strokeStyle = '#2B100A';
  aCtx.lineWidth = 14;
  aCtx.stroke();

  // Golden-amber fibrous roasted sweet-potato meat inside the burst fissure
  const fleshGrad = aCtx.createRadialGradient(splitCx, splitCy, 12, splitCx, splitCy, 145);
  fleshGrad.addColorStop(0, '#F4AE32');
  fleshGrad.addColorStop(0.55, '#DF7D1A');
  fleshGrad.addColorStop(0.88, '#AE4B0D');
  fleshGrad.addColorStop(1, '#4A1B0A');
  aCtx.fillStyle = fleshGrad;
  aCtx.fill();

  // Real longitudinal plant fibers inside the exposed baked flesh!
  aCtx.clip();
  for (let i = 0; i < 180; i++) {
    const fy = splitCy - 55 + rng() * 110;
    const fx0 = splitCx - 140 + rng() * 180;
    const flen = 30 + rng() * 90;
    aCtx.strokeStyle =
      rng() > 0.45 ? 'rgba(255, 224, 130, 0.35)' : 'rgba(165, 72, 12, 0.35)';
    aCtx.lineWidth = 1 + rng() * 1.8;
    aCtx.beginPath();
    aCtx.moveTo(fx0, fy);
    aCtx.lineTo(fx0 + flen, fy + (rng() - 0.5) * 6);
    aCtx.stroke();
  }
  aCtx.restore();

  // Matching recessed fibrous height & moist glistening roughness inside the split seam
  hCtx.save();
  hCtx.beginPath();
  hCtx.ellipse(splitCx, splitCy, 132, 42, -0.04, 0, Math.PI * 2);
  hCtx.strokeStyle = '#EFEFEF';
  hCtx.lineWidth = 12;
  hCtx.stroke();
  hCtx.fillStyle = '#4A4A4A';
  hCtx.fill();
  hCtx.restore();

  rCtx.save();
  rCtx.beginPath();
  rCtx.ellipse(splitCx, splitCy, 132, 42, -0.04, 0, Math.PI * 2);
  rCtx.fillStyle = '#4A4A4A'; // wet moist flesh roughness ~0.29!
  rCtx.fill();
  rCtx.restore();

  // 9. Thick Glistening Caramelized Honey-Oil Ooze (烤红薯流油焦糖蜜！)
  // Glossy dark amber-gold syrup pools & slow viscous drips with roughness = 0.06 (#101010)!
  const syrupSpots = [
    { x: splitCx - 45, y: splitCy + 32, r: 34, dripLen: 85 },
    { x: splitCx + 38, y: splitCy + 28, r: 28, dripLen: 72 },
    { x: splitCx + 108, y: splitCy + 6, r: 22, dripLen: 52 },
    { x: size * 0.31, y: size * 0.22, r: 24, dripLen: 64 },
    { x: size * 0.68, y: size * 0.19, r: 26, dripLen: 58 },
    { x: size * 0.44, y: size * 0.34, r: 20, dripLen: 46 },
    { x: size * 0.58, y: size * 0.08, r: 19, dripLen: 38 },
  ];

  for (const s of syrupSpots) {
    // Rich translucent burnt-amber caramel oil pool
    const sg = aCtx.createRadialGradient(s.x, s.y, 2, s.x, s.y, s.r);
    sg.addColorStop(0, 'rgba(198, 102, 16, 0.88)');
    sg.addColorStop(0.6, 'rgba(122, 48, 8, 0.78)');
    sg.addColorStop(1, 'rgba(72, 22, 6, 0)');
    aCtx.fillStyle = sg;
    aCtx.beginPath();
    aCtx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    aCtx.fill();

    // Slow caramelized drip streak running downward (along +V/circumference)
    const dripG = aCtx.createLinearGradient(s.x, s.y, s.x, s.y + s.dripLen);
    dripG.addColorStop(0, 'rgba(165, 76, 12, 0.82)');
    dripG.addColorStop(0.75, 'rgba(110, 42, 6, 0.65)');
    dripG.addColorStop(1, 'rgba(80, 26, 5, 0)');
    aCtx.strokeStyle = dripG;
    aCtx.lineWidth = 6 + rng() * 6;
    aCtx.lineCap = 'round';
    aCtx.beginPath();
    aCtx.moveTo(s.x, s.y);
    aCtx.quadraticCurveTo(s.x + (rng() - 0.5) * 14, s.y + s.dripLen * 0.5, s.x + (rng() - 0.5) * 10, s.y + s.dripLen);
    aCtx.stroke();

    // Mirror-wet syrup roughness (#121212 -> roughness ~0.07) vs surrounding #DFDFDF dry papery skin!
    const rg = rCtx.createRadialGradient(s.x, s.y, 2, s.x, s.y, s.r * 1.1);
    rg.addColorStop(0, 'rgba(14, 14, 14, 0.96)');
    rg.addColorStop(0.7, 'rgba(32, 32, 32, 0.85)');
    rg.addColorStop(1, 'rgba(223, 223, 223, 0)');
    rCtx.fillStyle = rg;
    rCtx.beginPath();
    rCtx.arc(s.x, s.y, s.r * 1.1, 0, Math.PI * 2);
    rCtx.fill();

    rCtx.strokeStyle = 'rgba(18, 18, 18, 0.9)';
    rCtx.lineWidth = 9;
    rCtx.lineCap = 'round';
    rCtx.beginPath();
    rCtx.moveTo(s.x, s.y);
    rCtx.lineTo(s.x, s.y + s.dripLen * 0.88);
    rCtx.stroke();

    // Slight glossy raised bead height for the thick syrup drop
    const hg = hCtx.createRadialGradient(s.x, s.y, 1, s.x, s.y, s.r * 0.85);
    hg.addColorStop(0, 'rgba(235, 235, 235, 0.55)');
    hg.addColorStop(1, 'rgba(128, 128, 128, 0)');
    hCtx.fillStyle = hg;
    hCtx.beginPath();
    hCtx.arc(s.x, s.y, s.r * 0.85, 0, Math.PI * 2);
    hCtx.fill();
  }

  // 10. Fine micro-grain pass so close-up zooms look tactile & photographic
  for (let i = 0; i < 6500; i++) {
    const x = rng() * size;
    const y = rng() * size;
    const v = rng() > 0.5 ? 168 : 88;
    hCtx.fillStyle = `rgba(${v},${v},${v},0.16)`;
    hCtx.fillRect(x, y, 2, 2);
  }

  const map = new THREE.CanvasTexture(albedoCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.ClampToEdgeWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.anisotropy = 8;

  const normalMap = heightCanvasToNormalTexture(heightCanvas, 3.6);
  normalMap.anisotropy = 8;

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.wrapS = THREE.ClampToEdgeWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.anisotropy = 8;

  return { map, normalMap, roughnessMap };
}

/**
 * 1:1 Peeled Moist Baked Honey Sweet Potato Core (used inside Crispy Caramel Shell).
 * Rich fibrous golden-orange roasted yam meat with caramelized dark-honey pockets!
 */
function buildRealPeeledHoneyFleshTextures(): PhotorealTextureSet {
  const size = 1024;
  const rng = mulberry32(884211);

  const albedoCanvas = document.createElement('canvas');
  albedoCanvas.width = size;
  albedoCanvas.height = size;
  const aCtx = albedoCanvas.getContext('2d')!;

  const heightCanvas = document.createElement('canvas');
  heightCanvas.width = size;
  heightCanvas.height = size;
  const hCtx = heightCanvas.getContext('2d')!;

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rCtx = roughCanvas.getContext('2d')!;

  const baseG = aCtx.createLinearGradient(0, 0, size, 0);
  baseG.addColorStop(0, '#C76114');
  baseG.addColorStop(0.25, '#E48920');
  baseG.addColorStop(0.55, '#F0A42E');
  baseG.addColorStop(0.85, '#DD7B1B');
  baseG.addColorStop(1, '#BA5510');
  aCtx.fillStyle = baseG;
  aCtx.fillRect(0, 0, size, size);

  hCtx.fillStyle = '#808080';
  hCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#565656'; // Damp juicy baked yam roughness (~0.34)
  rCtx.fillRect(0, 0, size, size);

  // Honey-soaked deeper translucent amber patches (authentic steamed/baked honey yam!)
  for (let i = 0; i < 240; i++) {
    const x = rng() * size;
    const y = rng() * size;
    const rad = 20 + rng() * 75;
    const g = aCtx.createRadialGradient(x, y, 2, x, y, rad);
    if (rng() > 0.45) {
      g.addColorStop(0, 'rgba(182, 82, 12, 0.34)');
      g.addColorStop(1, 'rgba(182, 82, 12, 0)');
    } else {
      g.addColorStop(0, 'rgba(255, 214, 112, 0.28)');
      g.addColorStop(1, 'rgba(255, 214, 112, 0)');
    }
    aCtx.fillStyle = g;
    aCtx.beginPath();
    aCtx.arc(x, y, rad, 0, Math.PI * 2);
    aCtx.fill();
  }

  // Authentic longitudinal sweet-potato flesh fibers
  for (let i = 0; i < 950; i++) {
    const x0 = rng() * size * 0.85;
    const y = rng() * size;
    const len = 50 + rng() * 200;
    const light = rng() > 0.5;
    aCtx.strokeStyle = light
      ? `rgba(255, 226, 140, ${0.14 + rng() * 0.16})`
      : `rgba(168, 72, 10, ${0.14 + rng() * 0.18})`;
    aCtx.lineWidth = 0.8 + rng() * 2.0;
    aCtx.beginPath();
    aCtx.moveTo(x0, y);
    aCtx.lineTo(x0 + len, y + (rng() - 0.5) * 10);
    aCtx.stroke();

    hCtx.strokeStyle = light ? 'rgba(175,175,175,0.28)' : 'rgba(85,85,85,0.28)';
    hCtx.lineWidth = 1.4;
    hCtx.beginPath();
    hCtx.moveTo(x0, y);
    hCtx.lineTo(x0 + len, y + (rng() - 0.5) * 10);
    hCtx.stroke();
  }

  // Moist glistening honey-syrup wet sheen variation
  for (let i = 0; i < 90; i++) {
    const x = rng() * size;
    const y = rng() * size;
    const rad = 18 + rng() * 55;
    const rg = rCtx.createRadialGradient(x, y, 2, x, y, rad);
    rg.addColorStop(0, 'rgba(20, 20, 20, 0.72)');
    rg.addColorStop(1, 'rgba(86, 86, 86, 0)');
    rCtx.fillStyle = rg;
    rCtx.beginPath();
    rCtx.arc(x, y, rad, 0, Math.PI * 2);
    rCtx.fill();
  }

  const map = new THREE.CanvasTexture(albedoCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.ClampToEdgeWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.anisotropy = 8;

  const normalMap = heightCanvasToNormalTexture(heightCanvas, 2.2);
  normalMap.anisotropy = 8;

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.wrapS = THREE.ClampToEdgeWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;

  return { map, normalMap, roughnessMap };
}

function buildPurpleYamCreamTextures(): PhotorealTextureSet {
  const size = 512;
  const rng = mulberry32(44192);

  const heightCanvas = document.createElement('canvas');
  heightCanvas.width = size;
  heightCanvas.height = size;
  const hCtx = heightCanvas.getContext('2d')!;

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rCtx = roughCanvas.getContext('2d')!;

  hCtx.fillStyle = '#808080';
  hCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#9C9C9C';
  rCtx.fillRect(0, 0, size, size);

  // Fine artisanal pastry-bag piping striations + fine mashed purple-yam grain
  for (let y = 0; y < size; y += 3) {
    const shade = 120 + Math.sin(y * 0.35) * 20;
    hCtx.strokeStyle = `rgba(${shade},${shade},${shade},0.42)`;
    hCtx.lineWidth = 1.6;
    hCtx.beginPath();
    hCtx.moveTo(0, y);
    hCtx.lineTo(size, y + 28);
    hCtx.stroke();
  }
  for (let i = 0; i < 3600; i++) {
    const x = rng() * size;
    const y = rng() * size;
    const v = rng() > 0.5 ? 165 : 95;
    hCtx.fillStyle = `rgba(${v},${v},${v},0.16)`;
    hCtx.fillRect(x, y, 2, 2);
  }

  const normalMap = heightCanvasToNormalTexture(heightCanvas, 2.0);
  normalMap.wrapS = THREE.RepeatWrapping;
  normalMap.wrapT = THREE.RepeatWrapping;
  normalMap.repeat.set(2, 2);

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.repeat.set(2, 2);

  return { map: null, normalMap, roughnessMap };
}

function buildPeachJellyTextures(): PhotorealTextureSet {
  const size = 512;
  const rng = mulberry32(91823);

  const heightCanvas = document.createElement('canvas');
  heightCanvas.width = size;
  heightCanvas.height = size;
  const hCtx = heightCanvas.getContext('2d')!;

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rCtx = roughCanvas.getContext('2d')!;

  hCtx.fillStyle = '#808080';
  hCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#1E1E1E'; // Glassy wet konjac jelly sheen
  rCtx.fillRect(0, 0, size, size);

  // Subtle natural condensation micro-beads on chilled jelly skin
  for (let i = 0; i < 85; i++) {
    const x = rng() * size;
    const y = rng() * size;
    const rad = 1.8 + rng() * 4.5;
    const g = hCtx.createRadialGradient(x, y, 0.2, x, y, rad);
    g.addColorStop(0, 'rgba(220,220,220,0.48)');
    g.addColorStop(1, 'rgba(128,128,128,0)');
    hCtx.fillStyle = g;
    hCtx.beginPath();
    hCtx.arc(x, y, rad, 0, Math.PI * 2);
    hCtx.fill();
  }

  const normalMap = heightCanvasToNormalTexture(heightCanvas, 1.4);
  normalMap.wrapS = THREE.RepeatWrapping;
  normalMap.wrapT = THREE.RepeatWrapping;
  normalMap.repeat.set(2, 2);

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;

  return { map: null, normalMap, roughnessMap };
}
