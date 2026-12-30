import * as THREE from 'three';
import type { ToyPhysicsParams } from '../types/toy';
import type { MaterialPreset } from '../data/materialPresets';

/**
 * True local 3D soft-body mesh deformer (V2.5 Material Lab Edition):
 * Supports distinct physical regimes across all 8 materials via unified MaterialPreset profiles:
 * - slow-foam: deep smooth dent + slow 1.2–2.5s memory rise + subtle secondary puff rebound
 * - bouncy-jelly: crisp bulge + fast 0.25–0.65s elastic overshoot + harmonic whole-body shiver
 * - stretchy-slime: lateral spread + high-cohesion drag tethers + slow viscous reflow
 * - mochi-dough: rounded dough dent + chewy tear-free stretch + gentle lingering recovery (0.7–1.4s)
 * - whipped-cream: local collapse + pronounced lateral piling + sculpted retention until restored
 * - kinetic-sand: granular compaction + displaced edge rim + ZERO elastic bounce + smooth reshape
 * - crystal-putty: firmer localized crisp dent + moderate bulge + clean 0.5–1.0s elastic shimmer
 * - cloud-mousse: widest airy low-bulge compression + hushed slow 1.2–2.2s bounce-free expansion
 */
export class SoftBodyDeformer {
  public readonly geometry: THREE.BufferGeometry;
  public readonly vertexCount: number;

  private readonly restPos: Float32Array;
  private readonly restNorm: Float32Array;
  private readonly disp: Float32Array;
  private readonly vel: Float32Array;
  /** Transient viscoelastic memory displacement (decays smoothly after release) */
  private readonly plastic: Float32Array;
  /** Semi-permanent sculpted retention (cream piling & kinetic-sand compacted dents; cleared on reset/reshape) */
  private readonly retainedPlastic: Float32Array;
  private readonly tempDisp: Float32Array;
  private readonly baseColors: Float32Array | null;
  private readonly stress: Float32Array;
  private readonly strainAttr: THREE.BufferAttribute;

  // Compact adjacency list for fast Laplacian elastic wave propagation
  private readonly adjOffsets: Int32Array;
  private readonly adjNeighbors: Int32Array;

  // Coupled whole-body squash & wobble oscillator
  private bodySquash = 0;
  private bodySquashVel = 0;
  private bodyTiltX = 0;
  private bodyTiltZ = 0;
  private bodyTiltVelX = 0;
  private bodyTiltVelZ = 0;

  // Slow-foam 3-stage recovery tracker (release -> slow rise -> gentle secondary rebound)
  private foamReleaseTimer = -1;
  private foamSecondaryTriggered = false;
  private foamPeakMagnitude = 0;

  // Smooth reshape animation timer (for kinetic-sand / cream re-molding)
  private reshapeActive = false;

  public readonly floorY: number;
  public readonly center: THREE.Vector3;
  public readonly approxRadius: number;
  public readonly minHalfExtent: number;
  private readonly vertexClearance: Float32Array;
  private readonly maxAllowedIndent: number | null;

  /** Live scalar deformation metrics for internal structures, shaders, bag coupling & tests */
  public currentCompression = 0;
  public currentStretch = 0;
  public currentWobble = 0;
  public maxLiveDisplacement = 0;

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
    this.retainedPlastic = new Float32Array(this.vertexCount * 3);
    this.tempDisp = new Float32Array(this.vertexCount * 3);
    this.stress = new Float32Array(this.vertexCount);

    // Attach object-space rest coordinates & live strain attribute for triplanar micro-texture shader!
    geometry.setAttribute('aRestPos', new THREE.BufferAttribute(new Float32Array(this.restPos), 3));
    geometry.setAttribute(
      'aRestNormal',
      new THREE.BufferAttribute(new Float32Array(this.restNorm), 3),
    );
    this.strainAttr = new THREE.BufferAttribute(this.stress, 1);
    this.strainAttr.setUsage(THREE.DynamicDrawUsage);
    geometry.setAttribute('aStrain', this.strainAttr);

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

    // Precompute radial thickness clearance per vertex so inward indentation NEVER self-intersects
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
    this.reshapeActive = false;
    this.foamReleaseTimer = -1;
    this.foamSecondaryTriggered = false;

    const def = preset?.deformationProfile;
    const mode = def?.behaviorMode ?? 'foam';
    const radiusScale = def?.indentRadiusScale ?? 1.0;
    const depthMult = def?.indentDepthScale ?? 1.0;
    const bulgeMult = def?.bulgeRatio ?? 0.42;
    const plasticRetention = def?.plasticRetention ?? 0.0;

