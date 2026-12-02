/**
 * Plays an audio file on an endless loop with a soft crossfade between
 * repeats, so ambient sounds never drop out and pick up again.
 */
const OVERLAP = 4; // seconds of crossfade between repeats
const ORBIT_SECONDS = 16; // one full circle around the head
const ORBIT_RADIUS = 1.5;

export class SeamlessLoop {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private buffer: AudioBuffer | null = null;
  private timers: number[] = [];
  private sources: AudioBufferSourceNode[] = [];
  private _volume = 0.7;
  private _spatial = false;
  private panner: PannerNode | null = null;
  private orbitTimer: number | null = null;
  private orbitStart = 0;
  paused = true;
  onChange: (() => void) | null = null;

  constructor(private url: string) {}

  set volume(v: number) { this._volume = v; if (this.master) this.master.gain.value = v; }
  get volume() { return this._volume; }

  /**
   * "8D" sound: the loop slowly circles around the listener's head (one turn
   * about every 16 seconds) using the browser's head-related audio. Best
   * with headphones; off by default because some people find it dizzying.
   */
  set spatial(on: boolean) { this._spatial = on; this.route(); }
  get spatial() { return this._spatial; }

  private route() {
    if (!this.ctx || !this.master) return;
    this.master.disconnect();
    if (this.orbitTimer) { window.clearInterval(this.orbitTimer); this.orbitTimer = null; }
    if (!this._spatial || this.paused) { this.master.connect(this.ctx.destination); return; }
    if (!this.panner) {
      this.panner = this.ctx.createPanner();
      this.panner.panningModel = 'HRTF';
      this.panner.distanceModel = 'inverse';
      this.panner.refDistance = 1;
      this.panner.connect(this.ctx.destination);
      this.orbitStart = this.ctx.currentTime;
    }
    this.master.connect(this.panner);
    const ctx = this.ctx, panner = this.panner;
    const step = () => {
      const angle = ((ctx.currentTime - this.orbitStart) / ORBIT_SECONDS) * 2 * Math.PI;
      const x = Math.sin(angle) * ORBIT_RADIUS, z = -Math.cos(angle) * ORBIT_RADIUS;
      if (panner.positionX) {
        panner.positionX.setTargetAtTime(x, ctx.currentTime, 0.05);
        panner.positionZ.setTargetAtTime(z, ctx.currentTime, 0.05);
      } else {
        panner.setPosition(x, 0, z);
      }
    };
    step();
    this.orbitTimer = window.setInterval(step, 50);
  }

  async play() {
    this.paused = false; this.onChange?.();
    if (!this.ctx) {
      const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new Ctx();
      this.master = this.ctx.createGain();
      this.master.gain.value = this._volume;
    }
    this.route();
    await this.ctx.resume();
    if (!this.buffer) {
      const res = await fetch(this.url);
      this.buffer = await this.ctx.decodeAudioData(await res.arrayBuffer());
    }
    if (this.paused) return;
    this.schedule(this.ctx.currentTime, true);
  }

  private schedule(at: number, first: boolean) {
    const ctx = this.ctx!, buf = this.buffer!;
    const overlap = Math.min(OVERLAP, buf.duration / 4);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const g = ctx.createGain();
    g.gain.setValueAtTime(first ? 0 : 0, at);
    g.gain.linearRampToValueAtTime(1, at + (first ? 1 : overlap));
    const end = at + buf.duration;
    g.gain.setValueAtTime(1, end - overlap);
    g.gain.linearRampToValueAtTime(0, end);
    src.connect(g).connect(this.master!);
    src.start(at);
    this.sources.push(src);
    src.onended = () => { this.sources = this.sources.filter((s) => s !== src); };
    const next = end - overlap;
    const delay = Math.max(0, (next - ctx.currentTime - 1) * 1000);
    this.timers.push(window.setTimeout(() => { if (!this.paused) this.schedule(next, false); }, delay));
  }

  pause() {
    this.paused = true;
    this.timers.forEach((t) => window.clearTimeout(t)); this.timers = [];
    this.sources.forEach((s) => { try { s.stop(); } catch { /* already stopped */ } }); this.sources = [];
    if (this.orbitTimer) { window.clearInterval(this.orbitTimer); this.orbitTimer = null; }
    this.onChange?.();
  }
}
