import * as THREE from 'three';

/**
 * Generates a 1:1 reference-matched 3D soft square heat-sealed OPP/PVC plastic pouch:
 * - Rounded square outer silhouette (matches the exact rounded-corner pouch in the user's photo!)
 * - Top & bottom high-density flexible film sheets welded along a clean double-seam heat-seal border
 * - Loose air-pillow slack draping diagonally over the roasted sweet potato with realistic diagonal fold creases
 * - Subtle asymmetric corner wave & curl so it looks genuinely physical, never a rigid card!
 */
export function createPlasticPouchGeometry(halfSize = 1.46): THREE.BufferGeometry {
  const segs = 58;
  const gridCount = (segs + 1) * (segs + 1);
  const totalVerts = gridCount * 2;

  const positions = new Float32Array(totalVerts * 3);
  const uvs = new Float32Array(totalVerts * 2);
  const colors = new Float32Array(totalVerts * 3);

  const sealMargin = 0.17;
  const innerHalf = halfSize - sealMargin;

  // Match the diagonal orientation (~34°) of the sweet potato sitting inside the square pouch!
  const diagAngle = -0.58;
  const cD = Math.cos(diagAngle);
  const sD = Math.sin(diagAngle);

  const evalPouchHeight = (x: number, z: number, isTop: boolean): number => {
    const ax = Math.abs(x);
    const az = Math.abs(z);

    const inX = THREE.MathUtils.clamp((innerHalf - ax) / innerHalf, 0, 1);
    const inZ = THREE.MathUtils.clamp((innerHalf - az) / innerHalf, 0, 1);
    const chamberMask = Math.pow(inX * inZ, 0.38);

    // Rotate coordinates into the diagonal sweet-potato frame so the clear film drapes snugly over it!
    const rx = x * cD - z * sD;
    const rz = x * sD + z * cD;
    const ellipR2 = (rx * rx) / (1.22 * 1.22) + (rz * rz) / (0.64 * 0.64);
    const potatoEnvelope = Math.exp(-ellipR2 * 1.15);
    const airPillow = chamberMask * 0.16;

    // Crisp natural diagonal tension wrinkles radiating from the sweet potato toward all 4 corners!
    const foldA = Math.sin((x + z) * 6.8 + Math.cos((x - z) * 2.8)) * 0.017;
    const foldB = Math.sin((x - z) * 7.6 - Math.sin((x + z) * 2.5)) * 0.014;
    const slackWrinkle = (foldA + foldB) * chamberMask * (1 - potatoEnvelope * 0.45);

    const cornerDist = Math.max(0, Math.hypot(ax, az) - innerHalf * 1.04);
    const cornerSign =
      x > 0 && z > 0 ? 0.9 : x < 0 && z > 0 ? 0.55 : x > 0 && z < 0 ? 0.75 : 0.4;
    const cornerLift = cornerDist * cornerDist * 0.2 * cornerSign;

    const baseSeamY = 0.036 + cornerLift;

    if (isTop) {
      return baseSeamY + 0.008 + potatoEnvelope * 0.86 + airPillow + slackWrinkle;
    } else {
      const bottomDrop = chamberMask * 0.025;
      return Math.max(0.007, baseSeamY - bottomDrop + slackWrinkle * 0.18);
    }
  };

  for (let layer = 0; layer < 2; layer++) {
    const isTop = layer === 0;
    const vBase = layer * gridCount;

    for (let iz = 0; iz <= segs; iz++) {
      const vz = iz / segs;
      const z = (vz - 0.5) * 2 * halfSize;
      for (let ix = 0; ix <= segs; ix++) {
        const vx = ix / segs;
        const x = (vx - 0.5) * 2 * halfSize;
        const idx = vBase + iz * (segs + 1) + ix;

        // Subtle organic cut-edge wave
        const edgeX = Math.abs(vx - 0.5) * 2;
        const edgeZ = Math.abs(vz - 0.5) * 2;
        const edgeWave =
          Math.sin(vx * 17 + 0.4) * 0.006 * edgeZ + Math.cos(vz * 15 - 0.6) * 0.006 * edgeX;

        const y = evalPouchHeight(x, z, isTop);

        positions[idx * 3] = x + edgeWave;
        positions[idx * 3 + 1] = y;
        positions[idx * 3 + 2] = z + edgeWave;

        uvs[idx * 2] = vx;
        uvs[idx * 2 + 1] = vz;

        colors[idx * 3] = 1;
        colors[idx * 3 + 1] = 1;
        colors[idx * 3 + 2] = 1;
      }
    }
  }

  const indices: number[] = [];
  for (let iz = 0; iz < segs; iz++) {
    for (let ix = 0; ix < segs; ix++) {
      const a = iz * (segs + 1) + ix;
      const b = a + 1;
      const c = a + (segs + 1);
      const d = c + 1;
      indices.push(a, c, b, b, c, d);

      const ba = gridCount + a;
      const bb = gridCount + b;
      const bc = gridCount + c;
      const bd = gridCount + d;
      indices.push(ba, bb, bc, bb, bd, bc);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  geo.computeBoundingBox();
  geo.computeBoundingSphere();
  return geo;
}

export interface PlasticPouchTextures {
  map: THREE.CanvasTexture;
  normalMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
  alphaMap: THREE.CanvasTexture;
}

/**
 * Generates 1:1 photo-matched 1024x1024 PBR maps for the clear rounded-corner square OPP pouch:
 * - Rounded-corner outer boundary (cuts corners smoothly via alphaMap just like the photo!)
 * - Crisp double heat-seal perimeter lines + dotted/knurled seal stipple texture
 * - Ultra-clear glass-like center film (low alpha ~0.18, ultra-low roughness ~0.04) with crisp bright diagonal crease glints!
 */
export function createPlasticPouchTextures(): PlasticPouchTextures {
  const size = 1024;
  const cornerR = 54;
  const sealWidth = 58;

  const albedoCanvas = document.createElement('canvas');
  albedoCanvas.width = size;
  albedoCanvas.height = size;
  const aCtx = albedoCanvas.getContext('2d')!;

  const alphaCanvas = document.createElement('canvas');
  alphaCanvas.width = size;
  alphaCanvas.height = size;
  const alCtx = alphaCanvas.getContext('2d')!;

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rCtx = roughCanvas.getContext('2d')!;

  const heightCanvas = document.createElement('canvas');
  heightCanvas.width = size;
  heightCanvas.height = size;
  const hCtx = heightCanvas.getContext('2d')!;

  const roundedRectPath = (
    ctx: CanvasRenderingContext2D,
    inset: number,
    rad: number,
  ) => {
    const x = inset;
    const y = inset;
    const w = size - inset * 2;
    const h = size - inset * 2;
    const r = Math.max(4, rad);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  };

  // Transparent outside rounded corners
  aCtx.fillStyle = '#FFFFFF';
  aCtx.fillRect(0, 0, size, size);

  alCtx.fillStyle = '#000000';
  alCtx.fillRect(0, 0, size, size);

  rCtx.fillStyle = '#0E0E0E';
  rCtx.fillRect(0, 0, size, size);

  hCtx.fillStyle = '#808080';
  hCtx.fillRect(0, 0, size, size);

  // Fill rounded-square pouch body with crystal-clear center opacity (~0.18)
  roundedRectPath(alCtx, 4, cornerR);
  alCtx.fillStyle = '#2E2E2E';
  alCtx.fill();

  // Clip all further details cleanly inside the rounded square!
  alCtx.save();
  roundedRectPath(alCtx, 4, cornerR);
  alCtx.clip();

  // Frosted heat-seal flange border + bright double heat-weld seams (exact match to photo!)
  roundedRectPath(alCtx, 6, cornerR - 2);
  alCtx.strokeStyle = '#9E9E9E';
  alCtx.lineWidth = sealWidth;
  alCtx.stroke();

  roundedRectPath(rCtx, 6, cornerR - 2);
  rCtx.strokeStyle = '#6C6C6C';
  rCtx.lineWidth = sealWidth;
  rCtx.stroke();

  // Crisp inner double heat-seal seam lines
  roundedRectPath(alCtx, sealWidth * 0.62, cornerR - 18);
  alCtx.strokeStyle = '#E0E0E0';
  alCtx.lineWidth = 4;
  alCtx.stroke();

  roundedRectPath(alCtx, sealWidth * 0.92, cornerR - 26);
  alCtx.strokeStyle = '#CFCFCF';
  alCtx.lineWidth = 3;
  alCtx.stroke();

  roundedRectPath(hCtx, sealWidth * 0.62, cornerR - 18);
  hCtx.strokeStyle = '#E8E8E8';
  hCtx.lineWidth = 5;
  hCtx.stroke();

  // Authentic knurled / dotted heat-seal stippling along all 4 sealed edges (just like the photo!)
  const dotStep = 14;
  for (let p = cornerR; p < size - cornerR; p += dotStep) {
    for (const row of [16, 28, 40]) {
      const jitter = ((p * 17 + row * 31) % 7) - 3;
      const drawDot = (dx: number, dy: number) => {
        alCtx.fillStyle = '#D6D6D6';
        alCtx.beginPath();
        alCtx.arc(dx, dy, 2.3, 0, Math.PI * 2);
        alCtx.fill();

        hCtx.fillStyle = '#DCDCDC';
        hCtx.beginPath();
        hCtx.arc(dx, dy, 2.5, 0, Math.PI * 2);
        hCtx.fill();
      };
      drawDot(p + jitter * 0.3, row);
      drawDot(p + jitter * 0.3, size - row);
      drawDot(row, p + jitter * 0.3);
      drawDot(size - row, p + jitter * 0.3);
    }
  }

  // Crisp natural diagonal clear-plastic fold highlights (exact signature look of the photo!)
  const creases: Array<[number, number, number, number, number, number]> = [
    [60, 120, 320, 310, 14, 0.55],
    [950, 90, 670, 310, 16, 0.52],
    [95, 920, 340, 690, 15, 0.55],
    [920, 910, 640, 680, 14, 0.52],
    [130, 640, 290, 890, 10, 0.45],
    [740, 120, 910, 360, 11, 0.45],
    [220, 110, 480, 240, 9, 0.4],
    [540, 770, 830, 890, 10, 0.42],
  ];

  hCtx.filter = 'blur(4px)';
  alCtx.filter = 'blur(5px)';
  for (const [x0, y0, x1, y1, w, strengthAlpha] of creases) {
    hCtx.strokeStyle = 'rgba(240, 240, 240, 0.56)';
    hCtx.lineWidth = w;
    hCtx.lineCap = 'round';
    hCtx.beginPath();
    hCtx.moveTo(x0, y0);
    hCtx.lineTo(x1, y1);
    hCtx.stroke();

    hCtx.strokeStyle = 'rgba(30, 30, 30, 0.44)';
    hCtx.lineWidth = w * 0.65;
    hCtx.beginPath();
    hCtx.moveTo(x0 + 6, y0 + 5);
    hCtx.lineTo(x1 + 6, y1 + 5);
    hCtx.stroke();

    // Subtle crisp white highlight reflection along each plastic crease
    alCtx.strokeStyle = `rgba(220, 220, 220, ${strengthAlpha})`;
    alCtx.lineWidth = w * 0.65;
    alCtx.lineCap = 'round';
    alCtx.beginPath();
    alCtx.moveTo(x0, y0);
    alCtx.lineTo(x1, y1);
    alCtx.stroke();
  }
  hCtx.filter = 'none';
  alCtx.filter = 'none';
  alCtx.restore();

  // Convert height canvas to tangent-space NormalMap
  const hSrc = hCtx.getImageData(0, 0, size, size).data;
  const normCanvas = document.createElement('canvas');
  normCanvas.width = size;
  normCanvas.height = size;
  const nCtx = normCanvas.getContext('2d')!;
  const dstImg = nCtx.createImageData(size, size);
  const dst = dstImg.data;
  const strength = 2.9;

  const sample = (x: number, y: number) => {
    const cx = Math.max(0, Math.min(size - 1, x));
    const cy = Math.max(0, Math.min(size - 1, y));
    return hSrc[(cy * size + cx) * 4] / 255;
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

  const map = new THREE.CanvasTexture(albedoCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;

  const normalMap = new THREE.CanvasTexture(normCanvas);
  normalMap.anisotropy = 8;

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.anisotropy = 4;

  const alphaMap = new THREE.CanvasTexture(alphaCanvas);
  alphaMap.anisotropy = 8;

  return { map, normalMap, roughnessMap, alphaMap };
}
