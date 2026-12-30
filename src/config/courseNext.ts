import { courseArea } from './courseAreas';

/**
 * The course that makes sense after each one, chosen by hand: finishing
 * "Parenting a teenager" should not lead to a course about pregnancy. Someone
 * who has finished that one as well is offered the one after it.
 */
export const COURSE_NEXT: Record<string, string> = {
  // Anxiety and thinking
  'Anxiety Basics': 'Overthinking & Rumination',
  'Overthinking & Rumination': 'Anxiety Basics',
  'Understanding and easing panic attacks': 'Facing fears and phobias',
  'Facing fears and phobias': 'Anxiety Basics',
  'Intrusive thoughts and OCD': 'Overthinking & Rumination',
  "Health worries that won't settle": 'Overthinking & Rumination',
  'After the appointment': "Health worries that won't settle",
  'Easing social anxiety': 'Loneliness & Social Confidence',
  'Loneliness & Social Confidence': 'Easing social anxiety',
  // Low mood
  'Understanding Low Mood & Depression': 'Low Mood & Depression: Rebuilding Momentum',
  'Low Mood & Depression: Rebuilding Momentum': 'Self-Worth & Confidence',
  'When nothing feels like it matters': 'Understanding Low Mood & Depression',
  'Feeling flat is information, not failure': 'Understanding Low Mood & Depression',
  // Self-worth
  'Self-Worth & Confidence': 'Building Self-Esteem',
  'Building Self-Esteem': 'Shame, guilt and being too hard on yourself',
  'Shame, guilt and being too hard on yourself': 'Good enough is allowed',
  'Good enough is allowed': 'Shame, guilt and being too hard on yourself',
  'Making peace with your body': 'Shame, guilt and being too hard on yourself',
  'Who am I now?': 'Belonging as yourself',
  'Belonging as yourself': 'Self-Worth & Confidence',
  // Feelings
  'Emotional Regulation': "Anger you don't know what to do with",
  "Anger you don't know what to do with": 'Emotional Control in Conflict',
  'Emotional Control in Conflict': "Anger you don't know what to do with",
  'A soft landing for an overstimulated day': 'Emotional Regulation',
  'Trauma & Grounding': 'When old things start coming up again',
  'When old things start coming up again': 'Trauma & Grounding',
  // Work, study and money
  'Burnout & Mental Fatigue': 'When work is wearing you down',
  "When you're burnt out and can't tell anyone": 'Burnout & Mental Fatigue',
  'When work is wearing you down': 'Boundaries without guilt',
  'A pause between meetings': 'When work is wearing you down',
  'When money is tight and the body feels it': 'Anxiety Basics',
  'Study pressure and exam stress': 'Focus, Discipline & Mental Clarity',
  'Focus, Discipline & Mental Clarity': 'Working with your brain',
  'Working with your brain': 'Focus, Discipline & Mental Clarity',
  // Sleep and health
  'Sleep that comes more easily': 'Overthinking & Rumination',
  'Sleep & Rest': 'Sleep that comes more easily',
  'Living with long-term tiredness': 'Living well with long-term illness and pain',
  'Living well with long-term illness and pain': 'Living with long-term tiredness',
  'Menopause, hormones and mood': 'Sleep that comes more easily',
  // Family
  'Pregnancy and early parenthood': 'A pause for a new parent',
  'A pause for a new parent': "A hard parenting day doesn't mean a bad parent",
  "A hard parenting day doesn't mean a bad parent": "When you're the one holding it all together",
  'Parenting a teenager': "When you're the one holding it all together",
  'Adoption and fostering: building a family': "When you're the one holding it all together",
  "When you're the one holding it all together": 'Boundaries without guilt',
  'Old family patterns, present body': 'Boundaries without guilt',
  // Relationships
  'Relationship Stress': 'Healthy Relationships & Boundaries',
  'Healthy Relationships & Boundaries': 'Boundaries without guilt',
  'Boundaries without guilt': 'Healthy Relationships & Boundaries',
  "A partner you're not sure about": 'Healthy Relationships & Boundaries',
  'Jealousy and insecurity in love': 'Healthy Relationships & Boundaries',
  'Sex and closeness without pressure': 'Healthy Relationships & Boundaries',
  'After a betrayal': 'Separating well: the end of a long relationship',
  'Separating well: the end of a long relationship': 'Who am I now?',
  'When a friendship fades quietly': 'Loneliness & Social Confidence',
  // Loss and change
  'Grief comes in waves, not stages': "It's allowed to still hurt",
  "It's allowed to still hurt": 'Grief comes in waves, not stages',
  "A loss the world doesn't always see": "It's allowed to still hurt",
  'After losing someone to suicide': 'Grief comes in waves, not stages',
  'Life Transitions & Uncertainty': 'Who am I now?',
  "A big decision you can't un-make": 'Life Transitions & Uncertainty',
  'Settling into a new place': 'Loneliness & Social Confidence',
  'Growing older with purpose': 'Who am I now?',
  // Habits and safety
  'Overcoming Addiction: Regaining Control': 'Shame, guilt and being too hard on yourself',
  'When gambling has taken hold': 'Overcoming Addiction: Regaining Control',
  'Recovering from self-harm': 'Emotional Regulation',
  "When home doesn't feel safe": 'Trauma & Grounding',
};

/** The next course to offer, or none when nothing on the subject is left. */
export function courseAfter<T extends { name: string }>(courses: T[], finished: string, isDone: (course: T) => boolean): T | null {
  const seen = new Set([finished]);
  for (let name = COURSE_NEXT[finished]; name && !seen.has(name); name = COURSE_NEXT[name]) {
    seen.add(name);
    const course = courses.find((c) => c.name === name);
    if (course && !isDone(course)) return course;
  }
  // A course nobody has paired yet: another on the same topic.
  if (COURSE_NEXT[finished]) return null;
  const area = courseArea(finished);
  return courses.find((c) => c.name !== finished && courseArea(c.name) === area && !isDone(c)) ?? null;
}
