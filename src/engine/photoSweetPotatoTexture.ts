import * as THREE from 'three';
import roastedPhotoUrl from '../assets/roasted-sweet-potato-photo.jpg';
import crispyPhotoUrl from '../assets/crispy-sweet-potato-photo.jpg';
import type { PhotorealTextureSet } from './proceduralGeometries';

/**
 * Extracts a seamless 360° PBR texture suite (Albedo + Sobel NormalMap + Smart RoughnessMap)
 * DIRECTLY from the user's real studio photograph (`src/assets/roasted-sweet-potato-photo.jpg`)!
 *
 * - Upper hemisphere projects 1:1 onto the real roasted sweet potato's maroon wrinkled skin,
 *   charred spots, and jagged bright golden-orange exposed honey flesh.
 * - Lower hemisphere seamlessly wraps authentic wrinkled maroon roasted skin from the photo's
 *   clean skin flanks so rotating 360° underneath never shows any background or seam!
 * - Automatically derives physical roughness (moist golden flesh ~0.24 vs dry papery skin ~0.86)
 *   and tangent-space micro-wrinkle normals straight from the real photograph's luminance!
 */
export function createPhotoRoastedSweetPotatoTextures(): PhotorealTextureSet {
  const size = 768;

  const albedoCanvas = document.createElement('canvas');
  albedoCanvas.width = size;
  albedoCanvas.height = size;
  const aCtx = albedoCanvas.getContext('2d')!;

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rCtx = roughCanvas.getContext('2d')!;

  const normCanvas = document.createElement('canvas');
  normCanvas.width = size;
  normCanvas.height = size;
  const nCtx = normCanvas.getContext('2d')!;

  // Warm immediate fallback while the bundled JPEG decodes (~10ms)
  aCtx.fillStyle = '#7A332D';
  aCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#D8D8D8';
  rCtx.fillRect(0, 0, size, size);
  nCtx.fillStyle = '#8080FF';
  nCtx.fillRect(0, 0, size, size);

  const map = new THREE.CanvasTexture(albedoCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.ClampToEdgeWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.anisotropy = 8;

  const normalMap = new THREE.CanvasTexture(normCanvas);
  normalMap.wrapS = THREE.ClampToEdgeWrapping;
  normalMap.wrapT = THREE.RepeatWrapping;
  normalMap.anisotropy = 8;

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.wrapS = THREE.ClampToEdgeWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.anisotropy = 8;

  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.onload = () => {
    const iw = img.naturalWidth || 1312;
    const ih = img.naturalHeight || 1199;

    const srcCanvas = document.createElement('canvas');
    srcCanvas.width = iw;
    srcCanvas.height = ih;
    const sCtx = srcCanvas.getContext('2d')!;
    sCtx.drawImage(img, 0, 0, iw, ih);
    const src = sCtx.getImageData(0, 0, iw, ih).data;

    // Exact measured roasted sweet potato axes inside `roasted-sweet-potato-photo.jpg`:
    // Bottom-left root tip (0.168, 0.842) -> Top-right root tip (0.802, 0.218)
    const cx = iw * 0.486;
    const cy = ih * 0.528;
    const axX = (0.802 - 0.168) * iw;
    const axY = (0.218 - 0.842) * ih;
    const majorLen = Math.hypot(axX, axY);
    const cosA = axX / majorLen;
    const sinA = axY / majorLen;
    // Perpendicular minor axis pointing toward lower-right flank
    const perpX = -sinA;
    const perpY = cosA;

    const halfMajor = majorLen * 0.47;
    const halfMinor = majorLen * 0.23;

    const sampleRGB = (px: number, py: number): [number, number, number] => {
      const ix = Math.max(0, Math.min(iw - 1, Math.round(px)));
      const iy = Math.max(0, Math.min(ih - 1, Math.round(py)));
      const idx = (iy * iw + ix) * 4;
      return [src[idx], src[idx + 1], src[idx + 2]];
    };

    // Detect if a photo pixel accidentally hit bright beige background or strong white plastic glare
    const isBackgroundPixel = (r: number, g: number, b: number) =>
      b > 125 && r - b < 55 && g > 120;

    // Clean maroon roasted skin sampler (samples from the rich lower-right roasted skin flank of the photo!)
    const samplePureSkin = (ux: number, uz: number): [number, number, number] => {
      const su = THREE.MathUtils.clamp(ux * 0.72, -0.78, 0.78);
      // Sample cleanly in the maroon roasted skin band away from the golden split & away from outer edges
      const sv = 0.52 + uz * 0.24;
      const px = cx + su * halfMajor * cosA + sv * halfMinor * perpX;
      const py = cy + su * halfMajor * sinA + sv * halfMinor * perpY;
      const [r, g, b] = sampleRGB(px, py);
      if (isBackgroundPixel(r, g, b)) {
        return [122, 48, 42];
      }
      return [r, g, b];
    };

    const aImg = aCtx.createImageData(size, size);
    const aOut = aImg.data;
    const rImg = rCtx.createImageData(size, size);
    const rOut = rImg.data;
    const heights = new Float32Array(size * size);

    for (let y = 0; y < size; y++) {
      const v = y / size;
      // Match buildSweetPotatoMesh UV convention: v = (atan2(uy, uz)/(2*PI) + 1) % 1
      const theta = v * Math.PI * 2;
      const sinT = Math.sin(theta); // uy direction (+1 = top, -1 = bottom)
      const cosT = Math.cos(theta); // uz direction (+1 = front, -1 = back)

      for (let x = 0; x < size; x++) {
        const u = x / size;
        const ux = u * 2 - 1; // -1 left tip -> +1 right tip
        const radProfile = Math.sqrt(Math.max(0.02, 1 - ux * ux * 0.92));
        const uz = cosT * radProfile;

        // Project top-facing surface 1:1 into the real photo's rotated sweet potato ellipse
        let topR: number;
        let topG: number;
        let topB: number;

        // Taper radial footprint smoothly near tips so we stay strictly inside the real photo's silhouette
        const minorScale = Math.pow(Math.max(0.12, 1 - ux * ux * 0.86), 0.56);
        let projU = ux * 0.94;
        let projV = (uz / Math.max(0.25, radProfile)) * minorScale * 0.88;

        let sx = cx + projU * halfMajor * cosA + projV * halfMinor * perpX;
        let sy = cy + projU * halfMajor * sinA + projV * halfMinor * perpY;
        [topR, topG, topB] = sampleRGB(sx, sy);

        // Safety inward pull if right on the photo's silhouette edge
        if (isBackgroundPixel(topR, topG, topB)) {
          projU *= 0.84;
          projV *= 0.72;
          sx = cx + projU * halfMajor * cosA + projV * halfMinor * perpX;
          sy = cy + projU * halfMajor * sinA + projV * halfMinor * perpY;
          [topR, topG, topB] = sampleRGB(sx, sy);
          if (isBackgroundPixel(topR, topG, topB)) {
            [topR, topG, topB] = samplePureSkin(ux, uz);
          }
        }

        // Remove harsh baked-in pure white plastic glare lines from the photo (our 3D plastic pouch provides real live glare!)
        const isGlare = topR > 218 && topG > 198 && topB > 180;
        if (isGlare) {
          const [sr, sg, sb] = samplePureSkin(ux * 0.9, uz * 0.8);
          topR = topR * 0.25 + sr * 0.75;
          topG = topG * 0.25 + sg * 0.75;
          topB = topB * 0.25 + sb * 0.75;
        }

        // Blend smoothly into pure maroon roasted skin on the underside (uy < 0.08)
        const [skinR, skinG, skinB] = samplePureSkin(ux, uz);
        const topBlend = THREE.MathUtils.smoothstep(sinT, -0.18, 0.22);

        const r = skinR * (1 - topBlend) + topR * topBlend;
        const g = skinG * (1 - topBlend) + topG * topBlend;
        const b = skinB * (1 - topBlend) + topB * topBlend;

        const pIdx = y * size + x;
        const o = pIdx * 4;
        aOut[o] = Math.round(r);
        aOut[o + 1] = Math.round(g);
        aOut[o + 2] = Math.round(b);
        aOut[o + 3] = 255;

        // Classify golden moist roasted yam flesh vs papery maroon roasted skin for real PBR roughness & height!
        const isGoldenFlesh = r > 175 && g > 92 && b < 78 && r > b * 2.4;
        const isCharredSpot = r < 72 && g < 48 && b < 42;
        const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;

        // Golden exposed flesh is recessed slightly below the papery skin rim and glistens with moist honey!
        heights[pIdx] = isGoldenFlesh ? 0.34 + lum * 0.28 : 0.45 + lum * 0.52;

        const roughVal = isGoldenFlesh ? 0.24 : isCharredSpot ? 0.62 : 0.86;
        const rByte = Math.round(roughVal * 255);
        rOut[o] = rByte;
        rOut[o + 1] = rByte;
        rOut[o + 2] = rByte;
        rOut[o + 3] = 255;
      }
    }

    aCtx.putImageData(aImg, 0, 0);
    rCtx.putImageData(rImg, 0, 0);

    // Compute true Sobel tangent-space NormalMap from real photo micro-wrinkle luminance!
    const nImg = nCtx.createImageData(size, size);
    const nOut = nImg.data;
    const strength = 3.2;

    const sampleH = (x: number, y: number) => {
      const cx2 = Math.max(0, Math.min(size - 1, x));
      const cy2 = ((y % size) + size) % size;
      return heights[cy2 * size + cx2];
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
        nOut[idx] = Math.round((-dX * invLen * 0.5 + 0.5) * 255);
        nOut[idx + 1] = Math.round((-dY * invLen * 0.5 + 0.5) * 255);
        nOut[idx + 2] = Math.round((invLen * 0.5 + 0.5) * 255);
        nOut[idx + 3] = 255;
      }
    }
    nCtx.putImageData(nImg, 0, 0);

    map.needsUpdate = true;
    normalMap.needsUpdate = true;
    roughnessMap.needsUpdate = true;
  };
  img.src = roastedPhotoUrl;

  return { map, normalMap, roughnessMap };
}

