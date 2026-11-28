import { LIBRARY_GUIDES } from '@/config/libraryGuides';

/** Explicit editorial matches only: never attach a guessed topic to a lesson. */
const MODULE_READINGS: Record<string, string> = {
  'Noticing the loop': 'overthinking-exhaustion',
  'Naming the worry': 'worry-vs-problem-solving',
  'Problem or what-if?': 'worry-vs-problem-solving',
  'A worry window': 'future-anxiety',
  'Back to the body': 'anxiety-body',
  'Kinder thoughts': 'too-hard-on-yourself',
  'Your calm plan': 'wellbeing-hope-rebuilding',
  'Noticing the critic': 'too-hard-on-yourself',
  'Time with yourself': 'wellbeing-loneliness-connection',
  'What you value': 'defusion-values',
  'Kindness to the body': 'body-image',
  'Small preferences': 'wellbeing-self-worth',
  'Mistakes are human': 'self-compassion',
  'Keeping what helps': 'wellbeing-hope-rebuilding',
  'Your stress signals': 'anxiety-body',
  'Shutting down is protection': 'window-of-tolerance',
  'A 2-minute reset': 'wellbeing-emotional-regulation',
  'Make the load smaller': 'too-much-to-do',
  'Reaching out': 'wellbeing-vulnerability-trust',
  'Rest without guilt': 'rest-without-guilt',
  'Your early-warning plan': 'wellbeing-burnout-recovery',
  'What overwhelm really is': 'wellbeing-stress-overwhelm',
  'Your early warning signs': 'anxiety-body',
  'Getting it out of your head': 'too-much-to-do',
  'Drains and restorers': 'burnout-rest',
  'Week 1 review': 'wellbeing-burnout-recovery',
  'Urgent, important and neither': 'what-is-urgent',
  'The next small step': 'not-knowing-where-to-start',
  'Good enough for today': 'unrealistic-expectations',
  'A kind no': 'healthy-boundaries',
  'Week 2 review': 'wellbeing-boundaries',
  'Your stress system': 'anxiety-body',
  'Taming overthinking': 'overthinking-exhaustion',
  'Rest without earning it': 'rest-without-guilt',
  'Coming back to now': 'wellbeing-emotional-regulation',
  'Week 3 review': 'wellbeing-thought-patterns',
  'Your values compass': 'defusion-values',
  'Kinder self-talk': 'too-hard-on-yourself',
  'When setbacks happen': 'wellbeing-hope-rebuilding',
  'Your personal plan': 'wellbeing-motivation-stuck',
  'Finishing the course': 'wellbeing-happiness-fulfilment',
  'What Is Anxiety?': 'anxiety-body',
  'Common Anxiety Triggers': 'wellbeing-anxiety-fear',
  'Understanding Emotions': 'wellbeing-emotional-regulation',
  'Recognizing Burnout Signs': 'burnout-rest',
  'Understanding Self-Worth': 'wellbeing-self-worth',
  'Understanding Low Mood': 'wellbeing-low-mood',
  'Understanding the Thought Loop': 'wellbeing-thought-patterns',
  'Understanding Loneliness': 'wellbeing-loneliness-connection',
  'Understanding Transitions': 'wellbeing-life-transitions',
};

/** Reuses referenced educational prose, visibly attributed, without changing resume positions. */
export function expandProgrammeEducation(moduleTitle: string, content: string): string {
  const title = moduleTitle.replace(/^(?:Week \d+, )?Day \d+:\s*/i, '');
  const guide = LIBRARY_GUIDES.find(item => item.id === MODULE_READINGS[title]);
  if (!guide) return content;
  try {
    const parsed = JSON.parse(content);
    if (!Array.isArray(parsed.lessons) || !parsed.lessons[0] || typeof parsed.lessons[0].content !== 'string') return content;
    if (parsed.lessons[0].content.split(/\s+/).length >= 150) return content;
    parsed.lessons[0] = {
      ...parsed.lessons[0],
      content: `${parsed.lessons[0].content}\n\nFurther understanding: ${guide.title}\n\n${guide.sections.map(section => `${section.heading}\n${section.body}`).join('\n\n')}`,
      // The opening page explains; dedicated practice pages keep their real exercises.
      exercise: null,
    };
    parsed.references = [...(Array.isArray(parsed.references) ? parsed.references : []), ...guide.references.map(citation => ({ citation }))];
    return JSON.stringify(parsed);
  } catch { return content; }
}