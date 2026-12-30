import * as THREE from 'three';
import type { BagInteractionProfile } from '../data/materialPresets';

function hash2(x: number, y: number): number {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

function vnoise2(x: number, y: number): number {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);
  const a = hash2(ix, iy);
  const b = hash2(ix + 1, iy);
  const c = hash2(ix, iy + 1);
  const d = hash2(ix + 1, iy + 1);
  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
}

function fbm2(x: number, y: number): number {
  return (
    vnoise2(x, y) * 0.54 +
    vnoise2(x * 2.08 + 7.3, y * 2.08 - 4.1) * 0.28 +
    vnoise2(x * 4.17 - 3.9, y * 4.17 + 11.2) * 0.13 +
    vnoise2(x * 8.31 + 5.1, y * 8.31 + 2.7) * 0.05
  );
}

/**
 * Fast 64x64 live surface heightfield rasterized from ANY active inner toy mesh
 * (Roasted Sweet Potato, Crispy Shell / Core, Purple Yam Cream, Peach Jelly) in world space!
 */
export class SweetPotatoSurfaceField {
  public readonly grid = 64;
  public readonly halfExtent = 1.38;
  private readonly rawTopY: Float32Array;
  private readonly smoothTopY: Float32Array;
  private readonly tempBuf: Float32Array;
  public version = 0;

  constructor() {
    const n = this.grid * this.grid;
    this.rawTopY = new Float32Array(n);
    this.smoothTopY = new Float32Array(n);
    this.tempBuf = new Float32Array(n);
  }

  public clear(): void {
    this.rawTopY.fill(0);
    this.smoothTopY.fill(0);
    this.version = 0;
  }

  /**
   * Rasterizes one or more inner meshes (e.g., food body + intact crispy shell) into the heightfield.
   */
  public updateFromMesh(mesh: THREE.Mesh, secondaryMesh?: THREE.Mesh | null): void {
    this.rawTopY.fill(0);
    if (mesh && mesh.visible) {
      this.splatMesh(mesh);
    }
    if (secondaryMesh && secondaryMesh.visible) {
      this.splatMesh(secondaryMesh);
    }

    const g = this.grid;
    this.smoothTopY.set(this.rawTopY);
    const cellStep = (this.halfExtent * 2) / (g - 1);
    const maxDrop = cellStep * 0.88; // Gentle ~41° physical thin-film cloth slope for both tall & flat toys!
    const diagDrop = maxDrop * 1.38;

    for (let z = 1; z < g - 1; z++) {
      const row = z * g;
      for (let x = 1; x < g - 1; x++) {
        const i = row + x;
        let v = this.smoothTopY[i];
        const l = this.smoothTopY[i - 1] - maxDrop;
        const t = this.smoothTopY[i - g] - maxDrop;
        const tl = this.smoothTopY[i - g - 1] - diagDrop;
        const tr = this.smoothTopY[i - g + 1] - diagDrop;
        if (l > v) v = l;
        if (t > v) v = t;
        if (tl > v) v = tl;
        if (tr > v) v = tr;
        this.smoothTopY[i] = v;
      }
    }
    for (let z = g - 2; z >= 1; z--) {
      const row = z * g;
      for (let x = g - 2; x >= 1; x--) {
        const i = row + x;
        let v = this.smoothTopY[i];
        const r = this.smoothTopY[i + 1] - maxDrop;
        const b = this.smoothTopY[i + g] - maxDrop;
        const br = this.smoothTopY[i + g + 1] - diagDrop;
        const bl = this.smoothTopY[i + g - 1] - diagDrop;
        if (r > v) v = r;
        if (b > v) v = b;
        if (br > v) v = br;
        if (bl > v) v = bl;
        this.smoothTopY[i] = v;
      }
    }

    for (let pass = 0; pass < 6; pass++) {
      for (let z = 1; z < g - 1; z++) {
        const row = z * g;
        for (let x = 1; x < g - 1; x++) {
          const i = row + x;
          const avg =
            this.smoothTopY[i - 1] * 0.25 +
            this.smoothTopY[i] * 0.5 +
            this.smoothTopY[i + 1] * 0.25;
          this.tempBuf[i] = Math.max(this.rawTopY[i], avg);
        }
      }
      for (let z = 1; z < g - 1; z++) {
        const row = z * g;
        for (let x = 1; x < g - 1; x++) {
          const i = row + x;
          const avg =
            this.tempBuf[i - g] * 0.25 +
            this.tempBuf[i] * 0.5 +
            this.tempBuf[i + g] * 0.25;
          this.smoothTopY[i] = Math.max(this.rawTopY[i], avg);
        }
      }
    }

    this.version++;
  }

