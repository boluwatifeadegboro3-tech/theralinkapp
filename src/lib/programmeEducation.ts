import { LIBRARY_GUIDES } from '@/config/libraryGuides';
import { dailyLearningFor } from '@/config/programmeDailyLearning';
import { expandMatchedCurriculum } from '@/lib/programmeCurriculum';

/** Explicit editorial matches only: never attach a guessed topic to a lesson. */
const MODULE_READINGS: Record<string, string> = {
  'Noticing the loop': 'how-to-stop-overthinking',
  'Naming the worry': 'how-to-stop-worrying',
  'Problem or what-if?': 'how-to-stop-worrying',
  'A worry window': 'how-to-stop-worrying',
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
  'Shutting down is protection': 'wellbeing-burnout-recovery',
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
  'Taming overthinking': 'how-to-stop-overthinking',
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
export function expandProgrammeEducation(moduleTitle: string, content: string, moduleId?: string): string {
  if (moduleId) {
    const matched = expandMatchedCurriculum(moduleId, moduleTitle, content);
    if (matched !== undefined) return matched;
  }
  const title = moduleTitle.replace(/^(?:Week \d+, )?Day \d+:\s*/i, '');
  const guide = LIBRARY_GUIDES.find(item => item.id === MODULE_READINGS[title]);
  const daily = dailyLearningFor(moduleTitle);
  if (!guide && !daily) return content;
  try {
    const parsed = JSON.parse(content);
    if (!Array.isArray(parsed.lessons) || !parsed.lessons[0] || typeof parsed.lessons[0].content !== 'string') return content;
    parsed.lessons = parsed.lessons.map((lesson: { content?: string; title?: string; exercise?: { name?: string; purpose?: string; instructions?: string[] } }, index: number) => {
      if (typeof lesson.content !== 'string' || lesson.content.split(/\s+/).length >= 150) return lesson;
      if (index === 0) {
        const teaching = daily ? daily.understanding : lesson.content;
        const further = guide ? `\n\nFurther understanding: ${guide.title}\n\n${guide.sections.map(section => `${section.heading}\n${section.body}`).join('\n\n')}` : '';
        return { ...lesson, content: `${teaching}${further}`, exercise: null };
      }
      if (!daily) return lesson;
      const explanation = index === 1
        ? `An everyday example\n${daily.example}\n\nMaking the practice fit you\n${daily.adjustment}\n\nAfter trying it\nNotice what happened in your own words. A different feeling, clearer next step or no change are all valid observations. You do not need to report improvement to complete the lesson.`
        : `Taking this into the day\nThe homework is a small experiment in a real situation, not a demand to keep monitoring yourself. Choose an ordinary moment when today's topic is relevant. Record what happened, how you responded and what support was available. Keep the observation specific rather than concluding that one action caused a change in your wellbeing.\n\nAdapting your plan\n${daily.adjustment}\n\nIf you do not have a suitable opportunity, leave the experiment for another day. Do not invent a result, repeat a difficult experience deliberately or treat a missed practice as lost progress.`;
      const exercise = lesson.exercise ? { ...lesson.exercise } : lesson.exercise;
      if (exercise && index === 1 && title === 'Noticing the loop') exercise.instructions = ['Notice one repeating thought without counting every thought.', 'Name it as a loop if that feels useful.', 'Return attention to one ordinary activity or an outside sensory anchor.', 'Write what you noticed, only if you want to.'];
      if (exercise && index === 1 && title === 'Naming the worry') exercise.instructions = ['Write the worry in one plain sentence.', 'Separate what happened from what you predict.', 'Consider whether one practical action or some support is needed.', 'Put the note away without repeatedly checking probabilities.'];
      return { ...lesson, content: `${lesson.content}\n\n${explanation}`, exercise };
    });
    parsed.references = [...(Array.isArray(parsed.references) ? parsed.references : []), ...(guide?.references.map(citation => ({ citation })) ?? [])];
    return JSON.stringify(parsed);
  } catch { return content; }
}