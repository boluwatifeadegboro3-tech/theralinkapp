import { afterEach, describe, expect, it, vi } from 'vitest';
import { SeamlessLoop, spatialPanAt } from '../seamlessLoop';

function setup() {
  const param = () => ({ value: 0, setValueAtTime: vi.fn(), setTargetAtTime: vi.fn(), cancelScheduledValues: vi.fn(), linearRampToValueAtTime: vi.fn() });
  const node = () => { const n = { connect: vi.fn(), disconnect: vi.fn() }; n.connect.mockReturnValue(n); return n; };
  const pan = { ...node(), pan: param() };
  const sources: { start: ReturnType<typeof vi.fn>; stop: ReturnType<typeof vi.fn> }[] = [];
  const ctx = {
    currentTime: 0, destination: {}, resume: vi.fn().mockResolvedValue(undefined), close: vi.fn().mockResolvedValue(undefined),
    createGain: () => ({ ...node(), gain: param() }),
    createStereoPanner: vi.fn(() => pan),
    createDynamicsCompressor: () => ({ ...node(), threshold: param(), knee: param(), ratio: param(), attack: param(), release: param() }),
    decodeAudioData: vi.fn().mockResolvedValue({ duration: 120 }),
    createBufferSource: () => { const source = { ...node(), start: vi.fn(), stop: vi.fn(), buffer: null, onended: null }; sources.push(source); return source; },
  };
  vi.stubGlobal('AudioContext', vi.fn(function () { return ctx; }));
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, arrayBuffer: async () => new ArrayBuffer(1) }));
  return { ctx, sources, pan };
}
afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });
describe('full-width 8D playback', () => {
  it('reaches each ear completely, not a soft partial pan', () => {
    expect(spatialPanAt(2)).toBe(1);
    expect(spatialPanAt(6)).toBe(-1);
    expect(spatialPanAt(8)).toBeCloseTo(0);
  });
  it('schedules full-width motion and disposes old playback', async () => {
    vi.useFakeTimers();
    const { ctx, pan } = setup();
    const loop = new SeamlessLoop('/sound.mp3');
    loop.spatial = true;
    await loop.play();
    // The audio clock moves with real time; the fake context's must too.
    for (let ms = 0; ms < 2100; ms += 100) { ctx.currentTime += 0.1; vi.advanceTimersByTime(100); }
    expect(pan.pan.linearRampToValueAtTime.mock.calls.some(([value]) => value > 0.999)).toBe(true);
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
