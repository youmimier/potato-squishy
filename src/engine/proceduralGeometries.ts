import * as THREE from 'three';
import type { ToyId } from '../types/toy';

// Deterministic smooth pseudo-noise for organic botanical shapes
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
    smoothNoise3(x, y, z) * 0.6 +
    smoothNoise3(x * 2.05 + 13.1, y * 2.05 + 7.4, z * 2.05 - 5.2) * 0.28 +
    smoothNoise3(x * 4.1 - 3.7, y * 4.1 + 19.2, z * 4.1 + 11.3) * 0.12
  );
}

/**
 * Evaluate the organic plump roasted sweet-potato surface point for a unit sphere direction (ux, uy, uz).
 * Shared by both the roasted sweet potato and the crispy sweet potato shell/core so layers fit snugly!
 */
export function evaluateSweetPotatoPoint(
  ux: number,
  uy: number,
  uz: number,
  scaleOffset = 1.0,
): THREE.Vector3 {
  // Horizontal plump sweet potato along X axis
  // Taper softly toward left/right tips while keeping cute chubby rounded ends
  const absX = Math.abs(ux);
  const taper = Math.pow(Math.max(0, 1 - absX * absX * 0.42), 0.56);

  // Cute gentle banana-like smile curve upward at the two tips
  const arcY = (ux * ux - 0.35) * 0.16;

  // Subtle organic tuber asymmetry + smooth surface undulations
  const organic = (fbm3(ux * 2.4 + 1.2, uy * 2.4, uz * 2.4) - 0.5) * 0.14;
  const ridge = Math.sin(Math.atan2(uy, uz) * 5 + ux * 1.4) * 0.025 * (1 - absX * 0.7);

  let x = ux * 1.38;
  let y = uy * 0.78 * taper + arcY;
  let z = uz * 0.82 * taper;

  // Gently flatten the underside so it sits naturally on the ceramic plate
  if (y < -0.52) {
    y = -0.52 + (y + 0.52) * 0.35;
  }

  const radialBoost = 1 + organic + ridge;
  x *= radialBoost * scaleOffset;
  y = (y * radialBoost) * scaleOffset;
  z *= radialBoost * scaleOffset;

  return new THREE.Vector3(x, y, z);
}

/**
 * Creates the high-density 3D geometry + vertex colors for each of the 4 boutique toys.
 */
export function createToyGeometry(toyId: ToyId): THREE.BufferGeometry {
  if (toyId === 'roasted-sweet-potato') {
    return buildRoastedSweetPotatoGeometry(false);
  }
  if (toyId === 'crispy-sweet-potato') {
    return buildRoastedSweetPotatoGeometry(true);
  }
  if (toyId === 'purple-yam-cream') {
    return buildPurpleYamCreamGeometry();
  }
  return buildPeachJellyGeometry();
}

/**
 * Outer crispy amber-wax shell geometry wrapped snugly over the crispy sweet potato core.
 */
export function createCrispyShellGeometry(): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(1, 56, 40);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const colors = new Float32Array(pos.count * 3);

  const cAmber = new THREE.Color('#E89A3C');
  const cDeepCaramel = new THREE.Color('#C46722');
  const cLightHoney = new THREE.Color('#FFDB8A');
  const tmp = new THREE.Color();

  for (let i = 0; i < pos.count; i++) {
    const ux = pos.getX(i);
    const uy = pos.getY(i);
    const uz = pos.getZ(i);

    // Slightly thicker dipped-wax shell with gentle organic drip variation at the base
    const dripVar = 1.055 + (fbm3(ux * 3.8 + 4, uy * 3.8, uz * 3.8) - 0.5) * 0.032;
    const p = evaluateSweetPotatoPoint(ux, uy, uz, dripVar);
    pos.setXYZ(i, p.x, p.y, p.z);

    // Rich caramel-amber wax color gradient
    const topLight = THREE.MathUtils.clamp((uy + 0.6) * 0.72, 0, 1);
    const n = fbm3(ux * 3.2, uy * 3.2, uz * 3.2);
    tmp.copy(cDeepCaramel).lerp(cAmber, topLight * 0.7 + n * 0.3);
    if (uy > 0.35) {
      tmp.lerp(cLightHoney, (uy - 0.35) * 0.42);
    }
    colors[i * 3] = tmp.r;
    colors[i * 3 + 1] = tmp.g;
    colors[i * 3 + 2] = tmp.b;
  }

  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  recenterAbovePlate(geo);
  geo.computeVertexNormals();
  return geo;
}

