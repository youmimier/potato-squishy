import * as THREE from 'three';
import type { ToyPhysicsParams } from '../types/toy';
import type { MaterialPreset } from '../data/materialPresets';

/**
 * True local 3D soft-body mesh deformer with unmistakable per-material feel:
 * - Slow-rising memory foam (deep lingering thumbprint + velvety recovery)
 * - Airy whipped cream (low resistance + silky taffy stretching)
 * - Hyper-bouncy jelly (coupled whole-body harmonic jiggle + fast traveling ripples)
 * - Strong crevice ambient occlusion & subsurface bulge glow so every dent reads clearly in 3D!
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

  // Compact adjacency list for fast Laplacian elastic wave propagation
  private readonly adjOffsets: Int32Array;
  private readonly adjNeighbors: Int32Array;

  // Coupled whole-body squash & wobble oscillator (gives plush toy weight & jelly shiver!)
  private bodySquash = 0;
  private bodySquashVel = 0;
  private bodyTiltX = 0;
  private bodyTiltZ = 0;
  private bodyTiltVelX = 0;
  private bodyTiltVelZ = 0;

  public readonly floorY: number;
  public readonly center: THREE.Vector3;
  public readonly approxRadius: number;
  /** Minimum half-extent (true cross-sectional thickness) to prevent opposite-side poke-through! */
  public readonly minHalfExtent: number;
  /** Per-vertex local clearance to the center/spine so inward indentation NEVER self-intersects */
  private readonly vertexClearance: Float32Array;
  private readonly maxAllowedIndent: number | null;

  /** Live scalar deformation metrics for reactive expressions & surprise particles */
  public currentCompression = 0;
  public currentStretch = 0;
  public currentWobble = 0;

  private isSleeping = true;
  private normalSkipCounter = 0;

  constructor(
    geometry: THREE.BufferGeometry,
    floorY?: number,
    options?: { maxAllowedIndent?: number },
  ) {
    this.geometry = geometry;
    this.maxAllowedIndent = options?.maxAllowedIndent ?? null;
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
    this.minHalfExtent = Math.max(0.22, Math.min(size.x, size.y, size.z) * 0.5);
    this.floorY = floorY ?? box.min.y + 0.012;

    // Precompute each vertex's radial thickness clearance to prevent opposite-side clipping (穿模)!
    this.vertexClearance = new Float32Array(this.vertexCount);
    const isHorizontal = size.x > size.y * 1.25 && size.x > size.z * 1.25;
    for (let i = 0; i < this.vertexCount; i++) {
      const i3 = i * 3;
      const dx = isHorizontal ? 0 : this.restPos[i3] - this.center.x;
      const dy = this.restPos[i3 + 1] - this.center.y;
      const dz = this.restPos[i3 + 2] - this.center.z;
      const radial = Math.sqrt(dx * dx + dy * dy + dz * dz);
      this.vertexClearance[i] = Math.max(0.08, Math.min(this.minHalfExtent, radial));
    }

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

    // Weld UV seam duplicates so both sides move in seamless unison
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
   * Quick tap / poke impulse at exact local-space hit point.
   */
  public applyTapImpulse(
    localPoint: THREE.Vector3,
    localNormal: THREE.Vector3,
    strength: number,
    params: ToyPhysicsParams,
    preset?: MaterialPreset,
  ): number {
    this.isSleeping = false;
    const radius = this.approxRadius * (0.44 + params.softness * 0.24);
    const invTwoSigmaSq = 1 / (2 * radius * radius * 0.34);
    const bulgeOuter = radius * 2.05;
    const depthMult = preset?.deformationParameters.indentDepthScale ?? 1.0;
    const compliance = (0.65 + params.softness * 1.05) * (1.28 - params.resistance * 0.62) * depthMult;
    const impulseMag = strength * compliance;
    const plasticRatio = params.viscosity * (1 - params.elasticity * 0.78) * 0.34;

    const px = localPoint.x;
    const py = localPoint.y;
    const pz = localPoint.z;
    const nx = localNormal.x;
    const ny = localNormal.y;
    const nz = localNormal.z;

    // Coupled whole-body squash & side tilt (scaled by material preset jiggle/squash!)
    const squashMult = preset?.deformationParameters.wholeBodySquash ?? 1.0;
    const jiggleGain = (0.22 + params.elasticity * 0.95) * squashMult;
    this.bodySquashVel -= Math.max(0.15, ny) * strength * 2.6 * jiggleGain;
    this.bodyTiltVelX += (px - this.center.x) * strength * 2.1 * jiggleGain;
    this.bodyTiltVelZ += (pz - this.center.z) * strength * 2.1 * jiggleGain;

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

      const push = impulseMag * wIndent;
      this.vel[i3] -= nx * push * 4.8;
      this.vel[i3 + 1] -= ny * push * 4.8;
      this.vel[i3 + 2] -= nz * push * 4.8;

      if (plasticRatio > 0.01) {
        this.plastic[i3] -= nx * push * plasticRatio;
        this.plastic[i3 + 1] -= ny * push * plasticRatio;
        this.plastic[i3 + 2] -= nz * push * plasticRatio;
      }

      // Volume-preserving surrounding bulge ring
      if (dist > radius * 0.42 && dist < bulgeOuter) {
        const ringT = (dist - radius * 0.42) / (bulgeOuter - radius * 0.42);
        const ringW = Math.sin(ringT * Math.PI) * 0.34 * impulseMag;
        this.vel[i3] += this.restNorm[i3] * ringW * 3.4;
        this.vel[i3 + 1] += this.restNorm[i3 + 1] * ringW * 3.4;
        this.vel[i3 + 2] += this.restNorm[i3 + 2] * ringW * 3.4;
      }

      energy += push;
    }

    this.currentCompression = Math.min(1, this.currentCompression + 0.45);
    return Math.min(1, energy / 16);
  }

  /**
   * Sustained press, kneading, silky stretching, and organic twisting.
   */
  public applyPressAndDrag(
    localPoint: THREE.Vector3,
    localNormal: THREE.Vector3,
    localDragDelta: THREE.Vector3,
    holdTime: number,
    params: ToyPhysicsParams,
    dt: number,
    preset?: MaterialPreset,
  ): { indentEnergy: number; stretchEnergy: number } {
    this.isSleeping = false;
    const clampedDt = Math.min(dt, 0.05);

    const depthMult = preset?.deformationParameters.indentDepthScale ?? 1.0;
    const bulgeMult = preset?.deformationParameters.bulgeRatio ?? 0.42;
    const stretchPresetMult = preset?.stretchParameters.stretchability ?? 1.0;
    const stickyTether = preset?.stretchParameters.stickyTether ?? 0.15;

    const softnessFactor = 0.52 + params.softness * 1.05;
    const resistFactor = 1.24 - params.resistance * 0.62;
    const depthScale = softnessFactor * resistFactor;

    // Continuous 3-tier tactile force gradient:
    // - Light touch (0..0.16s): gentle shallow dimple
    // - Medium press (0.14..0.52s): clear local thumb indent + soft surrounding bulge
    // - Heavy press (0.48..1.15s): deep smooth compression + full volume-conserving lateral spread
    const lightPhase = THREE.MathUtils.smoothstep(holdTime, 0.0, 0.16);
    const mediumPhase = THREE.MathUtils.smoothstep(holdTime, 0.14, 0.52);
    const heavyPhase = THREE.MathUtils.smoothstep(holdTime, 0.48, 1.15);
    const holdCurve = 0.22 + lightPhase * 0.24 + mediumPhase * 0.32 + heavyPhase * 0.22;
    const rawMaxIndent = this.minHalfExtent * (0.34 + params.softness * 0.17) * resistFactor * depthMult;
    const maxIndent =
      this.maxAllowedIndent !== null ? Math.min(rawMaxIndent, this.maxAllowedIndent) : rawMaxIndent;
    const targetIndent = maxIndent * holdCurve;

    // Whole-body plush compression under sustained downward finger weight
    const squashMult = preset?.deformationParameters.wholeBodySquash ?? 1.0;
    const targetSquash = -Math.max(0, localNormal.y) * (0.07 + params.softness * 0.09) * holdCurve * squashMult;
    this.bodySquash += (targetSquash - this.bodySquash) * Math.min(1, clampedDt * 9);
    this.bodyTiltX += ((localPoint.x - this.center.x) * 0.07 * holdCurve - this.bodyTiltX) * Math.min(1, clampedDt * 7);
    this.bodyTiltZ += ((localPoint.z - this.center.z) * 0.07 * holdCurve - this.bodyTiltZ) * Math.min(1, clampedDt * 7);

    const radius = this.minHalfExtent * (0.62 + params.softness * 0.28);
    const bulgeRadius = radius * 2.25;
    const invTwoSigmaSq = 1 / (2 * radius * radius * 0.33);

    const px = localPoint.x;
    const py = localPoint.y;
    const pz = localPoint.z;
    const nx = localNormal.x;
    const ny = localNormal.y;
    const nz = localNormal.z;

    const rawDragLen = localDragDelta.length();
    // Clamp sudden huge pointer jumps so rapid swipes NEVER stretch or tear mesh triangles!
    const dragClampRatio = rawDragLen > 0.16 ? 0.16 / rawDragLen : 1.0;
    const safeDragX = localDragDelta.x * dragClampRatio;
    const safeDragY = localDragDelta.y * dragClampRatio;
    const safeDragZ = localDragDelta.z * dragClampRatio;
    const dragLen = Math.min(rawDragLen, 0.16);
    // Material-driven stretchability (Slime = 2.15x gooey pull, Mochi = 1.48x chewy pull, Foam = 0.74x!)
    const stretchFactor =
      (0.88 + params.softness * 0.95 + (1 - params.resistance) * 0.42) *
      (1.18 - params.friction * 0.32) *
      stretchPresetMult;

    const rx = px - this.center.x;
    const ry = py - this.center.y;
    const rz = pz - this.center.z;

    const pullGain = Math.min(1, clampedDt * (18 + params.softness * 11));
    // Strong lingering imprint for memory-foam sweet potato, near-zero for jelly!
    const plasticGain =
      clampedDt * (1.8 + params.viscosity * 6.0) * Math.max(0, 1 - params.elasticity * 0.88);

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
      const thumbProfile = Math.min(1, gauss * 1.24);

      const desX = -nx * targetIndent * thumbProfile;
      const desY = -ny * targetIndent * thumbProfile;
      const desZ = -nz * targetIndent * thumbProfile;

      if (thumbProfile > 0.02) {
        const blend = pullGain * thumbProfile;
        this.disp[i3] += (desX - this.disp[i3]) * blend * 0.78;
        this.disp[i3 + 1] += (desY - this.disp[i3 + 1]) * blend * 0.78;
        this.disp[i3 + 2] += (desZ - this.disp[i3 + 2]) * blend * 0.78;

        this.vel[i3] *= 1 - 0.38 * thumbProfile;
        this.vel[i3 + 1] *= 1 - 0.38 * thumbProfile;
        this.vel[i3 + 2] *= 1 - 0.38 * thumbProfile;

        if (plasticGain > 0.002) {
          this.plastic[i3] += (desX * 0.88 - this.plastic[i3]) * plasticGain * thumbProfile;
          this.plastic[i3 + 1] += (desY * 0.88 - this.plastic[i3 + 1]) * plasticGain * thumbProfile;
          this.plastic[i3 + 2] += (desZ * 0.88 - this.plastic[i3 + 2]) * plasticGain * thumbProfile;
        }

        indentEnergy += thumbProfile * clampedDt;
      }

      // Rich volume-conservation outer bulge ring (modulated by preset bulgeRatio!)
      if (dist > radius * 0.36 && dist < bulgeRadius) {
        const ringT = (dist - radius * 0.36) / (bulgeRadius - radius * 0.36);
        const ringBell = Math.sin(ringT * Math.PI);
        const bulgeAmt = targetIndent * bulgeMult * ringBell * depthScale;

        const invDist = dist > 1e-4 ? 1 / dist : 0;
        const outX = this.restNorm[i3] * 0.72 + dx * invDist * 0.28;
        const outY = this.restNorm[i3 + 1] * 0.72 + dy * invDist * 0.28;
        const outZ = this.restNorm[i3 + 2] * 0.72 + dz * invDist * 0.28;

        const bulgeBlend = pullGain * 0.38;
        this.disp[i3] += (outX * bulgeAmt - this.disp[i3] * 0.18) * bulgeBlend;
        this.disp[i3 + 1] += (outY * bulgeAmt - this.disp[i3 + 1] * 0.18) * bulgeBlend;
        this.disp[i3 + 2] += (outZ * bulgeAmt - this.disp[i3 + 2] * 0.18) * bulgeBlend;
      }

      // Directional drag stretching + subtle twist
      if (dragLen > 0.0004) {
        const stretchW = Math.exp(-distSq / (2 * radius * radius * 0.72));
        const sx = safeDragX * stretchFactor * stretchW;
        const sy = safeDragY * stretchFactor * stretchW;
        const sz = safeDragZ * stretchFactor * stretchW;

        this.disp[i3] += sx * 0.92;
        this.disp[i3 + 1] += sy * 0.92;
        this.disp[i3 + 2] += sz * 0.92;

        // Sticky tether cohesion (Slime & Mochi hold stretched taffy ridges that slowly reflow!)
        if (stickyTether > 0.25) {
          const tetherPull = stickyTether * 0.58 * stretchW;
          this.plastic[i3] += sx * tetherPull;
          this.plastic[i3 + 1] += sy * tetherPull + dragLen * stickyTether * 0.12 * stretchW;
          this.plastic[i3 + 2] += sz * tetherPull;
        }

        this.vel[i3] += sx * 5.2;
        this.vel[i3 + 1] += sy * 5.2;
        this.vel[i3 + 2] += sz * 5.2;

        const twistScale = 0.07 * stretchW * (0.4 + params.softness * 0.6);
        const tx = ry * safeDragZ - rz * safeDragY;
        const ty = rz * safeDragX - rx * safeDragZ;
        const tz = rx * safeDragY - ry * safeDragX;
        this.disp[i3] += tx * twistScale;
        this.disp[i3 + 1] += ty * twistScale;
        this.disp[i3 + 2] += tz * twistScale;

        stretchEnergy += dragLen * stretchW;
      }
    }

    this.currentCompression = Math.min(1, holdCurve * (0.55 + params.softness * 0.45));
    this.currentStretch = Math.min(1, this.currentStretch * 0.8 + stretchEnergy * 0.07);

    return {
      indentEnergy: Math.min(1, indentEnergy * 0.16),
      stretchEnergy: Math.min(1, stretchEnergy * 0.05),
    };
  }

  public applyGlobalWobble(direction: THREE.Vector3, amplitude: number): void {
    this.isSleeping = false;
    const dir = direction.clone().normalize();
    this.bodySquashVel += dir.y * amplitude * 1.1;
    this.bodyTiltVelX += dir.x * amplitude * 0.9;
    this.bodyTiltVelZ += dir.z * amplitude * 0.9;

    for (let i = 0; i < this.vertexCount; i++) {
      const i3 = i * 3;
      const rx = this.restPos[i3] - this.center.x;
      const ry = this.restPos[i3 + 1] - this.center.y;
      const rz = this.restPos[i3 + 2] - this.center.z;

      const heightFactor = Math.max(0, (this.restPos[i3 + 1] - this.floorY) / (this.approxRadius * 1.6));
      const dot = rx * dir.x + ry * dir.y + rz * dir.z;

      this.vel[i3] += (dir.x * heightFactor * 1.25 - rx * 0.35 * dot) * amplitude;
      this.vel[i3 + 1] += (dir.y * heightFactor * 1.25 - ry * 0.35 * dot) * amplitude;
      this.vel[i3 + 2] += (dir.z * heightFactor * 1.25 - rz * 0.35 * dot) * amplitude;
    }
  }

  public applyReleaseBounce(params: ToyPhysicsParams): number {
    this.isSleeping = false;
    let totalMag = 0;
    const elasticKick = 0.5 + params.elasticity * 3.1;

    // Dramatic springy whole-body rebound for Peach Jelly, calm rise for Roasted Sweet Potato!
    if (params.elasticity > 0.5) {
      this.bodySquashVel -= this.bodySquash * (6 + params.elasticity * 14);
      this.bodyTiltVelX -= this.bodyTiltX * (5 + params.elasticity * 10);
      this.bodyTiltVelZ -= this.bodyTiltZ * (5 + params.elasticity * 10);
    }

    for (let i = 0; i < this.vertexCount; i++) {
      const i3 = i * 3;
      const dx = this.disp[i3];
      const dy = this.disp[i3 + 1];
      const dz = this.disp[i3 + 2];
      const mag = Math.sqrt(dx * dx + dy * dy + dz * dz);
      totalMag += mag;

      if (params.elasticity > 0.45) {
        this.vel[i3] -= dx * elasticKick;
        this.vel[i3 + 1] -= dy * elasticKick;
        this.vel[i3 + 2] -= dz * elasticKick;
      }
    }

    return Math.min(1, totalMag / (this.vertexCount * 0.075));
  }

  public step(
    dt: number,
    params: ToyPhysicsParams,
    isPointerHolding: boolean,
    preset?: MaterialPreset,
  ): number {
    if (this.isSleeping) {
      this.currentCompression *= 0.85;
      this.currentStretch *= 0.85;
      this.currentWobble *= 0.85;
      return 0;
    }

    const totalDt = Math.min(dt, 0.045);
    const subSteps = 2;
    const h = totalDt / subSteps;

    const dampingMult = preset?.recoveryParameters.dampingBoost ?? 1.0;
    const jiggleCycles = preset?.recoveryParameters.jiggleCycles ?? 1.0;
    const reflowMult = preset?.stretchParameters.reflowRate ?? 1.0;
    const stretchCeiling = preset ? Math.max(1.0, Math.min(1.55, preset.stretchParameters.stretchability * 0.72)) : 1.0;

    // Sharp material contrast driven by MaterialPreset + physics sliders:
    const stiffness = 14 + params.elasticity * 148 + params.recovery * 42;
    const damping = (1.65 + (1 - params.elasticity) * 12.8 + params.viscosity * 6.2) * dampingMult;
    const plasticDecayRate = (0.28 + Math.pow(params.recovery, 1.35) * 4.8 + params.elasticity * 3.0) * reflowMult;
    const coupling = 0.16 + params.softness * 0.16;
    const baseMaxDisp = this.minHalfExtent * (0.46 + params.softness * 0.16) * stretchCeiling;
    const maxDisp =
      this.maxAllowedIndent !== null ? Math.min(baseMaxDisp, this.maxAllowedIndent * 1.15) : baseMaxDisp;
    const maxDispSq = maxDisp * maxDisp;

    // Whole-body jelly/plush harmonic oscillator
    const bodyK = 22 + params.elasticity * 120;
    const bodyDamp = (1.9 + (1 - params.elasticity) * 9.5 + params.viscosity * 4.0) / Math.max(0.5, jiggleCycles);

    let totalKinetic = 0;

    for (let s = 0; s < subSteps; s++) {
      if (!isPointerHolding) {
        this.bodySquashVel += (-bodyK * this.bodySquash - bodyDamp * this.bodySquashVel) * h;
        this.bodySquash += this.bodySquashVel * h;
        this.bodyTiltVelX += (-bodyK * 0.78 * this.bodyTiltX - bodyDamp * 0.9 * this.bodyTiltVelX) * h;
        this.bodyTiltX += this.bodyTiltVelX * h;
        this.bodyTiltVelZ += (-bodyK * 0.78 * this.bodyTiltZ - bodyDamp * 0.9 * this.bodyTiltVelZ) * h;
        this.bodyTiltZ += this.bodyTiltVelZ * h;
      }

      this.tempDisp.set(this.disp);
      const plasticDecay = Math.exp(-plasticDecayRate * h * (isPointerHolding ? 0.16 : 1.0));

      for (let i = 0; i < this.vertexCount; i++) {
        const i3 = i * 3;

        this.plastic[i3] *= plasticDecay;
        this.plastic[i3 + 1] *= plasticDecay;
        this.plastic[i3 + 2] *= plasticDecay;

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

        const tx = this.plastic[i3];
        const ty = this.plastic[i3 + 1];
        const tz = this.plastic[i3 + 2];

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

        const worldY = this.restPos[i3 + 1] + ny;
        if (worldY < this.floorY) {
          const penetration = this.floorY - worldY;
          ny = this.floorY - this.restPos[i3 + 1];
          if (vy < 0) vy *= -0.15;
          const rx = this.restPos[i3] - this.center.x;
          const rz = this.restPos[i3 + 2] - this.center.z;
          const rLen = Math.sqrt(rx * rx + rz * rz) + 1e-4;
          nx += (rx / rLen) * penetration * 0.52;
          nz += (rz / rLen) * penetration * 0.52;
        }

        // Strict inward penetration clamp against local cross-sectional thickness (ZERO opposite-side poke-through!)
        const inwardDot = -(
          nx * this.restNorm[i3] +
          ny * this.restNorm[i3 + 1] +
          nz * this.restNorm[i3 + 2]
        );
        const maxInwardForVert =
          this.maxAllowedIndent !== null
            ? Math.min(this.vertexClearance[i] * 0.52, this.maxAllowedIndent)
            : this.vertexClearance[i] * 0.52;
        if (inwardDot > maxInwardForVert) {
          const excess = inwardDot - maxInwardForVert;
          nx += this.restNorm[i3] * excess;
          ny += this.restNorm[i3 + 1] * excess;
          nz += this.restNorm[i3 + 2] * excess;
          vx *= 0.4;
          vy *= 0.4;
          vz *= 0.4;
        }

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

    // Apply local vertex displacement + coupled volume-preserving whole-body squash/tilt!
    const posAttr = this.geometry.attributes.position as THREE.BufferAttribute;
    const posArr = posAttr.array as Float32Array;
    const colorAttr = this.geometry.attributes.color as THREE.BufferAttribute | undefined;
    const colorArr = colorAttr ? (colorAttr.array as Float32Array) : null;

    const squashY = 1 + this.bodySquash;
    const squashXZ = 1 / Math.sqrt(Math.max(0.65, squashY)); // True volume conservation!
    const invHeight = 1 / Math.max(0.5, this.approxRadius * 1.6);

    for (let i = 0; i < this.vertexCount; i++) {
      const i3 = i * 3;
      const rx = this.restPos[i3];
      const ry = this.restPos[i3 + 1];
      const rz = this.restPos[i3 + 2];

      const hNorm = Math.max(0, (ry - this.floorY) * invHeight);
      const dx = this.disp[i3];
      const dy = this.disp[i3 + 1];
      const dz = this.disp[i3 + 2];

      // Coupled squash + shear jiggle anchored cleanly at the porcelain dish
      const sx = (rx - this.center.x) * squashXZ + this.center.x + this.bodyTiltX * hNorm;
      const sy = this.floorY + (ry - this.floorY) * squashY;
      const sz = (rz - this.center.z) * squashXZ + this.center.z + this.bodyTiltZ * hNorm;

      posArr[i3] = sx + dx;
      posArr[i3 + 1] = Math.max(this.floorY, sy + dy);
      posArr[i3 + 2] = sz + dz;

      // Rich crevice ambient occlusion inside thumb indent + warm subsurface glow on bulged rim!
      const normalDot =
        dx * this.restNorm[i3] + dy * this.restNorm[i3 + 1] + dz * this.restNorm[i3 + 2];
      const strain = Math.max(-1, Math.min(1, normalDot / (this.approxRadius * 0.2)));
      this.stress[i] = strain;

      if (colorArr && this.baseColors) {
        const shade = strain < 0 ? 1 + strain * 0.21 : 1 + strain * 0.12;
        colorArr[i3] = Math.min(1, this.baseColors[i3] * shade);
        colorArr[i3 + 1] = Math.min(1, this.baseColors[i3 + 1] * (strain < 0 ? shade * 0.96 : shade));
        colorArr[i3 + 2] = Math.min(1, this.baseColors[i3 + 2] * (strain < 0 ? shade * 0.94 : shade));
      }
    }

    posAttr.needsUpdate = true;
    if (colorAttr) colorAttr.needsUpdate = true;

    this.normalSkipCounter++;
    if (totalKinetic > 1e-5 || this.normalSkipCounter % 2 === 0) {
      this.geometry.computeVertexNormals();
    }

    const bodyEnergy =
      this.bodySquash * this.bodySquash +
      this.bodySquashVel * this.bodySquashVel * 0.02 +
      this.bodyTiltX * this.bodyTiltX +
      this.bodyTiltZ * this.bodyTiltZ +
      (this.bodyTiltVelX * this.bodyTiltVelX + this.bodyTiltVelZ * this.bodyTiltVelZ) * 0.02;

    const avgEnergy = totalKinetic / this.vertexCount + bodyEnergy * 0.25;
    this.currentWobble = Math.min(1, Math.sqrt(bodyEnergy) * 3.8);
    if (!isPointerHolding) {
      this.currentCompression *= Math.exp(-6.5 * totalDt);
      this.currentStretch *= Math.exp(-7.5 * totalDt);
    }

    if (!isPointerHolding && avgEnergy < 1e-7) {
      this.snapToRest();
      this.isSleeping = true;
      this.currentCompression = 0;
      this.currentStretch = 0;
      this.currentWobble = 0;
      return 0;
    }

    return Math.min(1, Math.sqrt(avgEnergy) * 5.8);
  }

  public reset(withPop = true): void {
    this.disp.fill(0);
    this.vel.fill(0);
    this.plastic.fill(0);
    this.bodySquash = 0;
    this.bodySquashVel = 0;
    this.bodyTiltX = 0;
    this.bodyTiltZ = 0;
    this.bodyTiltVelX = 0;
    this.bodyTiltVelZ = 0;
    this.snapToRest();
    if (withPop) {
      this.applyGlobalWobble(new THREE.Vector3(0, 1, 0), 1.6);
    } else {
      this.isSleeping = true;
    }
  }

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

  /**
   * Returns live world-ready position of a deformed vertex (including coupled squash/tilt!)
   * so eyes, cheeks, butter pat, leaves, and sugar pearls stay 100% glued to the toy surface.
   */
  public getLiveVertexPosition(vertexIndex: number, out: THREE.Vector3): THREE.Vector3 {
    const posArr = (this.geometry.attributes.position as THREE.BufferAttribute).array as Float32Array;
    const i3 = vertexIndex * 3;
    return out.set(posArr[i3], posArr[i3 + 1], posArr[i3 + 2]);
  }

  public getLiveVertexNormal(vertexIndex: number, out: THREE.Vector3): THREE.Vector3 {
    const normArr = (this.geometry.attributes.normal as THREE.BufferAttribute).array as Float32Array;
    const i3 = vertexIndex * 3;
    return out.set(normArr[i3], normArr[i3 + 1], normArr[i3 + 2]).normalize();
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
