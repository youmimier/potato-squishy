import * as THREE from 'three';
import type { ToyId } from '../types/toy';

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
 * Intact organic sweet-potato evaluator (used for Crispy Caramel Sweet Potato core & shell).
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
  const taperBase = Math.max(0.015, 1 - Math.pow(absX, 2.05) * (ux > 0 ? 0.9 : 0.84));
  const taper = Math.pow(taperBase, 0.54) * (1.03 - ux * 0.08);

  const tipPinch = THREE.MathUtils.smoothstep(absX, 0.88, 1.0);
  const tipRadiusScale = 1 - tipPinch * (ux > 0 ? 0.4 : 0.28);

  const bendY = (ux * ux - 0.34) * 0.16 + Math.sin(ux * 2.3 + 0.4) * 0.038;
  const bendZ = Math.sin(ux * 2.7 - 0.3) * 0.08;

  const lump = (fbm3(ux * 2.2 + 0.7, uy * 2.2 - 1.1, uz * 2.2 + 2.3) - 0.5) * 0.17;
  const rootGroove =
    Math.sin(theta * 6 + ux * 1.1 + fbm3(ux * 3, uy * 3, uz * 3) * 2.2) *
    0.028 *
    (1 - absX * 0.65);

  let x = ux * 1.28 * sideAsym;
  let y = uy * 0.58 * taper * tipRadiusScale + bendY;
  let z = uz * 0.63 * taper * tipRadiusScale + bendZ;

  if (y < -0.38) {
    y = -0.38 + (y + 0.38) * 0.32;
  }

  const radial = (1 + lump + rootGroove) * scaleOffset;
  x *= (1 + lump * 0.2) * scaleOffset;
  y *= radial;
  z *= radial;

  return new THREE.Vector3(x, y, z);
}

/**
 * Merges multiple indexed BufferGeometries (matching position, normal, uv, color) into one BufferGeometry.
 */
function mergeBufferGeometries(geos: THREE.BufferGeometry[]): THREE.BufferGeometry {
  let totalVerts = 0;
  let totalIndices = 0;
  for (const g of geos) {
    totalVerts += g.attributes.position.count;
    totalIndices += g.index ? g.index.count : g.attributes.position.count;
  }

  const positions = new Float32Array(totalVerts * 3);
  const normals = new Float32Array(totalVerts * 3);
  const uvs = new Float32Array(totalVerts * 2);
  const colors = new Float32Array(totalVerts * 3);
  const indices = new Uint32Array(totalIndices);

  let vOff = 0;
  let iOff = 0;

  for (const g of geos) {
    const pos = g.attributes.position as THREE.BufferAttribute;
    const norm = g.attributes.normal as THREE.BufferAttribute;
    const uv = g.attributes.uv as THREE.BufferAttribute;
    const col = g.attributes.color as THREE.BufferAttribute;

    positions.set(pos.array as Float32Array, vOff * 3);
    normals.set(norm.array as Float32Array, vOff * 3);
    uvs.set(uv.array as Float32Array, vOff * 2);
    colors.set(col.array as Float32Array, vOff * 3);

    if (g.index) {
      const idxArr = g.index.array;
      for (let i = 0; i < idxArr.length; i++) {
        indices[iOff + i] = idxArr[i] + vOff;
      }
      iOff += idxArr.length;
    } else {
      for (let i = 0; i < pos.count; i++) {
        indices[iOff + i] = vOff + i;
      }
      iOff += pos.count;
    }

    vOff += pos.count;
    g.dispose();
  }

  const merged = new THREE.BufferGeometry();
  merged.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  merged.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
  merged.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  merged.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  merged.setIndex(new THREE.BufferAttribute(indices, 1));
  return merged;
}

/**
 * 1:1 Reference-Matched V-Split Broken Steaming Roasted Sweet Potato!
 *
 * Sculpted as two plump roasted halves joined at the bottom hinge and broken open into a V-cleft:
 * - Left half & right half tilted gently outward (~24° each) and slightly turned toward camera
 * - Outer skin: plump dark-burgundy charred wrinkled sweet-potato body tapering to organic ends
 * - Broken inner cross-section: craggy, fibrous, torn baked golden-amber sweet potato flesh!
 * - Uses Split-Atlas UVs: u in [0.02, 0.48] = roasted purple glazed skin, u in [0.52, 0.98] = craggy honey flesh!
 */