  private splatMesh(mesh: THREE.Mesh): void {
    const posAttr = mesh.geometry.attributes.position as THREE.BufferAttribute;
    if (!posAttr) return;

    mesh.updateMatrixWorld(false);
    const m = mesh.matrixWorld.elements;
    const arr = posAttr.array as Float32Array;
    const count = posAttr.count;
    const g = this.grid;
    const invSpan = (g - 1) / (this.halfExtent * 2);
    const minCoord = -this.halfExtent;

    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      const lx = arr[i3];
      const ly = arr[i3 + 1];
      const lz = arr[i3 + 2];

      const wx = m[0] * lx + m[4] * ly + m[8] * lz + m[12];
      const wy = m[1] * lx + m[5] * ly + m[9] * lz + m[13];
      const wz = m[2] * lx + m[6] * ly + m[10] * lz + m[14];

      const gx = Math.round((wx - minCoord) * invSpan);
      const gz = Math.round((wz - minCoord) * invSpan);
      if (gx < 1 || gx >= g - 1 || gz < 1 || gz >= g - 1) continue;

      const idx = gz * g + gx;
      if (wy > this.rawTopY[idx]) this.rawTopY[idx] = wy;
      if (wy * 0.94 > this.rawTopY[idx - 1]) this.rawTopY[idx - 1] = wy * 0.94;
      if (wy * 0.94 > this.rawTopY[idx + 1]) this.rawTopY[idx + 1] = wy * 0.94;
      if (wy * 0.94 > this.rawTopY[idx - g]) this.rawTopY[idx - g] = wy * 0.94;
      if (wy * 0.94 > this.rawTopY[idx + g]) this.rawTopY[idx + g] = wy * 0.94;
    }
  }

  public sampleHardTopY(x: number, z: number): number {
    return this.bilinear(this.rawTopY, x, z);
  }

  public sampleDrapeY(x: number, z: number): number {
    return this.bilinear(this.smoothTopY, x, z);
  }

  private bilinear(field: Float32Array, x: number, z: number): number {
    const g = this.grid;
    const fx = ((x + this.halfExtent) / (this.halfExtent * 2)) * (g - 1);
    const fz = ((z + this.halfExtent) / (this.halfExtent * 2)) * (g - 1);
    if (fx <= 0 || fx >= g - 1 || fz <= 0 || fz >= g - 1) return 0;

    const x0 = Math.floor(fx);
    const z0 = Math.floor(fz);
    const tx = fx - x0;
    const tz = fz - z0;
    const idx = z0 * g + x0;

    const a = field[idx];
    const b = field[idx + 1];
    const c = field[idx + g];
    const d = field[idx + g + 1];
    return a * (1 - tx) * (1 - tz) + b * tx * (1 - tz) + c * (1 - tx) * tz + d * tx * tz;
  }
}

/**
 * Unified Independent Plastic Bag Engine with SEPARATE FrontFilm, BackFilm, and HeatSealEdges geometries!
 *
 * Separating FrontFilm (renders in front of food/fragments) and BackFilm (renders behind food/fragments)
 * guarantees authentic 3D spatial depth sorting for EVERY toy AND every crispy shard inside the bag!
 */
export class PlasticBagDeformer {
  public readonly frontGeometry: THREE.BufferGeometry;
  public readonly backGeometry: THREE.BufferGeometry;
  public readonly sealEdgesGeometry: THREE.BufferGeometry;

  public readonly halfX = 1.24;
  public readonly halfZ = 1.18;
  public readonly sealMargin = 0.11;
  /** Strict inner chamber limits for fragment & sand containment */
  public readonly innerChamberHalfX = 1.06;
  public readonly innerChamberHalfZ = 1.01;

  private readonly segs = 58;
  private readonly gridCount: number;

  private readonly baseX: Float32Array;
  private readonly baseZ: Float32Array;
  private readonly chamberMask: Float32Array;
  private readonly cornerCurl: Float32Array;
  private readonly slackNoise: Float32Array;
  private readonly sealRipple: Float32Array;

