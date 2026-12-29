import * as THREE from 'three';
import type { ToyPhysicsParams } from '../types/toy';

/**
 * True local 3D soft-body mesh deformer.
 *
 * Instead of uniform scaling, each vertex tracks:
 * - elastic displacement & velocity (damped spring oscillator)
 * - plastic memory-foam imprint (slowly recovers based on viscosity & recovery)
 * - mesh-topology Laplacian coupling (waves and indents flow smoothly across neighbors)
 * - volume-preserving annular bulge around the pressed spot
 * - ceramic-plate floor contact flattening & radial spread
 * - per-vertex strain attribute (written into vertex color modulation or stress array)
 */
export class SoftBodyDeformer {
  public readonly geometry: THREE.BufferGeometry;
  public readonly vertexCount: number;

  private readonly restPos: Float32Array;
  private readonly restNorm: Float32Array;
  private readonly disp: Float32Array;
  private readonly vel: Float32Array;
  private readonly plastic: Float32Array;
  private readonly tempDisp: Float32Array;
  private readonly baseColors: Float32Array | null;
  private readonly stress: Float32Array;

  // Compact adjacency list for fast 1-pass Laplacian soft-body wave propagation
  private readonly adjOffsets: Int32Array;
  private readonly adjNeighbors: Int32Array;

  public readonly floorY: number;
  public readonly center: THREE.Vector3;
  public readonly approxRadius: number;

  private isSleeping = true;
  private normalSkipCounter = 0;

  constructor(geometry: THREE.BufferGeometry, floorY?: number) {
    this.geometry = geometry;
    const posAttr = geometry.attributes.position as THREE.BufferAttribute;
    this.vertexCount = posAttr.count;

    if (!geometry.attributes.normal) {
      geometry.computeVertexNormals();
    }
    const normAttr = geometry.attributes.normal as THREE.BufferAttribute;

    this.restPos = new Float32Array(posAttr.array as Float32Array);
    this.restNorm = new Float32Array(normAttr.array as Float32Array);
    this.disp = new Float32Array(this.vertexCount * 3);
    this.vel = new Float32Array(this.vertexCount * 3);
    this.plastic = new Float32Array(this.vertexCount * 3);
    this.tempDisp = new Float32Array(this.vertexCount * 3);
    this.stress = new Float32Array(this.vertexCount);

    const colorAttr = geometry.attributes.color as THREE.BufferAttribute | undefined;
    this.baseColors = colorAttr ? new Float32Array(colorAttr.array as Float32Array) : null;

    geometry.computeBoundingBox();
    const box = geometry.boundingBox ?? new THREE.Box3();
    this.center = new THREE.Vector3();
    box.getCenter(this.center);
    const size = new THREE.Vector3();
    box.getSize(size);
    this.approxRadius = Math.max(size.x, size.y, size.z) * 0.5 || 1.0;
    this.floorY = floorY ?? box.min.y - 0.015;

    const { offsets, neighbors } = this.buildAdjacency(geometry);
    this.adjOffsets = offsets;
    this.adjNeighbors = neighbors;
  }

  private buildAdjacency(geometry: THREE.BufferGeometry): {
    offsets: Int32Array;
    neighbors: Int32Array;
  } {
    const sets: Array<Set<number>> = Array.from({ length: this.vertexCount }, () => new Set());
    const index = geometry.getIndex();

    // Also weld coincident seam vertices so UV seams never crack open during deformation!
    const pos = this.restPos;
    const spatialMap = new Map<string, number[]>();
    for (let i = 0; i < this.vertexCount; i++) {
      const kx = Math.round(pos[i * 3] * 2000);
      const ky = Math.round(pos[i * 3 + 1] * 2000);
      const kz = Math.round(pos[i * 3 + 2] * 2000);
      const key = `${kx}_${ky}_${kz}`;
      let list = spatialMap.get(key);
      if (!list) {
        list = [];
        spatialMap.set(key, list);
      }
      list.push(i);
    }

    const addEdge = (a: number, b: number) => {
      if (a === b) return;
      sets[a].add(b);
      sets[b].add(a);
    };

    if (index) {
      const arr = index.array;
      for (let i = 0; i < arr.length; i += 3) {
        const a = arr[i];
        const b = arr[i + 1];
        const c = arr[i + 2];
        addEdge(a, b);
        addEdge(b, c);
        addEdge(c, a);
      }
    }

    // Link UV seam duplicates directly so both sides move in unison
    for (const group of spatialMap.values()) {
      if (group.length > 1) {
        for (let i = 0; i < group.length; i++) {
          for (let j = i + 1; j < group.length; j++) {
            addEdge(group[i], group[j]);
          }
        }
      }
    }

    let total = 0;
    const offsets = new Int32Array(this.vertexCount + 1);
    for (let i = 0; i < this.vertexCount; i++) {
      offsets[i] = total;
      total += sets[i].size;
    }
    offsets[this.vertexCount] = total;

    const neighbors = new Int32Array(total);
    let cursor = 0;
    for (let i = 0; i < this.vertexCount; i++) {
      for (const n of sets[i]) {
        neighbors[cursor++] = n;
      }
    }

    return { offsets, neighbors };
  }

