/** Decoded ambient audio with gapless crossfades and full-width 8D movement. */
const OVERLAP = 4;

// No centred duplicate: at each extreme the entire sound reaches one ear.
export const SPATIAL_CYCLE_SECONDS = 8;

/** Full-width pan: -1 is left only, +1 is right only. */
export function spatialPanAt(seconds: number): number {
  return Math.sin((seconds / SPATIAL_CYCLE_SECONDS) * 2 * Math.PI);
}

export class SeamlessLoop {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private output: DynamicsCompressorNode | null = null;
  private panner: StereoPannerNode | null = null;
  private buffer: AudioBuffer | null = null;
  private loading: Promise<AudioBuffer> | null = null;
  private timers: number[] = [];
  private sources: AudioBufferSourceNode[] = [];
  private _volume = 0.7;
  private _spatial = false;
  private orbitTimer: number | null = null;
  private orbitStart = 0;
  private playVersion = 0;
  paused = true;
  onChange: (() => void) | null = null;

  constructor(private url: string) {}

  set volume(v: number) {
    this._volume = Math.max(0, Math.min(1, v));
    if (this.master && this.ctx) this.master.gain.setTargetAtTime(this._volume, this.ctx.currentTime, 0.03);
  }
  get volume() { return this._volume; }
  set spatial(on: boolean) { this._spatial = on; this.route(); }
  get spatial() { return this._spatial; }

  private route() {
    const ctx = this.ctx, master = this.master, output = this.output;
    if (!ctx || !master || !output) return;
    master.disconnect();
    if (this.orbitTimer !== null) window.clearInterval(this.orbitTimer);
    this.orbitTimer = null;
    if (!this._spatial || this.paused) { master.connect(output); return; }
    if (!this.panner) {
      const panner = ctx.createStereoPanner();
      panner.connect(output);
      this.panner = panner;
    }
    const panner = this.panner;
    master.connect(panner);
    this.orbitStart = ctx.currentTime;
    const place = (t: number) => {
      panner.pan.linearRampToValueAtTime(spatialPanAt(t - this.orbitStart), t);
    };
    panner.pan.cancelScheduledValues(ctx.currentTime);
    panner.pan.setValueAtTime(0, ctx.currentTime);
    let scheduledUntil = ctx.currentTime;
    const ahead = () => {
      const until = ctx.currentTime + 0.5;
      scheduledUntil = Math.max(scheduledUntil, ctx.currentTime);
      for (let t = scheduledUntil + 0.05; t <= until; t += 0.05) place(t);
      scheduledUntil = until;
    };
    ahead();
    this.orbitTimer = window.setInterval(ahead, 200);
  }

  async play() {
    if (!this.paused) return;
    this.paused = false;
    const version = ++this.playVersion;
    try {
      if (!this.ctx) {
        const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        this.ctx = new Ctx();
        this.master = this.ctx.createGain();
        this.master.gain.value = this._volume;
        // Only tame peaks; don't boost the source or add artificial room noise.
        this.output = this.ctx.createDynamicsCompressor();
        this.output.threshold.value = -2;
        this.output.knee.value = 0;
        this.output.ratio.value = 20;
        this.output.attack.value = 0.003;
        this.output.release.value = 0.15;
        this.output.connect(this.ctx.destination);
      }
      const ctx = this.ctx;
      this.route();
      await ctx.resume();
      if (!this.buffer) {
        this.loading ??= fetch(this.url).then(async res => {
          if (!res.ok) throw new Error('Sound unavailable');
          return ctx.decodeAudioData(await res.arrayBuffer());
        }).finally(() => { this.loading = null; });
        this.buffer = await this.loading;
      }
      if (this.paused || version !== this.playVersion) return;
      this.schedule(ctx.currentTime, true);
      this.onChange?.();
    } catch (error) {
      if (version === this.playVersion) this.pause();
      throw error;
    }
  }

  private schedule(at: number, first: boolean) {
    const ctx = this.ctx, buf = this.buffer, master = this.master;
    if (!ctx || !buf || !master || this.paused) return;
    const overlap = Math.min(OVERLAP, buf.duration / 4);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, at);
    g.gain.linearRampToValueAtTime(1, at + (first ? 1 : overlap));
    const end = at + buf.duration;
    g.gain.setValueAtTime(1, end - overlap);
    g.gain.linearRampToValueAtTime(0, end);
    src.connect(g).connect(master);
    src.start(at);
    this.sources.push(src);
    src.onended = () => { src.disconnect(); g.disconnect(); this.sources = this.sources.filter(s => s !== src); };
    const next = end - overlap;
    const timer = window.setTimeout(() => {
      this.timers = this.timers.filter(t => t !== timer);
      if (!this.paused) this.schedule(next, false);
    }, Math.max(0, (next - ctx.currentTime - 1) * 1000));
    this.timers.push(timer);
  }

  pause() {
    this.paused = true;
    ++this.playVersion;
    this.timers.forEach(t => window.clearTimeout(t)); this.timers = [];
    this.sources.forEach(s => { try { s.stop(); } catch { /* already stopped */ } }); this.sources = [];
    if (this.orbitTimer !== null) window.clearInterval(this.orbitTimer);
    this.orbitTimer = null;
    this.onChange?.();
  }

  dispose() {
    this.pause();
    this.onChange = null;
    const ctx = this.ctx;
    this.ctx = null; this.master = null; this.output = null; this.panner = null;
    if (ctx) void ctx.close();
  }
}
