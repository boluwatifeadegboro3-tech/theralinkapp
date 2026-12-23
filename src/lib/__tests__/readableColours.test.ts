import { describe, it, expect } from 'vitest';
import fs from 'fs';
import path from 'path';

const css = fs.readFileSync(path.resolve(__dirname, '../../index.css'), 'utf8');
const light = css.slice(css.search(/:root[,\s]/), css.indexOf('.dark {'));

function luminance(token: string): number {
  const match = light.match(new RegExp(`--${token}:\\s*([\\d.]+) ([\\d.]+)% ([\\d.]+)%`));
  if (!match) throw new Error(`colour not found: ${token}`);
  const [h, s, l] = [Number(match[1]), Number(match[2]) / 100, Number(match[3]) / 100];
  const channel = (n: number) => {
    const k = (n + h / 30) % 12;
    const v = l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1));
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(0) + 0.7152 * channel(8) + 0.0722 * channel(4);
}

function contrast(a: string, b: string): number {
  const [dark, bright] = [luminance(a), luminance(b)].sort((x, y) => x - y);
  return (bright + 0.05) / (dark + 0.05);
}

describe('text colours stay readable (WCAG AA, 4.5 to 1)', () => {
  for (const text of ['primary', 'destructive', 'sage', 'rust', 'gold-ink', 'muted-foreground', 'ink-muted']) {
    for (const surface of ['background', 'card']) {
      it(`${text} on ${surface}`, () => {
        expect(contrast(text, surface)).toBeGreaterThanOrEqual(4.5);
      });
    }
  }
});
