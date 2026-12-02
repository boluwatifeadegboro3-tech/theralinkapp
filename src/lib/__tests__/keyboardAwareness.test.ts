import { describe, it, expect } from 'vitest';
import { isTextEntry } from '@/lib/keyboardAwareness';

describe('keyboard awareness', () => {
  it('treats typing fields as text entry', () => {
    const email = document.createElement('input');
    email.type = 'email';
    expect(isTextEntry(email)).toBe(true);
    expect(isTextEntry(document.createElement('textarea'))).toBe(true);
  });

  it('ignores checkboxes, sliders, buttons and read-only fields', () => {
    for (const type of ['checkbox', 'range', 'submit', 'radio']) {
      const el = document.createElement('input');
      el.type = type;
      expect(isTextEntry(el)).toBe(false);
    }
    const ro = document.createElement('input');
    ro.readOnly = true;
    expect(isTextEntry(ro)).toBe(false);
    expect(isTextEntry(document.createElement('button'))).toBe(false);
  });
});

describe('bottom bar after a screen change while typing', () => {
  it('comes back when the focused field is removed without a blur', async () => {
    const { vi } = await import('vitest');
    const { installKeyboardAwareness, isKeyboardOpen } = await import('@/lib/keyboardAwareness');
    vi.useFakeTimers();
    const mm = window.matchMedia;
    window.matchMedia = ((q: string) => ({ matches: q.includes('coarse'), media: q, addEventListener() {}, removeEventListener() {} })) as never;
    const uninstall = installKeyboardAwareness();
    const input = document.createElement('input');
    document.body.appendChild(input);
    input.focus();
    expect(isKeyboardOpen()).toBe(true);
    // The screen changes: the field disappears and no focusout reaches us.
    input.remove();
    vi.advanceTimersByTime(500);
    expect(isKeyboardOpen()).toBe(false);
    expect(document.documentElement.dataset.keyboard).toBeUndefined();
    uninstall();
    window.matchMedia = mm;
    vi.useRealTimers();
  });
});