    const radius = this.approxRadius * (0.38 + params.softness * 0.22) * radiusScale;
    const sharpness = 0.26 + (1 - (def?.rimCrispness ?? 0.35)) * 0.16;
    const invTwoSigmaSq = 1 / (2 * radius * radius * sharpness);
    const bulgeOuter = radius * (mode === 'mousse' ? 1.85 : 2.1);

    const compliance =
      (0.62 + params.softness * 1.02) * (1.26 - params.resistance * 0.62) * depthMult;
    const impulseMag = strength * compliance;
    const plasticRatio =
      mode === 'sand'
        ? 0.56
        : mode === 'cream'
          ? 0.44
          : mode === 'foam'
            ? 0.42
            : params.viscosity * (1 - params.elasticity * 0.78) * 0.34;

    const px = localPoint.x;
    const py = localPoint.y;
    const pz = localPoint.z;
    const nx = localNormal.x;
    const ny = localNormal.y;
    const nz = localNormal.z;

    // Coupled whole-body squash & side tilt (sand barely wobbles; jelly bounces dramatically!)
    const squashMult = def?.wholeBodySquash ?? 1.0;
    const jiggleGain =
      mode === 'sand'
        ? 0.08
        : mode === 'mousse' || mode === 'foam'
          ? 0.38 * squashMult
          : (0.28 + params.elasticity * 0.98) * squashMult;
    this.bodySquashVel -= Math.max(0.15, ny) * strength * 2.5 * jiggleGain;
    this.bodyTiltVelX += (px - this.center.x) * strength * 2.0 * jiggleGain;
    this.bodyTiltVelZ += (pz - this.center.z) * strength * 2.0 * jiggleGain;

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

      if (mode === 'sand') {
        // Direct granular compaction instead of elastic velocity impulse!
        const compact = push * 0.14;
        this.disp[i3] -= nx * compact;
        this.disp[i3 + 1] -= ny * compact;
        this.disp[i3 + 2] -= nz * compact;
        this.retainedPlastic[i3] -= nx * compact * 0.92;
        this.retainedPlastic[i3 + 1] -= ny * compact * 0.92;
        this.retainedPlastic[i3 + 2] -= nz * compact * 0.92;
      } else {
        const velKick = mode === 'foam' || mode === 'mousse' ? 3.2 : 4.8;
        this.vel[i3] -= nx * push * velKick;
        this.vel[i3 + 1] -= ny * push * velKick;
        this.vel[i3 + 2] -= nz * push * velKick;

        if (plasticRatio > 0.01) {
          this.plastic[i3] -= nx * push * plasticRatio * 0.16;
          this.plastic[i3 + 1] -= ny * push * plasticRatio * 0.16;
          this.plastic[i3 + 2] -= nz * push * plasticRatio * 0.16;
        }
        if (plasticRetention > 0.25) {
          const ret = push * plasticRetention * 0.11;
          this.retainedPlastic[i3] -= nx * ret;
          this.retainedPlastic[i3 + 1] -= ny * ret;
          this.retainedPlastic[i3 + 2] -= nz * ret;
        }
      }

      // Volume-preserving surrounding bulge / displaced rim
      if (dist > radius * 0.4 && dist < bulgeOuter) {
        const ringT = (dist - radius * 0.4) / (bulgeOuter - radius * 0.4);
        const ringW = Math.sin(ringT * Math.PI) * bulgeMult * impulseMag;
        if (mode === 'sand') {
          const rimHeap = ringW * 0.095;
          this.disp[i3] += this.restNorm[i3] * rimHeap;
          this.disp[i3 + 1] += this.restNorm[i3 + 1] * rimHeap;
          this.disp[i3 + 2] += this.restNorm[i3 + 2] * rimHeap;
          this.retainedPlastic[i3] += this.restNorm[i3] * rimHeap * 0.88;
          this.retainedPlastic[i3 + 1] += this.restNorm[i3 + 1] * rimHeap * 0.88;
          this.retainedPlastic[i3 + 2] += this.restNorm[i3 + 2] * rimHeap * 0.88;
        } else {
          this.vel[i3] += this.restNorm[i3] * ringW * 3.4;
          this.vel[i3 + 1] += this.restNorm[i3 + 1] * ringW * 3.4;
          this.vel[i3 + 2] += this.restNorm[i3 + 2] * ringW * 3.4;
        }
      }

