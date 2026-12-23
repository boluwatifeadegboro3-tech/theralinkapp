import { afterEach, describe, expect, it, vi } from 'vitest';
import { isTakingOverBakedGuide, keepBakedGuideUntilAppIsReady, tookOverBakedGuide } from '../bakedGuide';

afterEach(() => { document.body.innerHTML = ''; vi.restoreAllMocks(); });

describe('a read that is on screen before the app', () => {
  it('stays until the app shows a page, then keeps the reader in place', async () => {
    const scrollTo = vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
    vi.spyOn(window, 'scrollY', 'get').mockReturnValue(900);
    document.body.innerHTML = '<div id="root"><article id="baked-guide"><h1>Read</h1></article></div>';
    const root = document.getElementById('root')!;
    keepBakedGuideUntilAppIsReady();
    expect(isTakingOverBakedGuide()).toBe(true);
    root.innerHTML = '<div>Loading</div>';
    await Promise.resolve();
    expect(document.getElementById('baked-guide')).not.toBeNull();
    root.innerHTML = '<main><h1>Read</h1></main>';
    await Promise.resolve();
    expect(document.getElementById('baked-guide')).toBeNull();
    expect(root.style.display).toBe('');
    expect(scrollTo).toHaveBeenCalledWith(0, 900);
    expect(tookOverBakedGuide()).toBe(true);
    expect(tookOverBakedGuide()).toBe(false);
  });

  it('does nothing on every other page', () => {
    document.body.innerHTML = '<div id="root"></div>';
    keepBakedGuideUntilAppIsReady();
    expect(tookOverBakedGuide()).toBe(false);
    expect(document.getElementById('root')!.style.display).toBe('');
  });
});
