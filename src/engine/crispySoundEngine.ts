/**
 * V2.4 Realistic Candied Sugar-Crust & Fragment Acoustic Engine (Web Audio API).
 *
 * Acoustically models three real physical layers of a bagged crispy sweet potato:
 *   1. Outer thin transparent plastic pouch (soft rustle & gentle high-frequency occlusion)
 *   2. Thin solidified amber caramel sugar shell (dry, short, crisp snap with warm low-mid body — NEVER shattering glass!)
 *   3. Soft moist roasted sweet potato core (damped warm cushion underpinning the shell)
 *
 * Pre-synthesizes multi-variation AudioBuffer sample banks at AudioContext creation:
 *   - initialCrackBank (6): crisp dry finger-pressed sugar fracture transient + warm low-mid body
 *   - largeDetachBank  (5): softer thin-wafer peel & snap as large curved plates detach
 *   - smallCollideBank (6): delicate dry tiny sugar-chip clicks (zero metallic glass bell!)
 *   - bagCrumbBank     (5): soft granular sugar-sand patter & subtle plastic film rustle
 *   - secondaryCrushBank (6): multi-density layered crunch cascades (large -> medium -> fine sugar rub)
 *
 * Features dynamic state-aware bus mixing, per-fragment cooldowns, multi-collision coalescing,
 * strict velocity thresholds, non-repeating random selection, and automatic quiet settle!
 */

export type CrispyAudioStage = 'intact' | 'cracking' | 'falling' | 'crushing' | 'settled';

export interface FragmentCollisionEvent {
  fragmentId: number;
  collisionVelocity: number;
  fragmentMass: number;
  fragmentSize: number;
  surface: 'shard' | 'bag-floor' | 'bag-wall' | 'table';
  bagged: boolean;
}

export interface CrispyAudioTelemetryEvent {
  t: number;
  kind:
    | 'sugar-initial-crack'
    | 'sugar-main-break'
    | 'fragment-detach'
    | 'fragment-collision'
    | 'bag-crumb-landing'
    | 'secondary-crush'
    | 'bag-rustle';
  volume: number;
  intensity: number;
  stage: CrispyAudioStage;
  variantIndex: number;
  fragmentId?: number;
  velocity?: number;
}

// Deterministic seeded PRNG so pre-baked sample banks have reliably crisp, musical organic variations
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Simple 2nd-order biquad filter applied offline when baking realistic acoustic AudioBuffers.
 */
function applyOfflineBiquad(
  data: Float32Array,
  sampleRate: number,
  type: 'lowpass' | 'highpass' | 'bandpass',
  freq: number,
  q: number,
): void {
  const w0 = (2 * Math.PI * Math.min(freq, sampleRate * 0.44)) / sampleRate;
  const cosW = Math.cos(w0);
  const sinW = Math.sin(w0);
  const alpha = sinW / (2 * Math.max(0.2, q));

  let b0 = 1;
  let b1 = 0;
  let b2 = 0;
  let a0 = 1 + alpha;
  let a1 = -2 * cosW;
  let a2 = 1 - alpha;

  if (type === 'lowpass') {
    b0 = (1 - cosW) * 0.5;
    b1 = 1 - cosW;
    b2 = (1 - cosW) * 0.5;
  } else if (type === 'highpass') {
    b0 = (1 + cosW) * 0.5;
    b1 = -(1 + cosW);
    b2 = (1 + cosW) * 0.5;
  } else {
    b0 = alpha;
    b1 = 0;
    b2 = -alpha;
  }

  b0 /= a0;
  b1 /= a0;
  b2 /= a0;
  a1 /= a0;
  a2 /= a0;

  let x1 = 0;
  let x2 = 0;
  let y1 = 0;
  let y2 = 0;
  for (let i = 0; i < data.length; i++) {
    const x0 = data[i];
    const y0 = b0 * x0 + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2;
    x2 = x1;
    x1 = x0;
    y2 = y1;
    y1 = y0;
    data[i] = y0;
  }
}