  /**
   * Quick tap / poke impulse at an exact local-space hit point.
   */
  public applyTapImpulse(
    localPoint: THREE.Vector3,
    localNormal: THREE.Vector3,
    strength: number,
    params: ToyPhysicsParams,
  ): number {
    this.isSleeping = false;
    const radius = this.approxRadius * (0.42 + params.softness * 0.24);
    const invTwoSigmaSq = 1 / (2 * radius * radius * 0.34);
    const bulgeOuter = radius * 1.9;
    const compliance = (0.55 + params.softness * 0.95) * (1.25 - params.resistance * 0.65);
    const impulseMag = strength * compliance;
    const plasticRatio = params.viscosity * (1 - params.elasticity * 0.65) * 0.26;

    const px = localPoint.x;
    const py = localPoint.y;
    const pz = localPoint.z;
    const nx = localNormal.x;
    const ny = localNormal.y;
    const nz = localNormal.z;

    let energy = 0;

    for (let i = 0; i < this.vertexCount; i++) {
      const i3 = i * 3;
      const vx = this.restPos[i3] + this.disp[i3];
      const vy = this.restPos[i3 + 1] + this.disp[i3 + 1];
      const vz = this.restPos[i3 + 2] + this.disp[i3 + 2];

      const dx = vx - px;
      const dy = vy - py;
      const dz = vz - pz;
      const distSq = dx * dx + dy * dy + dz * dz;

      if (distSq > bulgeOuter * bulgeOuter) continue;

      const dist = Math.sqrt(distSq);
      const wIndent = Math.exp(-distSq * invTwoSigmaSq);

      // Push inward along surface normal (localized thumb indent)
      const push = impulseMag * wIndent;
      this.vel[i3] -= nx * push * 4.4;
      this.vel[i3 + 1] -= ny * push * 4.4;
      this.vel[i3 + 2] -= nz * push * 4.4;

      if (plasticRatio > 0.01) {
        this.plastic[i3] -= nx * push * plasticRatio;
        this.plastic[i3 + 1] -= ny * push * plasticRatio;
        this.plastic[i3 + 2] -= nz * push * plasticRatio;
      }

      // Volume-preserving surrounding bulge ring
      if (dist > radius * 0.45 && dist < bulgeOuter) {
        const ringT = (dist - radius * 0.45) / (bulgeOuter - radius * 0.45);
        const ringW = Math.sin(ringT * Math.PI) * 0.28 * impulseMag;
        this.vel[i3] += this.restNorm[i3] * ringW * 3.1;
        this.vel[i3 + 1] += this.restNorm[i3 + 1] * ringW * 3.1;
        this.vel[i3 + 2] += this.restNorm[i3 + 2] * ringW * 3.1;
      }

      energy += push;
    }

    return Math.min(1, energy / 18);
  }

