import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import { ACTION_POOLS } from '../MomentReflection';
import { isValidAppRoute } from '@/lib/appRoutes';
import en from '@/i18n/locales/en/moments.json';

const toolIds = new Set(
  [...fs.readFileSync('src/components/tools/useToolSections.tsx', 'utf8').matchAll(/id: '([a-z0-9-]+)'/g)].map((m) => m[1]),
);
const actions = (en as unknown as { actions: Record<string, Record<string, { label: string }>> }).actions;

describe('steps offered after a Moment', () => {
  for (const [moment, pool] of Object.entries(ACTION_POOLS)) {
    it(`${moment}: every step has words, opens a real place, and never loops back`, () => {
      for (const a of pool) {
        expect(actions[moment]?.[a.key]?.label ?? actions.common?.[a.key]?.label ?? (a.key === 'talkToThera' ? 'ok' : undefined), `${moment}.${a.key} label`).toBeTruthy();
        if (!a.to) continue;
        expect(isValidAppRoute(a.to), `${moment}.${a.key} → ${a.to}`).toBe(true);
        expect(a.to.split('?')[0], `${moment}.${a.key} sends you back into the same Moment`).not.toBe(`/moments/${moment.replace(/_/g, '-')}`);
        expect(a.to, 'Circles are hidden').not.toMatch(/^\/circles/);
        expect(a.to, '?focus= is not read by the Toolkit').not.toMatch(/\/tools\?focus=/);
        const tool = a.to.match(/[?&]tool=([a-z0-9-]+)/)?.[1];
        if (tool) expect(toolIds.has(tool), `unknown tool ${tool}`).toBe(true);
      }
    });
  }
});
