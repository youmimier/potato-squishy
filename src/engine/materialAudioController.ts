import { MATERIAL_PRESET_MAP } from '../data/materialPresets';
import type { MaterialKind, MaterialPresetId } from '../types/toy';

export type MaterialAudioAction =
  | 'light-press'
  | 'heavy-press'
  | 'drag'
  | 'release'
  | 'slime-snap'
  | 'sand-reshape';

export interface MaterialAudioEventLog {
  t: number;
  presetId: MaterialPresetId;
  action: MaterialAudioAction;
  force: number;
  centerFreqHz: number;
  peakGain: number;
}

export interface AudioNoiseBuffers {
  white: AudioBuffer;
  pink: AudioBuffer;
  brown: AudioBuffer;
}

const KIND_TO_PRESET: Record<MaterialKind, MaterialPresetId> = {
  'soft-dough': 'slow-foam',
  'crispy-wax': 'slow-foam',
  jelly: 'bouncy-jelly',
  slime: 'stretchy-slime',
  mochi: 'mochi-dough',
  cream: 'whipped-cream',
  sand: 'kinetic-sand',
  crystal: 'crystal-putty',
  mousse: 'cloud-mousse',
};

/**
 * MaterialAudioController (V2.5 Section 7 & 9):
 * Eight genuinely independent procedural acoustic voices (one per MaterialPresetId),
 * each with dedicated Light Press, Heavy Press, Drag, and Release synthesis,
 * per-material loudness balancing, anti-repetition golden-ratio pitch/filter jitter,
 * and smooth profile transitions without abrupt cutoffs.
 */
export class MaterialAudioController {
  private ctx: AudioContext | null = null;
  private outBus: GainNode | null = null;
  private materialGain: GainNode | null = null;
  private buffers: AudioNoiseBuffers | null = null;

  private activePresetId: MaterialPresetId = 'slow-foam';
  private stepIdx = 0;
  private lastChannelMs = new Map<string, number>();
  private readonly eventLog: MaterialAudioEventLog[] = [];

  public init(ctx: AudioContext, destBus: GainNode, buffers: AudioNoiseBuffers): void {
    this.ctx = ctx;
    this.buffers = buffers;
    this.materialGain = ctx.createGain();
    this.materialGain.gain.value = 1.0;
    this.materialGain.connect(destBus);
    this.outBus = this.materialGain;
  }

  /**
   * Smoothly transitions active audio profile without abruptly cutting off existing tails (Section 8.4).
   */
  public setActiveMaterial(presetId: MaterialPresetId): void {
    if (this.activePresetId === presetId) return;
    this.activePresetId = presetId;
    if (this.ctx && this.materialGain) {
      const now = this.ctx.currentTime;
      // Anchor current gain before cancel/ramp to eliminate rapid-switch step clicks!
      const cur = Math.max(0.01, this.materialGain.gain.value);
      this.materialGain.gain.cancelScheduledValues(now);
      this.materialGain.gain.setValueAtTime(cur, now);
      this.materialGain.gain.setTargetAtTime(0.86, now, 0.015);
      this.materialGain.gain.setTargetAtTime(1.0, now + 0.035, 0.035);
    }
  }

  public resolvePresetId(material: MaterialPresetId | MaterialKind): MaterialPresetId {
    if (material in MATERIAL_PRESET_MAP) {
      return material as MaterialPresetId;
    }
    return KIND_TO_PRESET[material as MaterialKind] ?? 'slow-foam';
  }

  private canFire(channel: string, minGapMs: number): boolean {
    const now = performance.now();
    const last = this.lastChannelMs.get(channel) ?? 0;
    if (now - last < minGapMs) return false;
    this.lastChannelMs.set(channel, now);
    return true;
  }

  private nextJitter(spread = 0.18): number {
    this.stepIdx = (this.stepIdx + 1) % 17;
    const quasi = ((this.stepIdx * 0.6180339887) % 1) - 0.5;
    const rand = (Math.random() - 0.5) * 0.34;
    return 1 + (quasi + rand) * spread;
  }