function buildBrokenSplitSweetPotatoGeometry(): THREE.BufferGeometry {
  const buildHalf = (side: -1 | 1): THREE.BufferGeometry => {
    // Each half uses a high-density 56x40 sphere -> ~2,300 verts per half (~4,600 total)
    const geo = new THREE.SphereGeometry(1, 56, 40);
    const pos = geo.attributes.position as THREE.BufferAttribute;
    const uvAttr = geo.attributes.uv as THREE.BufferAttribute;
    const colors = new Float32Array(pos.count * 3);

    const seedOffset = side === -1 ? 0.0 : 17.3;

    for (let i = 0; i < pos.count; i++) {
      const ux = pos.getX(i);
      const uy = pos.getY(i);
      const uz = pos.getZ(i);

      // For side = -1 (left half): cut face is at ux > 0 (right side of left half), outer body extends to ux < 0
      // For side = +1 (right half): cut face is at ux < 0 (left side of right half), outer body extends to ux > 0
      const towardCut = side === -1 ? ux : -ux; // +1 at center of broken flesh face, -1 at outer tapered potato tip
      const radial2D = Math.sqrt(uy * uy + uz * uz);
      const theta = Math.atan2(uy, uz);

      // Outer body plump cylindrical-tapered silhouette
      const outerT = Math.max(0, -towardCut); // 0 at break rim -> 1 at outer root tip
      const bodyTaper = Math.pow(Math.max(0.04, 1 - Math.pow(outerT, 2.3) * 0.88), 0.46);

      // Natural organic potato cross-section lumpiness + oven-shrinkage wrinkles
      const lump =
        (fbm3(ux * 2.5 + seedOffset, uy * 2.5, uz * 2.5) - 0.5) * 0.14 +
        Math.sin(theta * 5 + ux * 1.6 + seedOffset) * 0.025;
      const crossR = 0.56 * bodyTaper * (1 + lump);

      let lx: number;
      let ly = uy * crossR * 0.98;
      let lz = uz * crossR * 1.04;

      // Determine whether this vertex lies on the craggy broken golden flesh face vs the charred outer skin!
      const isFlesh = towardCut > 0.04;

      if (isFlesh) {
        // Compress the hemisphere into a thick, craggy, torn baked sweet-potato cross-section!
        // Multi-octave rocky/fibrous tear displacement (just like real hand-broken hot yam chunks!)
        const cragLarge = (fbm3(uy * 3.4 + seedOffset, uz * 3.4 + 4.1, 1.2) - 0.45) * 0.22;
        const cragMed = (fbm3(uy * 7.8 - 2.3, uz * 7.8 + seedOffset, 3.7) - 0.5) * 0.1;
        const cragFine = (fbm3(uy * 15.0, uz * 15.0, seedOffset) - 0.5) * 0.04;
        // Center of broken face bulges slightly outward in ragged torn chunks
        const faceMask = THREE.MathUtils.smoothstep(towardCut, 0.04, 0.35);
        const rimShelf = Math.pow(Math.max(0, 1 - radial2D), 0.7) * 0.09;

        const cutDepth = (rimShelf + (cragLarge + cragMed + cragFine) * faceMask) * (side === -1 ? 1 : -1);
        lx = cutDepth;

        // Slight jagged tear along the rim edge so the border between skin and flesh looks torn, NOT a CAD circle!
        const rimJag = (fbm3(theta * 3.2 + seedOffset, 2.1, 5.4) - 0.5) * 0.045 * (1 - faceMask);
        ly *= 1 + rimJag;
        lz *= 1 + rimJag;

        // Map broken flesh cleanly to RIGHT half of 1024x1024 PBR Atlas: u in [0.54, 0.96], v in [0.06, 0.94]
        const fu = 0.75 + (uz * 0.21);
        const fv = 0.5 + (uy * 0.44);
        uvAttr.setXY(i, THREE.MathUtils.clamp(fu, 0.525, 0.975), THREE.MathUtils.clamp(fv, 0.03, 0.97));
      } else {
        // Outer roasted sweet potato body extending away from the V-break
        const bodyLen = 1.02;
        const bodyAxial = -outerT * bodyLen * (side === -1 ? 1 : -1);
        // Subtle oven-baked skin wrinkles
        const skinWrinkle = (fbm3(outerT * 8.5 + seedOffset, theta * 2.2, 1.5) - 0.5) * 0.028;
        lx = bodyAxial;
        ly *= 1 + skinWrinkle;
        lz *= 1 + skinWrinkle;

        // Map outer skin cleanly to LEFT half of 1024x1024 PBR Atlas: u in [0.03, 0.47], v in [0, 1]
        // u = 0.47 right at the charred torn rim edge -> u = 0.03 at the outer tapered end!
        const su = THREE.MathUtils.lerp(0.47, 0.03, outerT);
        const sv = (theta / (Math.PI * 2) + 1) % 1;
        uvAttr.setXY(i, su, sv);
      }

      pos.setXYZ(i, lx, ly, lz);
      colors[i * 3] = 1;
      colors[i * 3 + 1] = 1;
      colors[i * 3 + 2] = 1;
    }

    uvAttr.needsUpdate = true;
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    // Pose each half exactly like the reference photo:
    // Tilted open into a generous V-cleft, resting cleanly at the bottom hinge, angled slightly toward camera!
    const mat = new THREE.Matrix4();
    const rot = new THREE.Euler(
      side === -1 ? 0.1 : 0.14,
      side === -1 ? 0.34 : -0.38,
      side === -1 ? 0.34 : -0.38,
      'YXZ',
    );
    const offset = new THREE.Vector3(
      side === -1 ? -0.19 : 0.2,
      side === -1 ? 0.04 : 0.0,
      side === -1 ? 0.02 : -0.02,
    );
    mat.compose(offset, new THREE.Quaternion().setFromEuler(rot), new THREE.Vector3(0.92, 0.92, 0.92));
    geo.applyMatrix4(mat);
    geo.computeVertexNormals();
    return geo;
  };

  const leftHalf = buildHalf(-1);
  const rightHalf = buildHalf(1);
  const merged = mergeBufferGeometries([leftHalf, rightHalf]);

  recenterAbovePlate(merged);
  merged.computeVertexNormals();
  return merged;
}

