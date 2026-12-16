import { describe, expect, it } from 'vitest';
import { fetchLatestBuildId, isNewerBuild } from '@/lib/versionCheck';

describe('version check', () => {
  it('reads the published build id without caching', async () => {
    let asked: RequestInit | undefined;
    const fake = (async (_url: string, init?: RequestInit) => { asked = init; return new Response(JSON.stringify({ id: 'b2' })); }) as unknown as typeof fetch;
    expect(await fetchLatestBuildId(fake)).toBe('b2');
    expect(asked?.cache).toBe('no-store');
  });
  it('treats a failed or empty read as no update', async () => {
    const failing = (async () => new Response('', { status: 404 })) as unknown as typeof fetch;
    expect(await fetchLatestBuildId(failing)).toBeNull();
    expect(isNewerBuild('b1', null)).toBe(false);
    expect(isNewerBuild('b1', 'b1')).toBe(false);
    expect(isNewerBuild('b1', 'b2')).toBe(true);
  });
});