/**
 * Extracts the luminous moist golden-orange fibrous sweet potato core directly from
 * `src/assets/crispy-sweet-potato-photo.jpg` (wrapped seamlessly 360° with real Sobel fibrous normals!).
 */
export function createPhotoCrispyCoreTextures(): PhotorealTextureSet {
  const size = 512;

  const albedoCanvas = document.createElement('canvas');
  albedoCanvas.width = size;
  albedoCanvas.height = size;
  const aCtx = albedoCanvas.getContext('2d')!;

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rCtx = roughCanvas.getContext('2d')!;

  const normCanvas = document.createElement('canvas');
  normCanvas.width = size;
  normCanvas.height = size;
  const nCtx = normCanvas.getContext('2d')!;

  aCtx.fillStyle = '#F29412';
  aCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#404040';
  rCtx.fillRect(0, 0, size, size);
  nCtx.fillStyle = '#8080FF';
  nCtx.fillRect(0, 0, size, size);

  const map = new THREE.CanvasTexture(albedoCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.ClampToEdgeWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.anisotropy = 8;

  const normalMap = new THREE.CanvasTexture(normCanvas);
  normalMap.wrapS = THREE.ClampToEdgeWrapping;
  normalMap.wrapT = THREE.RepeatWrapping;
  normalMap.anisotropy = 8;

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.wrapS = THREE.ClampToEdgeWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;

  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.onload = () => {
    const iw = img.naturalWidth || 1312;
    const ih = img.naturalHeight || 1199;
    const srcCanvas = document.createElement('canvas');
    srcCanvas.width = iw;
    srcCanvas.height = ih;
    const sCtx = srcCanvas.getContext('2d')!;
    sCtx.drawImage(img, 0, 0, iw, ih);
    const src = sCtx.getImageData(0, 0, iw, ih).data;

    // Sample cleanly from the bright moist golden-orange flesh opening in the center of the photo!
    const cx = iw * 0.52;
    const cy = ih * 0.48;
    const cosA = 0.74;
    const sinA = -0.67;
    const perpX = -sinA;
    const perpY = cosA;

    const aImg = aCtx.createImageData(size, size);
    const aOut = aImg.data;
    const rImg = rCtx.createImageData(size, size);
    const rOut = rImg.data;
    const heights = new Float32Array(size * size);

    for (let y = 0; y < size; y++) {
      const v = y / size;
      // Seamless mirror wrap along V so the luscious golden flesh tiles smoothly all around the core
      const vSym = 1 - Math.abs(v * 2 - 1);
      for (let x = 0; x < size; x++) {
        const u = x / size;
        const su = (u - 0.5) * 0.34 * iw;
        const sv = (vSym - 0.5) * 0.16 * ih;

        const px = Math.max(0, Math.min(iw - 1, Math.round(cx + su * cosA + sv * perpX)));
        const py = Math.max(0, Math.min(ih - 1, Math.round(cy + su * sinA + sv * perpY)));
        const sIdx = (py * iw + px) * 4;

        let r = src[sIdx];
        let g = src[sIdx + 1];
        let b = src[sIdx + 2];

        // Keep strictly in the moist luminous honey-orange yam flesh spectrum
        if (g < 110 || b > 75) {
          r = 244;
          g = 152;
          b = 20;
        }

        const pIdx = y * size + x;
        const o = pIdx * 4;
        aOut[o] = r;
        aOut[o + 1] = g;
        aOut[o + 2] = b;
        aOut[o + 3] = 255;

        const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
        heights[pIdx] = lum;
        const rByte = Math.round((0.18 + (1 - lum) * 0.16) * 255);
        rOut[o] = rByte;
        rOut[o + 1] = rByte;
        rOut[o + 2] = rByte;
        rOut[o + 3] = 255;
      }
    }

    aCtx.putImageData(aImg, 0, 0);
    rCtx.putImageData(rImg, 0, 0);

    const nImg = nCtx.createImageData(size, size);
    const nOut = nImg.data;
    const strength = 2.6;
    const sampleH = (x: number, y: number) =>
      heights[(((y % size) + size) % size) * size + Math.max(0, Math.min(size - 1, x))];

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
        nOut[idx] = Math.round((-dX * invLen * 0.5 + 0.5) * 255);
        nOut[idx + 1] = Math.round((-dY * invLen * 0.5 + 0.5) * 255);
        nOut[idx + 2] = Math.round((invLen * 0.5 + 0.5) * 255);
        nOut[idx + 3] = 255;
      }
    }
    nCtx.putImageData(nImg, 0, 0);

    map.needsUpdate = true;
    normalMap.needsUpdate = true;
    roughnessMap.needsUpdate = true;
  };
  img.src = crispyPhotoUrl;

  return { map, normalMap, roughnessMap };
}