  private spawnNoise(
    buf: AudioBuffer,
    duration: number,
    delay = 0,
  ): AudioBufferSourceNode | null {
    if (!this.ctx) return null;
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    const safeDur = Math.max(0.008, duration);
    const startOffset = Math.random() * Math.max(0.08, buf.duration - safeDur - 0.03);
    // 14ms extra play pad ensures the gain envelope reaches silence BEFORE source halts (zero click!)
    src.start(this.ctx.currentTime + 0.004 + delay, startOffset, safeDur + 0.014);
    src.onended = () => {
      try {
        src.disconnect();
      } catch {
        // ignore
      }
    };
    return src;
  }

  private logEvent(
    presetId: MaterialPresetId,
    action: MaterialAudioAction,
    force: number,
    centerFreqHz: number,
    peakGain: number,
  ): void {
    this.eventLog.push({
      t: Math.round(performance.now()),
      presetId,
      action,
      force: +force.toFixed(2),
      centerFreqHz: Math.round(centerFreqHz),
      peakGain: +peakGain.toFixed(3),
    });
    if (this.eventLog.length > 160) {
      this.eventLog.shift();
    }
  }

  public getTelemetry(): MaterialAudioEventLog[] {
    return [...this.eventLog];
  }

  public clearTelemetry(): void {
    this.eventLog.length = 0;
  }

  /**
   * Press synthesis (automatically differentiates Light Press vs Heavy Press for every material!).
   */
  public playPress(
    presetId: MaterialPresetId,
    force: number,
    trackVoice: (sec: number) => void,
  ): void {
    if (!this.ctx || !this.outBus || !this.buffers) return;
    if (!this.canFire(`press-${presetId}`, 75)) return;

    const ctx = this.ctx;
    const out = this.outBus;
    const now = ctx.currentTime;
    const f = Math.max(0.14, Math.min(1, force));
    const isHeavy = f >= 0.56;
    const action: MaterialAudioAction = isHeavy ? 'heavy-press' : 'light-press';
    const preset = MATERIAL_PRESET_MAP[presetId];
    const trim = preset.audioProfile.loudnessTrim;
    const pitch = preset.audioProfile.pitchBias * this.nextJitter(0.2);

    if (presetId === 'slow-foam') {
      // Soft open-cell foam compression + delicate trapped-air squeeze (ZERO balloon hiss!)
      const dur = isHeavy ? 0.3 + f * 0.14 : 0.19;
      trackVoice(dur);

      const bed = this.spawnNoise(this.buffers.brown, dur)!;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      const cf = (isHeavy ? 185 : 260) * pitch;
      bp.Q.value = isHeavy ? 1.45 : 1.85;
      bp.frequency.setValueAtTime(cf, now);
      bp.frequency.exponentialRampToValueAtTime(cf * (isHeavy ? 1.55 : 1.25), now + dur * 0.38);
      bp.frequency.exponentialRampToValueAtTime(cf * 0.68, now + dur);

      const g = ctx.createGain();
      const peak = (isHeavy ? 0.25 : 0.17) * (0.55 + f * 0.45) * trim;
      g.gain.setValueAtTime(0.0008, now);
      g.gain.linearRampToValueAtTime(peak, now + 0.035);
      g.gain.exponentialRampToValueAtTime(0.0008, now + dur);
      bed.connect(bp).connect(g).connect(out);

      // Subtle micro-cell fiber air whisper layer
      const air = this.spawnNoise(this.buffers.pink, dur * 0.85)!;
      const airBp = ctx.createBiquadFilter();
      airBp.type = 'bandpass';
      airBp.frequency.value = (isHeavy ? 620 : 820) * pitch;
      airBp.Q.value = 1.9;
      const ag = ctx.createGain();
      ag.gain.setValueAtTime(0.0005, now);
      ag.gain.linearRampToValueAtTime(peak * 0.28, now + 0.04);
      ag.gain.exponentialRampToValueAtTime(0.0006, now + dur * 0.85);
      air.connect(airBp).connect(ag).connect(out);

      this.logEvent(presetId, action, f, cf, peak);
    } else if (presetId === 'bouncy-jelly') {
      // Moist gel contact cushion + resonant Q-bounce wobble (ZERO water-drip or suction-cup!)
      const dur = isHeavy ? 0.34 : 0.22;
      trackVoice(dur);

      const wet = this.spawnNoise(this.buffers.pink, 0.065)!;
      const wBp = ctx.createBiquadFilter();
      wBp.type = 'bandpass';
      wBp.frequency.value = (isHeavy ? 1180 : 1420) * pitch;
      wBp.Q.value = 2.4;
      const wg = ctx.createGain();
      wg.gain.setValueAtTime(0.0008, now);
      wg.gain.linearRampToValueAtTime(0.11 * f * trim, now + 0.008);
      wg.gain.exponentialRampToValueAtTime(0.0008, now + 0.062);
      wet.connect(wBp).connect(wg).connect(out);

      const osc = ctx.createOscillator();
      const lfo = ctx.createOscillator();
      const lfoG = ctx.createGain();
      osc.type = 'sine';
      const baseFreq = (isHeavy ? 168 : 212) * pitch;
      osc.frequency.setValueAtTime(baseFreq * 0.86, now);
      osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.16, now + 0.065);
      osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.92, now + dur);

