import { describe, it, expect, afterEach } from 'vitest';
import { releaseStalePointerLock } from '../pointerEventsGuard';

afterEach(() => { document.body.innerHTML = ''; document.body.style.removeProperty('pointer-events'); });

describe('releaseStalePointerLock', () => {
  it('unlocks the page when no pop-up is open', () => {
    document.body.style.pointerEvents = 'none';
    expect(releaseStalePointerLock()).toBe(true);
    expect(document.body.style.pointerEvents).toBe('');
  });
  it('keeps the lock while a dialog is open', () => {
    document.body.style.pointerEvents = 'none';
    document.body.innerHTML = '<div role="dialog" data-state="open"></div>';
    expect(releaseStalePointerLock()).toBe(false);
    expect(document.body.style.pointerEvents).toBe('none');
  });
});
