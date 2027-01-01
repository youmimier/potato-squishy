import * as THREE from 'three';
import type { ToyId } from '../types/toy';

export type SwipeCutKind = 'none' | 'horizontal' | 'vertical';

export interface SwipeSample {
  startX: number;
  startY: number;
  endX: number;
  endY: number;
  durationMs: number;
  viewportW: number;
  viewportH: number;
}

/**
 * Dedicated CutController (P0-3):
 * Classifies deliberate fast horizontal / vertical cut gestures using strict
 * viewport-normalized distance, aspect-ratio, and speed thresholds so ordinary
 * kneading NEVER accidentally triggers a cut, while deliberate fast slices work reliably!
 */
export function classifySwipeCut(sample: SwipeSample): SwipeCutKind {
  if (sample.durationMs > 480 || sample.durationMs < 35) return 'none';
  const absDx = Math.abs(sample.endX - sample.startX);
  const absDy = Math.abs(sample.endY - sample.startY);
  const minW = Math.max(85, sample.viewportW * 0.2);
  const minH = Math.max(75, sample.viewportH * 0.18);

  if (absDx >= minW && absDx / Math.max(1, absDy) >= 1.6) {
    return 'horizontal';
  }
  if (absDy >= minH && absDy / Math.max(1, absDx) >= 1.6) {
    return 'vertical';
  }
  return 'none';
}

export interface CrossSectionSpec {
  /** Exact YZ center & radii + exact contoured 2D shape matching the toy's x=0 slice with ZERO gaps! */
  centerY: number;
  centerZ: number;
  radiusY: number;
  radiusZ: number;
  maxHalfSplitX: number;
  /** Exact vertex-fitted BufferGeometry sitting flush on the x=0 cut plane (with UV mapped 0..1) */
  capGeometry: THREE.BufferGeometry;
  map: THREE.CanvasTexture;
}

/**
 * Samples the actual 3D geometry near x = 0 across 32 angular sectors to build an EXACT
 * flush-fitting organic cross-section polygon (zero circular overhang, zero hollow crescent gap!).
 */