      lfo.frequency.value = isHeavy ? 16 : 19;
      lfoG.gain.setValueAtTime((isHeavy ? 24 : 13) * f, now);
      lfoG.gain.exponentialRampToValueAtTime(0.9, now + dur);
      lfo.connect(lfoG).connect(osc.frequency);

      const peak = (isHeavy ? 0.22 : 0.15) * trim;
      const jg = ctx.createGain();
      jg.gain.setValueAtTime(0.0008, now);
      jg.gain.linearRampToValueAtTime(peak, now + 0.014);
      jg.gain.exponentialRampToValueAtTime(0.0008, now + dur);
      osc.connect(jg).connect(out);
      osc.start(now);
      lfo.start(now);
      osc.stop(now + dur + 0.02);
      lfo.stop(now + dur + 0.02);

      this.logEvent(presetId, action, f, baseFreq, peak);
    } else if (presetId === 'stretchy-slime') {
      // Delicate tacky wet adhesion + soft viscous spread (ZERO snort/spray!)
      const dur = isHeavy ? 0.28 : 0.18;
      trackVoice(dur);

      const src = this.spawnNoise(this.buffers.pink, dur)!;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      const cf = (isHeavy ? 520 : 780) * pitch;
      bp.Q.value = isHeavy ? 3.2 : 4.1;
      bp.frequency.setValueAtTime(cf, now);
      bp.frequency.exponentialRampToValueAtTime(cf * (isHeavy ? 1.85 : 1.45), now + dur * 0.48);
      bp.frequency.exponentialRampToValueAtTime(cf * 0.72, now + dur);

      const peak = (isHeavy ? 0.21 : 0.15) * trim;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0008, now);
      g.gain.linearRampToValueAtTime(peak, now + 0.025);
      g.gain.exponentialRampToValueAtTime(0.0008, now + dur);
      src.connect(bp).connect(g).connect(out);

      // Subtle glossy adhesion click (very gentle, short)
      const tack = ctx.createOscillator();
      tack.type = 'triangle';
      tack.frequency.setValueAtTime(420 * pitch, now + 0.015);
      tack.frequency.exponentialRampToValueAtTime(760 * pitch, now + 0.052);
      const tg = ctx.createGain();
      tg.gain.setValueAtTime(0.0005, now + 0.015);
      tg.gain.linearRampToValueAtTime(0.065 * f * trim, now + 0.024);
      tg.gain.exponentialRampToValueAtTime(0.0006, now + 0.058);
      tack.connect(tg).connect(out);
      tack.start(now + 0.015);
      tack.stop(now + 0.065);

      this.logEvent(presetId, action, f, cf, peak);
    } else if (presetId === 'mochi-dough') {
      // Soft powdery pat + tender chewy dough compression
      const dur = isHeavy ? 0.25 : 0.16;
      trackVoice(dur);

      const src = this.spawnNoise(this.buffers.brown, dur)!;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      const cf = (isHeavy ? 250 : 340) * pitch;
      bp.Q.value = 1.9;
      bp.frequency.setValueAtTime(cf, now);
      bp.frequency.exponentialRampToValueAtTime(cf * 1.48, now + dur * 0.36);
      bp.frequency.exponentialRampToValueAtTime(cf * 0.74, now + dur);

      const peak = (isHeavy ? 0.23 : 0.16) * trim;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0008, now);
      g.gain.linearRampToValueAtTime(peak, now + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0008, now + dur);
      src.connect(bp).connect(g).connect(out);

      // Soft warm dough body cushion
      const body = ctx.createOscillator();
      body.type = 'sine';
      body.frequency.setValueAtTime((isHeavy ? 118 : 148) * pitch, now);
      body.frequency.exponentialRampToValueAtTime(76 * pitch, now + 0.11);
      const bg = ctx.createGain();
      bg.gain.setValueAtTime(0.0008, now);
      bg.gain.linearRampToValueAtTime(peak * 0.65, now + 0.012);
      bg.gain.exponentialRampToValueAtTime(0.0008, now + 0.12);
      body.connect(bg).connect(out);
      body.start(now);
      body.stop(now + 0.13);

      this.logEvent(presetId, action, f, cf, peak);
    } else if (presetId === 'whipped-cream') {
      // Deep, silky, plush creamy piling squeeze (ZERO bubble-popping!)
      const dur = isHeavy ? 0.32 : 0.2;
      trackVoice(dur);

      const src = this.spawnNoise(this.buffers.pink, dur)!;
      const lp = ctx.createBiquadFilter();
      lp.type = 'bandpass';
      const cf = (isHeavy ? 310 : 480) * pitch;
      lp.Q.value = 1.65;
      lp.frequency.setValueAtTime(cf, now);
      lp.frequency.exponentialRampToValueAtTime(cf * 1.4, now + dur * 0.42);
      lp.frequency.exponentialRampToValueAtTime(cf * 0.62, now + dur);

      const peak = (isHeavy ? 0.24 : 0.16) * trim;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0008, now);
      g.gain.linearRampToValueAtTime(peak, now + 0.042);
      g.gain.exponentialRampToValueAtTime(0.0008, now + dur);
      src.connect(lp).connect(g).connect(out);

      // Warm creamy plush low body
      const warm = this.spawnNoise(this.buffers.brown, dur * 0.9)!;
      const wLp = ctx.createBiquadFilter();
      wLp.type = 'lowpass';
      wLp.frequency.value = isHeavy ? 260 : 340;
      const wg = ctx.createGain();
      wg.gain.setValueAtTime(0.0006, now);
      wg.gain.linearRampToValueAtTime(peak * 0.55, now + 0.04);
      wg.gain.exponentialRampToValueAtTime(0.0006, now + dur * 0.9);
      warm.connect(wLp).connect(wg).connect(out);

      this.logEvent(presetId, action, f, cf, peak);
    } else if (presetId === 'kinetic-sand') {
      // Fine dry quartz grain rustle (light) -> compacted dense low granular crunch (heavy), ZERO gravel!
      const dur = isHeavy ? 0.28 : 0.18;
      trackVoice(dur);

      const bed = this.spawnNoise(this.buffers.pink, dur)!;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      const cf = (isHeavy ? 1480 : 2150) * pitch;
      bp.Q.value = isHeavy ? 1.3 : 1.75;
      bp.frequency.setValueAtTime(cf, now);
      bp.frequency.exponentialRampToValueAtTime(cf * 1.45, now + dur * 0.45);
      bp.frequency.exponentialRampToValueAtTime(cf * 0.72, now + dur);

      const peak = (isHeavy ? 0.22 : 0.15) * trim;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0006, now);
      g.gain.linearRampToValueAtTime(peak, now + 0.022);
      g.gain.exponentialRampToValueAtTime(0.0008, now + dur);
      bed.connect(bp).connect(g).connect(out);

      // Subtle low compacted sand pressure bed on heavy press
      if (isHeavy) {
        const comp = this.spawnNoise(this.buffers.brown, dur * 0.85)!;
        const cBp = ctx.createBiquadFilter();
        cBp.type = 'bandpass';
        cBp.frequency.value = 340 * pitch;
        cBp.Q.value = 1.4;
        const cg = ctx.createGain();
        cg.gain.setValueAtTime(0.0006, now);
        cg.gain.linearRampToValueAtTime(peak * 0.55, now + 0.03);
        cg.gain.exponentialRampToValueAtTime(0.0006, now + dur * 0.85);
        comp.connect(cBp).connect(cg).connect(out);
      }

      // Fine micro-grain friction ticks (soft sand grains, never loud stones!)
      const grains = isHeavy ? 6 : 3;
      for (let i = 0; i < grains; i++) {
        const dly = i * (0.015 + Math.random() * 0.016);
        const gd = 0.01 + Math.random() * 0.008;
        const gn = this.spawnNoise(this.buffers.white, gd, dly)!;
        const gBp = ctx.createBiquadFilter();
        gBp.type = 'bandpass';
        gBp.frequency.value = (2600 + Math.random() * 1900) * pitch;
        gBp.Q.value = 3.2;
        const gg = ctx.createGain();
        gg.gain.setValueAtTime(0.0004, now + dly);
        gg.gain.linearRampToValueAtTime(peak * 0.42, now + dly + 0.002);
        gg.gain.exponentialRampToValueAtTime(0.0005, now + dly + gd);
        gn.connect(gBp).connect(gg).connect(out);
      }

      this.logEvent(presetId, action, f, cf, peak);
    } else if (presetId === 'crystal-putty') {
      // Cool crisp crystalline micro-friction + firm taut cohesive squeeze (ZERO glass shatter!)
      const dur = isHeavy ? 0.25 : 0.16;
      trackVoice(dur);

      const src = this.spawnNoise(this.buffers.pink, dur)!;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      const cf = (isHeavy ? 960 : 1480) * pitch;
      bp.Q.value = 3.4;
      bp.frequency.setValueAtTime(cf, now);
      bp.frequency.exponentialRampToValueAtTime(cf * 1.38, now + dur * 0.35);
      bp.frequency.exponentialRampToValueAtTime(cf * 0.85, now + dur);

      const peak = (isHeavy ? 0.2 : 0.14) * trim;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0006, now);
      g.gain.linearRampToValueAtTime(peak, now + 0.016);
      g.gain.exponentialRampToValueAtTime(0.0008, now + dur);
      src.connect(bp).connect(g).connect(out);

      // Subtle cool crystalline resonance shimmer (pure delicate harmonic, NOT breaking glass)
      const shimmer = ctx.createOscillator();
      shimmer.type = 'sine';
      shimmer.frequency.setValueAtTime((isHeavy ? 620 : 880) * pitch, now);
      shimmer.frequency.exponentialRampToValueAtTime((isHeavy ? 740 : 1020) * pitch, now + 0.07);
      const sg = ctx.createGain();
      sg.gain.setValueAtTime(0.0005, now);
      sg.gain.linearRampToValueAtTime(peak * 0.26, now + 0.012);
      sg.gain.exponentialRampToValueAtTime(0.0006, now + 0.09);
      shimmer.connect(sg).connect(out);
      shimmer.start(now);
      shimmer.stop(now + 0.1);

      this.logEvent(presetId, action, f, cf, peak);
    } else {
      // `cloud-mousse`: Featherlight airy soufflé micro-cell compression (hushed, broad, pillowy)
      const dur = isHeavy ? 0.36 : 0.24;
      trackVoice(dur);

      const src = this.spawnNoise(this.buffers.pink, dur)!;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      const cf = (isHeavy ? 420 : 660) * pitch;
      bp.Q.value = 1.1; // Broad airy bandwidth
      bp.frequency.setValueAtTime(cf, now);
      bp.frequency.exponentialRampToValueAtTime(cf * 1.24, now + dur * 0.45);
      bp.frequency.exponentialRampToValueAtTime(cf * 0.72, now + dur);

      const peak = (isHeavy ? 0.22 : 0.15) * trim;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0006, now);
      g.gain.linearRampToValueAtTime(peak, now + 0.06); // Slow velvety attack!
      g.gain.exponentialRampToValueAtTime(0.0008, now + dur);
      src.connect(bp).connect(g).connect(out);

      this.logEvent(presetId, action, f, cf, peak);
    }
  }

  /**
   * Continuous drag / rub / stretch sound tailored per material.
   */
  public playDrag(
    presetId: MaterialPresetId,
    speed: number,
    trackVoice: (sec: number) => void,
  ): void {
    if (!this.ctx || !this.outBus || !this.buffers) return;
    if (!this.canFire(`drag-${presetId}`, 108)) return;

    const ctx = this.ctx;
    const out = this.outBus;
    const now = ctx.currentTime;
    const s = Math.max(0.16, Math.min(1, speed));
    const preset = MATERIAL_PRESET_MAP[presetId];
    const trim = preset.audioProfile.loudnessTrim;
    const pitch = preset.audioProfile.pitchBias * this.nextJitter(0.18);
    const dur = presetId === 'cloud-mousse' || presetId === 'slow-foam' ? 0.18 : 0.14;
    trackVoice(dur);

    const cfg: Record<
      MaterialPresetId,
      { buf: 'white' | 'pink' | 'brown'; f0: number; f1: number; q: number; gain: number }
    > = {
      'slow-foam': { buf: 'brown', f0: 230, f1: 360, q: 1.5, gain: 0.14 },
      'bouncy-jelly': { buf: 'pink', f0: 820, f1: 1120, q: 3.1, gain: 0.12 },
      'stretchy-slime': { buf: 'pink', f0: 980, f1: 1620, q: 4.2, gain: 0.16 },
      'mochi-dough': { buf: 'brown', f0: 330, f1: 520, q: 2.0, gain: 0.14 },
      'whipped-cream': { buf: 'pink', f0: 440, f1: 680, q: 1.7, gain: 0.13 },
      'kinetic-sand': { buf: 'pink', f0: 1950, f1: 3100, q: 1.5, gain: 0.16 },
      'crystal-putty': { buf: 'pink', f0: 1380, f1: 1980, q: 3.4, gain: 0.13 },
      'cloud-mousse': { buf: 'pink', f0: 560, f1: 780, q: 1.15, gain: 0.12 },
    };

    const c = cfg[presetId];
    const src = this.spawnNoise(this.buffers[c.buf], dur)!;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.Q.value = c.q;
    const cf = c.f0 * pitch;
    bp.frequency.setValueAtTime(cf, now);
    bp.frequency.exponentialRampToValueAtTime(c.f1 * (0.85 + s * 0.35) * pitch, now + dur);

    const peak = c.gain * (0.45 + s * 0.55) * trim;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0008, now);
    g.gain.linearRampToValueAtTime(peak, now + 0.028);
    g.gain.exponentialRampToValueAtTime(0.0008, now + dur);
    src.connect(bp).connect(g).connect(out);

    // Jelly subtle internal wobble tone during drag
    if (presetId === 'bouncy-jelly') {
      const wob = ctx.createOscillator();
      wob.type = 'sine';
      wob.frequency.setValueAtTime(190 * pitch, now);
      wob.frequency.exponentialRampToValueAtTime(245 * pitch, now + dur);
      const wg = ctx.createGain();
      wg.gain.setValueAtTime(0.0005, now);
      wg.gain.linearRampToValueAtTime(0.055 * s * trim, now + 0.02);
      wg.gain.exponentialRampToValueAtTime(0.0006, now + dur);
      wob.connect(wg).connect(out);
      wob.start(now);
      wob.stop(now + dur + 0.01);
    }

    this.logEvent(presetId, 'drag', s, cf, peak);
  }

  /**
   * Short crisp viscous filament separation sound when a stretched slime strand snaps!
   */
  public playSlimeSnap(intensity = 0.7, trackVoice: (sec: number) => void): void {
    if (!this.ctx || !this.outBus || !this.buffers) return;
    if (!this.canFire('slime-snap', 95)) return;

    const ctx = this.ctx;
    const out = this.outBus;
    const now = ctx.currentTime;
    const f = Math.max(0.2, Math.min(1, intensity));
    const jitter = this.nextJitter(0.22);
    const trim = MATERIAL_PRESET_MAP['stretchy-slime'].audioProfile.loudnessTrim;
    const dur = 0.075;
    trackVoice(dur);

    const osc = ctx.createOscillator();
    osc.type = 'sine';
    const f0 = 640 * jitter;
    osc.frequency.setValueAtTime(f0, now);
    osc.frequency.exponentialRampToValueAtTime(1380 * jitter, now + 0.042);
    const peak = 0.11 * f * trim;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0006, now);
    g.gain.linearRampToValueAtTime(peak, now + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0006, now + dur);
    osc.connect(g).connect(out);
    osc.start(now);
    osc.stop(now + dur + 0.01);

    this.logEvent('stretchy-slime', 'slime-snap', f, f0, peak);
  }

  /**
   * Soft cascading granular sand-gathering sound when 「重捏」 reshapes kinetic sand!
   */
  public playSandReshape(trackVoice: (sec: number) => void): void {
    if (!this.ctx || !this.outBus || !this.buffers) return;
    if (!this.canFire('sand-reshape', 220)) return;

    const ctx = this.ctx;
    const out = this.outBus;
    const now = ctx.currentTime;
    const dur = 0.42;
    const trim = MATERIAL_PRESET_MAP['kinetic-sand'].audioProfile.loudnessTrim;
    trackVoice(dur);

    const src = this.spawnNoise(this.buffers.pink, dur)!;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.Q.value = 1.6;
    bp.frequency.setValueAtTime(2400, now);
    bp.frequency.exponentialRampToValueAtTime(1150, now + dur);

    const peak = 0.16 * trim;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0006, now);
    g.gain.linearRampToValueAtTime(peak, now + 0.08);
    g.gain.exponentialRampToValueAtTime(0.0008, now + dur);
    src.connect(bp).connect(g).connect(out);

    this.logEvent('kinetic-sand', 'sand-reshape', 0.7, 1750, peak);
  }

  /**
   * Material-specific release / recovery sound (8 completely distinct release signatures!).
   */
  public playRelease(
    presetId: MaterialPresetId,
    energy: number,
    trackVoice: (sec: number) => void,
  ): void {
    if (!this.ctx || !this.outBus || !this.buffers) return;
    if (energy < 0.06 || !this.canFire(`release-${presetId}`, 100)) return;

    const ctx = this.ctx;
    const out = this.outBus;
    const now = ctx.currentTime;
    const e = Math.min(1, Math.max(0.15, energy));
    const preset = MATERIAL_PRESET_MAP[presetId];
    const trim = preset.audioProfile.loudnessTrim;
    const pitch = preset.audioProfile.pitchBias * this.nextJitter(0.15);

    if (presetId === 'bouncy-jelly') {
      // Crisp elastic harmonic rebound boing
      const dur = 0.35;
      trackVoice(dur);
      const osc = ctx.createOscillator();
      const lfo = ctx.createOscillator();
      const lfoG = ctx.createGain();
      osc.type = 'sine';
      const cf = 218 * pitch;
      osc.frequency.setValueAtTime(cf, now);
      osc.frequency.exponentialRampToValueAtTime(cf * 1.32, now + 0.075);
      osc.frequency.exponentialRampToValueAtTime(cf * 0.94, now + dur);

      lfo.frequency.value = 18;
      lfoG.gain.setValueAtTime(26 * e, now);
      lfoG.gain.exponentialRampToValueAtTime(0.8, now + dur);
      lfo.connect(lfoG).connect(osc.frequency);

      const peak = 0.16 * e * trim;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0008, now);
      g.gain.linearRampToValueAtTime(peak, now + 0.018);
      g.gain.exponentialRampToValueAtTime(0.0008, now + dur);
      osc.connect(g).connect(out);
      osc.start(now);
      lfo.start(now);
      osc.stop(now + dur + 0.02);
      lfo.stop(now + dur + 0.02);
      this.logEvent(presetId, 'release', e, cf, peak);
    } else if (presetId === 'crystal-putty') {
      // Taut crystalline micro-elastic shimmer recovery
      const dur = 0.24;
      trackVoice(dur);
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      const cf = 360 * pitch;
      osc.frequency.setValueAtTime(cf, now);
      osc.frequency.exponentialRampToValueAtTime(cf * 1.22, now + 0.055);
      osc.frequency.exponentialRampToValueAtTime(cf * 0.98, now + dur);
      const peak = 0.11 * e * trim;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0006, now);
      g.gain.linearRampToValueAtTime(peak, now + 0.016);
      g.gain.exponentialRampToValueAtTime(0.0006, now + dur);
      osc.connect(g).connect(out);
      osc.start(now);
      osc.stop(now + dur + 0.02);
      this.logEvent(presetId, 'release', e, cf, peak);
    } else if (presetId === 'kinetic-sand') {
      // Brief dry grain slide settling
      const dur = 0.2;
      trackVoice(dur);
      const src = this.spawnNoise(this.buffers.pink, dur)!;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      const cf = 2100 * pitch;
      bp.Q.value = 1.8;
      bp.frequency.setValueAtTime(cf, now);
      bp.frequency.exponentialRampToValueAtTime(cf * 0.62, now + dur);
      const peak = 0.11 * e * trim;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0005, now);
      g.gain.linearRampToValueAtTime(peak, now + 0.024);
      g.gain.exponentialRampToValueAtTime(0.0006, now + dur);
      src.connect(bp).connect(g).connect(out);
      this.logEvent(presetId, 'release', e, cf, peak);
    } else if (presetId === 'stretchy-slime') {
      // Slow viscous reflow murmur
      const dur = 0.3;
      trackVoice(dur);
      const src = this.spawnNoise(this.buffers.pink, dur)!;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      const cf = 740 * pitch;
      bp.Q.value = 3.4;
      bp.frequency.setValueAtTime(cf, now);
      bp.frequency.exponentialRampToValueAtTime(cf * 0.56, now + dur);
      const peak = 0.12 * e * trim;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0006, now);
      g.gain.linearRampToValueAtTime(peak, now + 0.045);
      g.gain.exponentialRampToValueAtTime(0.0006, now + dur);
      src.connect(bp).connect(g).connect(out);
      this.logEvent(presetId, 'release', e, cf, peak);
    } else if (presetId === 'mochi-dough') {
      // Tender soft dough elastic recovery
      const dur = 0.22;
      trackVoice(dur);
      const src = this.spawnNoise(this.buffers.brown, dur)!;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      const cf = 260 * pitch;
      bp.Q.value = 1.9;
      bp.frequency.setValueAtTime(cf, now);
      bp.frequency.exponentialRampToValueAtTime(cf * 1.42, now + dur);
      const peak = 0.12 * e * trim;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0006, now);
      g.gain.linearRampToValueAtTime(peak, now + 0.032);
      g.gain.exponentialRampToValueAtTime(0.0006, now + dur);
      src.connect(bp).connect(g).connect(out);
      this.logEvent(presetId, 'release', e, cf, peak);
    } else if (presetId === 'whipped-cream') {
      // Subtle muted creamy settling sigh
      const dur = 0.2;
      trackVoice(dur);
      const src = this.spawnNoise(this.buffers.pink, dur)!;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      const cf = 380 * pitch;
      bp.Q.value = 1.6;
      bp.frequency.setValueAtTime(cf, now);
      bp.frequency.exponentialRampToValueAtTime(cf * 1.25, now + dur);
      const peak = 0.095 * e * trim;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0006, now);
      g.gain.linearRampToValueAtTime(peak, now + 0.04);
      g.gain.exponentialRampToValueAtTime(0.0006, now + dur);
      src.connect(bp).connect(g).connect(out);
      this.logEvent(presetId, 'release', e, cf, peak);
    } else if (presetId === 'cloud-mousse') {
      // Hushed slow airy micro-cell refill (~0.4s, soft broad whisper)
      const dur = 0.4;
      trackVoice(dur);
      const src = this.spawnNoise(this.buffers.pink, dur)!;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      const cf = 520 * pitch;
      bp.Q.value = 1.1;
      bp.frequency.setValueAtTime(cf, now);
      bp.frequency.exponentialRampToValueAtTime(cf * 1.48, now + dur);
      const peak = 0.115 * e * trim;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0005, now);
      g.gain.linearRampToValueAtTime(peak, now + 0.09);
      g.gain.exponentialRampToValueAtTime(0.0006, now + dur);
      src.connect(bp).connect(g).connect(out);
      this.logEvent(presetId, 'release', e, cf, peak);
    } else {
      // `slow-foam`: Slow velvety open-cell fiber recovery friction (~0.38s)
      const dur = 0.38;
      trackVoice(dur);
      const src = this.spawnNoise(this.buffers.pink, dur)!;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      const cf = 240 * pitch;
      bp.Q.value = 1.55;
      bp.frequency.setValueAtTime(cf, now);
      bp.frequency.exponentialRampToValueAtTime(cf * 1.9, now + dur);
      const peak = 0.125 * e * trim;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0005, now);
      g.gain.linearRampToValueAtTime(peak, now + 0.075);
      g.gain.exponentialRampToValueAtTime(0.0006, now + dur);
      src.connect(bp).connect(g).connect(out);
      this.logEvent(presetId, 'release', e, cf, peak);
    }
  }
}
