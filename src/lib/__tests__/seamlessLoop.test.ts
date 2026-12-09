import { afterEach, describe, expect, it, vi } from 'vitest';
import { SeamlessLoop, spatialPositionAt, SPATIAL_CYCLE_SECONDS, SPATIAL_CENTRED_GAIN } from '../seamlessLoop';

function setup() {
  const param = () => ({ value: 0, setValueAtTime: vi.fn(), setTargetAtTime: vi.fn(), cancelScheduledValues: vi.fn(), linearRampToValueAtTime: vi.fn() });
  const node = () => { const n = { connect: vi.fn(), disconnect: vi.fn() }; n.connect.mockReturnValue(n); return n; };
  const pan = { ...node(), positionX: param(), positionZ: param(), panningModel: '', distanceModel: '', refDistance: 1, rolloffFactor: 1 };
  const sources: { start: ReturnType<typeof vi.fn>; stop: ReturnType<typeof vi.fn> }[] = [];
  const ctx = {
    currentTime: 0, destination: {}, resume: vi.fn().mockResolvedValue(undefined), close: vi.fn().mockResolvedValue(undefined),
    createGain: () => ({ ...node(), gain: param() }),
    createPanner: vi.fn(() => pan),
    createDynamicsCompressor: () => ({ ...node(), threshold: param(), knee: param(), ratio: param(), attack: param(), release: param() }),
    decodeAudioData: vi.fn().mockResolvedValue({ duration: 120 }),
    createBufferSource: () => { const source = { ...node(), start: vi.fn(), stop: vi.fn(), buffer: null, onended: null }; sources.push(source); return source; },
  };
  vi.stubGlobal('AudioContext', vi.fn(function () { return ctx; }));
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, arrayBuffer: async () => new ArrayBuffer(1) }));
  return { ctx, sources, pan };
}
afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });
describe('gentle 8D playback', () => {
  it('circles slowly around the head, in front, to each side and behind', () => {
    const q = SPATIAL_CYCLE_SECONDS / 4;
    expect(SPATIAL_CYCLE_SECONDS).toBeGreaterThanOrEqual(20);
    expect(spatialPositionAt(0).z).toBeLessThan(0);      // in front
    expect(spatialPositionAt(q).x).toBeGreaterThan(0);   // right
    expect(spatialPositionAt(2 * q).z).toBeGreaterThan(0); // behind
    expect(spatialPositionAt(3 * q).x).toBeLessThan(0);  // left
  });
  it('keeps a centred copy so neither ear goes silent', () => {
    expect(SPATIAL_CENTRED_GAIN).toBeGreaterThan(0);
  });
  it('schedules full-width motion and disposes old playback', async () => {
    vi.useFakeTimers();
    const { ctx, pan } = setup();
    const loop = new SeamlessLoop('/sound.mp3');
    loop.spatial = true;
    await loop.play();
    // The audio clock moves with real time; the fake context's must too.
    for (let ms = 0; ms < 7100; ms += 100) { ctx.currentTime += 0.1; vi.advanceTimersByTime(100); }
    expect(pan.panningModel).toBe('HRTF');
    expect(pan.positionX.linearRampToValueAtTime.mock.calls.some(([value]) => value > 1.4)).toBe(true);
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
