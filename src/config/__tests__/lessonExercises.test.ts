import { readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import tools from '@/i18n/locales/en/tools.json';
import { EXERCISE_LIBRARY_IDS } from '../exerciseLibrary';
import { LESSON_EXERCISES } from '../lessonExercises';
import { lessonExtras, readExtras } from '../readExercises';

const DIR = 'supabase/migrations';
const sql = readdirSync(DIR).filter((f) => f.includes('eight_more_programmes')).map((f) => readFileSync(`${DIR}/${f}`, 'utf8')).join('\n');
const lessons = [...sql.matchAll(/WHERE name = '((?:[^']|'')*)' LIMIT 1\)[\s\S]*?'anytime', '(\{[\s\S]*?\n\})'\nWHERE EXISTS/g)]
  .flatMap((m) => (JSON.parse(m[2].replace(/''/g, "'")).lessons as { title: string; content: string; exercise: { instructions: string[] } }[])
    .map((l) => ({ course: m[1].replace(/''/g, "'"), ...l })));
const toolIds = new Set([
  ...Object.values((tools as { allToolsHub: { sections: Record<string, { tools?: Record<string, unknown> }> } }).allToolsHub.sections).flatMap((s) => Object.keys(s.tools ?? {})),
  ...EXERCISE_LIBRARY_IDS,
]);

describe('lessons with their own exercises', () => {
  it('covers every lesson of the eight programmes', () => {
    expect(lessons).toHaveLength(96);
    for (const l of lessons) {
      const picked = LESSON_EXERCISES[l.course]?.[l.title];
      expect(picked, `${l.course}: ${l.title}`).toBeDefined();
      for (const id of picked) expect(toolIds.has(id), id).toBe(true);
      expect(lessonExtras(l.title, l.course)?.exercises).toEqual(picked);
      expect(l.exercise.instructions.length).toBeGreaterThan(2);
      expect(l.content.split(/\s+/).length).toBeGreaterThan(150);
    }
  });

  it('puts human help in the first lesson of the most sensitive programmes', () => {
    for (const course of ['Recovering from self-harm', 'After losing someone to suicide', 'When gambling has taken hold']) {
      expect(lessons.find((l) => l.course === course)?.content).toContain('Get help now');
    }
  });

  it('leads the matching reads to them', () => {
    expect(readExtras('self-harm', 'emotions').course).toBe('Recovering from self-harm');
    expect(readExtras('bereaved-by-suicide', 'grief').course).toBe('After losing someone to suicide');
    expect(readExtras('gambling', 'addiction-and-recovery').course).toBe('When gambling has taken hold');
    expect(readExtras('long-term-tiredness', 'mood').course).toBe('Living with long-term tiredness');
    expect(readExtras('intimacy-and-closeness', 'relationships').course).toBe('Sex and closeness without pressure');
  });
});