function normalizeBuffer(data: Float32Array, targetPeak = 0.86): void {
  let maxAbs = 0;
  for (let i = 0; i < data.length; i++) {
    const a = Math.abs(data[i]);
    if (a > maxAbs) maxAbs = a;
  }
  if (maxAbs > 1e-5) {
    const scale = targetPeak / maxAbs;
    for (let i = 0; i < data.length; i++) {
      data[i] *= scale;
    }
  }
  // Smooth 2ms zero-crossing tail fade eliminates digital stop clicks!
  const fadeSamples = Math.min(Math.floor(data.length * 0.15), 96);
  for (let i = 0; i < fadeSamples; i++) {
    const idx = data.length - 1 - i;
    data[idx] *= i / fadeSamples;
  }
}

export class CrispySugarSoundEngine {
  private ctx: AudioContext | null = null;
  private outDest: AudioNode | null = null;

  // Dynamic state-aware sub-buses
  private primaryCrackBus: GainNode | null = null;
  private detachBus: GainNode | null = null;
  private collisionBus: GainNode | null = null;
  private bagCrumbBus: GainNode | null = null;
  private crushBus: GainNode | null = null;
  /** Subtle acoustic occlusion when sugar fragments are enclosed inside the plastic bag */
  private plasticMuffleFilter: BiquadFilterNode | null = null;

  // Multi-variation pre-baked realistic AudioBuffer banks
  private initialCrackBank: AudioBuffer[] = [];
  private largeDetachBank: AudioBuffer[] = [];
  private smallCollideBank: AudioBuffer[] = [];
  private bagCrumbBank: AudioBuffer[] = [];
  private secondaryCrushBank: AudioBuffer[] = [];

  // Anti-repetition last-played index tracker per bank
  private lastBankIdx = new Map<string, number>();

  // Per-fragment collision cooldowns & multi-collision window coalescing
  private fragmentCooldowns = new Map<number, number>();
  private lastGlobalCollisionMs = 0;
  private collisionsInWindow = 0;
  private lastCrumbLandMs = 0;
  private lastDetachMs = 0;
  private lastCrushMs = 0;
  private activeCrispyVoices = 0;
  private readonly maxCrispyVoices = 6;

  private stage: CrispyAudioStage = 'intact';
  private telemetry: CrispyAudioTelemetryEvent[] = [];

  public init(ctx: AudioContext, destination: AudioNode): void {
    if (this.ctx === ctx) return;
    this.ctx = ctx;
    this.outDest = destination;

    // Gentle acoustic plastic-film occlusion filter (warm, smooth, zero piercing glass highs!)
    this.plasticMuffleFilter = ctx.createBiquadFilter();
    this.plasticMuffleFilter.type = 'lowpass';
    this.plasticMuffleFilter.frequency.value = 5200;
    this.plasticMuffleFilter.Q.value = 0.65;
    this.plasticMuffleFilter.connect(destination);

    this.primaryCrackBus = ctx.createGain();
    this.detachBus = ctx.createGain();
    this.collisionBus = ctx.createGain();
    this.bagCrumbBus = ctx.createGain();
    this.crushBus = ctx.createGain();

    this.primaryCrackBus.connect(this.plasticMuffleFilter);
    this.detachBus.connect(this.plasticMuffleFilter);
    this.collisionBus.connect(this.plasticMuffleFilter);
    this.bagCrumbBus.connect(this.plasticMuffleFilter);
    this.crushBus.connect(this.plasticMuffleFilter);

    this.setMixStage('intact', true);
    this.bakeSampleBanks(ctx);
  }

  /**
   * Hybrid Sample-Bank Loader (P1-1):
   * Allows dropping in real recorded dry `.m4a` / `.ogg` / `.wav` studio foley clips for any
   * of the 5 crispy categories while keeping procedural pitch/velocity/bag-occlusion mixing
   * and instant automatic fallback to pre-baked buffers if offline or fetch fails!
   */
  public async loadExternalSamplePack(pack: {
    initialCrack?: string[];
    largeDetach?: string[];
    smallCollide?: string[];
    bagCrumb?: string[];
    secondaryCrush?: string[];
  }): Promise<{ loaded: number; failed: number }> {
    if (!this.ctx) return { loaded: 0, failed: 0 };
    const ctx = this.ctx;
    let loaded = 0;
    let failed = 0;

    const decodeList = async (urls: string[] | undefined): Promise<AudioBuffer[]> => {
      if (!urls || urls.length === 0) return [];
      const out: AudioBuffer[] = [];
      for (const url of urls) {
        try {
          const res = await fetch(url);
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          const arr = await res.arrayBuffer();
          const buf = await ctx.decodeAudioData(arr);
          out.push(buf);
          loaded++;
        } catch {
          failed++;
        }
      }
      return out;
    };

    const [ic, ld, sc, bc, cr] = await Promise.all([
      decodeList(pack.initialCrack),
      decodeList(pack.largeDetach),
      decodeList(pack.smallCollide),
      decodeList(pack.bagCrumb),
      decodeList(pack.secondaryCrush),
    ]);
    if (ic.length > 0) this.initialCrackBank = ic;
    if (ld.length > 0) this.largeDetachBank = ld;
    if (sc.length > 0) this.smallCollideBank = sc;
    if (bc.length > 0) this.bagCrumbBank = bc;
    if (cr.length > 0) this.secondaryCrushBank = cr;
    return { loaded, failed };
  }