  // FrontFilm live spring-damper state
  private readonly curX: Float32Array;
  private readonly curY: Float32Array;
  private readonly curZ: Float32Array;
  private readonly velX: Float32Array;
  private readonly velY: Float32Array;
  private readonly velZ: Float32Array;
  private readonly indentY: Float32Array;
  private readonly indentVelY: Float32Array;
  private readonly dragOffX: Float32Array;
  private readonly dragOffZ: Float32Array;

  private initialized = false;
  private normalSkip = 0;
  private lastFieldVersion = -1;
  private isSleeping = false;

  constructor() {
    this.gridCount = (this.segs + 1) * (this.segs + 1);

    this.baseX = new Float32Array(this.gridCount);
    this.baseZ = new Float32Array(this.gridCount);
    this.chamberMask = new Float32Array(this.gridCount);
    this.cornerCurl = new Float32Array(this.gridCount);
    this.slackNoise = new Float32Array(this.gridCount);
    this.sealRipple = new Float32Array(this.gridCount);

    this.curX = new Float32Array(this.gridCount);
    this.curY = new Float32Array(this.gridCount);
    this.curZ = new Float32Array(this.gridCount);
    this.velX = new Float32Array(this.gridCount);
    this.velY = new Float32Array(this.gridCount);
    this.velZ = new Float32Array(this.gridCount);
    this.indentY = new Float32Array(this.gridCount);
    this.indentVelY = new Float32Array(this.gridCount);
    this.dragOffX = new Float32Array(this.gridCount);
    this.dragOffZ = new Float32Array(this.gridCount);

    const { front, back, seal } = this.buildSeparateGeometries();
    this.frontGeometry = front;
    this.backGeometry = back;
    this.sealEdgesGeometry = seal;
  }

