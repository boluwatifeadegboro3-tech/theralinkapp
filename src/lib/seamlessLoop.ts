/**
 * Plays an audio file on an endless loop with a soft crossfade between
 * repeats, so ambient sounds never drop out and pick up again.
 */
const OVERLAP = 4; // seconds of crossfade between repeats
const ORBIT_SECONDS = 16; // one full circle around the head
const ORBIT_RADIUS = 1.5;

/** A short, soft stereo room: decaying noise, slightly different per ear. */
function roomImpulse(ctx: AudioContext, seconds: number): AudioBuffer {
  const length = Math.floor(ctx.sampleRate * seconds);
  const buf = ctx.createBuffer(2, length, ctx.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const data = buf.getChannelData(ch);
    let seed = ch === 0 ? 17 : 29;
    for (let i = 0; i < length; i++) {
      seed = (seed * 16807) % 2147483647;
      const noise = (seed / 2147483647) * 2 - 1;
      data[i] = noise * Math.pow(1 - i / length, 3);
    }
  }
  return buf;
}

export class SeamlessLoop {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private buffer: AudioBuffer | null = null;
  private timers: number[] = [];
  private sources: AudioBufferSourceNode[] = [];
  private _volume = 0.7;
  private _spatial = false;
  private spatialNodes: { panner: PannerNode; dry: GainNode } | null = null;
  private orbitTimer: number | null = null;
  private orbitStart = 0;
  paused = true;
  onChange: (() => void) | null = null;

  constructor(private url: string) {}

  set volume(v: number) { this._volume = v; if (this.master) this.master.gain.value = v; }
  get volume() { return this._volume; }

  /**
   * "8D" sound: the loop slowly circles around the listener's head (one turn
   * about every 16 seconds) using the browser's head-related audio, with a
   * little of the original kept centred and a soft room echo so it sounds
   * spacious rather than thin. Loudness stays even all the way round. Best
   * with headphones; off by default because some people find it dizzying.
   */
  set spatial(on: boolean) { this._spatial = on; this.route(); }
  get spatial() { return this._spatial; }

  private buildSpatial(ctx: AudioContext) {
    const panner = ctx.createPanner();
    panner.panningModel = 'HRTF';
    panner.distanceModel = 'linear';
    panner.rolloffFactor = 0; // same loudness at every point of the circle
    const wet = ctx.createGain(); wet.gain.value = 0.8;
    const dry = ctx.createGain(); dry.gain.value = 0.3;
    const send = ctx.createGain(); send.gain.value = 0.22;
    const room = ctx.createConvolver();
    room.buffer = roomImpulse(ctx, 2.2);
    panner.connect(wet).connect(ctx.destination);
    panner.connect(send).connect(room).connect(ctx.destination);
    dry.connect(ctx.destination);
    this.spatialNodes = { panner, dry };
  }

  private route() {
    if (!this.ctx || !this.master) return;
    this.master.disconnect();
    if (this.orbitTimer) { window.clearInterval(this.orbitTimer); this.orbitTimer = null; }
    if (!this._spatial || this.paused) { this.master.connect(this.ctx.destination); return; }
    if (!this.spatialNodes) { this.buildSpatial(this.ctx); this.orbitStart = this.ctx.currentTime; }
    const { panner, dry } = this.spatialNodes!;
    this.master.connect(panner);
    this.master.connect(dry);
    const ctx = this.ctx;
    const at = (t: number) => {
      const angle = ((t - this.orbitStart) / ORBIT_SECONDS) * 2 * Math.PI;
      return { x: Math.sin(angle) * ORBIT_RADIUS, z: -Math.cos(angle) * ORBIT_RADIUS };
    };
    // Schedule the path a little ahead in small straight steps, so the
    // movement glides instead of jumping between timer ticks.
    let scheduledUntil = ctx.currentTime;
    const ahead = () => {
      const until = ctx.currentTime + 0.5;
      if (panner.positionX) {
        if (scheduledUntil < ctx.currentTime) scheduledUntil = ctx.currentTime;
        for (let t = scheduledUntil + 0.05; t <= until; t += 0.05) {
          const p = at(t);
          panner.positionX.linearRampToValueAtTime(p.x, t);
          panner.positionZ.linearRampToValueAtTime(p.z, t);
        }
      } else {
        const p = at(ctx.currentTime);
        panner.setPosition(p.x, 0, p.z);
      }
      scheduledUntil = until;
    };
    if (panner.positionX) {
      const p = at(ctx.currentTime);
      panner.positionX.cancelScheduledValues(ctx.currentTime);
      panner.positionZ.cancelScheduledValues(ctx.currentTime);
      panner.positionX.setValueAtTime(p.x, ctx.currentTime);
      panner.positionZ.setValueAtTime(p.z, ctx.currentTime);
    }
    ahead();
    this.orbitTimer = window.setInterval(ahead, 250);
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