  public setBaggedOcclusion(bagged: boolean): void {
    if (!this.ctx || !this.plasticMuffleFilter) return;
    // Inside plastic bag: gentle ~4.6kHz film warmth occlusion; unbagged: crisper ~7.2kHz open air
    const targetFreq = bagged ? 4650 : 7200;
    this.plasticMuffleFilter.frequency.setTargetAtTime(targetFreq, this.ctx.currentTime, 0.05);
  }

  /**
   * Dynamic Mix Controller: adjusts relative bus proportions smoothly per interaction stage!
   * - cracking: primary crack leads; detach & bag support softly
   * - falling: collisions & bag crumbs lead; primary crack ducks so it never repeats
   * - crushing: continuous secondary crunch leads; gentle bag film rub supports
   * - settled: collisions & bag crumbs fade cleanly down to silence
   */
  public setMixStage(stage: CrispyAudioStage, immediate = false): void {
    this.stage = stage;
    if (!this.ctx || !this.primaryCrackBus || !this.detachBus || !this.collisionBus || !this.bagCrumbBus || !this.crushBus) {
      return;
    }

    const mixes: Record<
      CrispyAudioStage,
      { primary: number; detach: number; collide: number; crumb: number; crush: number }
    > = {
      intact: { primary: 1.0, detach: 0.62, collide: 0.45, crumb: 0.42, crush: 0.85 },
      cracking: { primary: 1.0, detach: 0.68, collide: 0.5, crumb: 0.45, crush: 0.85 },
      falling: { primary: 0.42, detach: 0.84, collide: 0.82, crumb: 0.78, crush: 0.88 },
      crushing: { primary: 0.45, detach: 0.55, collide: 0.56, crumb: 0.52, crush: 1.0 },
      settled: { primary: 0.85, detach: 0.4, collide: 0.25, crumb: 0.22, crush: 0.92 },
    };

    const m = mixes[stage];
    const now = this.ctx.currentTime;
    const tc = immediate ? 0.005 : stage === 'settled' ? 0.28 : 0.06;

    this.primaryCrackBus.gain.setTargetAtTime(m.primary, now, tc);
    this.detachBus.gain.setTargetAtTime(m.detach, now, tc);
    this.collisionBus.gain.setTargetAtTime(m.collide, now, tc);
    this.bagCrumbBus.gain.setTargetAtTime(m.crumb, now, tc);
    this.crushBus.gain.setTargetAtTime(m.crush, now, tc);
  }

  private pickVariantIndex(bankName: string, count: number): number {
    if (count <= 1) return 0;
    const last = this.lastBankIdx.get(bankName) ?? -1;
    let idx = Math.floor(Math.random() * count);
    if (idx === last) {
      idx = (idx + 1 + Math.floor(Math.random() * (count - 1))) % count;
    }
    this.lastBankIdx.set(bankName, idx);
    return idx;
  }

  private recordTelemetry(ev: Omit<CrispyAudioTelemetryEvent, 't' | 'stage'>): void {
    this.telemetry.push({
      ...ev,
      t: Math.round(performance.now()),
      stage: this.stage,
    });
    if (this.telemetry.length > 120) {
      this.telemetry.shift();
    }
  }

  public getTelemetry(): CrispyAudioTelemetryEvent[] {
    return this.telemetry;
  }

  public clearTelemetry(): void {
    this.telemetry = [];
    this.fragmentCooldowns.clear();
  }