function buildRoastedSweetPotatoGeometry(isHoneyCore: boolean): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(1, 64, 48);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const colors = new Float32Array(pos.count * 3);

  const cSkin = new THREE.Color('#BD5E43');
  const cSkinDeep = new THREE.Color('#8A3D2B');
  const cRoastChar = new THREE.Color('#5A281D');
  const cHoneyGolden = new THREE.Color('#F5BF60');
  const cHoneyBright = new THREE.Color('#FFE49E');

  const cCoreOuter = new THREE.Color('#E38B3A');
  const cCoreMid = new THREE.Color('#F7B955');
  const cCoreGlow = new THREE.Color('#FFE599');

  const tmp = new THREE.Color();

  for (let i = 0; i < pos.count; i++) {
    const ux = pos.getX(i);
    const uy = pos.getY(i);
    const uz = pos.getZ(i);

    const p = evaluateSweetPotatoPoint(ux, uy, uz, 1.0);
    pos.setXYZ(i, p.x, p.y, p.z);

    const n1 = fbm3(ux * 3.5 + 2.1, uy * 3.5, uz * 3.5);
    const n2 = fbm3(ux * 7.5 - 4.0, uy * 7.5 + 1.2, uz * 7.5);

    if (isHoneyCore) {
      // Exposed glossy honey-sweet soft potato core inside crispy shell
      const warmth = THREE.MathUtils.clamp((uy + 0.55) * 0.75, 0, 1);
      tmp.copy(cCoreOuter).lerp(cCoreMid, warmth * 0.65 + n1 * 0.35);
      tmp.lerp(cCoreGlow, Math.max(0, uy * 0.5 + n2 * 0.25));
    } else {
      // Authentic roasted sweet potato skin with subtle toasted spots & a delicious peek of golden roasted flesh!
      tmp.copy(cSkinDeep).lerp(cSkin, 0.35 + n1 * 0.65);

      // Subtle roasted caramel blisters near the ends & top
      const endRoast = THREE.MathUtils.smoothstep(Math.abs(ux), 0.65, 0.98) * 0.45;
      const charSpot = THREE.MathUtils.smoothstep(n2, 0.68, 0.86) * 0.42;
      tmp.lerp(cRoastChar, Math.min(0.65, endRoast + charSpot));

      // Delicious warm golden-honey split-skin peek on upper-front shoulder!
      const dx = (ux - 0.08) / 0.52;
      const dy = (uy - 0.58) / 0.36;
      const dz = (uz - 0.32) / 0.42;
      const splitDist = Math.sqrt(dx * dx + dy * dy + dz * dz) + (n1 - 0.5) * 0.28;
      if (splitDist < 0.88) {
        const peek = 1 - THREE.MathUtils.smoothstep(splitDist, 0.38, 0.88);
        const fleshColor = tmp.clone().copy(cHoneyGolden).lerp(cHoneyBright, Math.max(0, 1 - splitDist));
        tmp.lerp(fleshColor, peek * 0.92);
      }
    }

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
 * Purple Yam Cream (紫薯奶油):
 * Plump purple-yam mochi base swirling smoothly into a 6-flute whipped-cream crown with a cute curled tip!
 */
function buildPurpleYamCreamGeometry(): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(1, 68, 52);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const colors = new Float32Array(pos.count * 3);

  const cYamDeep = new THREE.Color('#8D69B8');
  const cYamSoft = new THREE.Color('#B796DC');
  const cLilacMist = new THREE.Color('#D8C3F0');
  const cCream = new THREE.Color('#FFF6EC');
  const tmp = new THREE.Color();

  for (let i = 0; i < pos.count; i++) {
    const ux = pos.getX(i);
    const uy = pos.getY(i);
    const uz = pos.getZ(i);

    const h = (uy + 1) * 0.5; // 0 bottom -> 1 top
    const theta = Math.atan2(uz, ux);

    // Chubby cupcake/mochi silhouette that tapers gently into a whipped swirl top
    const lowerBelly = Math.sin(Math.pow(h, 0.78) * Math.PI);
    const swirlEnvelope =
      h < 0.45
        ? 0.98 * Math.pow(lowerBelly, 0.65)
        : (1.0 - Math.pow((h - 0.45) / 0.55, 1.38)) * 0.92 + 0.04;

    // 6-lobe piped buttercream flutes twisting upward cleanly
    const twist = h * 4.4;
    const fluteWave = Math.cos(theta * 6 - twist);
    const fluteStrength = THREE.MathUtils.smoothstep(h, 0.24, 0.62) * (1 - THREE.MathUtils.smoothstep(h, 0.88, 1.0));
    const radial = Math.max(0.03, swirlEnvelope * (1.04 + fluteWave * 0.115 * fluteStrength));

    // Cute soft curled cream peak at top
    const tipBend = Math.pow(Math.max(0, h - 0.72) / 0.28, 2.0) * 0.22;

    const rHorizontal = Math.sqrt(ux * ux + uz * uz) || 1e-4;
    const dirX = ux / rHorizontal;
    const dirZ = uz / rHorizontal;

    let x = dirX * radial * 1.02 + tipBend;
    let y = (h - 0.46) * 1.62;
    let z = dirZ * radial * 1.02 + tipBend * 0.35;

    // Gentle flat resting base
    if (h < 0.14) {
      y = -0.74 + h * 0.5;
    }

    pos.setXYZ(i, x, y, z);

    // Two-tone purple yam & whipped vanilla cream marbling along the piped flutes!
    const creamRibbon = THREE.MathUtils.smoothstep(fluteWave, -0.1, 0.75) * THREE.MathUtils.smoothstep(h, 0.26, 0.58);
    const topCream = THREE.MathUtils.smoothstep(h, 0.62, 0.94);

    tmp.copy(cYamDeep).lerp(cYamSoft, THREE.MathUtils.smoothstep(h, 0.05, 0.5));
    tmp.lerp(cLilacMist, THREE.MathUtils.smoothstep(h, 0.42, 0.75) * 0.55);
    tmp.lerp(cCream, Math.min(1, creamRibbon * 0.82 + topCream * 0.76));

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
 * Peach Jelly (蜜桃果冻):
 * Plump juicy heart-cleft white peach silhouette with rosy-pink gradient blush!
 */
function buildPeachJellyGeometry(): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(1, 64, 48);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const colors = new Float32Array(pos.count * 3);

  const cMilkyBase = new THREE.Color('#FFF2EA');
  const cPeachMid = new THREE.Color('#FBC1BD');
  const cPeachBlush = new THREE.Color('#F28B94');
  const cPeachTip = new THREE.Color('#EB707E');
  const tmp = new THREE.Color();

  for (let i = 0; i < pos.count; i++) {
    const ux = pos.getX(i);
    const uy = pos.getY(i);
    const uz = pos.getZ(i);

    const h = (uy + 1) * 0.5; // 0 bottom -> 1 top

    // Cute chubby peach profile: broad plush cheeks, subtly pointed adorable crown tip
    const tipPinch = Math.pow(Math.max(0, h - 0.58) / 0.42, 1.85);
    const tipLift = tipPinch * 0.26;
    const widthProfile = 1.06 - tipPinch * 0.22 + Math.sin(h * Math.PI) * 0.08;

    // Signature soft peach cleft running smoothly along the front (+Z) center seam
    const frontMask = THREE.MathUtils.smoothstep(uz, -0.1, 0.85);
    const seamGauss = Math.exp(-(ux * ux) / 0.055);
    const heightMask = Math.sin(Math.pow(h, 0.85) * Math.PI);
    const cleftDepth = 0.145 * seamGauss * frontMask * heightMask;

    // Subtle twin-cheek fullness on either side of the cleft
    const cheekFullness = 0.055 * Math.exp(-Math.pow(Math.abs(ux) - 0.45, 2) / 0.14) * heightMask;

    let x = ux * (1.06 * widthProfile + cheekFullness);
    let y = uy * 0.94 + tipLift;
    let z = uz * (0.98 * widthProfile) - cleftDepth;

    // Soft flat belly so the jelly sits cutely and stably on the dish
    if (y < -0.78) {
      y = -0.78 + (y + 0.78) * 0.28;
    }

    pos.setXYZ(i, x, y, z);

    // Iconic Japanese white-peach jelly gradient: milky ivory bottom -> translucent rose blush top!
    const blushT = THREE.MathUtils.smoothstep(h, 0.18, 0.86);
    const tipT = THREE.MathUtils.smoothstep(h, 0.7, 1.0);
    const cleftBlush = seamGauss * frontMask * 0.22;

    tmp.copy(cMilkyBase).lerp(cPeachMid, blushT * 0.82);
    tmp.lerp(cPeachBlush, Math.min(1, THREE.MathUtils.smoothstep(h, 0.45, 0.95) * 0.78 + cleftBlush));
    tmp.lerp(cPeachTip, tipT * 0.55);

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
 * Aligns every toy cleanly so its resting base sits right on y = 0 (the ceramic plate top).
 */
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
 * Generates subtle procedural micro-surface bump/roughness textures so toys feel rich & tactile,
 * never flat plastic.
 */
export function createMicroSurfaceTextures(toyId: ToyId): {
  bumpMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
} {
  const size = 512;
  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d')!;

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rCtx = roughCanvas.getContext('2d')!;

  if (toyId === 'roasted-sweet-potato') {
    // Organic sweet-potato skin micro-pores & toasted matte-to-honey roughness
    bCtx.fillStyle = '#808080';
    bCtx.fillRect(0, 0, size, size);
    rCtx.fillStyle = '#B8B8B8';
    rCtx.fillRect(0, 0, size, size);

    // Fine organic skin grain
    for (let i = 0; i < 3200; i++) {
      const x = Math.random() * size;
      const y = Math.random() * size;
      const r = 0.8 + Math.random() * 2.4;
      const shade = Math.random() > 0.5 ? 148 : 108;
      bCtx.fillStyle = `rgba(${shade},${shade},${shade},0.22)`;
      bCtx.beginPath();
      bCtx.arc(x, y, r, 0, Math.PI * 2);
      bCtx.fill();
    }

    // Authentic subtle horizontal root lenticel marks
    for (let i = 0; i < 140; i++) {
      const x = Math.random() * size;
      const y = Math.random() * size;
      const w = 6 + Math.random() * 14;
      bCtx.strokeStyle = 'rgba(65,65,65,0.34)';
      bCtx.lineWidth = 1.1;
      bCtx.beginPath();
      bCtx.moveTo(x, y);
      bCtx.lineTo(x + w, y + (Math.random() - 0.5) * 2);
      bCtx.stroke();
    }

    // Soft glossy honey patches in roughness map
    for (let i = 0; i < 45; i++) {
      const x = Math.random() * size;
      const y = Math.random() * size;
      const rad = 16 + Math.random() * 34;
      const g = rCtx.createRadialGradient(x, y, 2, x, y, rad);
      g.addColorStop(0, 'rgba(95,95,95,0.45)');
      g.addColorStop(1, 'rgba(184,184,184,0)');
      rCtx.fillStyle = g;
      rCtx.beginPath();
      rCtx.arc(x, y, rad, 0, Math.PI * 2);
      rCtx.fill();
    }
  } else if (toyId === 'crispy-sweet-potato') {
    // Moist dewy soft-core bump + smooth glossy roughness
    bCtx.fillStyle = '#808080';
    bCtx.fillRect(0, 0, size, size);
    rCtx.fillStyle = '#565656';
    rCtx.fillRect(0, 0, size, size);

    for (let i = 0; i < 1600; i++) {
      const x = Math.random() * size;
      const y = Math.random() * size;
      const rad = 1.5 + Math.random() * 4.5;
      const v = Math.random() > 0.5 ? 142 : 114;
      bCtx.fillStyle = `rgba(${v},${v},${v},0.16)`;
      bCtx.beginPath();
      bCtx.arc(x, y, rad, 0, Math.PI * 2);
      bCtx.fill();
    }
  } else if (toyId === 'purple-yam-cream') {
    // Silky whipped-cream piping striations & velvety micro-sheen
    bCtx.fillStyle = '#808080';
    bCtx.fillRect(0, 0, size, size);
    rCtx.fillStyle = '#8A8A8A';
    rCtx.fillRect(0, 0, size, size);

    for (let y = 0; y < size; y += 3) {
      const v = 122 + Math.sin(y * 0.25) * 14;
      bCtx.strokeStyle = `rgba(${v},${v},${v},0.28)`;
      bCtx.lineWidth = 1.5;
      bCtx.beginPath();
      bCtx.moveTo(0, y);
      bCtx.lineTo(size, y + 24);
      bCtx.stroke();
    }
    for (let i = 0; i < 1200; i++) {
      const x = Math.random() * size;
      const y = Math.random() * size;
      bCtx.fillStyle = 'rgba(145,145,145,0.12)';
      bCtx.fillRect(x, y, 2, 2);
    }
  } else {
    // Peach Jelly: ultra-glossy glassy smooth skin with tiny delicate dewdrops
    bCtx.fillStyle = '#808080';
    bCtx.fillRect(0, 0, size, size);
    rCtx.fillStyle = '#242424';
    rCtx.fillRect(0, 0, size, size);

    for (let i = 0; i < 65; i++) {
      const x = Math.random() * size;
      const y = Math.random() * size;
      const rad = 2 + Math.random() * 5;
      const g = bCtx.createRadialGradient(x, y, 0.3, x, y, rad);
      g.addColorStop(0, 'rgba(210,210,210,0.45)');
      g.addColorStop(1, 'rgba(128,128,128,0)');
      bCtx.fillStyle = g;
      bCtx.beginPath();
      bCtx.arc(x, y, rad, 0, Math.PI * 2);
      bCtx.fill();
    }
  }

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(2, 2);

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.repeat.set(2, 2);

  return { bumpMap, roughnessMap };
}
