import { describe, expect, it } from 'vitest';
import { renderHook } from '@testing-library/react';
import { currentReadId, currentToolId, isListedPractice, MERGED_READS, replacedBy, RETIRED_PRACTICES, RETIRED_TOOLS } from '../retired';
import { resolveToolkitToolRoute, TOOLKIT_TOOL_IDS } from '../toolkitTools';
import { LIBRARY_GUIDES } from '@/config/libraryGuides';
import { PRACTICE_GUIDES } from '@/config/practiceGuides';
import { FOCUS_TOPICS } from '@/config/focusTopics';
import { lessonExtras } from '@/config/readExercises';
import { NEEDS } from '@/config/needs';
import { useNeedGroups } from '@/components/tools/useToolSections';
import { toolEntryPreview, toolEntryRoute } from '../toolRoutes';

const ids: readonly string[] = TOOLKIT_TOOL_IDS;

describe('things that were replaced', () => {
  it.each(Object.entries(RETIRED_TOOLS))('%s is gone and its links open %s', (old, now) => {
    expect(ids).not.toContain(old);
    expect(ids).toContain(now);
    expect(resolveToolkitToolRoute(old)).toBe(resolveToolkitToolRoute(now));
    expect(currentToolId(old)).toBe(now);
    expect(replacedBy(now)).toContain(old);
  });

  it.each(Object.entries(MERGED_READS))('the read %s opens %s', (old, now) => {
    expect(LIBRARY_GUIDES.some((g) => g.id === old)).toBe(false);
    expect(LIBRARY_GUIDES.some((g) => g.id === now)).toBe(true);
    expect(currentReadId(old)).toBe(now);
  });

  it('lists the practices that stay and not the ones they replaced', () => {
    for (const name of ['Worry Time', '5-4-3-2-1 Grounding']) {
      expect(PRACTICE_GUIDES[name]).toBeTruthy();
      expect(isListedPractice({ name })).toBe(true);
    }
    expect(NEEDS.filter((n) => RETIRED_PRACTICES.has(n.practice ?? ''))).toEqual([]);
  });

  it('no Library read sends people to something that was removed', () => {
    expect(LIBRARY_GUIDES.filter((g) => Object.keys(RETIRED_TOOLS).some((id) => g.tryIt?.to.endsWith(`=${id}`)))).toEqual([]);
  });

  it('keeps the words of old entries readable, and a saved worry or ladder opens as it was', () => {
    const t = ((k: string) => k) as never;
    expect(toolEntryPreview(t, 'rumination_timer', { topic: 'The meeting' })).toBe('The meeting');
    expect(toolEntryRoute('/tools?tool=mood-rumination-switch', 'rumination_timer', {}, 'e1')).not.toContain('entryId');
    expect(toolEntryRoute('/tools?tool=worry-time', 'worry_scheduler', {}, 'e1')).toContain('entryId=e1');
  });
});

describe('the order a clinician approved', () => {
  const groups = renderHook(() => useNeedGroups((k: string) => k)).result.current;
  const order = (id: string) => groups.find((g) => g.id === id)!.tools.map((x) => x.id);

  it('panic: the record, the card, the test, the safety habits, then the ladder', () => {
    expect(order('fears-panic')).toEqual(['panic-record', 'panic-card', 'fear-prediction-test', 'fear-small-crutches', 'fear-first-ladder']);
  });

  it('worry: park it, sort it, test it', () => {
    expect(order('thought-loop').slice(0, 3)).toEqual(['park-the-worry', 'worry-tree', 'test-a-worry']);
  });

  it('low mood: one small thing first, and the hopeless thought last', () => {
    expect(order('low-mood')).toEqual(['low-mood-lift', 'mood-activity-plan', 'mood-morning-start', 'mood-social-step', 'mood-rumination-switch', 'mood-values-steps', 'mood-evidence-hope']);
  });

  it('never suggests breathing practices for panic', () => {
    expect(FOCUS_TOPICS.panic_attacks.practices).not.toContain('breathing');
    expect(lessonExtras('What a panic attack is', 'Understanding and easing panic attacks')?.practice).not.toBe('breathing');
  });
});
