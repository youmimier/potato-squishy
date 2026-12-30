import * as THREE from 'three';
import type { MaterialPreset } from '../data/materialPresets';
import { lerpPhysicsParams } from './materialPresetRegistry';
import type { ToyPhysicsParams } from '../types/toy';
import type { SweetPotatoSurfaceField } from './plasticBagEngine';

export interface SlimeStrandState {
  active: boolean;
  /** Whether strand is currently snapping back after breaking at stretch threshold */
  snappingBack: boolean;
  anchorLocal: THREE.Vector3;
  tipLocal: THREE.Vector3;
  /** Base radius scale so multiple strands have natural varying thickness */
  thicknessBias: number;
  /** Individual break threshold multiplier (0.78..1.18) so strands break sequentially, not all at once! */
  breakThresholdScale: number;
  /** Current tension 0..1 */
  tension: number;
  /** Recoil progress 0..1 */
  recoil: number;
}

const MAX_SLIME_STRANDS = 5;
const BAG_INNER_HALF_X = 0.96;
const BAG_INNER_HALF_Z = 0.9;

/**
 * MaterialPhysicsController (V2.5 Section 9):
 * Coordinates smooth physics-parameter interpolation on material switch,
 * dynamic multi-strand viscous slime tethering (with natural necking, break, recoil & bag containment),
 * and kinetic-sand compaction / animated reshape state.
 */
export class MaterialPhysicsController {
  private livePhysics: ToyPhysicsParams;
  public readonly slimeStrands: SlimeStrandState[];
  public sandCompaction = 0;
  public sandReshaping = false;
  private dragAccumLength = 0;

  constructor(initialPhysics: ToyPhysicsParams) {
    this.livePhysics = { ...initialPhysics };
    this.slimeStrands = Array.from({ length: MAX_SLIME_STRANDS }, (_, i) => ({
      active: false,
      snappingBack: false,
      anchorLocal: new THREE.Vector3(),
      tipLocal: new THREE.Vector3(),
      thicknessBias: i === 0 ? 1.15 : 0.56 + ((i * 37) % 100) * 0.0055,
      breakThresholdScale: 0.78 + i * 0.095,
      tension: 0,
      recoil: 0,
    }));
  }

  public getEffectivePhysics(targetPhysics: ToyPhysicsParams, dt: number): ToyPhysicsParams {
    const rate = Math.min(1, dt * 7.5);
    this.livePhysics = lerpPhysicsParams(this.livePhysics, targetPhysics, rate);
    return this.livePhysics;
  }

  public snapPhysics(targetPhysics: ToyPhysicsParams): void {
    this.livePhysics = { ...targetPhysics };
  }

  public onPressStart(localPoint: THREE.Vector3, preset: MaterialPreset): void {
    this.dragAccumLength = 0;
    this.sandReshaping = false;

    if (preset.deformationProfile.behaviorMode === 'slime') {
      const count = Math.min(MAX_SLIME_STRANDS, Math.max(3, preset.internalProfile.strandCount));
      for (let i = 0; i < MAX_SLIME_STRANDS; i++) {
        const s = this.slimeStrands[i];
        if (i < count) {
          const ang = (i / count) * Math.PI * 2 + 0.4;
          const r = i === 0 ? 0.0 : 0.055 + (i % 3) * 0.032;
          s.active = true;
          s.snappingBack = false;
          s.anchorLocal.set(
            localPoint.x + Math.cos(ang) * r,
            Math.max(0.06, localPoint.y + Math.sin(ang * 1.3) * 0.02),
            localPoint.z + Math.sin(ang) * r,
          );
          s.tipLocal.copy(s.anchorLocal);
          s.tension = 0;
          s.recoil = 0;
        } else {
          s.active = false;
          s.snappingBack = false;
        }
      }
    } else {
      this.clearSlimeStrands();
    }
  }