  private buildSeparateGeometries(): {
    front: THREE.BufferGeometry;
    back: THREE.BufferGeometry;
    seal: THREE.BufferGeometry;
  } {
    const frontPos = new Float32Array(this.gridCount * 3);
    const backPos = new Float32Array(this.gridCount * 3);
    const uvs = new Float32Array(this.gridCount * 2);

    const innerX = this.halfX - this.sealMargin;
    const innerZ = this.halfZ - this.sealMargin;
    const cornerRad = 0.22;

    for (let iz = 0; iz <= this.segs; iz++) {
      const vz = iz / this.segs;
      const nz = vz * 2 - 1;
      for (let ix = 0; ix <= this.segs; ix++) {
        const vx = ix / this.segs;
        const nx = vx * 2 - 1;
        const idx = iz * (this.segs + 1) + ix;

        // True physical rounded-square outline
        let x = nx * this.halfX;
        let z = nz * this.halfZ;
        const rx = Math.max(0, Math.abs(x) - (this.halfX - cornerRad));
        const rz = Math.max(0, Math.abs(z) - (this.halfZ - cornerRad));
        const cDist = Math.hypot(rx, rz);
        if (cDist > cornerRad) {
          const pull = cornerRad / cDist;
          x = Math.sign(x) * (this.halfX - cornerRad + rx * pull);
          z = Math.sign(z) * (this.halfZ - cornerRad + rz * pull);
        }

        const edgeMask = Math.max(Math.abs(nx), Math.abs(nz));
        const wave = (fbm2(vx * 5.2 + 1.2, vz * 5.2 - 2.3) - 0.5) * 0.02 * edgeMask;
        x += wave;
        z += wave * 0.85;

        this.baseX[idx] = x;
        this.baseZ[idx] = z;

        const inX = THREE.MathUtils.clamp((innerX - Math.abs(x)) / 0.14, 0, 1);
        const inZ = THREE.MathUtils.clamp((innerZ - Math.abs(z)) / 0.14, 0, 1);
        const cMask = THREE.MathUtils.smoothstep(inX * inZ, 0.0, 1.0);
        this.chamberMask[idx] = cMask;

        // Asymmetric natural corner folds & lift
        const cornerWeight = Math.pow(
          THREE.MathUtils.clamp((Math.abs(nx) * Math.abs(nz) - 0.34) / 0.66, 0, 1),
          1.6,
        );
        const asymCorner =
          x > 0 && z > 0 ? 1.1 : x < 0 && z > 0 ? 0.55 : x > 0 && z < 0 ? 0.8 : 0.38;
        const cornerFold =
          Math.sin((Math.abs(x) - Math.abs(z)) * 11.5 + asymCorner * 2.0) * 0.013 * cornerWeight;
        this.cornerCurl[idx] =
          cornerWeight * 0.052 * asymCorner +
          cornerFold +
          (fbm2(x * 2.1 + 4.1, z * 2.1 - 1.7) - 0.45) * 0.022 * (1 - cMask * 0.6);

        // Soft non-repeating slack folds
        const warp = (fbm2(x * 2.0 + 3.4, z * 2.0 + 6.7) - 0.5) * 0.5;
        const slackA = fbm2(x * 3.6 + warp, z * 3.6 - warp) - 0.5;
        const slackB = Math.sin(x * 5.0 + z * 4.2 + warp * 5.0) * 0.3;
        this.slackNoise[idx] = (slackA * 0.048 + slackB * 0.016) * cMask;

        const isEdgeX = Math.abs(x) > innerX;
        const isEdgeZ = Math.abs(z) > innerZ;
        this.sealRipple[idx] =
          (isEdgeX ? Math.sin(z * 46) * 0.0022 : 0) +
          (isEdgeZ ? Math.sin(x * 46) * 0.0022 : 0);

        const seamY = 0.02 + this.cornerCurl[idx] + this.sealRipple[idx];
        const backY = Math.max(0.006, seamY * (1 - cMask) + 0.008 * cMask);

        this.curX[idx] = x;
        this.curY[idx] = seamY + 0.02;
        this.curZ[idx] = z;

        frontPos[idx * 3] = x;
        frontPos[idx * 3 + 1] = this.curY[idx];
        frontPos[idx * 3 + 2] = z;

        backPos[idx * 3] = x;
        backPos[idx * 3 + 1] = backY;
        backPos[idx * 3 + 2] = z;

        uvs[idx * 2] = x / (this.halfX * 2) + 0.5;
        uvs[idx * 2 + 1] = z / (this.halfZ * 2) + 0.5;
      }
    }

    const frontIndices: number[] = [];
    const backIndices: number[] = [];
    const sealIndices: number[] = [];

    for (let iz = 0; iz < this.segs; iz++) {
      for (let ix = 0; ix < this.segs; ix++) {
        const a = iz * (this.segs + 1) + ix;
        const b = a + 1;
        const c = a + (this.segs + 1);
        const d = c + 1;
        frontIndices.push(a, c, b, b, c, d);
        backIndices.push(a, c, b, b, c, d);

        // Perimeter border quads belong to dedicated HeatSealEdges mesh!
        const avgChamber =
          (this.chamberMask[a] + this.chamberMask[b] + this.chamberMask[c] + this.chamberMask[d]) *
          0.25;
        if (avgChamber < 0.72) {
          sealIndices.push(a, c, b, b, c, d);
        }
      }
    }

    const front = new THREE.BufferGeometry();
    front.setAttribute('position', new THREE.BufferAttribute(frontPos, 3));
    front.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
    front.setIndex(frontIndices);
    front.computeVertexNormals();

    const back = new THREE.BufferGeometry();
    back.setAttribute('position', new THREE.BufferAttribute(backPos, 3));
    back.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(uvs), 2));
    back.setIndex(backIndices);
    back.computeVertexNormals();

    // Dedicated HeatSealEdges mesh elevated 0.002 above the welded flange for crisp tactile heat-seal rim
    const sealPos = new Float32Array(backPos);
    for (let i = 0; i < this.gridCount; i++) {
      sealPos[i * 3 + 1] += 0.003;
    }
    const seal = new THREE.BufferGeometry();
    seal.setAttribute('position', new THREE.BufferAttribute(sealPos, 3));
    seal.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(uvs), 2));
    seal.setIndex(sealIndices);
    seal.computeVertexNormals();

    return { front, back, seal };
  }

  public applyTapPulse(worldPoint: THREE.Vector3, strength: number): void {
    this.isSleeping = false;
    const px = worldPoint.x;
    const pz = worldPoint.z;
    const rad = 0.44;
    const invTwoSig2 = 1 / (2 * rad * rad * 0.32);

    for (let i = 0; i < this.gridCount; i++) {
      const dx = this.baseX[i] - px;
      const dz = this.baseZ[i] - pz;
      const d2 = dx * dx + dz * dz;
      if (d2 > rad * rad * 4) continue;
      const w = Math.exp(-d2 * invTwoSig2) * this.chamberMask[i];
      this.indentVelY[i] -= strength * 2.2 * w;
    }
  }

  /**
   * Advances FrontFilm thin-film physics strictly draped over the active toy's live surface heightfield,
   * coupled subtly with the active material's BagInteractionProfile without overriding bag tension/damping.
   */
  public step(
    dt: number,
    surfaceField: SweetPotatoSurfaceField,
    touchActive: boolean,
    touchPoint: THREE.Vector3,
    laggedDrag: THREE.Vector3,
    holdTime: number,
    bagInteraction?: BagInteractionProfile,
    extraSandMoundHeight = 0,
  ): void {
    if (surfaceField.version === 0) return;

    const fieldChanged = surfaceField.version !== this.lastFieldVersion;
    if (this.isSleeping && !touchActive && !fieldChanged && extraSandMoundHeight < 0.002) return;
    this.isSleeping = false;
    this.lastFieldVersion = surfaceField.version;

    const h = Math.min(dt, 0.04);
    const posAttr = this.frontGeometry.attributes.position as THREE.BufferAttribute;
    const posArr = posAttr.array as Float32Array;

    // Base independent bag tension, friction & damping (NEVER overridden by material!)
    const filmStiff = 88;
    const filmDamp = 13.5;

    // Subtle material-to-film coupling modifiers (V2.5 Section 6)
    const followRate = bagInteraction?.filmFollowRate ?? 14.0;
    const recoveryBoost = bagInteraction?.filmRecoveryBoost ?? 1.0;
    const phaseLag = bagInteraction?.filmPhaseLag ?? 0.1;
    const wrinkleScale = bagInteraction?.filmWrinkleScale ?? 1.0;
    const dragCoupling = bagInteraction?.filmDragCoupling ?? 0.56;
    const bulgeLift = bagInteraction?.bulgeLiftScale ?? 1.0;
    const minPad = bagInteraction?.containPadding ?? 0.016;

    // Indent spring adjusts subtly so slow-foam's bag rebounds faster than foam while jelly shows a light phase lag!
    const indentStiff = 54 * recoveryBoost;
    const indentDamp = 9.8 * (1 - phaseLag * 0.28);

    const dragMag = Math.hypot(laggedDrag.x, laggedDrag.z);
    const pressCurve = touchActive ? 1 - Math.exp(-(holdTime + 0.06) * 4.0) : 0;
    let totalMotion = 0;

    for (let i = 0; i < this.gridCount; i++) {
      const bx = this.baseX[i];
      const bz = this.baseZ[i];
      const cMask = this.chamberMask[i];

      const hardY = surfaceField.sampleHardTopY(bx, bz);
      const drapeY = surfaceField.sampleDrapeY(bx, bz);
      const contactMask = THREE.MathUtils.smoothstep(hardY, 0.04, 0.34);

      const seamY = 0.021 + this.cornerCurl[i] + this.sealRipple[i];
      const distC = Math.hypot(bx, bz);

      // Gentle upward tenting from piled kinetic sand or displaced whipped cream inside the chamber
      const sandTent =
        extraSandMoundHeight > 0.002
          ? Math.max(0, 1 - distC / 0.92) * extraSandMoundHeight * bulgeLift * 0.85 * cMask
          : 0;
      const drapedSurface = Math.max(
        hardY + minPad + 0.002,
        drapeY + (0.022 * bulgeLift + sandTent) * cMask,
      );

      // Wrinkle Family A: Radial tension flutes, contact-zone hug crease & slender organic diagonal film creases
      const ang = Math.atan2(bz, bx);
      const tensionZone =
        cMask * (1 - contactMask * 0.65) * THREE.MathUtils.smoothstep(distC, 0.16, 0.58);
      const contactRim = contactMask * (1 - contactMask) * 4.0 * cMask;
      const contactCrease =
        (-0.011 * contactRim +
          Math.sin(ang * 14 + this.slackNoise[i] * 26) * 0.006 * contactRim) *
        wrinkleScale;
      const tensionWrinkle =
        (Math.sin(ang * 10 + distC * 2.8 + this.slackNoise[i] * 32) * 0.015 +
          Math.cos(ang * 15 - distC * 3.8) * 0.008) *
        tensionZone *
        (0.75 + wrinkleScale * 0.25);
      const topFilmCrease =
        Math.sin(bx * 4.6 - bz * 3.9 + this.slackNoise[i] * 18) *
        0.007 *
        contactMask *
        wrinkleScale;

      const slackPart = this.slackNoise[i] * (1 - contactMask * 0.78);
      let targetY =
        seamY * (1 - cMask) +
        Math.max(
          seamY + 0.005,
          drapedSurface + tensionWrinkle + topFilmCrease + contactCrease + slackPart,
        ) *
          cMask;

      if (touchActive) {
        const dx = bx - touchPoint.x;
        const dz = bz - touchPoint.z;
        const d2 = dx * dx + dz * dz;
        const pressRad = 0.45;
        if (d2 < pressRad * pressRad * 5.6) {
          const d = Math.sqrt(d2);
          const wPress = Math.exp(-d2 / (2 * pressRad * pressRad * 0.28)) * cMask;
          const desiredIndent = -(0.075 + 0.135 * pressCurve) * wPress;
          this.indentY[i] += (desiredIndent - this.indentY[i]) * Math.min(1, h * followRate);
          this.indentVelY[i] *= 0.74;

          if (d > 0.07 && d < pressRad * 2.25) {
            const ringW = Math.sin(((d - 0.07) / (pressRad * 2.18)) * Math.PI);
            const fAng = Math.atan2(dz, dx);
            const dragShear = Math.min(1.4, dragMag * 9.5);
            targetY +=
              (Math.sin(fAng * 9 + dragShear * 1.4) * (0.018 + 0.014 * dragShear) +
                Math.cos(fAng * 14 - d * 6.5) * 0.007 * dragShear) *
              ringW *
              (0.35 + 0.65 * pressCurve) *
              wrinkleScale *
              cMask;
          }

          const dragW = Math.exp(-d2 / (2 * pressRad * pressRad * 0.68)) * cMask;
          this.dragOffX[i] +=
            (laggedDrag.x * dragCoupling * dragW - this.dragOffX[i]) * Math.min(1, h * 9.5);
          this.dragOffZ[i] +=
            (laggedDrag.z * dragCoupling * dragW - this.dragOffZ[i]) * Math.min(1, h * 9.5);
        }
      } else {
        const aInd = -indentStiff * this.indentY[i] - indentDamp * this.indentVelY[i];
        this.indentVelY[i] += aInd * h;
        this.indentY[i] += this.indentVelY[i] * h;
        const dragDecay = Math.exp(-7.5 * h);
        this.dragOffX[i] *= dragDecay;
        this.dragOffZ[i] *= dragDecay;
      }

      const desiredX = bx + this.dragOffX[i];
      const desiredZ = bz + this.dragOffZ[i];
      let desiredY = targetY + this.indentY[i];

      // Strict anti-clipping guarantee against ANY toy & material inside!
      if (hardY > 0.015) {
        const minClearY = hardY + minPad;
        if (desiredY < minClearY) {
          desiredY = minClearY;
          if (this.indentY[i] < 0) this.indentY[i] *= 0.55;
        }
      }

      if (!this.initialized) {
        this.curX[i] = desiredX;
        this.curY[i] = desiredY;
        this.curZ[i] = desiredZ;
      } else {
        const ax = filmStiff * (desiredX - this.curX[i]) - filmDamp * this.velX[i];
        const ay = filmStiff * (desiredY - this.curY[i]) - filmDamp * this.velY[i];
        const az = filmStiff * (desiredZ - this.curZ[i]) - filmDamp * this.velZ[i];

        this.velX[i] += ax * h;
        this.velY[i] += ay * h;
        this.velZ[i] += az * h;

        this.curX[i] += this.velX[i] * h;
        this.curY[i] += this.velY[i] * h;
        this.curZ[i] += this.velZ[i] * h;

        if (hardY > 0.015 && this.curY[i] < hardY + minPad - 0.002) {
          this.curY[i] = hardY + minPad - 0.002;
          if (this.velY[i] < 0) this.velY[i] = 0;
        }
        if (this.curY[i] < 0.012) {
          this.curY[i] = 0.012;
          if (this.velY[i] < 0) this.velY[i] = 0;
        }
      }

      const i3 = i * 3;
      posArr[i3] = this.curX[i];
      posArr[i3 + 1] = this.curY[i];
      posArr[i3 + 2] = this.curZ[i];

      totalMotion +=
        Math.abs(this.velX[i]) +
        Math.abs(this.velY[i]) +
        Math.abs(this.velZ[i]) +
        Math.abs(this.indentY[i]) +
        Math.abs(this.dragOffX[i]) +
        Math.abs(this.dragOffZ[i]);
    }

    this.initialized = true;
    posAttr.needsUpdate = true;

    this.normalSkip++;
    if (touchActive || fieldChanged || this.normalSkip % 2 === 0) {
      this.frontGeometry.computeVertexNormals();
    }

    if (!touchActive && !fieldChanged && totalMotion < 0.002) {
      this.frontGeometry.computeVertexNormals();
      this.isSleeping = true;
    }
  }

  public reset(): void {
    this.velX.fill(0);
    this.velY.fill(0);
    this.velZ.fill(0);
    this.indentY.fill(0);
    this.indentVelY.fill(0);
    this.dragOffX.fill(0);
    this.dragOffZ.fill(0);
    this.initialized = false;
    this.lastFieldVersion = -1;
    this.isSleeping = false;
  }

  public dispose(): void {
    this.frontGeometry.dispose();
    this.backGeometry.dispose();
    this.sealEdgesGeometry.dispose();
  }
}