  /**
   * Sustained press, kneading, lateral/vertical stretching, and organic twisting.
   */
  public applyPressAndDrag(
    localPoint: THREE.Vector3,
    localNormal: THREE.Vector3,
    localDragDelta: THREE.Vector3,
    holdTime: number,
    params: ToyPhysicsParams,
    dt: number,
  ): { indentEnergy: number; stretchEnergy: number } {
    this.isSleeping = false;
    const clampedDt = Math.min(dt, 0.05);

    const softnessFactor = 0.45 + params.softness * 0.95;
    const resistFactor = 1.18 - params.resistance * 0.62;
    const depthScale = softnessFactor * resistFactor;

    // Smooth saturation as finger holds down
    const holdCurve = 1 - Math.exp(-(holdTime + 0.08) * 3.2);
    const maxIndent = this.approxRadius * (0.28 + params.softness * 0.24) * resistFactor;
    const targetIndent = maxIndent * (0.38 + 0.62 * holdCurve);

    const radius = this.approxRadius * (0.4 + params.softness * 0.22);
    const bulgeRadius = radius * 2.15;
    const invTwoSigmaSq = 1 / (2 * radius * radius * 0.34);

    const px = localPoint.x;
    const py = localPoint.y;
    const pz = localPoint.z;
    const nx = localNormal.x;
    const ny = localNormal.y;
    const nz = localNormal.z;

    const dragLen = localDragDelta.length();
    const stretchFactor =
      (0.75 + params.softness * 0.9 + params.viscosity * 0.45) * (1.15 - params.friction * 0.35);

    // Twist axis around local normal when dragging off-center
    const rx = px - this.center.x;
    const ry = py - this.center.y;
    const rz = pz - this.center.z;

    const pullGain = Math.min(1, clampedDt * (16 + params.softness * 10));
    const plasticGain = clampedDt * (1.2 + params.viscosity * 4.5) * (1 - params.elasticity * 0.72);

    let indentEnergy = 0;
    let stretchEnergy = 0;

    for (let i = 0; i < this.vertexCount; i++) {
      const i3 = i * 3;
      const bx = this.restPos[i3];
      const by = this.restPos[i3 + 1];
      const bz = this.restPos[i3 + 2];

      const dx = bx - px;
      const dy = by - py;
      const dz = bz - pz;
      const distSq = dx * dx + dy * dy + dz * dz;

      if (distSq > bulgeRadius * bulgeRadius) continue;

      const dist = Math.sqrt(distSq);
      const gauss = Math.exp(-distSq * invTwoSigmaSq);

      // Flat-bottomed organic fingertip indentation curve
      const thumbProfile = Math.min(1, gauss * 1.18);

      // Desired local indent displacement
      const desX = -nx * targetIndent * thumbProfile;
      const desY = -ny * targetIndent * thumbProfile;
      const desZ = -nz * targetIndent * thumbProfile;

      // Blend displacement smoothly toward finger indentation
      if (thumbProfile > 0.02) {
        const blend = pullGain * thumbProfile;
        this.disp[i3] += (desX - this.disp[i3]) * blend * 0.72;
        this.disp[i3 + 1] += (desY - this.disp[i3 + 1]) * blend * 0.72;
        this.disp[i3 + 2] += (desZ - this.disp[i3 + 2]) * blend * 0.72;

        // Dampen jitter directly under the pressed finger
        this.vel[i3] *= 1 - 0.35 * thumbProfile;
        this.vel[i3 + 1] *= 1 - 0.35 * thumbProfile;
        this.vel[i3 + 2] *= 1 - 0.35 * thumbProfile;

        // Leave soft memory-foam / dough imprint
        if (plasticGain > 0.002) {
          this.plastic[i3] += (desX * 0.78 - this.plastic[i3]) * plasticGain * thumbProfile;
          this.plastic[i3 + 1] += (desY * 0.78 - this.plastic[i3 + 1]) * plasticGain * thumbProfile;
          this.plastic[i3 + 2] += (desZ * 0.78 - this.plastic[i3 + 2]) * plasticGain * thumbProfile;
        }

        indentEnergy += thumbProfile * clampedDt;
      }

      // Volume-conservation outer bulge ring (squeezes soft mass outward around thumb!)
      if (dist > radius * 0.38 && dist < bulgeRadius) {
        const ringT = (dist - radius * 0.38) / (bulgeRadius - radius * 0.38);
        const ringBell = Math.sin(ringT * Math.PI);
        const bulgeAmt = targetIndent * 0.36 * ringBell * depthScale;

        // Bulge along rest normal + slightly radially away from press point
        const invDist = dist > 1e-4 ? 1 / dist : 0;
        const outX = this.restNorm[i3] * 0.75 + dx * invDist * 0.25;
        const outY = this.restNorm[i3 + 1] * 0.75 + dy * invDist * 0.25;
        const outZ = this.restNorm[i3 + 2] * 0.75 + dz * invDist * 0.25;

        const bulgeBlend = pullGain * 0.35;
        this.disp[i3] += (outX * bulgeAmt - this.disp[i3] * 0.2) * bulgeBlend;
        this.disp[i3 + 1] += (outY * bulgeAmt - this.disp[i3 + 1] * 0.2) * bulgeBlend;
        this.disp[i3 + 2] += (outZ * bulgeAmt - this.disp[i3 + 2] * 0.2) * bulgeBlend;
      }

      // Directional drag stretching + subtle organic twist
      if (dragLen > 0.0005) {
        const stretchW = Math.exp(-distSq / (2 * radius * radius * 0.65));
        const sx = localDragDelta.x * stretchFactor * stretchW;
        const sy = localDragDelta.y * stretchFactor * stretchW;
        const sz = localDragDelta.z * stretchFactor * stretchW;

        this.disp[i3] += sx * 0.85;
        this.disp[i3 + 1] += sy * 0.85;
        this.disp[i3 + 2] += sz * 0.85;

        this.vel[i3] += sx * 5.2;
        this.vel[i3 + 1] += sy * 5.2;
        this.vel[i3 + 2] += sz * 5.2;

        // Subtle asymmetric twist from off-center drag cross product
        const twistScale = 0.06 * stretchW * (0.4 + params.softness * 0.6);
        const tx = ry * localDragDelta.z - rz * localDragDelta.y;
        const ty = rz * localDragDelta.x - rx * localDragDelta.z;
        const tz = rx * localDragDelta.y - ry * localDragDelta.x;
        this.disp[i3] += tx * twistScale;
        this.disp[i3 + 1] += ty * twistScale;
        this.disp[i3 + 2] += tz * twistScale;

        stretchEnergy += dragLen * stretchW;
      }
    }

    return {
      indentEnergy: Math.min(1, indentEnergy * 0.14),
      stretchEnergy: Math.min(1, stretchEnergy * 0.045),
    };
  }