  private playBuffer(
    buf: AudioBuffer,
    bus: GainNode,
    gainVal: number,
    playbackRate: number,
    delaySec = 0,
  ): boolean {
    if (!this.ctx || !this.outDest || this.activeCrispyVoices >= this.maxCrispyVoices) {
      return false;
    }
    const now = this.ctx.currentTime + 0.003 + delaySec;
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    src.playbackRate.value = playbackRate;

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(Math.max(0.0005, Math.min(0.95, gainVal)), now);

    src.connect(g).connect(bus);
    this.activeCrispyVoices++;
    let cleaned = false;
    const cleanup = () => {
      if (cleaned) return;
      cleaned = true;
      this.activeCrispyVoices = Math.max(0, this.activeCrispyVoices - 1);
      try {
        src.disconnect();
        g.disconnect();
      } catch {
        // ignore
      }
    };
    src.onended = cleanup;
    src.start(now);

    // Safety fallback only in case a suspended tab never fires onended
    const durMs = (buf.duration / Math.max(0.5, playbackRate) + delaySec) * 1000 + 250;
    setTimeout(cleanup, durMs);
    return true;
  }

  /* ------------------------------------------------------------------ */
  /* Pre-Baked Realistic Candied-Sugar Acoustic Sample Banks            */
  /* ------------------------------------------------------------------ */

