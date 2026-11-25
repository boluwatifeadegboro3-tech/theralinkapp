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
