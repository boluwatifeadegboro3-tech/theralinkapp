import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const { loaders, recover } = vi.hoisted(() => ({
  loaders: [] as Array<() => Promise<unknown>>,
  recover: vi.fn(),
}));
vi.mock('react', () => ({ lazy: (loader: () => Promise<unknown>) => { loaders.push(loader); return {}; } }));
vi.mock('../recoverStalePage', () => ({ recoverStalePage: recover }));
import { lazyWithRetry } from '../lazyWithRetry';

describe('page-file parser recovery', () => {
  beforeEach(() => { vi.useFakeTimers(); loaders.length = 0; recover.mockReset(); });
  afterEach(() => { vi.useRealTimers(); vi.restoreAllMocks(); });

  function load(error: Error) {
    const importer = vi.fn(async () => { throw error; });
    lazyWithRetry(importer);
    const loader = loaders[0];
    if (!loader) throw new Error('Page loader was not created');
    return { importer, result: loader() };
  }

  it('quietly retries the reported parser error before requesting one guarded recovery', async () => {
    recover.mockReturnValue(true);
    const { importer } = load(new SyntaxError("Unexpected token '{'"));
    await vi.advanceTimersByTimeAsync(1600);
    expect(importer).toHaveBeenCalledTimes(3);
    expect(recover).toHaveBeenCalledExactlyOnceWith("Unexpected token '{'");
  });

  it('surfaces the original parser error when recovery is exhausted or unavailable', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    recover.mockReturnValue(false);
    const error = new SyntaxError("Unexpected token '{'");
    const { result } = load(error);
    const rejected = expect(result).rejects.toBe(error);
    await vi.advanceTimersByTimeAsync(1600);
    await rejected;
    expect(recover).toHaveBeenCalledTimes(1);
  });

  it('does not misclassify an undefined Heart as a stale page-file load', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const error = new ReferenceError('Heart is not defined');
    const { result } = load(error);
    const rejected = expect(result).rejects.toBe(error);
    await vi.advanceTimersByTimeAsync(1600);
    await rejected;
    expect(recover).not.toHaveBeenCalled();
  });
});