  private bakeSampleBanks(ctx: AudioContext): void {
    const sr = ctx.sampleRate;

    // 1. 糖壳初次破裂 (6 variations): Dry crisp snap transient + warm damped sweet-potato body!
    this.initialCrackBank = Array.from({ length: 6 }, (_, v) => {
      const rand = mulberry32(1013 + v * 97);
      const dur = 0.088 + rand() * 0.032;
      const len = Math.floor(sr * dur);
      const buf = ctx.createBuffer(1, len, sr);
      const out = buf.getChannelData(0);

      const snap = new Float32Array(len);
      const body = new Float32Array(len);

      const secondTickSample = Math.floor(sr * (0.008 + rand() * 0.015));
      const thirdTickSample = Math.floor(sr * (0.022 + rand() * 0.018));
      const bodyFreq = 265 + rand() * 145;

      for (let i = 0; i < len; i++) {
        const t = i / sr;
        // Dry crisp primary fracture transient (0.8ms attack, 9ms decay — dry sugar shell snap!)
        const envMain = Math.min(1, t / 0.0007) * Math.exp(-t / (0.0085 + rand() * 0.001));
        snap[i] = (rand() * 2 - 1) * envMain;

        // Subtle dry propagating crack micro-ticks
        if (i >= secondTickSample) {
          const dt2 = (i - secondTickSample) / sr;
          snap[i] += (rand() * 2 - 1) * 0.56 * Math.exp(-dt2 / 0.0065);
        }
        if (i >= thirdTickSample && v % 2 === 0) {
          const dt3 = (i - thirdTickSample) / sr;
          snap[i] += (rand() * 2 - 1) * 0.32 * Math.exp(-dt3 / 0.005);
        }

        // Warm soft sweet-potato cushioned low-mid body (gives real food weight, NOT hollow glass!)
        body[i] = Math.sin(2 * Math.PI * bodyFreq * t * Math.exp(-t * 11)) * Math.exp(-t / 0.016) * 0.34;
      }

      // Sculpt dry caramel snap band (1100–3400Hz crisp dry crack, zero shrill glass ringing!)
      applyOfflineBiquad(snap, sr, 'bandpass', 1850 + v * 170, 1.05);
      applyOfflineBiquad(snap, sr, 'lowpass', 4300, 0.72);

      for (let i = 0; i < len; i++) {
        out[i] = snap[i] * 0.84 + body[i] * 0.42;
      }
      normalizeBuffer(out, 0.88);
      return buf;
    });

    // 2. 大块糖片脱落 (5 variations): Softer, lighter thin-wafer peel & brittle flick!
    this.largeDetachBank = Array.from({ length: 5 }, (_, v) => {
      const rand = mulberry32(2089 + v * 131);
      const dur = 0.068 + rand() * 0.022;
      const len = Math.floor(sr * dur);
      const buf = ctx.createBuffer(1, len, sr);
      const out = buf.getChannelData(0);

      const wafer = new Float32Array(len);
      const peelTick = Math.floor(sr * (0.011 + rand() * 0.014));

      for (let i = 0; i < len; i++) {
        const t = i / sr;
        const env = Math.min(1, t / 0.0012) * Math.exp(-t / 0.009);
        wafer[i] = (rand() * 2 - 1) * env * 0.72;
        if (i >= peelTick) {
          const dt = (i - peelTick) / sr;
          wafer[i] += (rand() * 2 - 1) * 0.45 * Math.exp(-dt / 0.0075);
        }
        // Subtle lightweight thin-plate tap resonance (NOT heavy stone!)
        out[i] = Math.sin(2 * Math.PI * (620 + v * 75) * t) * Math.exp(-t / 0.007) * 0.14;
      }

      applyOfflineBiquad(wafer, sr, 'bandpass', 1480 + v * 145, 1.35);
      applyOfflineBiquad(wafer, sr, 'lowpass', 3600, 0.7);
      for (let i = 0; i < len; i++) {
        out[i] = wafer[i] * 0.86 + out[i];
      }
      normalizeBuffer(out, 0.74);
      return buf;
    });

    // 3. 小碎片碰撞 (6 variations): Tiny, crisp, dry sugar-flake tick — delicate, never glassy!
    this.smallCollideBank = Array.from({ length: 6 }, (_, v) => {
      const rand = mulberry32(3191 + v * 163);
      const dur = 0.032 + rand() * 0.014;
      const len = Math.floor(sr * dur);
      const buf = ctx.createBuffer(1, len, sr);
      const out = buf.getChannelData(0);

      const click = new Float32Array(len);
      const modeF1 = 1520 + v * 210 + rand() * 140;
      const modeF2 = modeF1 * (1.58 + rand() * 0.16);

      for (let i = 0; i < len; i++) {
        const t = i / sr;
        const env = Math.min(1, t / 0.0005) * Math.exp(-t / (0.0042 + rand() * 0.0018));
        // Short dry contact impulse + tiny damped thin-candy modal tap (decays in 5ms -> zero glass ring!)
        click[i] =
          (rand() * 2 - 1) * env * 0.82 +
          (Math.sin(2 * Math.PI * modeF1 * t) * 0.16 + Math.sin(2 * Math.PI * modeF2 * t) * 0.09) *
            Math.exp(-t / 0.0045);
      }

      applyOfflineBiquad(click, sr, 'bandpass', 2150 + v * 180, 1.6);
      applyOfflineBiquad(click, sr, 'lowpass', 4100, 0.75);
      out.set(click);
      normalizeBuffer(out, 0.68);
      return buf;
    });

    // 4. 糖屑落入塑料袋 (5 variations): Fine sandy rustle + muffled thin polyethylene whisper!
    this.bagCrumbBank = Array.from({ length: 5 }, (_, v) => {
      const rand = mulberry32(4327 + v * 199);
      const dur = 0.11 + rand() * 0.045;
      const len = Math.floor(sr * dur);
      const buf = ctx.createBuffer(1, len, sr);
      const out = buf.getChannelData(0);

      const rustle = new Float32Array(len);
      const grainHits = 6 + Math.floor(rand() * 6);
      const grainStarts: number[] = [];
      for (let g = 0; g < grainHits; g++) {
        grainStarts.push(Math.floor(rand() * len * 0.72));
      }

      for (let i = 0; i < len; i++) {
        const t = i / sr;
        // Soft plastic-film envelope whisper (sha-sha)
        const filmEnv = Math.sin(Math.min(1, t / dur) * Math.PI) * Math.exp(-t / (dur * 0.65));
        rustle[i] = (rand() * 2 - 1) * filmEnv * 0.38;
      }

      // Sprinkle delicate micro sugar-grain taps inside the rustle
      for (const gs of grainStarts) {
        const gLen = Math.floor(sr * 0.0045);
        const amp = 0.35 + rand() * 0.4;
        for (let k = 0; k < gLen && gs + k < len; k++) {
          const dt = k / sr;
          rustle[gs + k] += (rand() * 2 - 1) * amp * Math.exp(-dt / 0.0014);
        }
      }

      // Muffled plastic-pouch band (1.4–3.4kHz soft granular rustle, zero glass-bead pings!)
      applyOfflineBiquad(rustle, sr, 'bandpass', 2050 + v * 165, 1.15);
      applyOfflineBiquad(rustle, sr, 'lowpass', 3600, 0.72);
      out.set(rustle);
      normalizeBuffer(out, 0.64);
      return buf;
    });

    // 5. 二次碾碎 (6 variations): Multi-layered fine dry crunch cascade -> sugary grit rub!
    this.secondaryCrushBank = Array.from({ length: 6 }, (_, v) => {
      const rand = mulberry32(5477 + v * 211);
      const dur = 0.125 + rand() * 0.04;
      const len = Math.floor(sr * dur);
      const buf = ctx.createBuffer(1, len, sr);
      const out = buf.getChannelData(0);

      const crunch = new Float32Array(len);
      const snapCount = 5 + (v % 4);
      const snapTimes: number[] = [];
      for (let s = 0; s < snapCount; s++) {
        snapTimes.push(Math.floor(sr * (s * (0.009 + rand() * 0.011))));
      }

      // Layered dry brittle fractures transitioning into fine sugar-grit rub
      for (let i = 0; i < len; i++) {
        const t = i / sr;
        const gritEnv = Math.min(1, t / 0.025) * Math.exp(-t / (dur * 0.52));
        crunch[i] = (rand() * 2 - 1) * gritEnv * 0.28;
      }

      for (let s = 0; s < snapTimes.length; s++) {
        const start = snapTimes[s];
        const sDur = Math.floor(sr * (0.008 + rand() * 0.006));
        // Earlier snaps slightly fuller (larger piece cracking), later snaps finer (smaller crumbs)
        const amp = (0.95 - s * 0.11) * (0.78 + rand() * 0.25);
        for (let k = 0; k < sDur && start + k < len; k++) {
          const dt = k / sr;
          crunch[start + k] += (rand() * 2 - 1) * amp * Math.exp(-dt / 0.0032);
        }
      }

      applyOfflineBiquad(crunch, sr, 'bandpass', 2100 + v * 195, 1.0);
      applyOfflineBiquad(crunch, sr, 'lowpass', 4500, 0.75);
      out.set(crunch);
      normalizeBuffer(out, 0.84);
      return buf;
    });
  }