  /**
   * Whole-body squash-and-stretch impulse (used on release jiggle, entrance bounce, or crust shatter).
   */
  public applyGlobalWobble(direction: THREE.Vector3, amplitude: number): void {
    this.isSleeping = false;
    const dir = direction.clone().normalize();
    for (let i = 0; i < this.vertexCount; i++) {
      const i3 = i * 3;
      const rx = this.restPos[i3] - this.center.x;
      const ry = this.restPos[i3 + 1] - this.center.y;
      const rz = this.restPos[i3 + 2] - this.center.z;

      // Height-weighted shear wobble (bottom stays grounded on ceramic dish!)
      const heightFactor = Math.max(0, (this.restPos[i3 + 1] - this.floorY) / (this.approxRadius * 1.6));
      const dot = rx * dir.x + ry * dir.y + rz * dir.z;

      this.vel[i3] += (dir.x * heightFactor * 1.2 - rx * 0.35 * dot) * amplitude;
      this.vel[i3 + 1] += (dir.y * heightFactor * 1.2 - ry * 0.35 * dot) * amplitude;
      this.vel[i3 + 2] += (dir.z * heightFactor * 1.2 - rz * 0.35 * dot) * amplitude;
    }
  }

  /**
   * Release kick: converts stored deformation energy into elastic rebound wobble.
   */
  public applyReleaseBounce(params: ToyPhysicsParams): number {
    this.isSleeping = false;
    let totalMag = 0;
    const elasticKick = 0.55 + params.elasticity * 2.4;

    for (let i = 0; i < this.vertexCount; i++) {
      const i3 = i * 3;
      const dx = this.disp[i3];
      const dy = this.disp[i3 + 1];
      const dz = this.disp[i3 + 2];
      const mag = Math.sqrt(dx * dx + dy * dy + dz * dz);
      totalMag += mag;

      if (params.elasticity > 0.55) {
        // Jelly & cream spring back with lively overshoot
        this.vel[i3] -= dx * elasticKick;
        this.vel[i3 + 1] -= dy * elasticKick;
        this.vel[i3 + 2] -= dz * elasticKick;
      }
    }

    return Math.min(1, totalMag / (this.vertexCount * 0.08));
  }

