import fs from 'node:fs';
import { describe, expect, it } from 'vitest';
import { axe } from 'jest-axe';
import { fireEvent, render, screen } from '@/test/test-utils';
import { PlansPanel, PLAN_GROUPS } from '../PlansPanel';

// Quick tools that are Moments or two-minute resets live on the Moments page instead.
const source = fs.readFileSync('src/components/tools/useToolSections.tsx', 'utf8');
const inAppTools = [...source.matchAll(/\{ id: '([a-z0-9-]+)', component: (?!null, externalPath: '\/moments)(?!null, externalPath: '\/emergency-calm)/g)].map((m) => m[1]);
const assessments = [...source.matchAll(/id: '([a-z0-9-]+)', component: null, externalPath: '\/assessment/g)].map((m) => m[1]);

describe('Toolkit Plans', () => {
  it('gives every calmer-times tool a home exactly once', () => {
    const listed = PLAN_GROUPS.flatMap((g) => [...g.shown, ...g.more]);
    expect(inAppTools.length).toBeGreaterThan(30);
    expect(new Set(listed).size).toBe(listed.length);
    for (const id of [...inAppTools, ...assessments].filter((id) => id !== 'tipp')) {
      expect(listed, id).toContain(id);
    }
  });

  it('has no axe violations with a group expanded', async () => {
    const { container } = render(<PlansPanel />);
    fireEvent.click(screen.getByRole('button', { name: /show 5 more and past results/i }));
    expect(screen.getByRole('heading', { name: /stay safe/i })).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });
});