  /* ------------------------------------------------------------------ */
  /* Public Physically-Bound Sound Triggers                             */
  /* ------------------------------------------------------------------ */

  /**
   * 1. 糖壳初次破裂 / 裂纹形成:
   * Crisp, dry, short finger-pressed sugar-shell snap with warm low-mid body (NEVER glass shatter!).
   */
  public playInitialCrack(intensity = 0.7, bagged = true): void {
    if (!this.ctx || !this.primaryCrackBus || this.initialCrackBank.length === 0) return;
    this.setBaggedOcclusion(bagged);
    this.setMixStage('cracking');

    const clamped = Math.max(0.18, Math.min(1, intensity));
    const idx = this.pickVariantIndex('initial', this.initialCrackBank.length);
    const rate = 0.94 + Math.random() * 0.12 + (1 - clamped) * 0.04;
    const vol = 0.28 + clamped * 0.34;

    if (this.playBuffer(this.initialCrackBank[idx], this.primaryCrackBus, vol, rate)) {
      this.recordTelemetry({
        kind: 'sugar-initial-crack',
        volume: +vol.toFixed(3),
        intensity: +clamped.toFixed(3),
        variantIndex: idx,
      });
    }
  }

  /**
   * Main sugar-shell fracture break when shell gives way (single authentic double-snap break —
   * NO canned glass explosion! Subsequent sounds come organically from real falling & colliding shards!).
   */
  public playMainShellBreak(bagged = true): void {
    if (!this.ctx || !this.primaryCrackBus || !this.detachBus || this.initialCrackBank.length === 0) return;
    this.setBaggedOcclusion(bagged);
    this.setMixStage('falling');

    const idxA = this.pickVariantIndex('initial', this.initialCrackBank.length);
    const idxB = this.pickVariantIndex('detach', this.largeDetachBank.length);

    const volA = 0.56;
    const volB = 0.34;
    this.playBuffer(this.initialCrackBank[idxA], this.primaryCrackBus, volA, 0.92 + Math.random() * 0.08, 0);
    this.playBuffer(this.largeDetachBank[idxB], this.detachBus, volB, 0.96 + Math.random() * 0.1, 0.022);

    this.recordTelemetry({
      kind: 'sugar-main-break',
      volume: volA,
      intensity: 1.0,
      variantIndex: idxA,
    });
  }