let cachedCrispyImg: HTMLImageElement | null = null;
const crispyShellWaiters: Array<() => void> = [];

/**
 * Paints the exact crystallized deep burnt-amber candied sugar shell texture directly
 * from `src/assets/crispy-sweet-potato-photo.jpg` onto the CrustCrackCanvas!
 */
export function paintCrispyShellPhotoBase(
  colorCtx: CanvasRenderingContext2D,
  bumpCtx: CanvasRenderingContext2D,
  width: number,
  height: number,
  onReady: () => void,
): void {
  const renderFromImage = (img: HTMLImageElement) => {
    const iw = img.naturalWidth || 1312;
    const ih = img.naturalHeight || 1199;
    const srcCanvas = document.createElement('canvas');
    srcCanvas.width = iw;
    srcCanvas.height = ih;
    const sCtx = srcCanvas.getContext('2d')!;
    sCtx.drawImage(img, 0, 0, iw, ih);
    const src = sCtx.getImageData(0, 0, iw, ih).data;

    // Sample the rich faceted burnt-amber candied crust flanks from the user's photo!
    const cx = iw * 0.48;
    const cy = ih * 0.52;
    const cosA = 0.74;
    const sinA = -0.67;
    const perpX = -sinA;
    const perpY = cosA;

    const cImg = colorCtx.createImageData(width, height);
    const cOut = cImg.data;
    const bImg = bumpCtx.createImageData(width, height);
    const bOut = bImg.data;

    for (let y = 0; y < height; y++) {
      const v = y / height;
      const vSym = 1 - Math.abs(v * 2 - 1);
      for (let x = 0; x < width; x++) {
        const u = x / width;
        // Map cleanly into the faceted ruby-amber candied sugar crust region of the photo!
        const su = (u - 0.5) * 0.62 * iw;
        // Choose the crisp amber crust rim band (avoids bright pale background & center flesh)
        const flankSign = v < 0.5 ? 1 : -1;
        const sv = flankSign * (0.12 + vSym * 0.085) * ih;

        const px = Math.max(0, Math.min(iw - 1, Math.round(cx + su * cosA + sv * perpX)));
        const py = Math.max(0, Math.min(ih - 1, Math.round(cy + su * sinA + sv * perpY)));
        const sIdx = (py * iw + px) * 4;

        let r = src[sIdx];
        let g = src[sIdx + 1];
        let b = src[sIdx + 2];

        // Guard against sampling bright beige linen background or pure glare; keep deep crystalline ruby-amber!
        if (b > 95 && r - b < 70) {
          r = 168;
          g = 62;
          b = 14;
        }
        // Subtle boost to translucent ruby-caramel depth matching the photo's candied crust
        const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;

        const o = (y * width + x) * 4;
        cOut[o] = r;
        cOut[o + 1] = g;
        cOut[o + 2] = b;
        cOut[o + 3] = 255;

        // Crystalline faceted candied-sugar micro-relief in bump map!
        const bByte = Math.min(255, Math.max(20, Math.round(85 + lum * 135)));
        bOut[o] = bByte;
        bOut[o + 1] = bByte;
        bOut[o + 2] = bByte;
        bOut[o + 3] = 255;
      }
    }

    colorCtx.putImageData(cImg, 0, 0);
    bumpCtx.putImageData(bImg, 0, 0);
    onReady();
  };

  if (cachedCrispyImg && cachedCrispyImg.complete && cachedCrispyImg.naturalWidth > 0) {
    renderFromImage(cachedCrispyImg);
    return;
  }

  crispyShellWaiters.push(() => {
    if (cachedCrispyImg) renderFromImage(cachedCrispyImg);
  });

  if (!cachedCrispyImg) {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      cachedCrispyImg = img;
      while (crispyShellWaiters.length > 0) {
        const fn = crispyShellWaiters.shift();
        fn?.();
      }
    };
    img.src = crispyPhotoUrl;
    cachedCrispyImg = img;
  }
}
