import type { MaterialKind } from '../types/toy';
import type { SecretKind } from '../types/secret';
import {
  CrispySugarSoundEngine,
  type CrispyAudioStage,
  type CrispyAudioTelemetryEvent,
  type FragmentCollisionEvent,
} from './crispySoundEngine';

/**
 * Procedural Layered ASMR Audio Engine (Web Audio API).
 *
 * Synthesizes tactile, velocity- & force-sensitive sounds for:
 * - Soft roasted sweet potato (warm low-frequency doughy squish & slow air release)
 * - Crispy caramel wax shell (taps, branching crackle snaps, shatter shower, ceramic clinks, shard crunch, sweeping)
 * - Purple yam cream (velvety aerated micro-foam squish & silky pull)
 * - Peach jelly (juicy wet slap & elastic pitch-wobble boing)
 *
 * Includes polyphony limiting, randomized micro-variations (never robotic),
 * subtle cozy room convolution reverb, and master soft limiting to prevent clipping.
 */
class AsmrAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private sfxBus: GainNode | null = null;
  /** Dedicated balanced sub-bus for plastic bag crinkle & rub (sits naturally around food SFX, never harsh!) */
  private bagBus: GainNode | null = null;
  private reverbNode: ConvolverNode | null = null;
  private reverbGain: GainNode | null = null;

  private whiteBuf: AudioBuffer | null = null;
  private pinkBuf: AudioBuffer | null = null;
  private brownBuf: AudioBuffer | null = null;

  private ambienceNodes: { oscs: OscillatorNode[]; gain: GainNode } | null = null;

  private volume = 0.82;
  private muted = false;
  private ambienceEnabled = false;
  private hapticsEnabled = true;

  private activeVoices = 0;
  private readonly maxVoices = 14;
  private lastTriggerTimes = new Map<string, number>();
  /** Anti-repetition pitch cycle so consecutive taps always sound organic & varied */
  private variationStep = 0;
  /** Dedicated V2.4 pre-baked multi-sample sugar-crust & fragment acoustic engine */
  private readonly crispyEngine = new CrispySugarSoundEngine();
  private materialLog: Array<{ t: number; action: string; material: MaterialKind; force: number }> = [];

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;

    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;

      this.ctx = new AudioCtx();

      const compressor = this.ctx.createDynamicsCompressor();
      compressor.threshold.value = -16;
      compressor.knee.value = 20;
      compressor.ratio.value = 7;
      compressor.attack.value = 0.0025;
      compressor.release.value = 0.16;

      // Silky high-shelf de-harsh filter so stacked crinkles + cracks stay warm & pleasant on headphones
      const warmthShelf = this.ctx.createBiquadFilter();
      warmthShelf.type = 'highshelf';
      warmthShelf.frequency.value = 6800;
      warmthShelf.gain.value = -3.8;

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : this.volume;

      this.sfxBus = this.ctx.createGain();
      this.sfxBus.gain.value = 0.96;

      // Dedicated plastic-bag layer bus balanced cleanly below primary food & sugar-crack sounds
      this.bagBus = this.ctx.createGain();
      this.bagBus.gain.value = 0.48;

      // Subtle cozy miniature-studio room ambience reverb
      this.reverbNode = this.ctx.createConvolver();
      this.reverbNode.buffer = this.createRoomImpulse(this.ctx, 0.34, 3.6);
      this.reverbGain = this.ctx.createGain();
      this.reverbGain.gain.value = 0.12;

      this.sfxBus.connect(warmthShelf);
      this.bagBus.connect(warmthShelf);
      this.sfxBus.connect(this.reverbNode);
      this.reverbNode.connect(this.reverbGain);
      this.reverbGain.connect(warmthShelf);

      // Initialize V2.4 pre-baked sugar-crust & fragment acoustic engine into the same warm master chain
      this.crispyEngine.init(this.ctx, warmthShelf);

      warmthShelf.connect(compressor);
      compressor.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);

      this.buildNoiseBuffers(this.ctx);

      if (this.ambienceEnabled) {
        this.startAmbience();
      }
    }

    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }

    return this.ctx;
  }

  private buildNoiseBuffers(ctx: AudioContext): void {
    const length = ctx.sampleRate * 2;
    this.whiteBuf = ctx.createBuffer(1, length, ctx.sampleRate);
    this.pinkBuf = ctx.createBuffer(1, length, ctx.sampleRate);
    this.brownBuf = ctx.createBuffer(1, length, ctx.sampleRate);

    const w = this.whiteBuf.getChannelData(0);
    const p = this.pinkBuf.getChannelData(0);
    const b = this.brownBuf.getChannelData(0);

    let b0 = 0,
      b1 = 0,
      b2 = 0,
      b3 = 0,
      b4 = 0,
      b5 = 0,
      b6 = 0;
    let lastBrown = 0;

    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      w[i] = white;

      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.969 * b2 + white * 0.153852;
      b3 = 0.8665 * b3 + white * 0.3104856;
      b4 = 0.55 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.016898;
      p[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.11;
      b6 = white * 0.115926;

      lastBrown = (lastBrown + 0.025 * white) / 1.025;
      b[i] = lastBrown * 3.4;
    }
  }

  private createRoomImpulse(ctx: AudioContext, duration: number, decay: number): AudioBuffer {
    const length = Math.floor(ctx.sampleRate * duration);
    const impulse = ctx.createBuffer(2, length, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const data = impulse.getChannelData(ch);
      for (let i = 0; i < length; i++) {
        const env = Math.pow(1 - i / length, decay);
        data[i] = (Math.random() * 2 - 1) * env * 0.55;
      }
    }
    return impulse;
  }

  public setVolume(v: number): void {
    this.volume = Math.max(0, Math.min(1, v));
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.muted ? 0 : this.volume, this.ctx.currentTime, 0.03);
    }
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.muted ? 0 : this.volume, this.ctx.currentTime, 0.03);
    }
  }

  public setAmbienceEnabled(enabled: boolean): void {
    this.ambienceEnabled = enabled;
    if (enabled) {
      if (this.ctx) this.startAmbience();
    } else {
      this.stopAmbience();
    }
  }

  public setHapticsEnabled(enabled: boolean): void {
    this.hapticsEnabled = enabled;
    if (!enabled && typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      try {
        navigator.vibrate(0);
      } catch {
        // ignore
      }
    }
  }

  private startAmbience(): void {
    if (!this.ctx || !this.masterGain || this.ambienceNodes) return;
    const now = this.ctx.currentTime;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.045, now + 1.4);

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 420;

    // Cozy warm major-7th lo-fi drone chord (F3, A3, C4, E4)
    const freqs = [174.61, 220.0, 261.63, 329.63];
    const oscs = freqs.map((freq, idx) => {
      const osc = this.ctx!.createOscillator();
      osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.value = freq;
      osc.detune.value = (idx - 1.5) * 4;
      osc.connect(filter);
      osc.start(now);
      return osc;
    });

    filter.connect(gain);
    gain.connect(this.masterGain);
    this.ambienceNodes = { oscs, gain };
  }

  private stopAmbience(): void {
    if (!this.ambienceNodes || !this.ctx) return;
    const { oscs, gain } = this.ambienceNodes;
    const now = this.ctx.currentTime;
    gain.gain.cancelScheduledValues(now);
    gain.gain.setTargetAtTime(0.0001, now, 0.2);
    setTimeout(() => {
      oscs.forEach((o) => {
        try {
          o.stop();
          o.disconnect();
        } catch {
          // ignore
        }
      });
      gain.disconnect();
    }, 550);
    this.ambienceNodes = null;
  }

  private canTrigger(channel: string, minIntervalMs: number): boolean {
    if (this.muted || this.activeVoices >= this.maxVoices) return false;
    const now = performance.now();
    const last = this.lastTriggerTimes.get(channel) ?? 0;
    if (now - last < minIntervalMs) return false;
    this.lastTriggerTimes.set(channel, now);
    return true;
  }

  private trackVoice(durationSec: number): void {
    this.activeVoices++;
    setTimeout(() => {
      this.activeVoices = Math.max(0, this.activeVoices - 1);
    }, durationSec * 1000 + 30);
  }

  private spawnNoise(
    ctx: AudioContext,
    buffer: AudioBuffer,
    duration: number,
    startOffset = 0,
  ): AudioBufferSourceNode {
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.loop = true;
    const randomStart = Math.random() * Math.max(0.1, buffer.duration - duration);
    src.start(ctx.currentTime + startOffset, randomStart, duration);
    return src;
  }

  private nextPitchJitter(spread = 0.16): number {
    // Golden-ratio quasi-random progression prevents two adjacent clicks from sounding identical!
    this.variationStep = (this.variationStep + 1) % 13;
    const quasi = ((this.variationStep * 0.6180339887) % 1) - 0.5;
    const micro = (Math.random() - 0.5) * 0.35;
    return 1 + (quasi + micro) * spread;
  }

  /**
   * Primary squish / press sound, dynamically shaped by material and force (light touch -> heavy press).
   */
  public playSquish(material: MaterialKind, force = 0.65): void {
    if (!this.canTrigger(`squish-${material}`, 78)) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxBus || !this.brownBuf || !this.pinkBuf || !this.whiteBuf) return;

    const now = ctx.currentTime;
    const f = Math.max(0.14, Math.min(1, force));
    const jitter = this.nextPitchJitter(0.2);
    this.materialLog.push({ t: Math.round(performance.now()), action: 'squish', material, force: +f.toFixed(2) });
    if (this.materialLog.length > 80) this.materialLog.shift();

    if (material === 'soft-dough') {
      // Warm low-mid muffled dough squeeze + pillowy thump
      const dur = 0.22 + f * 0.14;
      this.trackVoice(dur);

      const noise = this.spawnNoise(ctx, this.brownBuf, dur);
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.Q.value = 1.6;
      bp.frequency.setValueAtTime(160 * jitter, now);
      bp.frequency.exponentialRampToValueAtTime((310 + f * 180) * jitter, now + dur * 0.35);
      bp.frequency.exponentialRampToValueAtTime(115 * jitter, now + dur);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.32 * f, now + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

      noise.connect(bp).connect(gain).connect(this.sfxBus);

      // Soft warm sub-thump
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(92 * jitter, now);
      osc.frequency.exponentialRampToValueAtTime(48, now + 0.13);
      const oGain = ctx.createGain();
      oGain.gain.setValueAtTime(0.22 * f, now);
      oGain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
      osc.connect(oGain).connect(this.sfxBus);
      osc.start(now);
      osc.stop(now + 0.15);
    } else if (material === 'cream') {
      // Silky airy whipped cream squish with delicate micro-bubbles
      const dur = 0.24 + f * 0.12;
      this.trackVoice(dur);

      const noise = this.spawnNoise(ctx, this.pinkBuf, dur);
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.Q.value = 2.4;
      bp.frequency.setValueAtTime(460 * jitter, now);
      bp.frequency.exponentialRampToValueAtTime((1150 + f * 400) * jitter, now + dur * 0.45);
      bp.frequency.exponentialRampToValueAtTime(380 * jitter, now + dur);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.24 * f, now + 0.045);
      gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

      noise.connect(bp).connect(gain).connect(this.sfxBus);

      // Delicate creamy bubble pop
      const pop = ctx.createOscillator();
      pop.type = 'sine';
      pop.frequency.setValueAtTime(340 * jitter, now + 0.03);
      pop.frequency.exponentialRampToValueAtTime(720 * jitter, now + 0.085);
      const pGain = ctx.createGain();
      pGain.gain.setValueAtTime(0.001, now + 0.03);
      pGain.gain.linearRampToValueAtTime(0.09 * f, now + 0.045);
      pGain.gain.exponentialRampToValueAtTime(0.001, now + 0.095);
      pop.connect(pGain).connect(this.sfxBus);
      pop.start(now + 0.03);
      pop.stop(now + 0.1);
    } else if (material === 'jelly') {
      // Juicy wet contact slap + bouncy elastic boing wobble
      const dur = 0.34;
      this.trackVoice(dur);

      // Wet contact sheen
      const slap = this.spawnNoise(ctx, this.pinkBuf, 0.08);
      const hp = ctx.createBiquadFilter();
      hp.type = 'bandpass';
      hp.frequency.value = 1450 * jitter;
      hp.Q.value = 2.1;
      const sGain = ctx.createGain();
      sGain.gain.setValueAtTime(0.18 * f, now);
      sGain.gain.exponentialRampToValueAtTime(0.001, now + 0.075);
      slap.connect(hp).connect(sGain).connect(this.sfxBus);

      // Elastic Q-bounce wobble
      const osc = ctx.createOscillator();
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();

      osc.type = 'sine';
      const baseFreq = (175 + f * 55) * jitter;
      osc.frequency.setValueAtTime(baseFreq * 0.82, now);
      osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.18, now + 0.07);
      osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.94, now + dur);

      lfo.frequency.value = 15 + f * 6;
      lfoGain.gain.setValueAtTime(24 * f, now);
      lfoGain.gain.exponentialRampToValueAtTime(1, now + dur);
      lfo.connect(lfoGain).connect(osc.frequency);

      const jGain = ctx.createGain();
      jGain.gain.setValueAtTime(0.001, now);
      jGain.gain.linearRampToValueAtTime(0.24 * f, now + 0.015);
      jGain.gain.exponentialRampToValueAtTime(0.001, now + dur);

      osc.connect(jGain).connect(this.sfxBus);
      osc.start(now);
      lfo.start(now);
      osc.stop(now + dur + 0.02);
      lfo.stop(now + dur + 0.02);
    } else if (material === 'crispy-wax') {
      // Soft finger contact on thin candied sugar shell resting over soft roasted sweet potato
      const dur = 0.075;
      this.trackVoice(dur);

      const tap = this.spawnNoise(ctx, this.pinkBuf, 0.036);
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = (1350 + f * 480) * jitter;
      bp.Q.value = 2.1;

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.16 * f, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.042);
      tap.connect(bp).connect(gain).connect(this.sfxBus);

      // Subtle warm soft-sweet-potato cushion underneath the sugar shell
      const cushion = ctx.createOscillator();
      cushion.type = 'sine';
      cushion.frequency.setValueAtTime(145 * jitter, now);
      cushion.frequency.exponentialRampToValueAtTime(78 * jitter, now + 0.055);
      const cGain = ctx.createGain();
      cGain.gain.setValueAtTime(0.09 * f, now);
      cGain.gain.exponentialRampToValueAtTime(0.001, now + 0.065);
      cushion.connect(cGain).connect(this.sfxBus);
      cushion.start(now);
      cushion.stop(now + 0.07);
    } else if (material === 'slime') {
      // Wet glossy viscous slime squelch + tiny sticky bubble pop
      const dur = 0.24 + f * 0.12;
      this.trackVoice(dur);

      const noise = this.spawnNoise(ctx, this.pinkBuf, dur);
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.Q.value = 3.8;
      bp.frequency.setValueAtTime(620 * jitter, now);
      bp.frequency.exponentialRampToValueAtTime((1650 + f * 650) * jitter, now + dur * 0.42);
      bp.frequency.exponentialRampToValueAtTime(520 * jitter, now + dur);

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.24 * f, now + 0.025);
      g.gain.exponentialRampToValueAtTime(0.001, now + dur);
      noise.connect(bp).connect(g).connect(this.sfxBus);

      // Wet sticky bubble snap
      const b1 = ctx.createOscillator();
      b1.type = 'sine';
      b1.frequency.setValueAtTime(380 * jitter, now + 0.02);
      b1.frequency.exponentialRampToValueAtTime(1120 * jitter, now + 0.075);
      const bg = ctx.createGain();
      bg.gain.setValueAtTime(0.001, now + 0.02);
      bg.gain.linearRampToValueAtTime(0.11 * f, now + 0.032);
      bg.gain.exponentialRampToValueAtTime(0.001, now + 0.085);
      b1.connect(bg).connect(this.sfxBus);
      b1.start(now + 0.02);
      b1.stop(now + 0.09);
    } else if (material === 'mochi') {
      // Soft chewy daifuku mochi pat + velvety elastic cushion resonance
      const dur = 0.2 + f * 0.1;
      this.trackVoice(dur);

      const noise = this.spawnNoise(ctx, this.brownBuf, dur);
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.Q.value = 1.9;
      bp.frequency.setValueAtTime(220 * jitter, now);
      bp.frequency.exponentialRampToValueAtTime((410 + f * 190) * jitter, now + dur * 0.35);
      bp.frequency.exponentialRampToValueAtTime(160 * jitter, now + dur);

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.26 * f, now + 0.022);
      g.gain.exponentialRampToValueAtTime(0.001, now + dur);
      noise.connect(bp).connect(g).connect(this.sfxBus);

      const thump = ctx.createOscillator();
      thump.type = 'sine';
      thump.frequency.setValueAtTime(126 * jitter, now);
      thump.frequency.exponentialRampToValueAtTime(74 * jitter, now + 0.11);
      const tg = ctx.createGain();
      tg.gain.setValueAtTime(0.19 * f, now);
      tg.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
      thump.connect(tg).connect(this.sfxBus);
      thump.start(now);
      thump.stop(now + 0.13);
    } else if (material === 'sand') {
      // Dry crisp granular kinetic-sand crunch (sha-krr-sha!) — unmistakably sandy & therapeutic!
      const dur = 0.22 + f * 0.1;
      this.trackVoice(dur);

      // Granular dry sand bed whisper
      const bed = this.spawnNoise(ctx, this.pinkBuf, dur);
      const bedBp = ctx.createBiquadFilter();
      bedBp.type = 'bandpass';
      bedBp.Q.value = 1.4;
      bedBp.frequency.setValueAtTime(1650 * jitter, now);
      bedBp.frequency.exponentialRampToValueAtTime((2850 + f * 800) * jitter, now + dur * 0.5);
      bedBp.frequency.exponentialRampToValueAtTime(1250 * jitter, now + dur);

      const bedG = ctx.createGain();
      bedG.gain.setValueAtTime(0.001, now);
      bedG.gain.linearRampToValueAtTime(0.24 * f, now + 0.025);
      bedG.gain.exponentialRampToValueAtTime(0.001, now + dur);
      bed.connect(bedBp).connect(bedG).connect(this.sfxBus);

      // Fine dry sand-grain micro-crunches
      const grains = 4 + Math.floor(f * 5);
      for (let i = 0; i < grains; i++) {
        const delay = i * (0.014 + Math.random() * 0.018);
        const gDur = 0.012 + Math.random() * 0.01;
        const grain = this.spawnNoise(ctx, this.whiteBuf, gDur, delay);
        const gBp = ctx.createBiquadFilter();
        gBp.type = 'bandpass';
        gBp.frequency.value = (2100 + Math.random() * 2100) * jitter;
        gBp.Q.value = 2.6;
        const gGain = ctx.createGain();
        gGain.gain.setValueAtTime(0.0005, now + delay);
        gGain.gain.linearRampToValueAtTime(0.14 * f, now + delay + 0.002);
        gGain.gain.exponentialRampToValueAtTime(0.0008, now + delay + gDur);
        grain.connect(gBp).connect(gGain).connect(this.sfxBus);
      }
    }
  }

  /**
   * Kneading / stretching texture sound while dragging across the toy.
   */
  public playStretch(material: MaterialKind, speed: number): void {
    if (!this.canTrigger('stretch', 110)) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxBus || !this.pinkBuf || !this.brownBuf) return;

    const now = ctx.currentTime;
    const s = Math.max(0.15, Math.min(1, speed));
    const jitter = 0.9 + Math.random() * 0.2;
    const dur = 0.14;
    this.trackVoice(dur);

    const buf = material === 'soft-dough' || material === 'mochi' ? this.brownBuf : this.pinkBuf;
    const noise = this.spawnNoise(ctx, buf, dur);
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.Q.value = material === 'slime' ? 4.2 : material === 'jelly' ? 3.2 : 2.1;

    const startFreq =
      material === 'soft-dough'
        ? 220
        : material === 'mochi'
          ? 340
          : material === 'cream'
            ? 640
            : material === 'sand'
              ? 1850
              : material === 'slime'
                ? 1120
                : material === 'jelly'
                  ? 980
                  : 1400;
    bp.frequency.setValueAtTime(startFreq * jitter, now);
    bp.frequency.exponentialRampToValueAtTime(startFreq * (1.32 + s * 0.45) * jitter, now + dur);

    const gain = ctx.createGain();
    const volBoost = material === 'slime' ? 0.18 : 0.13;
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(volBoost * s, now + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

    noise.connect(bp).connect(gain).connect(this.sfxBus);

    // Sticky micro-bubble crackle during slime stretching!
    if (material === 'slime' && Math.random() < 0.72) {
      const pop = ctx.createOscillator();
      pop.type = 'sine';
      pop.frequency.setValueAtTime(520 * jitter, now + 0.02);
      pop.frequency.exponentialRampToValueAtTime(1480 * jitter, now + 0.068);
      const pg = ctx.createGain();
      pg.gain.setValueAtTime(0.001, now + 0.02);
      pg.gain.linearRampToValueAtTime(0.08 * s, now + 0.03);
      pg.gain.exponentialRampToValueAtTime(0.001, now + 0.075);
      pop.connect(pg).connect(this.sfxBus);
      pop.start(now + 0.02);
      pop.stop(now + 0.08);
    }
  }

  /**
   * Release / spring-back feedback sound.
   */
  public playRelease(material: MaterialKind, energy: number): void {
    if (energy < 0.08 || !this.canTrigger('release', 100)) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxBus || !this.pinkBuf) return;

    const now = ctx.currentTime;
    const e = Math.min(1, energy);
    const jitter = 0.94 + Math.random() * 0.12;

    if (material === 'jelly') {
      const dur = 0.36;
      this.trackVoice(dur);
      const osc = ctx.createOscillator();
      const lfo = ctx.createOscillator();
      const lfoG = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(220 * jitter, now);
      osc.frequency.exponentialRampToValueAtTime(280 * jitter, now + 0.08);
      osc.frequency.exponentialRampToValueAtTime(205 * jitter, now + dur);

      lfo.frequency.value = 18;
      lfoG.gain.setValueAtTime(28 * e, now);
      lfoG.gain.exponentialRampToValueAtTime(0.8, now + dur);
      lfo.connect(lfoG).connect(osc.frequency);

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.18 * e, now + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, now + dur);

      osc.connect(g).connect(this.sfxBus);
      osc.start(now);
      lfo.start(now);
      osc.stop(now + dur + 0.02);
      lfo.stop(now + dur + 0.02);
    } else {
      // Slow velvety memory-foam air-inhale puff on release!
      const dur = material === 'soft-dough' ? 0.32 : 0.2;
      this.trackVoice(dur);
      const noise = this.spawnNoise(ctx, this.pinkBuf, dur);
      const lp = ctx.createBiquadFilter();
      lp.type = 'bandpass';
      lp.Q.value = material === 'soft-dough' ? 1.5 : 2.1;
      lp.frequency.setValueAtTime((material === 'cream' ? 540 : 170) * jitter, now);
      lp.frequency.exponentialRampToValueAtTime((material === 'cream' ? 1050 : 420) * jitter, now + dur);

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.14 * e, now + 0.045);
      g.gain.exponentialRampToValueAtTime(0.001, now + dur);
      noise.connect(lp).connect(g).connect(this.sfxBus);
    }
  }

  /* ------------------------------------------------------------------ */
  /* V2.4 Physically-Bound Candied Sugar-Shell & Fragment Audio API     */
  /* ------------------------------------------------------------------ */

  /**
   * 1. 糖壳初次破裂 / 裂纹形成:
   * Dry, crisp, short finger-pressed hard-sugar crack with warm low-mid body (NEVER glass shatter!).
   */
  public playCrustCrack(intensity = 0.7, bagged = true): void {
    if (!this.canTrigger('crack', 72)) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    this.crispyEngine.playInitialCrack(intensity, bagged);
  }

  /**
   * 主糖壳断裂 (single authentic break transient — cascading sounds come from real falling/colliding shards!).
   */
  public playCrustShatter(bagged = true): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    this.crispyEngine.playMainShellBreak(bagged);
  }

  /**
   * 2. 大块糖片脱落 (bound to real Tier 0/1 curved plate detachment wave!).
   */
  public playLargeFragmentDetach(fragmentSize: number, bagged = true, fragmentId?: number): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    this.crispyEngine.playLargeFragmentDetach(fragmentSize, bagged, fragmentId);
  }

  /**
   * 3. 小碎片碰撞 / 落底 / 撞袋壁 (real velocity threshold + per-shard cooldown + coalescing!).
   */
  public playFragmentCollision(ev: FragmentCollisionEvent): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    this.crispyEngine.playFragmentCollision(ev);
  }

  /**
   * 4. 糖屑落入塑料袋 (soft granular rustle muffled by thin plastic film!).
   */
  public playBagCrumbLanding(velocity: number, density = 0.5, bagged = true): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    this.crispyEngine.playBagCrumbLanding(velocity, density, bagged);
  }

  /**
   * Backwards-compatible wrapper mapped cleanly to realistic bag-floor fragment collision.
   */
  public playShardBounce(size = 0.5, speed = 0.6, bagged = true, fragmentId = 0): void {
    this.playFragmentCollision({
      fragmentId,
      collisionVelocity: speed * 1.6,
      fragmentMass: Math.pow(Math.max(0.2, size), 3),
      fragmentSize: size,
      surface: bagged ? 'bag-floor' : 'table',
      bagged,
    });
  }

  /**
   * 5. 二次碾碎 (continuous fine brittle crunch -> delicate sugar-grit & bag film rub!).
   */
  public playShardCrush(tier: number, intensity = 0.78, bagged = true): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    this.crispyEngine.playSecondaryCrush(tier, intensity, bagged);
  }

  /**
   * Sweeping / rubbing sugar shards & crumbs inside the plastic pouch.
   */
  public playShardSweep(speed = 0.5, bagged = true): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    this.crispyEngine.playBagCrumbSweep(speed, bagged);
  }

  /**
   * Dynamic mix stage controller (intact / cracking / falling / crushing / settled).
   */
  public setCrispyAudioStage(stage: CrispyAudioStage): void {
    this.crispyEngine.setMixStage(stage);
  }

  /**
   * Diagnostic telemetry accessor for automated acoustic & physics-sync acceptance verification.
   */
  public getAudioDiagnostics(): {
    crispyEvents: CrispyAudioTelemetryEvent[];
    materialEvents: Array<{ t: number; action: string; material: MaterialKind; force: number }>;
  } {
    return {
      crispyEvents: this.crispyEngine.getTelemetry(),
      materialEvents: this.materialLog,
    };
  }

  public clearAudioDiagnostics(): void {
    this.crispyEngine.clearTelemetry();
    this.materialLog = [];
  }

  /**
   * Crisp clear OPP / PVC plastic pouch crinkle & fold snap (routed via balanced `bagBus`!).
   */
  public playPlasticCrinkle(force = 0.65): void {
    if (!this.canTrigger('plastic-crinkle', 78)) return;
    const ctx = this.ensureContext();
    const outBus = this.bagBus ?? this.sfxBus;
    if (!ctx || !outBus || !this.whiteBuf) return;

    const now = ctx.currentTime;
    const f = Math.max(0.16, Math.min(1, force));
    const snaps = 2 + Math.floor(f * 4);
    const jitter = this.nextPitchJitter(0.22);
    this.trackVoice(0.15);

    for (let i = 0; i < snaps; i++) {
      const delay = i * (0.009 + Math.random() * 0.017);
      const dur = 0.008 + Math.random() * 0.013;
      const src = this.spawnNoise(ctx, this.whiteBuf, dur, delay);

      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = (3100 + Math.random() * 4400) * jitter;
      bp.Q.value = 2.4 + Math.random() * 2.8;

      const gain = ctx.createGain();
      const peak = (0.12 + Math.random() * 0.1) * (0.45 + f * 0.55);
      gain.gain.setValueAtTime(0.0001, now + delay);
      gain.gain.linearRampToValueAtTime(peak, now + delay + 0.0018);
      gain.gain.exponentialRampToValueAtTime(0.0006, now + delay + dur);

      src.connect(bp).connect(gain).connect(outBus);
    }
  }

  /**
   * Finger rubbing / sliding across smooth OPP plastic film during drag & kneading (routed via `bagBus`).
   */
  public playPlasticRub(speed = 0.6): void {
    if (!this.canTrigger('plastic-rub', 105)) return;
    const ctx = this.ensureContext();
    const outBus = this.bagBus ?? this.sfxBus;
    if (!ctx || !outBus || !this.whiteBuf) return;

    const now = ctx.currentTime;
    const s = Math.max(0.15, Math.min(1, speed));
    const dur = 0.12;
    const jitter = this.nextPitchJitter(0.18);
    this.trackVoice(dur);

    const src = this.spawnNoise(ctx, this.whiteBuf, dur);
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.Q.value = 2.1;
    const base = (2500 + Math.random() * 1100) * jitter;
    bp.frequency.setValueAtTime(base, now);
    bp.frequency.exponentialRampToValueAtTime(base * (1.18 + s * 0.35), now + dur);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0008, now);
    g.gain.linearRampToValueAtTime(0.088 * s, now + 0.024);
    g.gain.exponentialRampToValueAtTime(0.0008, now + dur);

    src.connect(bp).connect(g).connect(outBus);
  }

  /**
   * Subtle mobile haptic pulse (gracefully no-ops on desktop / unsupported browsers).
   */
  public triggerHaptic(pattern: number | number[]): void {
    if (!this.hapticsEnabled) return;
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      try {
        navigator.vibrate(pattern);
      } catch {
        // ignore
      }
    }
  }

  /**
   * Tiny sparkling cream micro-bubble pop or peach water-droplet plink!
   */
  public playSurprisePop(kind: 'bubble' | 'droplet' | 'steam'): void {
    if (!this.canTrigger(`surprise-${kind}`, 95)) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxBus || !this.pinkBuf) return;

    const now = ctx.currentTime;
    const jitter = 0.88 + Math.random() * 0.24;

    if (kind === 'droplet') {
      // Crystal water droplet plink (rapid upward pitch chirp)
      const dur = 0.085;
      this.trackVoice(dur);
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(680 * jitter, now);
      osc.frequency.exponentialRampToValueAtTime(1680 * jitter, now + 0.065);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.11, now + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0008, now + dur);
      osc.connect(g).connect(this.sfxBus);
      osc.start(now);
      osc.stop(now + dur + 0.01);
    } else if (kind === 'bubble') {
      // Delicate whipped-cream micro-bubble pop!
      const dur = 0.065;
      this.trackVoice(dur);
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(420 * jitter, now);
      osc.frequency.exponentialRampToValueAtTime(980 * jitter, now + 0.045);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.095, now + 0.006);
      g.gain.exponentialRampToValueAtTime(0.0008, now + dur);
      osc.connect(g).connect(this.sfxBus);
      osc.start(now);
      osc.stop(now + dur + 0.01);
    } else {
      // Warm roasted-sweet-potato soft steam whisper
      const dur = 0.24;
      this.trackVoice(dur);
      const src = this.spawnNoise(ctx, this.pinkBuf, dur);
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(1200 * jitter, now);
      bp.frequency.exponentialRampToValueAtTime(2100 * jitter, now + dur);
      bp.Q.value = 1.4;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.045, now + 0.06);
      g.gain.exponentialRampToValueAtTime(0.0008, now + dur);
      src.connect(bp).connect(g).connect(this.sfxBus);
    }
  }

  /**
   * 秘密发现演出：上行卡林巴琶音 + 闪亮泛音，按秘密类型使用不同音阶。
   */
  public playSecretReveal(kind: SecretKind): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxBus) return;

    const now = ctx.currentTime;
    const noteSets: Record<SecretKind, number[]> = {
      peel: [523.25, 659.25, 783.99, 1046.5],
      core: [440.0, 554.37, 659.25, 880.0],
      shape: [493.88, 587.33, 739.99, 987.77],
      hidden: [523.25, 659.25, 783.99, 1046.5, 1318.51],
    };
    const notes = noteSets[kind];
    this.trackVoice(0.95);

    notes.forEach((freq, idx) => {
      const t = now + idx * 0.075;

      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.11, t + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0008, t + 0.5);
      osc.connect(g).connect(this.sfxBus!);
      osc.start(t);
      osc.stop(t + 0.52);

      // 闪亮高八度泛音
      const spark = ctx.createOscillator();
      spark.type = 'triangle';
      spark.frequency.setValueAtTime(freq * 2, t);
      const sg = ctx.createGain();
      sg.gain.setValueAtTime(0.001, t);
      sg.gain.linearRampToValueAtTime(0.032, t + 0.01);
      sg.gain.exponentialRampToValueAtTime(0.0006, t + 0.3);
      spark.connect(sg).connect(this.sfxBus!);
      spark.start(t);
      spark.stop(t + 0.32);
    });
  }

  /**
   * 剥开 / 抹平：柔和的上行撕裂气流声。
   */
  public playPeel(): void {
    if (!this.canTrigger('peel', 120)) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxBus || !this.pinkBuf) return;

    const now = ctx.currentTime;
    const dur = 0.26;
    this.trackVoice(dur);

    const src = this.spawnNoise(ctx, this.pinkBuf, dur);
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.Q.value = 1.8;
    bp.frequency.setValueAtTime(520, now);
    bp.frequency.exponentialRampToValueAtTime(1900, now + dur * 0.7);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.16, now + 0.05);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);

    src.connect(bp).connect(g).connect(this.sfxBus);
  }

  /**
   * 切开：短促清脆的划开声 + 轻拨弦。
   */
  public playSlice(): void {
    if (!this.canTrigger('slice', 120)) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxBus || !this.whiteBuf) return;

    const now = ctx.currentTime;
    const dur = 0.12;
    this.trackVoice(dur);

    const src = this.spawnNoise(ctx, this.whiteBuf, dur);
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.setValueAtTime(1800, now);
    hp.frequency.exponentialRampToValueAtTime(4200, now + dur);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.14, now + 0.02);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);
    src.connect(hp).connect(g).connect(this.sfxBus);

    const pluck = ctx.createOscillator();
    pluck.type = 'sine';
    pluck.frequency.setValueAtTime(880, now + 0.03);
    pluck.frequency.exponentialRampToValueAtTime(1320, now + 0.09);
    const pg = ctx.createGain();
    pg.gain.setValueAtTime(0.001, now + 0.03);
    pg.gain.linearRampToValueAtTime(0.07, now + 0.04);
    pg.gain.exponentialRampToValueAtTime(0.0008, now + 0.16);
    pluck.connect(pg).connect(this.sfxBus);
    pluck.start(now + 0.03);
    pluck.stop(now + 0.18);
  }

  /**
   * 摇晃脱模：Q 弹的低频晃动声。
   */
  public playShake(): void {
    if (!this.canTrigger('shake', 160)) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxBus) return;

    const now = ctx.currentTime;
    const dur = 0.42;
    this.trackVoice(dur);

    const osc = ctx.createOscillator();
    const lfo = ctx.createOscillator();
    const lfoG = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(150, now);
    osc.frequency.exponentialRampToValueAtTime(210, now + 0.12);
    osc.frequency.exponentialRampToValueAtTime(140, now + dur);
    lfo.frequency.value = 13;
    lfoG.gain.setValueAtTime(34, now);
    lfoG.gain.exponentialRampToValueAtTime(1, now + dur);
    lfo.connect(lfoG).connect(osc.frequency);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.16, now + 0.02);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);
    osc.connect(g).connect(this.sfxBus);
    osc.start(now);
    lfo.start(now);
    osc.stop(now + dur + 0.02);
    lfo.stop(now + dur + 0.02);
  }

  /**
   * Gentle marimba/kalimba micro-chime for UI actions (restore, collect, toy switch).
   */
  public playUiChime(kind: 'restore' | 'collect' | 'switch'): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxBus) return;

    const now = ctx.currentTime;
    const notes =
      kind === 'collect'
        ? [523.25, 659.25, 783.99]
        : kind === 'restore'
          ? [440, 587.33]
          : [493.88];

    notes.forEach((freq, idx) => {
      const t = now + idx * 0.055;
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.09, t + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0008, t + 0.24);

      osc.connect(g).connect(this.sfxBus!);
      osc.start(t);
      osc.stop(t + 0.26);
    });
  }
}

export const asmrAudio = new AsmrAudioEngine();

if (import.meta.env.DEV && typeof window !== 'undefined') {
  (window as unknown as { __asmrAudio?: AsmrAudioEngine }).__asmrAudio = asmrAudio;
}