  /**
   * 2. 大块糖片脱落 (bound to real wave-release detachment of Tier 0/1 curved plates!):
   */
  public playLargeFragmentDetach(fragmentSize: number, bagged = true, fragmentId?: number): void {
    if (!this.ctx || !this.detachBus || this.largeDetachBank.length === 0) return;
    const nowMs = performance.now();
    // Coalesce wave detachment snaps cleanly so 11 plates don't stack harsh noise
    if (nowMs - this.lastDetachMs < 42) return;
    this.lastDetachMs = nowMs;

    this.setBaggedOcclusion(bagged);
    const size = Math.max(0.25, Math.min(1, fragmentSize));
    const idx = this.pickVariantIndex('detach', this.largeDetachBank.length);
    const rate = 1.08 - size * 0.18 + (Math.random() - 0.5) * 0.08;
    const vol = 0.14 + size * 0.16;

    if (this.playBuffer(this.largeDetachBank[idx], this.detachBus, vol, rate)) {
      this.recordTelemetry({
        kind: 'fragment-detach',
        volume: +vol.toFixed(3),
        intensity: +size.toFixed(3),
        variantIndex: idx,
        fragmentId,
      });
    }
  }

  /**
   * 3. 小碎片碰撞 & 弹跳 (STRICT physics thresholds, per-fragment cooldown & window coalescing!):
   */
  public playFragmentCollision(ev: FragmentCollisionEvent): void {
    if (!this.ctx || !this.collisionBus || !this.bagCrumbBus || this.smallCollideBank.length === 0) {
      return;
    }

    // Rule 1: Light contact below velocity threshold is strictly SILENT!
    const velThreshold = ev.surface === 'shard' ? 0.28 : 0.24;
    if (ev.collisionVelocity < velThreshold) return;

    const nowMs = performance.now();

    // Rule 4: Per-fragment cooldown prevents the same vibrating shard from spamming clicks
    const perShardCooldown = ev.fragmentSize > 0.55 ? 105 : 145;
    const lastForFrag = this.fragmentCooldowns.get(ev.fragmentId) ?? 0;
    if (nowMs - lastForFrag < perShardCooldown) return;

    // Rule 5: Multi-fragment coalescing/throttling within 28ms window (prevents harsh frequency buildup!)
    if (nowMs - this.lastGlobalCollisionMs < 28) {
      this.collisionsInWindow++;
      if (this.collisionsInWindow > 1) return;
    } else {
      this.collisionsInWindow = 0;
    }

    this.fragmentCooldowns.set(ev.fragmentId, nowMs);
    this.lastGlobalCollisionMs = nowMs;
    this.setBaggedOcclusion(ev.bagged);

    // Compute physics-driven impactIntensity from velocity, mass & fragmentSize
    const velNorm = Math.min(1, (ev.collisionVelocity - velThreshold) / 1.9);
    const massFactor = Math.min(1, 0.35 + Math.pow(Math.max(0.05, ev.fragmentMass), 0.35) * 0.65);
    const sizeFactor = Math.max(0.2, Math.min(1, ev.fragmentSize));
    const impactIntensity = Math.min(1, velNorm * (0.45 + 0.55 * sizeFactor) * massFactor);

    if (impactIntensity < 0.06) return;

    // Rule 2 & 3: Small shards stay very quiet & delicate; larger curved plates slightly clearer
    const idx = this.pickVariantIndex('collide', this.smallCollideBank.length);
    const rate = 1.16 - sizeFactor * 0.28 + (Math.random() - 0.5) * 0.09;
    const baseGain = ev.surface === 'bag-wall' ? 0.14 : ev.surface === 'bag-floor' ? 0.18 : 0.22;
    const audioVolume = baseGain * impactIntensity;

    if (this.playBuffer(this.smallCollideBank[idx], this.collisionBus, audioVolume, rate)) {
      this.recordTelemetry({
        kind: 'fragment-collision',
        volume: +audioVolume.toFixed(3),
        intensity: +impactIntensity.toFixed(3),
        variantIndex: idx,
        fragmentId: ev.fragmentId,
        velocity: +ev.collisionVelocity.toFixed(3),
      });
    }

    // If landing onto the plastic bag floor or brushing bag wall, blend a subtle soft plastic rustle!
    if (ev.bagged && (ev.surface === 'bag-floor' || ev.surface === 'bag-wall') && nowMs - this.lastCrumbLandMs > 65) {
      this.lastCrumbLandMs = nowMs;
      const cIdx = this.pickVariantIndex('crumb', this.bagCrumbBank.length);
      this.playBuffer(
        this.bagCrumbBank[cIdx],
        this.bagCrumbBus,
        Math.min(0.16, audioVolume * 0.72),
        0.95 + Math.random() * 0.12,
      );
    }
  }

