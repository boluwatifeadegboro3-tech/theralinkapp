import { afterEach, describe, expect, it, vi } from 'vitest';
import { SeamlessLoop, spatialPanAt, SPATIAL_CYCLE_SECONDS } from '../seamlessLoop';

function setup() {
  const param = () => ({ value: 0, setValueAtTime: vi.fn(), setTargetAtTime: vi.fn(), cancelScheduledValues: vi.fn(), linearRampToValueAtTime: vi.fn() });
  const node = () => { const n = { connect: vi.fn(), disconnect: vi.fn() }; n.connect.mockReturnValue(n); return n; };
  const pan = { ...node(), pan: param() };
  const gains: ReturnType<typeof node>[] = [];
  const output = { ...node(), threshold: param(), knee: param(), ratio: param(), attack: param(), release: param() };
  const sources: { start: ReturnType<typeof vi.fn>; stop: ReturnType<typeof vi.fn> }[] = [];
  const ctx = {
    currentTime: 0, destination: {}, resume: vi.fn().mockResolvedValue(undefined), close: vi.fn().mockResolvedValue(undefined),
    createGain: () => { const gain = { ...node(), gain: param() }; gains.push(gain); return gain; },
    createStereoPanner: vi.fn(() => pan),
    createDynamicsCompressor: () => output,
    decodeAudioData: vi.fn().mockResolvedValue({ duration: 120 }),
    createBufferSource: () => { const source = { ...node(), start: vi.fn(), stop: vi.fn(), buffer: null, onended: null }; sources.push(source); return source; },
  };
  vi.stubGlobal('AudioContext', vi.fn(function () { return ctx; }));
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, arrayBuffer: async () => new ArrayBuffer(1) }));
  return { ctx, sources, pan, gains, output };
}
afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });
describe('full-width 8D playback', () => {
  it('sweeps fully between ears every eight seconds', () => {
    expect(SPATIAL_CYCLE_SECONDS).toBe(8);
    expect(spatialPanAt(0)).toBe(0);
    expect(spatialPanAt(2)).toBeCloseTo(1);
    expect(spatialPanAt(4)).toBeCloseTo(0);
    expect(spatialPanAt(6)).toBeCloseTo(-1);
    expect(spatialPanAt(8)).toBeCloseTo(0);
  });
  it('routes all sound through the panner without a centred bypass, and restores normal audio when disabled', async () => {
    vi.useFakeTimers();
    const { gains, pan, output } = setup();
    const loop = new SeamlessLoop('/sound.mp3');
    loop.spatial = true;
    await loop.play();
    const master = gains[0];
    expect(master.connect.mock.calls).toEqual([[pan]]);
    expect(pan.connect).toHaveBeenCalledWith(output);
    loop.spatial = false;
    expect(master.disconnect).toHaveBeenCalledTimes(2);
    expect(master.connect.mock.calls).toEqual([[pan], [output]]);
    loop.dispose();
    expect(vi.getTimerCount()).toBe(0);
  });
  it('schedules full-width motion and disposes old playback', async () => {
    vi.useFakeTimers();
    const { ctx, pan } = setup();
    const loop = new SeamlessLoop('/sound.mp3');
    loop.spatial = true;
    await loop.play();
    // The audio clock moves with real time; the fake context's must too.
    for (let ms = 0; ms < 8100; ms += 100) { ctx.currentTime += 0.1; vi.advanceTimersByTime(100); }
    expect(ctx.createStereoPanner).toHaveBeenCalledOnce();
    const values = pan.pan.linearRampToValueAtTime.mock.calls.map(([value]) => value);
    expect(Math.max(...values)).toBeCloseTo(1, 3);
    expect(Math.min(...values)).toBeCloseTo(-1, 3);
    loop.dispose();
    expect(ctx.close).toHaveBeenCalledOnce();
    expect(vi.getTimerCount()).toBe(0);
  });
  it('ignores duplicate play calls and stays stopped after a pending load', async () => {
    vi.useFakeTimers();
    const { ctx, sources } = setup();
    let finish: ((buffer: { duration: number }) => void) | undefined;
    ctx.decodeAudioData.mockImplementation(() => new Promise(resolve => { finish = resolve; }));
    const loop = new SeamlessLoop('/sound.mp3');
    const pending = loop.play();
    await vi.waitFor(() => expect(finish).toBeDefined());
    await loop.play();
    loop.pause();
    finish?.({ duration: 120 });
    await pending;
    expect(sources).toHaveLength(0);
    expect(loop.paused).toBe(true);
  });
});