  /**
   * Advance soft-body spring-damper simulation one frame.
   */
  public step(dt: number, params: ToyPhysicsParams, isPointerHolding: boolean): number {
    if (this.isSleeping) return 0;

    // Sub-step for unconditional numerical stability even on 30Hz or high-elasticity jelly
    const totalDt = Math.min(dt, 0.045);
    const subSteps = 2;
    const h = totalDt / subSteps;

    // Spring parameters mapped cleanly from PRD physical parameters
    // Jelly (high elasticity, high recovery, low viscosity): snappy spring + low damping -> juicy jiggle!
    // Roasted Sweet Potato (low elasticity, slow recovery, high viscosity): soft spring + heavy damping + slow plastic decay!
    const stiffness = 18 + params.elasticity * 125 + params.recovery * 48;
    const damping = 3.2 + (1 - params.elasticity) * 11.5 + params.viscosity * 6.5;
    const plasticDecayRate = 0.55 + params.recovery * 4.2 + params.elasticity * 2.4;
    const coupling = 0.14 + params.softness * 0.16;
    const maxDisp = this.approxRadius * (0.48 + params.softness * 0.24);
    const maxDispSq = maxDisp * maxDisp;

    let totalKinetic = 0;

    for (let s = 0; s < subSteps; s++) {
      // Snapshot disp for smooth Laplacian neighbor coupling
      this.tempDisp.set(this.disp);

      const plasticDecay = Math.exp(-plasticDecayRate * h * (isPointerHolding ? 0.22 : 1.0));

      for (let i = 0; i < this.vertexCount; i++) {
        const i3 = i * 3;

        // Decay slow-rebound memory-foam imprint
        this.plastic[i3] *= plasticDecay;
        this.plastic[i3 + 1] *= plasticDecay;
        this.plastic[i3 + 2] *= plasticDecay;

        // Average neighbor displacement (elastic surface tension & wave propagation)
        const start = this.adjOffsets[i];
        const end = this.adjOffsets[i + 1];
        const count = end - start;
        let avgX = this.tempDisp[i3];
        let avgY = this.tempDisp[i3 + 1];
        let avgZ = this.tempDisp[i3 + 2];

        if (count > 0) {
          let sx = 0;
          let sy = 0;
          let sz = 0;
          for (let e = start; e < end; e++) {
            const n3 = this.adjNeighbors[e] * 3;
            sx += this.tempDisp[n3];
            sy += this.tempDisp[n3 + 1];
            sz += this.tempDisp[n3 + 2];
          }
          const inv = 1 / count;
          avgX = sx * inv;
          avgY = sy * inv;
          avgZ = sz * inv;
        }

        const dx = this.disp[i3];
        const dy = this.disp[i3 + 1];
        const dz = this.disp[i3 + 2];

        // Target rest offset is the lingering plastic memory imprint
        const tx = this.plastic[i3];
        const ty = this.plastic[i3 + 1];
        const tz = this.plastic[i3 + 2];

        // Spring acceleration + Laplacian neighbor pull + viscous damping
        const ax =
          -stiffness * (dx - tx) + (avgX - dx) * stiffness * coupling - damping * this.vel[i3];
        const ay =
          -stiffness * (dy - ty) + (avgY - dy) * stiffness * coupling - damping * this.vel[i3 + 1];
        const az =
          -stiffness * (dz - tz) + (avgZ - dz) * stiffness * coupling - damping * this.vel[i3 + 2];

        let vx = this.vel[i3] + ax * h;
        let vy = this.vel[i3 + 1] + ay * h;
        let vz = this.vel[i3 + 2] + az * h;

        let nx = dx + vx * h;
        let ny = dy + vy * h;
        let nz = dz + vz * h;

        // Floor contact constraint: flatten gently on ceramic plate & bulge radially outward!
        const worldY = this.restPos[i3 + 1] + ny;
        if (worldY < this.floorY) {
          const penetration = this.floorY - worldY;
          ny = this.floorY - this.restPos[i3 + 1];
          if (vy < 0) vy *= -0.15;
          // Radial spread against the plate
          const rx = this.restPos[i3] - this.center.x;
          const rz = this.restPos[i3 + 2] - this.center.z;
          const rLen = Math.sqrt(rx * rx + rz * rz) + 1e-4;
          nx += (rx / rLen) * penetration * 0.45;
          nz += (rz / rLen) * penetration * 0.45;
        }

        // Soft saturation clamp to avoid mesh inversion
        const magSq = nx * nx + ny * ny + nz * nz;
        if (magSq > maxDispSq) {
          const scale = maxDisp / Math.sqrt(magSq);
          nx *= scale;
          ny *= scale;
          nz *= scale;
          vx *= 0.6;
          vy *= 0.6;
          vz *= 0.6;
        }

        this.vel[i3] = vx;
        this.vel[i3 + 1] = vy;
        this.vel[i3 + 2] = vz;
        this.disp[i3] = nx;
        this.disp[i3 + 1] = ny;
        this.disp[i3 + 2] = nz;

        if (s === subSteps - 1) {
          totalKinetic += magSq + (vx * vx + vy * vy + vz * vz) * 0.04;
        }
      }
    }

    // Write positions + subtle stress-responsive surface shading
    const posAttr = this.geometry.attributes.position as THREE.BufferAttribute;
    const posArr = posAttr.array as Float32Array;
    const colorAttr = this.geometry.attributes.color as THREE.BufferAttribute | undefined;
    const colorArr = colorAttr ? (colorAttr.array as Float32Array) : null;

    for (let i = 0; i < this.vertexCount; i++) {
      const i3 = i * 3;
      const dx = this.disp[i3];
      const dy = this.disp[i3 + 1];
      const dz = this.disp[i3 + 2];

      posArr[i3] = this.restPos[i3] + dx;
      posArr[i3 + 1] = this.restPos[i3 + 1] + dy;
      posArr[i3 + 2] = this.restPos[i3 + 2] + dz;

      // Signed compression along rest normal: pressed inward darkens slightly in crevice, bulged brightens subtly
      const normalDot =
        dx * this.restNorm[i3] + dy * this.restNorm[i3 + 1] + dz * this.restNorm[i3 + 2];
      const strain = Math.max(-1, Math.min(1, normalDot / (this.approxRadius * 0.24)));
      this.stress[i] = strain;

      if (colorArr && this.baseColors) {
        // Subtle tactile ambient occlusion inside thumb indent & warm translucent brighten on bulge
        const shade = 1 + strain * 0.085;
        colorArr[i3] = Math.min(1, this.baseColors[i3] * shade);
        colorArr[i3 + 1] = Math.min(1, this.baseColors[i3 + 1] * shade);
        colorArr[i3 + 2] = Math.min(1, this.baseColors[i3 + 2] * shade);
      }
    }

    posAttr.needsUpdate = true;
    if (colorAttr) colorAttr.needsUpdate = true;

    // Recompute normals smoothly for lifelike specular highlights inside indentations
    this.normalSkipCounter++;
    if (totalKinetic > 1e-5 || this.normalSkipCounter % 2 === 0) {
      this.geometry.computeVertexNormals();
    }

    const avgEnergy = totalKinetic / this.vertexCount;
    if (!isPointerHolding && avgEnergy < 1e-7) {
      this.snapToRest();
      this.isSleeping = true;
      return 0;
    }

    return Math.min(1, Math.sqrt(avgEnergy) * 5.5);
  }