  /**
   * 4. 糖屑落入塑料袋 (Tier 2/3 small chips & fine sugar crumbs pattering onto thin plastic film!):
   */
  public playBagCrumbLanding(velocity: number, density = 0.5, bagged = true): void {
    if (!this.ctx || !this.bagCrumbBus || this.bagCrumbBank.length === 0) return;
    if (velocity < 0.26) return;

    const nowMs = performance.now();
    if (nowMs - this.lastCrumbLandMs < 58) return;
    this.lastCrumbLandMs = nowMs;

    this.setBaggedOcclusion(bagged);
    const velNorm = Math.min(1, (velocity - 0.26) / 1.8);
    const intensity = Math.min(1, velNorm * (0.45 + Math.min(1, density) * 0.55));
    const idx = this.pickVariantIndex('crumb', this.bagCrumbBank.length);
    const rate = 0.94 + Math.random() * 0.14;
    const vol = (bagged ? 0.15 : 0.12) * intensity;

    if (this.playBuffer(this.bagCrumbBank[idx], this.bagCrumbBus, vol, rate)) {
      this.recordTelemetry({
        kind: 'bag-crumb-landing',
        volume: +vol.toFixed(3),
        intensity: +intensity.toFixed(3),
        variantIndex: idx,
        velocity: +velocity.toFixed(3),
      });
    }
  }

  /**
   * 5. 二次碾碎 (continuous crisp layered crunching -> finer sugar-grit rub as pieces get smaller!):
   */
  public playSecondaryCrush(tier: number, intensity = 0.75, bagged = true): void {
    if (!this.ctx || !this.crushBus || !this.bagCrumbBus || this.secondaryCrushBank.length === 0) return;

    const nowMs = performance.now();
    if (nowMs - this.lastCrushMs < 52) return;
    this.lastCrushMs = nowMs;

    this.setBaggedOcclusion(bagged);
    this.setMixStage('crushing');

    const clamped = Math.max(0.2, Math.min(1, intensity));
    const idx = this.pickVariantIndex('crush', this.secondaryCrushBank.length);
    // Tier 0 large plate -> slightly lower richer crunch; Tier 1/2 -> finer tighter higher-density crackle
    const tierPitch = tier === 0 ? 0.92 : tier === 1 ? 1.04 : 1.15;
    const rate = tierPitch + (Math.random() - 0.5) * 0.08;
    const vol = (tier === 0 ? 0.34 : 0.26) * (0.65 + clamped * 0.35);

    if (this.playBuffer(this.secondaryCrushBank[idx], this.crushBus, vol, rate)) {
      this.recordTelemetry({
        kind: 'secondary-crush',
        volume: +vol.toFixed(3),
        intensity: +clamped.toFixed(3),
        variantIndex: idx,
      });
    }

    // Trailing fine sugar-sand & subtle plastic film rub right after the crunch!
    const cIdx = this.pickVariantIndex('crumb', this.bagCrumbBank.length);
    this.playBuffer(
      this.bagCrumbBank[cIdx],
      this.bagCrumbBus,
      0.11 * clamped,
      1.0 + Math.random() * 0.1,
      0.038,
    );
  }

  /**
   * Soft sweeping rustle when rubbing/pushing settled shards & sugar crumbs inside the plastic bag.
   */
  public playBagCrumbSweep(speed = 0.5, bagged = true): void {
    if (!this.ctx || !this.bagCrumbBus || this.bagCrumbBank.length === 0) return;
    const nowMs = performance.now();
    if (nowMs - this.lastCrumbLandMs < 75) return;
    this.lastCrumbLandMs = nowMs;

    this.setBaggedOcclusion(bagged);
    const s = Math.max(0.12, Math.min(1, speed));
    const idx = this.pickVariantIndex('crumb', this.bagCrumbBank.length);
    const vol = 0.13 * s;

    if (this.playBuffer(this.bagCrumbBank[idx], this.bagCrumbBus, vol, 0.96 + s * 0.12)) {
      this.recordTelemetry({
        kind: 'bag-rustle',
        volume: +vol.toFixed(3),
        intensity: +s.toFixed(3),
        variantIndex: idx,
      });
    }
  }
}