  /**
   * Advances dynamic multi-strand slime stretching, natural snap-break, recoil & bag containment.
   * Returns count of strands that just snapped on this frame (for audio break cue!).
   */
  public stepSlimeStrands(
    dt: number,
    isHolding: boolean,
    fingerLocalPoint: THREE.Vector3,
    localDragDelta: THREE.Vector3,
    preset: MaterialPreset,
    bagged: boolean,
    potatoRotY: number,
    surfaceField?: SweetPotatoSurfaceField,
  ): { snappedCount: number; maxTension: number } {
    if (preset.deformationProfile.behaviorMode !== 'slime') {
      this.clearSlimeStrands();
      return { snappedCount: 0, maxTension: 0 };
    }

    const breakBase = preset.internalProfile.strandBreakLength || 0.56;
    const maxLen = preset.internalProfile.strandMaxLength || 0.62;
    const dragStep = localDragDelta.length();
    if (isHolding) {
      this.dragAccumLength += dragStep;
    }

    const cosR = Math.cos(potatoRotY);
    const sinR = Math.sin(potatoRotY);

    let snappedCount = 0;
    let maxTension = 0;

    for (let i = 0; i < MAX_SLIME_STRANDS; i++) {
      const s = this.slimeStrands[i];
      if (!s.active) continue;

      if (isHolding && !s.snappingBack) {
        // Strand tip follows finger pull with slight per-strand organic offset
        const ang = i * 1.85;
        const spread = i === 0 ? 0.0 : 0.028 + i * 0.008;
        const desiredTipX = fingerLocalPoint.x + Math.cos(ang) * spread + localDragDelta.x * 1.4;
        const desiredTipY = Math.max(
          0.04,
          fingerLocalPoint.y + Math.sin(ang) * 0.015 + localDragDelta.y * 1.4,
        );
        const desiredTipZ = fingerLocalPoint.z + Math.sin(ang) * spread + localDragDelta.z * 1.4;

        const followRate = Math.min(1, dt * (14 - i * 1.1));
        s.tipLocal.x += (desiredTipX - s.tipLocal.x) * followRate;
        s.tipLocal.y += (desiredTipY - s.tipLocal.y) * followRate;
        s.tipLocal.z += (desiredTipZ - s.tipLocal.z) * followRate;

        // Strictly clamp slime tip INSIDE transparent plastic bag walls & FrontFilm ceiling (Section 6!)
        if (bagged) {
          let wx = s.tipLocal.x * cosR + s.tipLocal.z * sinR;
          let wz = -s.tipLocal.x * sinR + s.tipLocal.z * cosR;
          wx = THREE.MathUtils.clamp(wx, -BAG_INNER_HALF_X, BAG_INNER_HALF_X);
          wz = THREE.MathUtils.clamp(wz, -BAG_INNER_HALF_Z, BAG_INNER_HALF_Z);
          s.tipLocal.x = wx * cosR - wz * sinR;
          s.tipLocal.z = wx * sinR + wz * cosR;

          if (surfaceField && surfaceField.version > 0) {
            const ceilY = Math.max(0.24, surfaceField.sampleDrapeY(wx, wz) - 0.022);
            if (s.tipLocal.y > ceilY) s.tipLocal.y = ceilY;
          }
        }

        const len = s.anchorLocal.distanceTo(s.tipLocal);
        const breakLen = breakBase * s.breakThresholdScale;
        s.tension = THREE.MathUtils.clamp(len / breakLen, 0, 1.2);
        if (s.tension > maxTension) maxTension = s.tension;

        // Natural break once stretched past threshold (recoil snapback + audio separation cue!)
        if (len > breakLen || len > maxLen) {
          s.snappingBack = true;
          s.recoil = 0;
          snappedCount++;
        }
      } else {
        // Released or snapped -> elastic viscous recoil back into the anchor body!
        s.snappingBack = true;
        const recoilSpeed = isHolding ? 11.5 : 5.2;
        s.tipLocal.lerp(s.anchorLocal, Math.min(1, dt * recoilSpeed));
        s.recoil = Math.min(1, s.recoil + dt * (isHolding ? 3.2 : 1.6));
        const rem = s.anchorLocal.distanceTo(s.tipLocal);
        s.tension = THREE.MathUtils.clamp(rem / breakBase, 0, 1);

        // If user is still dragging and a snapped strand fully recoiled, re-anchor at current finger to form fresh strands!
        if (rem < 0.03) {
          if (isHolding && this.dragAccumLength > 0.08) {
            s.anchorLocal.copy(fingerLocalPoint);
            s.tipLocal.copy(fingerLocalPoint);
            s.snappingBack = false;
            s.recoil = 0;
          } else {
            s.active = false;
            s.snappingBack = false;
          }
        }
      }
    }

    return { snappedCount, maxTension };
  }

  public clearSlimeStrands(): void {
    for (const s of this.slimeStrands) {
      s.active = false;
      s.snappingBack = false;
      s.tension = 0;
      s.recoil = 0;
    }
  }

  public triggerSandReshape(): void {
    this.sandReshaping = true;
  }

  public stepSandCompaction(dt: number): number {
    if (this.sandReshaping) {
      this.sandCompaction = Math.max(0, this.sandCompaction - dt * 2.1);
      if (this.sandCompaction <= 0.002) {
        this.sandCompaction = 0;
        this.sandReshaping = false;
      }
    }
    return this.sandCompaction;
  }
}