  public reset(withPop = true): void {
    this.disp.fill(0);
    this.vel.fill(0);
    this.plastic.fill(0);
    this.snapToRest();
    if (withPop) {
      this.applyGlobalWobble(new THREE.Vector3(0, 1, 0), 1.45);
    } else {
      this.isSleeping = true;
    }
  }

  /**
   * Finds the vertex index closest to a rest-space position so surface accents
   * (like peach jelly leaves or cream pearls) ride along organically with deformation.
   */
  public findNearestVertex(restPoint: THREE.Vector3): number {
    let bestIdx = 0;
    let bestDistSq = Infinity;
    const px = restPoint.x;
    const py = restPoint.y;
    const pz = restPoint.z;
    for (let i = 0; i < this.vertexCount; i++) {
      const i3 = i * 3;
      const dx = this.restPos[i3] - px;
      const dy = this.restPos[i3 + 1] - py;
      const dz = this.restPos[i3 + 2] - pz;
      const dSq = dx * dx + dy * dy + dz * dz;
      if (dSq < bestDistSq) {
        bestDistSq = dSq;
        bestIdx = i;
      }
    }
    return bestIdx;
  }

  public getVertexDisplacement(vertexIndex: number, out: THREE.Vector3): THREE.Vector3 {
    const i3 = vertexIndex * 3;
    return out.set(this.disp[i3], this.disp[i3 + 1], this.disp[i3 + 2]);
  }

  private snapToRest(): void {
    const posAttr = this.geometry.attributes.position as THREE.BufferAttribute;
    (posAttr.array as Float32Array).set(this.restPos);
    posAttr.needsUpdate = true;
    if (this.baseColors && this.geometry.attributes.color) {
      (this.geometry.attributes.color.array as Float32Array).set(this.baseColors);
      this.geometry.attributes.color.needsUpdate = true;
    }
    this.geometry.computeVertexNormals();
  }
}