function buildFittedCrossSectionCap(
  geometry: THREE.BufferGeometry | undefined,
  fallback: { centerY: number; centerZ: number; radiusY: number; radiusZ: number },
): {
  centerY: number;
  centerZ: number;
  radiusY: number;
  radiusZ: number;
  capGeometry: THREE.BufferGeometry;
} {
  const sectors = 32;
  const pos = geometry?.attributes.position as THREE.BufferAttribute | undefined;

  let cy = fallback.centerY;
  let cz = fallback.centerZ;
  let maxRy = fallback.radiusY;
  let maxRz = fallback.radiusZ;
  const binMaxR = new Float32Array(sectors);

  if (pos && pos.count > 0) {
    let minY = Infinity;
    let maxY = -Infinity;
    let minZ = Infinity;
    let maxZ = -Infinity;
    let hits = 0;

    for (let i = 0; i < pos.count; i++) {
      if (Math.abs(pos.getX(i)) <= 0.14) {
        const y = pos.getY(i);
        const z = pos.getZ(i);
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
        if (z < minZ) minZ = z;
        if (z > maxZ) maxZ = z;
        hits++;
      }
    }

    if (hits >= 12 && maxY > minY && maxZ > minZ) {
      cy = (minY + maxY) * 0.5;
      cz = (minZ + maxZ) * 0.5;
      maxRy = (maxY - minY) * 0.5;
      maxRz = (maxZ - minZ) * 0.5;

      for (let i = 0; i < pos.count; i++) {
        if (Math.abs(pos.getX(i)) <= 0.16) {
          const dy = pos.getY(i) - cy;
          const dz = pos.getZ(i) - cz;
          const ang = Math.atan2(dy, dz); // -PI..PI
          const idx =
            Math.floor(((ang + Math.PI) / (Math.PI * 2)) * sectors) % sectors;
          const r = Math.hypot(dz, dy);
          if (r > binMaxR[idx]) binMaxR[idx] = r;
        }
      }
    }
  }

  // Smooth missing bins & build a watertight triangle-fan cap in the local XY plane (rotated +/-90 deg around Y)
  const radii = new Float32Array(sectors);
  for (let s = 0; s < sectors; s++) {
    const ang = ((s + 0.5) / sectors) * Math.PI * 2 - Math.PI;
    const fallbackR = Math.hypot(Math.cos(ang) * maxRz, Math.sin(ang) * maxRy);
    radii[s] = binMaxR[s] > 0.04 ? binMaxR[s] * 0.995 : fallbackR;
  }
  // Light 3-tap circular smoothing for organic natural cut contour
  const smoothR = new Float32Array(sectors);
  for (let s = 0; s < sectors; s++) {
    const prev = radii[(s - 1 + sectors) % sectors];
    const curr = radii[s];
    const next = radii[(s + 1) % sectors];
    smoothR[s] = prev * 0.22 + curr * 0.56 + next * 0.22;
  }

  // Vertices live in local YZ cut plane directly (x = 0), so NO rotation tricks needed!
  // Vertex 0 = center (0, cy, cz), vertices 1..sectors = perimeter ring
  const positions = new Float32Array((sectors + 1) * 3);
  const uvs = new Float32Array((sectors + 1) * 2);
  positions[0] = 0;
  positions[1] = cy;
  positions[2] = cz;
  uvs[0] = 0.5;
  uvs[1] = 0.5;

  for (let s = 0; s < sectors; s++) {
    const ang = ((s + 0.5) / sectors) * Math.PI * 2 - Math.PI;
    const r = smoothR[s];
    const dz = Math.cos(ang) * r;
    const dy = Math.sin(ang) * r;
    positions[(s + 1) * 3] = 0;
    positions[(s + 1) * 3 + 1] = cy + dy;
    positions[(s + 1) * 3 + 2] = cz + dz;
    uvs[(s + 1) * 2] = 0.5 + (dz / Math.max(0.05, maxRz)) * 0.48;
    uvs[(s + 1) * 2 + 1] = 0.5 + (dy / Math.max(0.05, maxRy)) * 0.48;
  }

  const indices: number[] = [];
  for (let s = 0; s < sectors; s++) {
    const a = 1 + s;
    const b = 1 + ((s + 1) % sectors);
    indices.push(0, a, b);
  }

  const capGeometry = new THREE.BufferGeometry();
  capGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  capGeometry.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  capGeometry.setIndex(indices);
  capGeometry.computeVertexNormals();

  return { centerY: cy, centerZ: cz, radiusY: maxRy, radiusZ: maxRz, capGeometry };
}

/**
 * Generates an authentic, procedural internal cross-section texture for each toy
 * (real moist mottled fibrous honey yam meat — NEVER citrus spokes!, 3-layer purple yam/cream/mochi, or juicy white peach!).
 */
