import { describe, it, expect } from 'vitest';
import { renderHook } from '@testing-library/react';
import { readFileSync } from 'fs';
import { join } from 'path';
import { useToolSections } from '@/components/tools/useToolSections';
import { TOOLKIT_TOOL_IDS, resolveToolkitToolRoute, parseToolChip } from '@/lib/toolkitTools';

/**
 * TOOLKIT_TOOL_IDS is hand-maintained in two places (this repo's client
 * code and the support-chat edge function's system prompt) because the
 * edge function can't import src/components/tools/useToolSections.tsx at
 * runtime. These tests read both sources directly — the same technique
 * src/lib/__tests__/appRoutes.test.ts uses against App.tsx — so neither
 * list can silently drift from the real Toolkit exercises without a
 * failing test.
 */
function realToolIds(): string[] {
  const { result } = renderHook(() => useToolSections((key: string) => key));
  return result.current.flatMap((section) => section.tools.map((tool) => tool.id));
}

function idsEmbeddedInSupportChatPrompt(): string[] {
  const source = readFileSync(
    join(__dirname, '../../../supabase/functions/support-chat/index.ts'),
    'utf-8',
  );
  const match = source.match(/const TOOLKIT_TOOL_IDS = \[([\s\S]*?)\];/);
  expect(match).not.toBeNull();
  return [...match![1].matchAll(/"([a-z0-9-]+)"/g)].map((m) => m[1]);
}

describe('TOOLKIT_TOOL_IDS stays in sync', () => {
  it('has no duplicate ids', () => {
    expect(TOOLKIT_TOOL_IDS.length).toBe(new Set(TOOLKIT_TOOL_IDS).size);
  });

  it('matches every real Toolkit exercise id exactly — nothing missing, nothing stale', () => {
    const real = [...new Set(realToolIds())].sort();
    expect([...TOOLKIT_TOOL_IDS].sort()).toEqual(real);
  });

  it('matches the id list embedded in the support-chat system prompt exactly', () => {
    const embedded = idsEmbeddedInSupportChatPrompt().sort();
    expect([...TOOLKIT_TOOL_IDS].sort()).toEqual(embedded);
  });
});

describe('resolveToolkitToolRoute', () => {
  it('resolves an ordinary exercise to its /tools?tool= deep link', () => {
    expect(resolveToolkitToolRoute('worry-tree')).toBe('/tools?tool=worry-tree');
    expect(resolveToolkitToolRoute('habit-tracker')).toBe('/tools?tool=habit-tracker');
  });

  it('resolves ids with a dedicated route instead of the generic query param', () => {
    expect(resolveToolkitToolRoute('breathing')).toBe('/emergency-calm?start=breathing');
    expect(resolveToolkitToolRoute('reset')).toBe('/emergency-calm');
    expect(resolveToolkitToolRoute('phq9')).toBe('/assessment/phq9');
    expect(resolveToolkitToolRoute('assessment-history')).toBe('/assessment/history');
    expect(resolveToolkitToolRoute('panic-reset')).toBe('/moments/panicky');
    expect(resolveToolkitToolRoute('cant-sleep-settle')).toBe('/moments/cant-sleep');
  });

  it('never resolves a hallucinated, unknown, or empty id', () => {
    expect(resolveToolkitToolRoute('made-up-tool')).toBeNull();
    expect(resolveToolkitToolRoute('worry-tree-2')).toBeNull();
    expect(resolveToolkitToolRoute('')).toBeNull();
  });
});

describe('parseToolChip', () => {
  it('extracts the tool id and clean display label from a tool-linked chip', () => {
    expect(parseToolChip('Try the Worry Tree::tool:worry-tree')).toEqual({
      label: 'Try the Worry Tree',
      toolId: 'worry-tree',
    });
  });

  it('lower-cases the extracted id', () => {
    expect(parseToolChip('Try TIPP::tool:TIPP')).toEqual({ label: 'Try TIPP', toolId: 'tipp' });
  });

  it('leaves a plain chip with no marker completely untouched (back-compat with chip history)', () => {
    expect(parseToolChip('Open journal')).toEqual({ label: 'Open journal', toolId: null });
    expect(parseToolChip('Not now')).toEqual({ label: 'Not now', toolId: null });
    expect(parseToolChip("I'm safe, just struggling")).toEqual({
      label: "I'm safe, just struggling",
      toolId: null,
    });
  });
});