      energy += push;
    }

    this.currentCompression = Math.min(1, this.currentCompression + 0.45);
    return Math.min(1, energy / 16);
  }

  /**
   * Sustained press, kneading, stretching, cream piling, and granular sand compaction.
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
    this.reshapeActive = false;
    this.foamReleaseTimer = -1;
    this.foamSecondaryTriggered = false;
    const clampedDt = Math.min(dt, 0.05);

    const def = preset?.deformationProfile;
    const mode = def?.behaviorMode ?? 'foam';
    const depthMult = def?.indentDepthScale ?? 1.0;
    const radiusScale = def?.indentRadiusScale ?? 1.0;
    const bulgeMult = def?.bulgeRatio ?? 0.42;
    const stretchPresetMult = def?.stretchScale ?? 1.0;
    const stickyTether = def?.stickyTether ?? 0.15;
    const plasticRetention = def?.plasticRetention ?? 0.0;
    const rimCrispness = def?.rimCrispness ?? 0.35;

    const softnessFactor = 0.54 + params.softness * 1.02;
    const resistFactor = 1.24 - params.resistance * 0.6;
    const depthScale = softnessFactor * resistFactor;

    // 3-tier continuous press gradient: light touch -> medium press -> deep heavy press
    const lightPhase = THREE.MathUtils.smoothstep(holdTime, 0.0, 0.16);
    const mediumPhase = THREE.MathUtils.smoothstep(holdTime, 0.14, 0.52);
    const heavyPhase = THREE.MathUtils.smoothstep(holdTime, 0.48, 1.15);
    const holdCurve = 0.22 + lightPhase * 0.24 + mediumPhase * 0.32 + heavyPhase * 0.22;
    const rawMaxIndent =
      this.minHalfExtent * (0.34 + params.softness * 0.17) * resistFactor * depthMult;
    const maxIndent =
      this.maxAllowedIndent !== null ? Math.min(rawMaxIndent, this.maxAllowedIndent) : rawMaxIndent;
    const targetIndent = maxIndent * holdCurve;

    // Whole-body compression (minimal elastic tilt for kinetic sand!)
    const squashMult = def?.wholeBodySquash ?? 1.0;
    const targetSquash =
      -Math.max(0, localNormal.y) * (0.065 + params.softness * 0.09) * holdCurve * squashMult;
    const squashLerp = mode === 'sand' ? 4.5 : 9.0;
    this.bodySquash += (targetSquash - this.bodySquash) * Math.min(1, clampedDt * squashLerp);
    if (mode !== 'sand') {
      this.bodyTiltX +=
        ((localPoint.x - this.center.x) * 0.07 * holdCurve - this.bodyTiltX) *
        Math.min(1, clampedDt * 7);
      this.bodyTiltZ +=
        ((localPoint.z - this.center.z) * 0.07 * holdCurve - this.bodyTiltZ) *
        Math.min(1, clampedDt * 7);
    }

    const radius = this.minHalfExtent * (0.58 + params.softness * 0.26) * radiusScale;
    const bulgeRadius = radius * (mode === 'mousse' ? 1.9 : 2.3);
    const gaussWidth = 0.24 + (1 - rimCrispness) * 0.18;
    const invTwoSigmaSq = 1 / (2 * radius * radius * gaussWidth);

    const px = localPoint.x;
    const py = localPoint.y;
    const pz = localPoint.z;
    const nx = localNormal.x;
    const ny = localNormal.y;
    const nz = localNormal.z;

    const rawDragLen = localDragDelta.length();
    const dragClampRatio = rawDragLen > 0.16 ? 0.16 / rawDragLen : 1.0;
    const safeDragX = localDragDelta.x * dragClampRatio;
    const safeDragY = localDragDelta.y * dragClampRatio;
    const safeDragZ = localDragDelta.z * dragClampRatio;
    const dragLen = Math.min(rawDragLen, 0.16);

    const stretchFactor =
      (0.84 + params.softness * 0.92 + (1 - params.resistance) * 0.4) *
      (1.16 - params.friction * 0.3) *
      stretchPresetMult;

    const rx = px - this.center.x;
    const ry = py - this.center.y;
    const rz = pz - this.center.z;

    const pullGain = Math.min(1, clampedDt * (16 + params.softness * 12));
    // Strong lingering memory imprint for foam/mousse/slime/mochi; permanent retention for cream/sand!
    const plasticGain =
      mode === 'foam'
        ? clampedDt * 5.8
        : mode === 'mousse'
          ? clampedDt * 5.2
          : mode === 'mochi'
            ? clampedDt * 3.8
            : mode === 'slime'
              ? clampedDt * 6.4
              : clampedDt * (1.6 + params.viscosity * 5.5) * Math.max(0, 1 - params.elasticity * 0.88);
    const retainGain = plasticRetention > 0.05 ? clampedDt * (2.6 + plasticRetention * 5.2) : 0;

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
      // Mousse has extra broad velvety flat-bottom compression; crystal/sand have crisp localized rim
      const thumbProfile =
        mode === 'crystal' || mode === 'sand'
          ? Math.min(1, Math.pow(gauss, 0.85) * 1.18)
          : Math.min(1, gauss * 1.24);

      const desX = -nx * targetIndent * thumbProfile;
      const desY = -ny * targetIndent * thumbProfile;
      const desZ = -nz * targetIndent * thumbProfile;

      if (thumbProfile > 0.02) {
        const blend = pullGain * thumbProfile;
        this.disp[i3] += (desX - this.disp[i3]) * blend * 0.78;
        this.disp[i3 + 1] += (desY - this.disp[i3 + 1]) * blend * 0.78;
        this.disp[i3 + 2] += (desZ - this.disp[i3 + 2]) * blend * 0.78;

        this.vel[i3] *= 1 - 0.42 * thumbProfile;
        this.vel[i3 + 1] *= 1 - 0.42 * thumbProfile;
        this.vel[i3 + 2] *= 1 - 0.42 * thumbProfile;

        if (plasticGain > 0.002) {
          const pScale = mode === 'foam' || mode === 'mousse' ? 0.96 : 0.86;
          this.plastic[i3] += (desX * pScale - this.plastic[i3]) * Math.min(1, plasticGain * thumbProfile);
          this.plastic[i3 + 1] +=
            (desY * pScale - this.plastic[i3 + 1]) * Math.min(1, plasticGain * thumbProfile);
          this.plastic[i3 + 2] +=
            (desZ * pScale - this.plastic[i3 + 2]) * Math.min(1, plasticGain * thumbProfile);
        }

        // Semi-permanent sculpted shape retention (whipped-cream collapse & kinetic-sand compaction!)
        if (retainGain > 0.002) {
          const rScale = mode === 'sand' ? 0.94 : plasticRetention;
          const rBlend = Math.min(1, retainGain * thumbProfile);
          this.retainedPlastic[i3] += (desX * rScale - this.retainedPlastic[i3]) * rBlend;
          this.retainedPlastic[i3 + 1] += (desY * rScale - this.retainedPlastic[i3 + 1]) * rBlend;
          this.retainedPlastic[i3 + 2] += (desZ * rScale - this.retainedPlastic[i3 + 2]) * rBlend;
        }

        indentEnergy += thumbProfile * clampedDt;
      }

      // Volume-preserving bulge / lateral piling (whipped-cream folds, sand rim heap, slime ooze spread!)
      if (dist > radius * 0.34 && dist < bulgeRadius) {
        const ringT = (dist - radius * 0.34) / (bulgeRadius - radius * 0.34);
        const ringBell = Math.sin(ringT * Math.PI);
        const creamFold =
          mode === 'cream'
            ? 1 + Math.sin(Math.atan2(dz, dx) * 7 + dist * 8) * 0.16
            : 1.0;
        const bulgeAmt = targetIndent * bulgeMult * ringBell * depthScale * creamFold;

        const invDist = dist > 1e-4 ? 1 / dist : 0;
        const lateralBias = mode === 'slime' || mode === 'cream' ? 0.46 : 0.28;
        const outX = this.restNorm[i3] * (1 - lateralBias) + dx * invDist * lateralBias;
        const outY = this.restNorm[i3 + 1] * (1 - lateralBias) + dy * invDist * lateralBias;
        const outZ = this.restNorm[i3 + 2] * (1 - lateralBias) + dz * invDist * lateralBias;

        const bulgeBlend = pullGain * (mode === 'cream' || mode === 'sand' ? 0.46 : 0.38);
        this.disp[i3] += (outX * bulgeAmt - this.disp[i3] * 0.16) * bulgeBlend;
        this.disp[i3 + 1] += (outY * bulgeAmt - this.disp[i3 + 1] * 0.16) * bulgeBlend;
        this.disp[i3 + 2] += (outZ * bulgeAmt - this.disp[i3 + 2] * 0.16) * bulgeBlend;

        // Cream & sand retain the piled-up rim around the finger depression!
        if (retainGain > 0.002 && (mode === 'cream' || mode === 'sand')) {
          const heapShare = mode === 'sand' ? 0.62 : 0.48;
          const rb = Math.min(1, retainGain * 0.35 * ringBell);
          this.retainedPlastic[i3] += (outX * bulgeAmt * heapShare - this.retainedPlastic[i3]) * rb;
          this.retainedPlastic[i3 + 1] +=
            (outY * bulgeAmt * heapShare - this.retainedPlastic[i3 + 1]) * rb;
          this.retainedPlastic[i3 + 2] +=
            (outZ * bulgeAmt * heapShare - this.retainedPlastic[i3 + 2]) * rb;
        }
      }

      // Directional drag stretching / cream pushing / granular sand raking
      if (dragLen > 0.0004) {
        const stretchW = Math.exp(-distSq / (2 * radius * radius * 0.72));
        const sx = safeDragX * stretchFactor * stretchW;
        const sy = safeDragY * stretchFactor * stretchW;
        const sz = safeDragZ * stretchFactor * stretchW;

        // For cream, cap extreme elongation so it piles up softly instead of infinite strings (Section 4.5C)
        const dragApply = mode === 'cream' ? 0.65 : mode === 'sand' ? 0.32 : 0.92;
        this.disp[i3] += sx * dragApply;
        this.disp[i3 + 1] += sy * dragApply;
        this.disp[i3 + 2] += sz * dragApply;

        if (stickyTether > 0.22) {
          const tetherPull = stickyTether * 0.58 * stretchW;
          this.plastic[i3] += sx * tetherPull;
          this.plastic[i3 + 1] += sy * tetherPull + dragLen * stickyTether * 0.1 * stretchW;
          this.plastic[i3 + 2] += sz * tetherPull;
        }

        if (mode === 'cream') {
          // Push cream gently into the direction of drag so it accumulates along the path!
          this.retainedPlastic[i3] += sx * 0.28;
          this.retainedPlastic[i3 + 1] += sy * 0.22;
          this.retainedPlastic[i3 + 2] += sz * 0.28;
        } else if (mode === 'sand') {
          // Compact & rake displaced sand along finger path so impression remains cleanly until 重捏!
          this.retainedPlastic[i3] += sx * 0.24;
          this.retainedPlastic[i3 + 1] += sy * 0.18 - dragLen * 0.12 * stretchW;
          this.retainedPlastic[i3 + 2] += sz * 0.24;
        }

        if (mode !== 'sand') {
          this.vel[i3] += sx * 4.8;
          this.vel[i3 + 1] += sy * 4.8;
          this.vel[i3 + 2] += sz * 4.8;

          const twistScale = 0.065 * stretchW * (0.4 + params.softness * 0.6);
          const tx = ry * safeDragZ - rz * safeDragY;
          const ty = rz * safeDragX - rx * safeDragZ;
          const tz = rx * safeDragY - ry * safeDragX;
          this.disp[i3] += tx * twistScale;
          this.disp[i3 + 1] += ty * twistScale;
          this.disp[i3 + 2] += tz * twistScale;
        }

        stretchEnergy += dragLen * stretchW;
      }
    }

    this.currentCompression = Math.min(1, holdCurve * (0.55 + params.softness * 0.45));
    this.currentStretch = Math.min(1, this.currentStretch * 0.8 + stretchEnergy * 0.075);

    return {
      indentEnergy: Math.min(1, indentEnergy * 0.16),
      stretchEnergy: Math.min(1, stretchEnergy * 0.055),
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

      const heightFactor = Math.max(
        0,
        (this.restPos[i3 + 1] - this.floorY) / (this.approxRadius * 1.6),
      );
      const dot = rx * dir.x + ry * dir.y + rz * dir.z;

      this.vel[i3] += (dir.x * heightFactor * 1.25 - rx * 0.35 * dot) * amplitude;
      this.vel[i3 + 1] += (dir.y * heightFactor * 1.25 - ry * 0.35 * dot) * amplitude;
      this.vel[i3 + 2] += (dir.z * heightFactor * 1.25 - rz * 0.35 * dot) * amplitude;
    }
  }

  public applyReleaseBounce(params: ToyPhysicsParams, preset?: MaterialPreset): number {
    this.isSleeping = false;
    const mode = preset?.deformationProfile.behaviorMode ?? 'foam';
    const overshoot = preset?.recoveryProfile.overshoot ?? 0;
    const secondaryRebound = preset?.recoveryProfile.secondaryRebound ?? 0;

    let totalMag = 0;
    for (let i = 0; i < this.vertexCount; i++) {
      const i3 = i * 3;
      const dx = this.disp[i3];
      const dy = this.disp[i3 + 1];
      const dz = this.disp[i3 + 2];
      totalMag += Math.sqrt(dx * dx + dy * dy + dz * dz);
    }
    const normEnergy = Math.min(1, totalMag / (this.vertexCount * 0.072));

    // Kinetic sand, whipped cream, slow-foam, cloud-mousse MUST NOT bounce like rubber!
    if (mode === 'sand' || mode === 'cream' || mode === 'mousse') {
      return normEnergy;
    }

    if (mode === 'foam' && secondaryRebound > 0.05) {
      // Begin 3-stage slow-foam recovery timer (1. release -> 2. slow rise -> 3. gentle secondary puff!)
      this.foamReleaseTimer = 0;
      this.foamSecondaryTriggered = false;
      this.foamPeakMagnitude = normEnergy;
      return normEnergy;
    }

    // Crisp elastic overshoot rebound for Q弹果冻 & subtle elastic shimmer for 水晶冰泥!
    const elasticKick = (0.45 + params.elasticity * 3.0) * (0.65 + overshoot * 2.2);

    if (params.elasticity > 0.55 || overshoot > 0.1) {
      const bodyBoost = 1 + overshoot * 2.4;
      this.bodySquashVel -= this.bodySquash * (6 + params.elasticity * 14) * bodyBoost;
      this.bodyTiltVelX -= this.bodyTiltX * (5 + params.elasticity * 10) * bodyBoost;
      this.bodyTiltVelZ -= this.bodyTiltZ * (5 + params.elasticity * 10) * bodyBoost;

      for (let i = 0; i < this.vertexCount; i++) {
        const i3 = i * 3;
        this.vel[i3] -= this.disp[i3] * elasticKick;
        this.vel[i3 + 1] -= this.disp[i3 + 1] * elasticKick;
        this.vel[i3 + 2] -= this.disp[i3 + 2] * elasticKick;
      }
    }

    return normEnergy;
  }

  /**
   * Starts a smooth animated reshape (fills compacted kinetic-sand dents & sculpted cream back to rest).
   */
  public beginSmoothReshape(): void {
    this.isSleeping = false;
    this.reshapeActive = true;
    this.foamReleaseTimer = -1;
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

    const def = preset?.deformationProfile;
    const rec = preset?.recoveryProfile;
    const mode = def?.behaviorMode ?? 'foam';

    const dampingMult = rec?.dampingBoost ?? 1.0;
    const jiggleCycles = rec?.jiggleCycles ?? 1.0;
    const reflowMult = rec?.reflowRate ?? 1.0;
    const secondaryRebound = rec?.secondaryRebound ?? 0.0;
    const stretchCeiling = def
      ? Math.max(1.0, Math.min(1.55, def.stretchScale * 0.72))
      : 1.0;

    // 3-stage Slow-Foam gentle secondary rebound once slow rise nears completion (~1.05s after release)
    if (!isPointerHolding && this.foamReleaseTimer >= 0) {
      this.foamReleaseTimer += totalDt;
      if (
        !this.foamSecondaryTriggered &&
        this.foamReleaseTimer > 1.02 &&
        this.foamPeakMagnitude > 0.12 &&
        secondaryRebound > 0.05
      ) {
        this.foamSecondaryTriggered = true;
        const puff = this.foamPeakMagnitude * secondaryRebound * 0.42;
        this.bodySquashVel += puff * 1.15;
        for (let i = 0; i < this.vertexCount; i++) {
          const i3 = i * 3;
          this.vel[i3] += this.restNorm[i3] * puff * 0.18;
          this.vel[i3 + 1] += this.restNorm[i3 + 1] * puff * 0.22;
          this.vel[i3 + 2] += this.restNorm[i3 + 2] * puff * 0.18;
        }
      }
      if (this.foamReleaseTimer > 2.6) {
        this.foamReleaseTimer = -1;
      }
    }

    // Calibrated spring-damper parameters tailored so each material hits its exact target recovery window!
    let stiffness = 14 + params.elasticity * 136 + params.recovery * 46;
    let damping = (1.6 + (1 - params.elasticity) * 12.2 + params.viscosity * 6.0) * dampingMult;
    let plasticDecayRate =
      (0.32 + Math.pow(params.recovery, 1.35) * 4.6 + params.elasticity * 2.4) * reflowMult;

    if (mode === 'foam') {
      // Slow-foam: ~1.5–2.2s velvety memory rise, zero springy snap
      stiffness = 26 + params.recovery * 24;
      damping = 14.5 * dampingMult;
      plasticDecayRate = 1.42;
    } else if (mode === 'jelly') {
      // Q弹果冻: crisp 0.25–0.65s recovery with 1-2 lively elastic overshoots then clean settle!
      stiffness = 225 + params.elasticity * 85;
      damping = 10.6 * dampingMult;
      plasticDecayRate = 14.0;
    } else if (mode === 'slime') {
      // 拉丝黏液: viscous 1.2–2.2s melt-back reflow with subtle gentle ripple
      stiffness = 24 + params.recovery * 26;
      damping = 10.2 * dampingMult;
      plasticDecayRate = 1.55;
    } else if (mode === 'mochi') {
      // 糯米团子: 0.75–1.35s soft resilient chewy recovery
      stiffness = 62 + params.elasticity * 45;
      damping = 9.4 * dampingMult;
      plasticDecayRate = 2.65;
    } else if (mode === 'cream') {
      // 绵密奶油: heavily overdamped, zero bounce, settles softly to retained sculpted form
      stiffness = 28;
      damping = 16.5 * dampingMult;
      plasticDecayRate = 1.55;
    } else if (mode === 'sand') {
      // 动力流沙: dead-damped granular compaction (zero rebound!)
      stiffness = 46;
      damping = 26.0;
      plasticDecayRate = 2.4;
    } else if (mode === 'crystal') {
      // 水晶冰泥: crisp 0.5–0.95s taut recovery with delicate elastic tremor
      stiffness = 112 + params.elasticity * 52;
      damping = 6.2 * dampingMult;
      plasticDecayRate = 5.2;
    } else if (mode === 'mousse') {
      // 云朵慕斯: 1.2–2.2s ultra-gentle air-cell expansion, zero snap
      stiffness = 30 + params.recovery * 22;
      damping = 13.8 * dampingMult;
      plasticDecayRate = 1.92;
    }

    const coupling = mode === 'sand' ? 0.06 : 0.16 + params.softness * 0.16;
    const baseMaxDisp = this.minHalfExtent * (0.46 + params.softness * 0.16) * stretchCeiling;
    const maxDisp =
      this.maxAllowedIndent !== null
        ? Math.min(baseMaxDisp, this.maxAllowedIndent * 1.15)
        : baseMaxDisp;
    const maxDispSq = maxDisp * maxDisp;

    const bodyK = mode === 'jelly' ? 148 : mode === 'crystal' ? 98 : 24 + params.elasticity * 85;
    const bodyDamp =
      mode === 'jelly'
        ? 2.8
        : mode === 'sand'
          ? 20.0
          : (2.6 + (1 - params.elasticity) * 9.5 + params.viscosity * 4.2) /
            Math.max(0.45, jiggleCycles);

    let totalKinetic = 0;
    let retainedEnergy = 0;
    let maxDispFound = 0;

    // During smooth reshape (e.g. clicking 重捏 on kinetic sand or cream), smoothly relax retainedPlastic -> 0
    const retainDecay = this.reshapeActive
      ? Math.exp(-5.4 * h)
      : mode === 'sand' || mode === 'cream'
        ? 1.0
        : Math.exp(-2.8 * h);

    for (let s = 0; s < subSteps; s++) {
      if (!isPointerHolding) {
        this.bodySquashVel += (-bodyK * this.bodySquash - bodyDamp * this.bodySquashVel) * h;
        this.bodySquash += this.bodySquashVel * h;
        this.bodyTiltVelX +=
          (-bodyK * 0.78 * this.bodyTiltX - bodyDamp * 0.9 * this.bodyTiltVelX) * h;
        this.bodyTiltX += this.bodyTiltVelX * h;
        this.bodyTiltVelZ +=
          (-bodyK * 0.78 * this.bodyTiltZ - bodyDamp * 0.9 * this.bodyTiltVelZ) * h;
        this.bodyTiltZ += this.bodyTiltVelZ * h;
      }

      this.tempDisp.set(this.disp);
      const plasticDecay = Math.exp(
        -plasticDecayRate * h * (isPointerHolding ? 0.14 : this.reshapeActive ? 3.5 : 1.0),
      );

      for (let i = 0; i < this.vertexCount; i++) {
        const i3 = i * 3;

        this.plastic[i3] *= plasticDecay;
        this.plastic[i3 + 1] *= plasticDecay;
        this.plastic[i3 + 2] *= plasticDecay;

        if (retainDecay < 0.9999) {
          this.retainedPlastic[i3] *= retainDecay;
          this.retainedPlastic[i3 + 1] *= retainDecay;
          this.retainedPlastic[i3 + 2] *= retainDecay;
        }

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

        // Target rest offset = transient memory plastic + sculpted retained plastic!
        const tx = this.plastic[i3] + this.retainedPlastic[i3];
        const ty = this.plastic[i3 + 1] + this.retainedPlastic[i3 + 1];
        const tz = this.plastic[i3 + 2] + this.retainedPlastic[i3 + 2];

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
          if (vy < 0) vy *= -0.12;
          const rx = this.restPos[i3] - this.center.x;
          const rz = this.restPos[i3 + 2] - this.center.z;
          const rLen = Math.sqrt(rx * rx + rz * rz) + 1e-4;
          nx += (rx / rLen) * penetration * 0.52;
          nz += (rz / rLen) * penetration * 0.52;
        }

        // Strict inward penetration clamp against local cross-sectional thickness (ZERO poke-through!)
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
          const ex = nx - this.retainedPlastic[i3];
          const ey = ny - this.retainedPlastic[i3 + 1];
          const ez = nz - this.retainedPlastic[i3 + 2];
          totalKinetic += ex * ex + ey * ey + ez * ez + (vx * vx + vy * vy + vz * vz) * 0.04;
          retainedEnergy +=
            this.retainedPlastic[i3] * this.retainedPlastic[i3] +
            this.retainedPlastic[i3 + 1] * this.retainedPlastic[i3 + 1] +
            this.retainedPlastic[i3 + 2] * this.retainedPlastic[i3 + 2];
          if (magSq > maxDispFound) maxDispFound = magSq;
        }
      }
    }

    this.maxLiveDisplacement = Math.sqrt(maxDispFound);

    const posAttr = this.geometry.attributes.position as THREE.BufferAttribute;
    const posArr = posAttr.array as Float32Array;
    const colorAttr = this.geometry.attributes.color as THREE.BufferAttribute | undefined;
    const colorArr = colorAttr ? (colorAttr.array as Float32Array) : null;

    const squashY = 1 + this.bodySquash;
    const squashXZ = 1 / Math.sqrt(Math.max(0.65, squashY));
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

      const sx = (rx - this.center.x) * squashXZ + this.center.x + this.bodyTiltX * hNorm;
      const sy = this.floorY + (ry - this.floorY) * squashY;
      const sz = (rz - this.center.z) * squashXZ + this.center.z + this.bodyTiltZ * hNorm;

      posArr[i3] = sx + dx;
      posArr[i3 + 1] = Math.max(this.floorY, sy + dy);
      posArr[i3 + 2] = sz + dz;

      // Signed normal strain (-1 = deep compression indent, +1 = stretched/bulged rim)
      const normalDot =
        dx * this.restNorm[i3] + dy * this.restNorm[i3 + 1] + dz * this.restNorm[i3 + 2];
      const strain = Math.max(-1, Math.min(1, normalDot / (this.approxRadius * 0.18)));
      this.stress[i] = strain;

      if (colorArr && this.baseColors) {
        const shade = strain < 0 ? 1 + strain * 0.2 : 1 + strain * 0.11;
        colorArr[i3] = Math.min(1, this.baseColors[i3] * shade);
        colorArr[i3 + 1] = Math.min(
          1,
          this.baseColors[i3 + 1] * (strain < 0 ? shade * 0.96 : shade),
        );
        colorArr[i3 + 2] = Math.min(
          1,
          this.baseColors[i3 + 2] * (strain < 0 ? shade * 0.94 : shade),
        );
      }
    }

    posAttr.needsUpdate = true;
    this.strainAttr.needsUpdate = true;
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
    const avgRetained = retainedEnergy / this.vertexCount;
    this.currentWobble = Math.min(1, Math.sqrt(bodyEnergy) * 3.8);
    if (!isPointerHolding) {
      this.currentCompression *= Math.exp(-5.8 * totalDt);
      this.currentStretch *= Math.exp(-7.0 * totalDt);
    }

    if (this.reshapeActive && avgRetained < 1e-6 && avgEnergy < 1e-6) {
      this.reshapeActive = false;
      this.retainedPlastic.fill(0);
    }

    // Sleep when elastic motion has settled (keeping retained sculpted shape for sand/cream!)
    if (!isPointerHolding && !this.reshapeActive && avgEnergy < 1e-7 && this.foamReleaseTimer < 0) {
      if (avgRetained < 1e-6) {
        this.snapToRest();
      } else {
        this.geometry.computeVertexNormals();
      }
      this.isSleeping = true;
      this.currentCompression = 0;
      this.currentStretch = 0;
      this.currentWobble = 0;
      return 0;
    }

    return Math.min(1, Math.sqrt(avgEnergy) * 5.8);
  }

  public clearRetainedShape(): void {
    this.retainedPlastic.fill(0);
    this.isSleeping = false;
  }

  public reset(withPop = true): void {
    this.disp.fill(0);
    this.vel.fill(0);
    this.plastic.fill(0);
    this.retainedPlastic.fill(0);
    this.stress.fill(0);
    this.strainAttr.needsUpdate = true;
    this.bodySquash = 0;
    this.bodySquashVel = 0;
    this.bodyTiltX = 0;
    this.bodyTiltZ = 0;
    this.bodyTiltVelX = 0;
    this.bodyTiltVelZ = 0;
    this.foamReleaseTimer = -1;
    this.foamSecondaryTriggered = false;
    this.reshapeActive = false;
    this.maxLiveDisplacement = 0;
    this.snapToRest();
    if (withPop) {
      this.applyGlobalWobble(new THREE.Vector3(0, 1, 0), 1.45);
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
    this.stress.fill(0);
    this.strainAttr.needsUpdate = true;
    if (this.baseColors && this.geometry.attributes.color) {
      (this.geometry.attributes.color.array as Float32Array).set(this.baseColors);
      this.geometry.attributes.color.needsUpdate = true;
    }
    this.geometry.computeVertexNormals();
  }
}
