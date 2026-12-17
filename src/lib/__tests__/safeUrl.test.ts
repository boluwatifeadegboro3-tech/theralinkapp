import { describe, expect, it, vi } from 'vitest';
import { openExternal, safeHttpUrl } from '../safeUrl';

describe('safeHttpUrl', () => {
  it('keeps web addresses', () => {
    expect(safeHttpUrl('https://meet.example.com/abc')).toBe('https://meet.example.com/abc');
    expect(safeHttpUrl(' http://example.com ')).toBe('http://example.com/');
    expect(safeHttpUrl('www.example.com')).toBe('https://www.example.com/');
  });
  it('drops anything that could run code', () => {
    for (const bad of ['javascript:alert(1)', ' JavaScript:alert(1)', 'data:text/html,<b>x</b>', 'vbscript:x', 'example.com', '', null, undefined]) {
      expect(safeHttpUrl(bad as string)).toBeNull();
    }
  });
  it('opens only safe links, without opener access', () => {
    const open = vi.spyOn(window, 'open').mockReturnValue(null);
    expect(openExternal('javascript:alert(1)')).toBe(false);
    expect(open).not.toHaveBeenCalled();
    expect(openExternal('https://example.com')).toBe(true);
    expect(open).toHaveBeenCalledWith('https://example.com/', '_blank', 'noopener,noreferrer');
    open.mockRestore();
  });
});
