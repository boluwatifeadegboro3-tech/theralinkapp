import { describe, expect, it } from 'vitest';
import { HUMAN_HELP_FIRST } from '../humanHelpFirst';
import { readExtras } from '../readExercises';
import { LIBRARY_LIST, PHRASE_LIST, TOPIC_LIST } from '../libraryLists';
import tools from '@/i18n/locales/en/tools.json';
import { EXERCISE_LIBRARY_IDS } from '../exerciseLibrary';

const toolIds = new Set([
  ...Object.values((tools as { allToolsHub: { sections: Record<string, { tools?: Record<string, unknown> }> } }).allToolsHub.sections)
    .flatMap((s) => Object.keys(s.tools ?? {})),
  ...EXERCISE_LIBRARY_IDS,
]);
const COURSES = new Set([
  "A big decision you can't un-make", "A hard parenting day doesn't mean a bad parent", "A loss the world doesn't always see",
  "A partner you're not sure about", 'A pause between meetings', 'A pause for a new parent', 'A soft landing for an overstimulated day',
  'After the appointment', "Anger you don't know what to do with", 'Anxiety Basics', 'Boundaries without guilt', 'Burnout & Mental Fatigue',
  'Easing social anxiety', 'Emotional Control in Conflict', 'Emotional Regulation', 'Feeling flat is information, not failure',
  'Focus, Discipline & Mental Clarity', 'Good enough is allowed', 'Grief comes in waves, not stages', "It's allowed to still hurt",
  'Life Transitions & Uncertainty', 'Loneliness & Social Confidence', 'Low Mood & Depression: Rebuilding Momentum',
  'Old family patterns, present body', 'Overcoming Addiction: Regaining Control', 'Overthinking & Rumination', 'Relationship Stress',
  'Self-Worth & Confidence', 'Settling into a new place', 'Sleep that comes more easily', 'Trauma & Grounding',
  'When a friendship fades quietly', 'When money is tight and the body feels it', 'When nothing feels like it matters',
  'When old things start coming up again', "When you're burnt out and can't tell anyone", "When you're the one holding it all together",
  'Who am I now?', 'Making peace with your body', 'Working with your brain', 'Belonging as yourself',
  'Living well with long-term illness and pain', 'Understanding and easing panic attacks', "Health worries that won't settle",
  'Intrusive thoughts and OCD', 'After a betrayal', 'Separating well: the end of a long relationship',
  'When work is wearing you down', 'Study pressure and exam stress', 'Shame, guilt and being too hard on yourself', 'Menopause, hormones and mood', "When home doesn't feel safe", 'Growing older with purpose', 'Pregnancy and early parenthood', 'Facing fears and phobias',
  "When gambling has taken hold",
  "Recovering from self-harm",
  "Jealousy and insecurity in love",
  "Parenting a teenager",
  "Adoption and fostering: building a family",
  "Sex and closeness without pressure",
  "Living with long-term tiredness",
  "After losing someone to suicide",
]);

describe('read extras', () => {
  const reads = [...LIBRARY_LIST, ...TOPIC_LIST, ...PHRASE_LIST];
  it('gives reads with their own list their own exercises', () => {
    expect(readExtras('codependency', 'relationships').exercises).toEqual(['boundary-builder', 'pleasing-own-wants']);
    expect(readExtras('memory-worries', 'life-transitions').exercises[0]).toBe('later-memory-worry');
    for (const id of ['intergenerational-trauma', 'codependency', 'adult-sibling-conflict', 'empty-nest', 'tourettes-and-tics', 'dyscalculia-dysgraphia', 'memory-worries', 'impulsivity', 'neurological-conditions', 'cancer-and-feelings', 'long-term-tiredness', 'seasonal-low-mood', 'prescription-medicine-dependence', 'intimacy-and-closeness', 'separation-anxiety', 'retirement', ...HUMAN_HELP_FIRST]) {
      expect([...LIBRARY_LIST, ...TOPIC_LIST].some((g) => g.id === id), id).toBe(true);
    }
  });
  it.each(reads.map((r) => [r.id, r.category] as const))('%s leads to real exercises and a known course', (id, category) => {
    const x = readExtras(id, category);
    expect(x.exercises[0]).not.toBe(x.exercises[1]);
    for (const t of x.exercises) expect(toolIds.has(t), `${id} → ${t}`).toBe(true);
    expect(COURSES.has(x.course), `${id} → ${x.course}`).toBe(true);
  });
});