export function createToyGeometry(toyId: ToyId): THREE.BufferGeometry {
  if (toyId === 'roasted-sweet-potato') {
    return buildBrokenSplitSweetPotatoGeometry();
  }
  if (toyId === 'crispy-sweet-potato') {
    return buildIntactSweetPotatoMesh();
  }
  if (toyId === 'purple-yam-cream') {
    return buildPurpleYamMontBlancGeometry();
  }
  return buildRealPeachJellyGeometry();
}

export function createCrispyShellGeometry(): THREE.BufferGeometry {
  // Orient sphere poles along X (natural tapered root ends) to eliminate top-belly pole pinching!
  const geo = new THREE.SphereGeometry(1, 72, 48);
  geo.rotateZ(Math.PI / 2);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const colors = new Float32Array(pos.count * 3);

  for (let i = 0; i < pos.count; i++) {
    const ux = pos.getX(i);
    const uy = pos.getY(i);
    const uz = pos.getZ(i);

    const dripPool = uy < -0.2 ? 0.025 * (-uy - 0.2) : 0;
    const glazeVar = 1.072 + dripPool + (fbm3(ux * 4.5 + 4, uy * 4.5, uz * 4.5) - 0.5) * 0.022;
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

function buildIntactSweetPotatoMesh(): THREE.BufferGeometry {
  // Orient sphere poles along X (natural tapered root ends) for completely smooth top-belly topology!
  const geo = new THREE.SphereGeometry(1, 80, 52);
  geo.rotateZ(Math.PI / 2);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const uvAttr = geo.attributes.uv as THREE.BufferAttribute;
  const colors = new Float32Array(pos.count * 3);

  for (let i = 0; i < pos.count; i++) {
    const ux = pos.getX(i);
    const uy = pos.getY(i);
    const uz = pos.getZ(i);

    const p = evaluateSweetPotatoPoint(ux, uy, uz, 0.985);
    pos.setXYZ(i, p.x, p.y, p.z);

    const uAxial = THREE.MathUtils.clamp((ux + 1) * 0.5, 0.002, 0.998);
    const vWrap = (Math.atan2(uy, uz) / (Math.PI * 2) + 1) % 1;
    uvAttr.setXY(i, uAxial, vWrap);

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

    const tipDrift = Math.pow(Math.max(0, h - 0.74) / 0.26, 2.1) * 0.16;
    const rHoriz = Math.sqrt(ux * ux + uz * uz) || 1e-4;

    const x = (ux / rHoriz) * radial * 0.84 + tipDrift * 0.85;
    let y = (h - 0.46) * 1.32;
    const z = (uz / rHoriz) * radial * 0.84 + tipDrift * 0.25;

    if (h < 0.14) y = -0.6 + h * 0.38;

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
  const geo = new THREE.SphereGeometry(1, 72, 52);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const colors = new Float32Array(pos.count * 3);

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
    const tipLift = tipPinch * 0.17;
    const organicAsym = (fbm3(ux * 2.5 + 3, uy * 2.5, uz * 2.5) - 0.5) * 0.04;
    const widthProfile = 1.02 - tipPinch * 0.19 + Math.sin(h * Math.PI) * 0.065 + organicAsym;

    const frontMask = THREE.MathUtils.smoothstep(uz, -0.05, 0.85);
    const seamGauss = Math.exp(-(ux * ux) / 0.048);
    const heightMask = Math.sin(Math.pow(h, 0.85) * Math.PI);
    const cleftDepth = 0.115 * seamGauss * frontMask * heightMask;

    const cheekFull = 0.042 * Math.exp(-Math.pow(Math.abs(ux) - 0.44, 2) / 0.14) * heightMask;

    const x = ux * (0.86 * widthProfile + cheekFull);
    let y = uy * 0.77 + tipLift;
    const z = uz * (0.82 * widthProfile) - cleftDepth;

    if (y < -0.64) y = -0.64 + (y + 0.64) * 0.25;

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
  // Lift 0.015 above y=0 so the resting underside never clips into parchment paper or plate!
  geo.translate(-cx, -minY + 0.015, -cz);
  geo.computeBoundingBox();
  geo.computeBoundingSphere();
}

function heightCanvasToNormalTexture(
  heightCanvas: HTMLCanvasElement,
  strength = 3.6,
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
    const cx = Math.max(0, Math.min(w - 1, x));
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
  tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}

export interface PhotorealTextureSet {
  map: THREE.CanvasTexture | null;
  normalMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
}

export function createMicroSurfaceTextures(toyId: ToyId): PhotorealTextureSet {
  if (toyId === 'roasted-sweet-potato') {
    return buildSplitAtlasRoastedSweetPotatoTextures();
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
 * 1:1 Reference-Matched Split-Atlas 1024x1024 PBR Texture Suite for the V-Split Roasted Sweet Potato:
 * - LEFT HALF (x in [0, 512]): Charred purple-burgundy wrinkled sweet-potato skin with mirror-wet
 *   caramelized honey glaze streaks & blackened roast edges right along the break rim (x -> 512)!
 * - RIGHT HALF (x in [512, 1024]): Craggy, fibrous, glistening golden-amber baked sweet-potato flesh
 *   (bright yellow-gold outer rim -> deep caramelized marmalade-orange wet crags in the heart!).
 */
function buildSplitAtlasRoastedSweetPotatoTextures(): PhotorealTextureSet {
  const size = 1024;
  const half = 512;
  const rng = mulberry32(20261502);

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

  // =========================================================================
  // LEFT HALF (0..512): CHARRED PURPLE-BURGUNDY ROASTED SWEET POTATO SKIN
  // =========================================================================
  const skinBase = aCtx.createLinearGradient(0, 0, half, 0);
  skinBase.addColorStop(0.0, '#3C2023');
  skinBase.addColorStop(0.35, '#592B30');
  skinBase.addColorStop(0.74, '#632F2D');
  skinBase.addColorStop(0.92, '#341612'); // Charred dark edge approaching the break rim!
  skinBase.addColorStop(1.0, '#1B0B08');
  aCtx.fillStyle = skinBase;
  aCtx.fillRect(0, 0, half, size);

  hCtx.fillStyle = '#808080';
  hCtx.fillRect(0, 0, half, size);
  // Dry papery dusty roasted skin base roughness (~0.88)
  rCtx.fillStyle = '#E0E0E0';
  rCtx.fillRect(0, 0, half, size);

  // Subtle dusty pale-lavender/taupe oven-baked skin mottling (exact match to photo's weathered purple skin!)
  for (let i = 0; i < 280; i++) {
    const x = rng() * (half - 20);
    const y = rng() * size;
    const rad = 18 + rng() * 68;
    const g = aCtx.createRadialGradient(x, y, 2, x, y, rad);
    const p = rng();
    if (p < 0.4) {
      g.addColorStop(0, 'rgba(138, 96, 98, 0.24)'); // Dusty matte mauve-purple bloom
      g.addColorStop(1, 'rgba(138, 96, 98, 0)');
    } else if (p < 0.75) {
      g.addColorStop(0, 'rgba(42, 16, 18, 0.36)'); // Deep burgundy shadow
      g.addColorStop(1, 'rgba(42, 16, 18, 0)');
    } else {
      g.addColorStop(0, 'rgba(128, 58, 28, 0.3)'); // Roasted russet caramel
      g.addColorStop(1, 'rgba(128, 58, 28, 0)');
    }
    aCtx.fillStyle = g;
    aCtx.beginPath();
    aCtx.arc(x, y, rad, 0, Math.PI * 2);
    aCtx.fill();
  }

  // Deep longitudinal papery skin shrinkage creases
  for (let i = 0; i < 420; i++) {
    const x0 = rng() * (half - 40);
    const y = rng() * size;
    const len = 40 + rng() * 140;
    const dark = rng() > 0.35;
    aCtx.strokeStyle = dark
      ? `rgba(28, 12, 14, ${0.2 + rng() * 0.26})`
      : `rgba(155, 112, 108, ${0.12 + rng() * 0.14})`;
    aCtx.lineWidth = 0.8 + rng() * 2.0;
    aCtx.beginPath();
    aCtx.moveTo(x0, y);
    aCtx.lineTo(Math.min(half - 2, x0 + len), y + (rng() - 0.5) * 14);
    aCtx.stroke();

    hCtx.strokeStyle = dark ? 'rgba(32,32,32,0.45)' : 'rgba(220,220,220,0.32)';
    hCtx.lineWidth = 1.4 + rng() * 2.2;
    hCtx.beginPath();
    hCtx.moveTo(x0, y);
    hCtx.lineTo(Math.min(half - 2, x0 + len), y + (rng() - 0.5) * 14);
    hCtx.stroke();
  }

  // Authentic horizontal root lenticels & sunken root eyes
  for (let i = 0; i < 240; i++) {
    const x = 18 + rng() * (half - 42);
    const y = rng() * size;
    const hLen = 6 + rng() * 16;
    aCtx.strokeStyle = 'rgba(24, 10, 10, 0.45)';
    aCtx.lineWidth = 1.2;
    aCtx.beginPath();
    aCtx.moveTo(x, y);
    aCtx.lineTo(x + (rng() - 0.5) * 2, y + hLen);
    aCtx.stroke();

    hCtx.strokeStyle = 'rgba(22, 22, 22, 0.55)';
    hCtx.lineWidth = 1.7;
    hCtx.beginPath();
    hCtx.moveTo(x, y);
    hCtx.lineTo(x, y + hLen);
    hCtx.stroke();
  }

  // Heavy charred black-caramelized patches near the broken rim (exact match to photo's burnt-glazed rim!)
  for (let i = 0; i < 38; i++) {
    const x = half * 0.56 + rng() * (half * 0.42);
    const y = rng() * size;
    const rx = 20 + rng() * 62;
    const ry = 28 + rng() * 88;
    const cg = aCtx.createRadialGradient(x, y, 2, x, y, ry);
    cg.addColorStop(0, 'rgba(18, 7, 5, 0.85)');
    cg.addColorStop(0.6, 'rgba(58, 22, 10, 0.48)');
    cg.addColorStop(1, 'rgba(58, 22, 10, 0)');
    aCtx.save();
    aCtx.translate(x, y);
    aCtx.scale(rx / ry, 1);
    aCtx.fillStyle = cg;
    aCtx.beginPath();
    aCtx.arc(0, 0, ry, 0, Math.PI * 2);
    aCtx.fill();
    aCtx.restore();
  }

  // MIRROR-WET CARAMELIZED HONEY GLAZE SHEETS & DRIP RIVULETS ON SKIN (Photo's signature bright wet reflections!)
  for (let i = 0; i < 18; i++) {
    const x = half * 0.52 + rng() * (half * 0.44);
    const y = rng() * size;
    const rx = 24 + rng() * 58;
    const ry = 36 + rng() * 115;

    // Rich dark-amber sticky caramel glaze tint over skin
    const gg = aCtx.createRadialGradient(x, y, 4, x, y, ry);
    gg.addColorStop(0, 'rgba(135, 58, 10, 0.72)');
    gg.addColorStop(0.65, 'rgba(84, 32, 6, 0.48)');
    gg.addColorStop(1, 'rgba(84, 32, 6, 0)');
    aCtx.save();
    aCtx.translate(x, y);
    aCtx.scale(rx / ry, 1);
    aCtx.fillStyle = gg;
    aCtx.beginPath();
    aCtx.arc(0, 0, ry, 0, Math.PI * 2);
    aCtx.fill();
    aCtx.restore();

    // ULTRA-GLOSSY WET ROUGHNESS (#0A0A0A -> roughness ~0.04!) so window light shines brightly off the syrup!
    const rg = rCtx.createRadialGradient(x, y, 4, x, y, ry);
    rg.addColorStop(0, 'rgba(10, 10, 10, 0.98)');
    rg.addColorStop(0.75, 'rgba(22, 22, 22, 0.9)');
    rg.addColorStop(1, 'rgba(224, 224, 224, 0)');
    rCtx.save();
    rCtx.translate(x, y);
    rCtx.scale(rx / ry, 1);
    rCtx.fillStyle = rg;
    rCtx.beginPath();
    rCtx.arc(0, 0, ry, 0, Math.PI * 2);
    rCtx.fill();
    rCtx.restore();

    // Vertical caramel drip rivulet running straight down the potato flank
    const dripLen = 110 + rng() * 190;
    aCtx.strokeStyle = 'rgba(116, 44, 6, 0.76)';
    aCtx.lineWidth = 4 + rng() * 6;
    aCtx.lineCap = 'round';
    aCtx.beginPath();
    aCtx.moveTo(x, y);
    aCtx.lineTo(x - 10 + rng() * 20, Math.min(size - 4, y + dripLen));
    aCtx.stroke();

    rCtx.strokeStyle = 'rgba(12, 12, 12, 0.95)';
    rCtx.lineWidth = 8 + rng() * 6;
    rCtx.lineCap = 'round';
    rCtx.beginPath();
    rCtx.moveTo(x, y);
    rCtx.lineTo(x - 10 + rng() * 20, Math.min(size - 4, y + dripLen));
    rCtx.stroke();
  }

  // =========================================================================
  // RIGHT HALF (512..1024): CRAGGY GLISTENING GOLDEN-AMBER BROKEN SWEET POTATO FLESH!
  // =========================================================================
  const fCx = half + half * 0.5;
  const fCy = size * 0.5;

  // Radial baked-flesh gradient: outer golden-yellow ring -> deep glowing honey-orange marmalade center!
  const fleshBase = aCtx.createRadialGradient(fCx, fCy, 35, fCx, fCy, half * 0.54);
  fleshBase.addColorStop(0.0, '#D46E0B'); // Deep honey-soaked translucent amber center
  fleshBase.addColorStop(0.42, '#EE9B1C'); // Lush rich roasted golden-orange meat
  fleshBase.addColorStop(0.76, '#F7C63E'); // Bright creamy-golden outer flesh ring (exact match to photo!)
  fleshBase.addColorStop(0.94, '#D9861A'); // Slightly caramelized edge right inside the thin skin
  fleshBase.addColorStop(1.0, '#5A220D'); // Thin skin rim line
  aCtx.fillStyle = fleshBase;
  aCtx.fillRect(half, 0, half, size);

  hCtx.fillStyle = '#808080';
  hCtx.fillRect(half, 0, half, size);
  // Moist glistening honey-flesh base roughness (~0.24)
  rCtx.fillStyle = '#3C3C3C';
  rCtx.fillRect(half, 0, half, size);

  // Torn chunky yam meat facets & deep amber crevices (creates the 1:1 rough hand-broken texture!)
  for (let i = 0; i < 420; i++) {
    const x = half + 12 + rng() * (half - 24);
    const y = 12 + rng() * (size - 24);
    const rx = 10 + rng() * 44;
    const ry = 8 + rng() * 36;
    const angle = rng() * Math.PI;
    const pick = rng();

    aCtx.save();
    aCtx.translate(x, y);
    aCtx.rotate(angle);
    const g = aCtx.createRadialGradient(0, 0, 1, 0, 0, rx);
    if (pick < 0.36) {
      // Deep translucent caramelized honey crevice
      g.addColorStop(0, 'rgba(176, 78, 6, 0.55)');
      g.addColorStop(1, 'rgba(176, 78, 6, 0)');
    } else if (pick < 0.72) {
      // Bright luminous moist yellow-gold flesh chunk
      g.addColorStop(0, 'rgba(255, 224, 96, 0.45)');
      g.addColorStop(1, 'rgba(255, 224, 96, 0)');
    } else {
      // Rich roasted amber-orange fiber lump
      g.addColorStop(0, 'rgba(232, 134, 18, 0.46)');
      g.addColorStop(1, 'rgba(232, 134, 18, 0)');
    }
    aCtx.scale(1, ry / rx);
    aCtx.fillStyle = g;
    aCtx.beginPath();
    aCtx.arc(0, 0, rx, 0, Math.PI * 2);
    aCtx.fill();
    aCtx.restore();

    // Matching bold torn-chunk height variation so Sobel normalMap makes every chunk catch specular light!
    hCtx.save();
    hCtx.translate(x, y);
    hCtx.rotate(angle);
    const hg = hCtx.createRadialGradient(0, 0, 1, 0, 0, rx * 0.9);
    if (pick < 0.38) {
      hg.addColorStop(0, 'rgba(28, 28, 28, 0.62)'); // Deep torn valley
    } else {
      hg.addColorStop(0, 'rgba(235, 235, 235, 0.56)'); // Protruding soft yam chunk
    }
    hg.addColorStop(1, 'rgba(128, 128, 128, 0)');
    hCtx.scale(1, ry / rx);
    hCtx.fillStyle = hg;
    hCtx.beginPath();
    hCtx.arc(0, 0, rx * 0.9, 0, Math.PI * 2);
    hCtx.fill();
    hCtx.restore();
  }

  // Fine fibrous baked yam strands & moist wet honey sheen pockets
  for (let i = 0; i < 650; i++) {
    const x = half + 10 + rng() * (half - 20);
    const y = 10 + rng() * (size - 20);
    const len = 14 + rng() * 52;
    const ang = (rng() - 0.5) * 1.4;
    aCtx.strokeStyle =
      rng() > 0.45 ? 'rgba(255, 234, 138, 0.28)' : 'rgba(172, 72, 8, 0.28)';
    aCtx.lineWidth = 0.8 + rng() * 1.8;
    aCtx.beginPath();
    aCtx.moveTo(x, y);
    aCtx.lineTo(Math.min(size - 2, Math.max(half + 2, x + Math.cos(ang) * len)), y + Math.sin(ang) * len);
    aCtx.stroke();

    hCtx.strokeStyle = rng() > 0.5 ? 'rgba(210,210,210,0.34)' : 'rgba(55,55,55,0.34)';
    hCtx.lineWidth = 1.4;
    hCtx.beginPath();
    hCtx.moveTo(x, y);
    hCtx.lineTo(Math.min(size - 2, Math.max(half + 2, x + Math.cos(ang) * len)), y + Math.sin(ang) * len);
    hCtx.stroke();
  }

  // Ultra-wet glossy honey syrup pools glistening across the broken flesh!
  for (let i = 0; i < 85; i++) {
    const x = half + 24 + rng() * (half - 48);
    const y = 24 + rng() * (size - 48);
    const rad = 14 + rng() * 42;
    const rg = rCtx.createRadialGradient(x, y, 2, x, y, rad);
    rg.addColorStop(0, 'rgba(12, 12, 12, 0.88)');
    rg.addColorStop(1, 'rgba(60, 60, 60, 0)');
    rCtx.fillStyle = rg;
    rCtx.beginPath();
    rCtx.arc(x, y, rad, 0, Math.PI * 2);
    rCtx.fill();
  }

  const map = new THREE.CanvasTexture(albedoCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.ClampToEdgeWrapping;
  map.wrapT = THREE.ClampToEdgeWrapping;
  map.anisotropy = 8;

  const normalMap = heightCanvasToNormalTexture(heightCanvas, 4.0);
  normalMap.anisotropy = 8;

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.wrapS = THREE.ClampToEdgeWrapping;
  roughnessMap.wrapT = THREE.ClampToEdgeWrapping;
  roughnessMap.anisotropy = 8;

  return { map, normalMap, roughnessMap };
}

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
  rCtx.fillStyle = '#565656';
  rCtx.fillRect(0, 0, size, size);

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
  rCtx.fillStyle = '#1E1E1E';
  rCtx.fillRect(0, 0, size, size);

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
