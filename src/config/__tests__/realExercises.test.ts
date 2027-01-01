import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { EXERCISE_GROUPS } from '../exerciseLibrary';
import { EXERCISE_INTROS } from '../realExercises/intros';
import { FINDINGS, FACTOR_CHANGES } from '../realExercises/sleepDiary';
import { REAL_EXERCISES } from '../realExercises';
import { PRACTICE_GUIDES } from '../practiceGuides';
import { scanForCrisisLanguage } from '@/lib/riskDetection';
import { FACTORS } from '@/lib/sleepDiary';

const list = Object.values(REAL_EXERCISES);
const toolIds = readFileSync('src/components/tools/useToolSections.tsx', 'utf8') + EXERCISE_GROUPS.flatMap((g) => g.exercises.map((e) => `'${e.id}'`)).join();

describe('exercises people take into real life', () => {
  it.each(list.map((e) => [e.id, e] as const))('%s is complete', (_, ex) => {
    const steps = [...ex.ask.flat(), ...(ex.after ?? []).flat()];
    const ids = steps.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ex.why && ex.basis).toBeTruthy();
    // A worked example, so nobody starts from an empty box.
    expect(steps.filter((s) => s.eg).length).toBeGreaterThan(1);
    // Coming back only makes sense with a plan to come back to.
    expect(!!ex.after).toBe(!!ex.go);
    for (const row of [...(ex.go?.rows ?? []), ...ex.found.rows]) {
      if (!row.text) expect(ids).toContain(row.from);
      if (row.now) expect(ids).toContain(row.now);
    }
    for (const s of steps) {
      for (const from of s.from ?? []) expect(ids).toContain(from);
      if (s.minutes) expect(s.minutes).toHaveLength(s.options!.length);
    }
    const { by, texts } = ex.found.next;
    if (by) expect(texts).toHaveLength(steps.find((s) => s.id === by)!.options!.length);
    else expect(texts).toHaveLength(1);
  });

  it('open their example by saying who it is about, in a sentence or two', () => {
    for (const [id, e] of [...Object.entries(REAL_EXERCISES), ...Object.entries(EXERCISE_INTROS)]) {
      expect(e.scene.length, id).toBeGreaterThan(40);
      expect(e.scene.length, id).toBeLessThan(200);
      expect(e.scene, id).toMatch(/[.?”]$/);
    }
  });

  it('never open the crisis window because of an answer that is only tapped', () => {
    const set = list.flatMap((e) => [...e.ask.flat(), ...(e.after ?? []).flat()].flatMap((q) => (q.options ?? []).filter((o) => scanForCrisisLanguage(o).flagged).map((o) => `${e.id}: ${o}`)));
    expect(set).toEqual([]);
  });

  it('are all in the Toolkit', () => {
    for (const id of [...Object.keys(REAL_EXERCISES), ...Object.keys(EXERCISE_INTROS)]) expect(toolIds.includes(`'${id}'`), id).toBe(true);
  });

  it('save under a type the "How did it go?" reminder can turn back into the exercise', () => {
    for (const e of list) expect(e.toolType.replace(/^lib_/, '').replace(/_/g, '-'), e.id).toBe(e.id);
  });

  it('never tell anyone to spend less time in bed, and send poor sleep to a doctor', () => {
    const words = JSON.stringify([REAL_EXERCISES['sleep-wind-down'], FINDINGS, FACTOR_CHANGES]).toLowerCase();
    expect(words).not.toMatch(/sleep restriction|stay in bed for only|less time in bed/);
    expect(FINDINGS.unrefreshed.change).toMatch(/doctor/);
    // Every cause but pain or illness, which is for a doctor, has a change.
    expect(FACTOR_CHANGES).toHaveLength(FACTORS.length - 1);
  });
});

describe('daily practice guides', () => {
  it.each(Object.entries(PRACTICE_GUIDES))('%s has three steps, why, what to do when stuck, and when to skip', (_, g) => {
    expect(g.steps).toHaveLength(3);
    for (const text of [g.why, g.stuck, g.skip, g.basis]) expect(text.length).toBeGreaterThan(10);
  });

  it('are named after practices that exist', () => {
    const sql = readdirSync('supabase/migrations').filter((f) => f.endsWith('.sql')).map((f) => readFileSync(`supabase/migrations/${f}`, 'utf8')).filter((s) => s.includes('skill_library')).join('\n');
    expect(Object.keys(PRACTICE_GUIDES).filter((name) => !sql.includes(`'${name.replace(/'/g, "''")}'`))).toEqual([]);
  });
});