export interface PlasticFilmMaps {
  normalMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
  sealMaskMap: THREE.CanvasTexture;
}

export function createPlasticFilmMaps(): PlasticFilmMaps {
  const size = 1024;
  const sealPx = 54;

  const heightCanvas = document.createElement('canvas');
  heightCanvas.width = size;
  heightCanvas.height = size;
  const hCtx = heightCanvas.getContext('2d')!;

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rCtx = roughCanvas.getContext('2d')!;

  const sealCanvas = document.createElement('canvas');
  sealCanvas.width = size;
  sealCanvas.height = size;
  const sCtx = sealCanvas.getContext('2d')!;

  hCtx.fillStyle = '#808080';
  hCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#222222';
  rCtx.fillRect(0, 0, size, size);
  sCtx.fillStyle = '#000000';
  sCtx.fillRect(0, 0, size, size);

  const drawBorder = (ctx: CanvasRenderingContext2D, color: string, w: number) => {
    ctx.strokeStyle = color;
    ctx.lineWidth = w;
    ctx.strokeRect(w * 0.5, w * 0.5, size - w, size - w);
  };
  drawBorder(sCtx, '#9E9E9E', sealPx);
  drawBorder(rCtx, '#747474', sealPx);

  // Double-layer parallel heat-seal weld tracks (outer flange + inner crisp pressure weld!)
  sCtx.strokeStyle = '#FFFFFF';
  sCtx.lineWidth = 3.5;
  sCtx.strokeRect(sealPx * 0.38, sealPx * 0.38, size - sealPx * 0.76, size - sealPx * 0.76);
  sCtx.strokeRect(sealPx * 0.72, sealPx * 0.72, size - sealPx * 1.44, size - sealPx * 1.44);
  sCtx.strokeStyle = '#D4D4D4';
  sCtx.lineWidth = 2.5;
  sCtx.strokeRect(sealPx * 0.98, sealPx * 0.98, size - sealPx * 1.96, size - sealPx * 1.96);

  // Matching twin embossed heat-seal weld height ribs
  hCtx.strokeStyle = '#EFEFEF';
  hCtx.lineWidth = 4;
  hCtx.strokeRect(sealPx * 0.38, sealPx * 0.38, size - sealPx * 0.76, size - sealPx * 0.76);
  hCtx.strokeRect(sealPx * 0.72, sealPx * 0.72, size - sealPx * 1.44, size - sealPx * 1.44);
  hCtx.strokeStyle = '#585858';
  hCtx.lineWidth = 2.2;
  hCtx.strokeRect(sealPx * 0.55, sealPx * 0.55, size - sealPx * 1.1, size - sealPx * 1.1);

  // Fine staggered knurled heat-seal waffle dots along all 4 welded margins
  for (let p = 44; p < size - 44; p += 11) {
    const alt = Math.floor(p / 11) % 2 === 0 ? 0 : 4.5;
    for (const row of [12, 24, 36, 46]) {
      const dot = (dx: number, dy: number) => {
        hCtx.fillStyle = '#E2E2E2';
        hCtx.beginPath();
        hCtx.arc(dx, dy, 1.9, 0, Math.PI * 2);
        hCtx.fill();

        sCtx.fillStyle = '#ECECEC';
        sCtx.beginPath();
        sCtx.arc(dx, dy, 1.9, 0, Math.PI * 2);
        sCtx.fill();
      };
      dot(p + alt, row);
      dot(p + alt, size - row);
      dot(row, p + alt);
      dot(size - row, p + alt);
    }
  }

  // Subtle 4-corner overlapping thin-film fold stacking (authentic OPP bag corner gussets!)
  const cornerOverlays: Array<Array<[number, number]>> = [
    [
      [48, 48],
      [195, 58],
      [78, 178],
    ],
    [
      [size - 48, 48],
      [size - 188, 66],
      [size - 68, 185],
    ],
    [
      [48, size - 48],
      [182, size - 64],
      [66, size - 190],
    ],
    [
      [size - 48, size - 48],
      [size - 205, size - 60],
      [size - 74, size - 175],
    ],
  ];
  sCtx.save();
  sCtx.filter = 'blur(5px)';
  for (const tri of cornerOverlays) {
    sCtx.fillStyle = 'rgba(135, 135, 135, 0.34)';
    sCtx.beginPath();
    sCtx.moveTo(tri[0][0], tri[0][1]);
    sCtx.lineTo(tri[1][0], tri[1][1]);
    sCtx.lineTo(tri[2][0], tri[2][1]);
    sCtx.closePath();
    sCtx.fill();
  }
  sCtx.restore();

  const folds: Array<[number, number, number, number, number]> = [
    [62, 86, 336, 318, 10],
    [956, 78, 652, 312, 11],
    [78, 942, 352, 676, 11],
    [944, 932, 636, 686, 10],
    [125, 625, 312, 898, 7.5],
    [728, 118, 924, 372, 8.5],
    [215, 92, 492, 248, 7.5],
    [538, 768, 848, 908, 7.5],
    [258, 422, 442, 342, 6.5],
    [588, 648, 778, 532, 6.5],
    // Subtle corner overlap edge creases
    [58, 162, 186, 62, 5.5],
    [size - 62, 172, size - 182, 66, 5.5],
    [62, size - 178, 178, size - 64, 5.5],
    [size - 66, size - 168, size - 196, size - 62, 5.5],
  ];
  hCtx.filter = 'blur(4px)';
  for (const [x0, y0, x1, y1, w] of folds) {
    hCtx.strokeStyle = 'rgba(235, 235, 235, 0.55)';
    hCtx.lineWidth = w;
    hCtx.lineCap = 'round';
    hCtx.beginPath();
    hCtx.moveTo(x0, y0);
    hCtx.lineTo(x1, y1);
    hCtx.stroke();

    hCtx.strokeStyle = 'rgba(35, 35, 35, 0.45)';
    hCtx.lineWidth = w * 0.65;
    hCtx.beginPath();
    hCtx.moveTo(x0 + 6, y0 + 5);
    hCtx.lineTo(x1 + 6, y1 + 5);
    hCtx.stroke();
  }
  hCtx.filter = 'none';

  const hSrc = hCtx.getImageData(0, 0, size, size).data;
  const normCanvas = document.createElement('canvas');
  normCanvas.width = size;
  normCanvas.height = size;
  const nCtx = normCanvas.getContext('2d')!;
  const dstImg = nCtx.createImageData(size, size);
  const dst = dstImg.data;
  const strength = 2.6;

  const sample = (x: number, y: number) =>
    hSrc[(Math.max(0, Math.min(size - 1, y)) * size + Math.max(0, Math.min(size - 1, x))) * 4] / 255;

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

  const normalMap = new THREE.CanvasTexture(normCanvas);
  normalMap.anisotropy = 8;

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.anisotropy = 4;

  const sealMaskMap = new THREE.CanvasTexture(sealCanvas);
  sealMaskMap.anisotropy = 8;

  return { normalMap, roughnessMap, sealMaskMap };
}
