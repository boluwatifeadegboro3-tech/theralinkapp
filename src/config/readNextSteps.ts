import type { LibraryGuideCategory } from './libraryGuides';

/**
 * Where a read leads next: the Toolkit topic with its exercises, the Daily
 * practice group, and the course whose name matches. Every Library category
 * has an entry, so every read ends with something to do.
 */
export interface ReadNextStep {
  /** Toolkit topic (need group) id. */
  section: string;
  /** Daily practice group id (SkillsPanel). */
  practice: 'breathing' | 'body' | 'thoughts' | 'feelings' | 'people';
  /** Matches a course name; the first match is offered. */
  course: RegExp;
}

export const READ_NEXT_STEPS: Record<LibraryGuideCategory, ReadNextStep> = {
  anxiety: { section: 'anxious-now', practice: 'breathing', course: /anxiety|worry|calm/i },
  thinking: { section: 'thought-loop', practice: 'thoughts', course: /overthink|thought|worry/i },
  acceptance: { section: 'thought-loop', practice: 'thoughts', course: /accept|mindful/i },
  emotions: { section: 'anxious-now', practice: 'feelings', course: /emotion|feeling/i },
  mood: { section: 'running-empty', practice: 'feelings', course: /mood|low|depress/i },
  burnout: { section: 'running-empty', practice: 'feelings', course: /burnout|stress|rest/i },
  sleep: { section: 'sleep-difficulties', practice: 'breathing', course: /sleep/i },
  'self-compassion': { section: 'check-in-self', practice: 'feelings', course: /compassion|kind|self/i },
  relationships: { section: 'relationships', practice: 'people', course: /relationship|connect/i },
  'self-esteem': { section: 'check-in-self', practice: 'thoughts', course: /self|confidence|worth/i },
  boundaries: { section: 'relationships', practice: 'people', course: /boundar/i },
  grief: { section: 'rejection', practice: 'feelings', course: /grief|loss/i },
  'healthy-habits': { section: 'new-habit', practice: 'feelings', course: /habit|routine/i },
  'trauma-informed': { section: 'anxious-now', practice: 'body', course: /trauma|safe/i },
  loneliness: { section: 'relationships', practice: 'people', course: /lonel|connect/i },
  'life-transitions': { section: 'check-in-self', practice: 'feelings', course: /change|transition|unstuck/i },
  'work-and-money': { section: 'running-empty', practice: 'feelings', course: /work|money|stress/i },
  'identity-and-meaning': { section: 'check-in-self', practice: 'thoughts', course: /meaning|value|identity/i },
  parenting: { section: 'relationships', practice: 'people', course: /parent|family/i },
  'pressure-and-overload': { section: 'running-empty', practice: 'breathing', course: /stress|pressure|overwhelm/i },
  'body-image-and-eating': { section: 'check-in-self', practice: 'thoughts', course: /body|eating/i },
  neurodivergence: { section: 'new-habit', practice: 'feelings', course: /focus|adhd|attention/i },
  'addiction-and-recovery': { section: 'new-habit', practice: 'feelings', course: /recover|habit|urge/i },
};