export function createCrossSectionSpec(
  toyId: ToyId,
  geometry?: THREE.BufferGeometry,
): CrossSectionSpec {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const half = size * 0.5;

  if (toyId === 'roasted-sweet-potato' || toyId === 'crispy-sweet-potato') {
    // Rich steaming golden-orange baked honey sweet potato flesh framed by a thin dark roasted skin rim!
    const g = ctx.createRadialGradient(half * 0.96, half * 0.94, 14, half, half, half);
    g.addColorStop(0, '#F7B733');
    g.addColorStop(0.45, '#E99418');
    g.addColorStop(0.78, '#CC6C0F');
    g.addColorStop(0.91, toyId === 'crispy-sweet-potato' ? '#A4460B' : '#73291F');
    g.addColorStop(1, toyId === 'crispy-sweet-potato' ? '#7E3007' : '#4E1A14');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);

    // Organic mottled baked yam starch pockets & caramelized honey pools (NO citrus spokes!)
    for (let i = 0; i < 190; i++) {
      const rx = ((Math.sin(i * 12.9898) * 43758.5453) % 1 + 1) % 1;
      const ry = ((Math.sin(i * 78.233) * 43758.5453) % 1 + 1) % 1;
      const px = rx * size;
      const py = ry * size;
      const dist = Math.hypot(px - half, py - half);
      if (dist > half * 0.87) continue;
      const rad = 5 + (i % 7) * 3.4;
      ctx.fillStyle =
        i % 3 === 0
          ? 'rgba(255, 224, 125, 0.24)'
          : i % 3 === 1
            ? 'rgba(186, 84, 10, 0.20)'
            : 'rgba(250, 172, 42, 0.26)';
      ctx.beginPath();
      ctx.ellipse(px, py, rad * 1.25, rad * 0.72, (i * 0.7) % Math.PI, 0, Math.PI * 2);
      ctx.fill();
    }

    // Soft crumbly baked sweet potato fiber flecks & caramelized moisture sheen
    for (let i = 0; i < 240; i++) {
      const rx = ((Math.sin(i * 39.17 + 1.3) * 19381.7) % 1 + 1) % 1;
      const ry = ((Math.sin(i * 91.73 + 2.7) * 19381.7) % 1 + 1) % 1;
      const px = rx * size;
      const py = ry * size;
      if (Math.hypot(px - half, py - half) > half * 0.85) continue;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255, 240, 180, 0.30)' : 'rgba(145, 58, 8, 0.22)';
      ctx.beginPath();
      ctx.arc(px, py, 1.0 + (i % 3) * 0.75, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (toyId === 'purple-yam-cream') {
    // Authentic 3-layer dessert cross-section: Purple Yam outer -> Chantilly Cream -> Golden Mochi Core!
    const g = ctx.createRadialGradient(half, half, 8, half, half, half);
    g.addColorStop(0, '#F5DFA8'); // Chewy mochi center
    g.addColorStop(0.28, '#F2D696');
    g.addColorStop(0.32, '#FFF8EE'); // Whipped vanilla cream ring
    g.addColorStop(0.64, '#F7EEE2');
    g.addColorStop(0.68, '#7A4C92'); // Dense purple yam paste outer ring
    g.addColorStop(0.92, '#59326E');
    g.addColorStop(1, '#442357');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);

    for (let i = 0; i < 220; i++) {
      const rx = (i * 73) % size;
      const ry = (i * 137) % size;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.16)' : 'rgba(72,38,94,0.12)';
      ctx.beginPath();
      ctx.arc(rx, ry, 1.2 + (i % 3) * 0.8, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    // Translucent Hakuto White Peach Jelly interior with pale blush heart & juicy pulp droplets
    const g = ctx.createRadialGradient(half, half, 10, half, half, half);
    g.addColorStop(0, '#FFF4F1');
    g.addColorStop(0.45, '#FFC5C8');
    g.addColorStop(0.84, '#F09199');
    g.addColorStop(1, '#D8737E');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);

    for (let i = 0; i < 18; i++) {
      const ang = i * 2.39996;
      const rad = 18 + (i % 5) * 16;
      ctx.fillStyle = 'rgba(255, 248, 246, 0.45)';
      ctx.beginPath();
      ctx.arc(half + Math.cos(ang) * rad, half + Math.sin(ang) * rad, 4 + (i % 3) * 2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.needsUpdate = true;

  const defaults =
    toyId === 'roasted-sweet-potato' || toyId === 'crispy-sweet-potato'
      ? { centerY: 0.02, centerZ: 0.02, radiusY: 0.24, radiusZ: 0.34, maxHalfSplitX: 0.21 }
      : toyId === 'purple-yam-cream'
        ? { centerY: 0.04, centerZ: 0, radiusY: 0.29, radiusZ: 0.42, maxHalfSplitX: 0.2 }
        : { centerY: 0.02, centerZ: 0, radiusY: 0.27, radiusZ: 0.4, maxHalfSplitX: 0.2 };

  const fitted = buildFittedCrossSectionCap(geometry, defaults);
  return { ...fitted, maxHalfSplitX: defaults.maxHalfSplitX, map };
}
