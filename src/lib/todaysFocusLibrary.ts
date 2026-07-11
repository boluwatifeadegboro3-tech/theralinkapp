// Therapist-style daily focus catalogue.
// One short intervention per day, picked from the category most relevant
// to what the user is going through.

export type FocusCategory =
  | 'emotional_awareness'
  | 'anxiety_management'
  | 'overthinking_reduction'
  | 'self_esteem'
  | 'boundaries'
  | 'mindfulness'
  | 'stress_management'
  | 'gratitude'
  | 'resilience'
  | 'self_compassion';

export interface DailyFocus {
  id: string;
  category: FocusCategory;
  title: string;
  prompt: string;
  ctaLabel: string;
  ctaRoute: string; // can include ?prompt= which will be auto-attached
}

export const CATEGORY_LABEL: Record<FocusCategory, string> = {
  emotional_awareness: 'Emotional Awareness',
  anxiety_management: 'Anxiety Management',
  overthinking_reduction: 'Overthinking Reduction',
  self_esteem: 'Self-Esteem',
  boundaries: 'Boundaries',
  mindfulness: 'Mindfulness',
  stress_management: 'Stress Management',
  gratitude: 'Gratitude',
  resilience: 'Resilience',
  self_compassion: 'Self-Compassion',
};

const J = '/journal/new';

export const FOCUS_LIBRARY: DailyFocus[] = [
  // Emotional Awareness
  { id: 'ea-1', category: 'emotional_awareness', title: 'Name What You Feel',
    prompt: "Name what you're feeling without trying to fix it. Just the word is enough.",
    ctaLabel: 'Reflect on this', ctaRoute: J },
  { id: 'ea-2', category: 'emotional_awareness', title: 'Underneath the Surface',
    prompt: 'If today had a quieter emotion underneath the louder one, what would it be?',
    ctaLabel: 'Reflect on this', ctaRoute: J },
  { id: 'ea-3', category: 'emotional_awareness', title: 'Body Signals',
    prompt: 'Where in your body do you feel today most? What is it asking for?',
    ctaLabel: 'Reflect on this', ctaRoute: J },
  { id: 'ea-4', category: 'emotional_awareness', title: 'The Real Need',
    prompt: 'Behind the feeling, what need is trying to get your attention?',
    ctaLabel: 'Reflect on this', ctaRoute: J },
  { id: 'ea-5', category: 'emotional_awareness', title: 'Sit With It',
    prompt: 'For two minutes, stop solving and just notice. What stays, what passes?',
    ctaLabel: 'Reflect on this', ctaRoute: J },

  // Anxiety Management
  { id: 'am-1', category: 'anxiety_management', title: 'Evidence vs Fear',
    prompt: '\'When a worry shows up today, ask: "What evidence supports this thought. and what evidence doesn\'t?"',
    ctaLabel: 'Reflect on this', ctaRoute: J },
  { id: 'am-2', category: 'anxiety_management', title: 'Worst, Best, Likely',
    prompt: "Name the worst case, the best case, and the most likely case. Sit with the likely one.",
    ctaLabel: 'Reflect on this', ctaRoute: J },
  { id: 'am-3', category: 'anxiety_management', title: 'Soften the Body First',
    prompt: 'Anxiety often lives in the jaw, shoulders, and chest. Soften one of them right now.',
    ctaLabel: 'Try a 2-min reset', ctaRoute: '/emergency-calm' },
  { id: 'am-4', category: 'anxiety_management', title: 'Name the Trigger',
    prompt: 'When stress appears today, pause and ask: "What happened right before this feeling?"',
    ctaLabel: 'Reflect on this', ctaRoute: J },
  { id: 'am-5', category: 'anxiety_management', title: 'One Slow Breath',
    prompt: 'When anxiety rises, breathe out longer than you breathe in. Your body listens to the exhale.',
    ctaLabel: 'Try a 2-min reset', ctaRoute: '/emergency-calm' },
  { id: 'am-6', category: 'anxiety_management', title: 'Reduce the Stakes',
    prompt: '\'\'What\'s one way today\'s task is smaller than your fear is telling you?',
    ctaLabel: 'Reflect on this', ctaRoute: J },

  // Overthinking Reduction
  { id: 'or-1', category: 'overthinking_reduction', title: 'Challenge One Assumption',
    prompt: "What's one thing you're treating as a fact today that might just be a fear?",
    ctaLabel: 'Reflect on this', ctaRoute: J },
  { id: 'or-2', category: 'overthinking_reduction', title: 'Stay in the Present',
    prompt: "Don't solve next week's problems today. Focus only on the next hour.",
    ctaLabel: 'Reflect on this', ctaRoute: J },
  { id: 'or-3', category: 'overthinking_reduction', title: 'Thought ≠ Truth',
    prompt: '\'Pick a thought looping today and add "I\'m noticing the thought that…" in front of it. Does it loosen?',
    ctaLabel: 'Reflect on this', ctaRoute: J },
  { id: 'or-4', category: 'overthinking_reduction', title: 'Container It',
    prompt: 'Write down the loop once. Close the page. It will still be there if you need it later.',
    ctaLabel: 'Write it down', ctaRoute: J },
  { id: 'or-5', category: 'overthinking_reduction', title: 'Action Over Analysis',
    prompt: "What's the smallest action that would move this forward, even by 5%?",
    ctaLabel: 'Reflect on this', ctaRoute: J },
  { id: 'or-6', category: 'overthinking_reduction', title: 'The 24-Hour Rule',
    prompt: "Could this decision wait 24 hours? If yes, give it the space.",
    ctaLabel: 'Reflect on this', ctaRoute: J },

  // Self-Esteem
  { id: 'se-1', category: 'self_esteem', title: 'Speak to Yourself Kindly',
    prompt: 'Say one thing to yourself today that you would say to someone you love.',
    ctaLabel: 'Reflect on this', ctaRoute: J },
  { id: 'se-2', category: 'self_esteem', title: 'Evidence of Capability',
    prompt: '\'Name one hard thing you\'ve already handled. You did that. you can do more.',
    ctaLabel: 'Reflect on this', ctaRoute: J },
  { id: 'se-3', category: 'self_esteem', title: 'Not Your Inner Critic',
    prompt: 'The harsh voice in your head is not a fact. Whose voice does it sound like?',
    ctaLabel: 'Reflect on this', ctaRoute: J },
  { id: 'se-4', category: 'self_esteem', title: 'Worth Without Output',
    prompt: '\'Your worth today is not measured by what you produce. Notice that, even if you don\'t feel it yet.',
    ctaLabel: 'Reflect on this', ctaRoute: J },

  // Boundaries
  { id: 'bo-1', category: 'boundaries', title: 'Let Go of Control',
    prompt: "Identify one thing you're trying to control that isn't actually yours to manage.",
    ctaLabel: 'Reflect on this', ctaRoute: J },
  { id: 'bo-2', category: 'boundaries', title: 'A Kind No',
    prompt: 'Where today does a small "no" protect a bigger "yes"?',
    ctaLabel: 'Reflect on this', ctaRoute: J },
  { id: 'bo-3', category: 'boundaries', title: 'Your Energy Is a Resource',
    prompt: '\'\'Who or what is taking more than it\'s giving lately? You\'re allowed to notice.',
    ctaLabel: 'Reflect on this', ctaRoute: J },
  { id: 'bo-4', category: 'boundaries', title: 'Not Your Job to Fix',
    prompt: '\'Someone else\'s emotions are not yours to carry. What can you set down today?',
    ctaLabel: 'Reflect on this', ctaRoute: J },

  // Mindfulness
  { id: 'mi-1', category: 'mindfulness', title: 'One Thing at a Time',
    prompt: 'For the next task, do only that. Notice what your mind tries to drag in.',
    ctaLabel: 'Reflect on this', ctaRoute: J },
  { id: 'mi-2', category: 'mindfulness', title: '5-4-3-2-1',
    prompt: 'Name 5 things you see, 4 you can touch, 3 you hear, 2 you smell, 1 you taste.',
    ctaLabel: 'Ground yourself', ctaRoute: '/moments/ground' },
  { id: 'mi-3', category: 'mindfulness', title: '\'Notice, Don\'t Judge',
    prompt: 'Catch a thought today and just label it: "planning", "worrying", "remembering". Then let it pass.',
    ctaLabel: 'Reflect on this', ctaRoute: J },
  { id: 'mi-4', category: 'mindfulness', title: 'A Single Breath',
    prompt: 'One full breath, fully felt, is already a practice. Take it now.',
    ctaLabel: 'Try a 2-min reset', ctaRoute: '/emergency-calm' },

  // Stress Management
  { id: 'sm-1', category: 'stress_management', title: 'Progress Over Perfection',
    prompt: 'Complete one important thing imperfectly today rather than avoiding it completely.',
    ctaLabel: 'Reflect on this', ctaRoute: J },
  { id: 'sm-2', category: 'stress_management', title: 'Drop One Thing',
    prompt: "What's on today's list that, if you dropped it, almost no one would notice?",
    ctaLabel: 'Reflect on this', ctaRoute: J },
  { id: 'sm-3', category: 'stress_management', title: '\'Reset, Don\'t Push Through',
    prompt: 'Two minutes of slowing down now will save you an hour of crashing later.',
    ctaLabel: 'Try a 2-min reset', ctaRoute: '/emergency-calm' },
  { id: 'sm-4', category: 'stress_management', title: 'Ask for One Hand',
    prompt: 'Is there one small thing you could ask someone for today? Pressure shared is pressure lighter.',
    ctaLabel: 'Reflect on this', ctaRoute: J },

  // Gratitude
  { id: 'gr-1', category: 'gratitude', title: 'Something Quiet',
    prompt: 'Name one small thing that worked today. not impressive, just real.',
    ctaLabel: 'Write it down', ctaRoute: J },
  { id: 'gr-2', category: 'gratitude', title: 'A Person',
    prompt: "Who's someone, near or far, you're a little glad exists? Why?",
    ctaLabel: 'Write it down', ctaRoute: J },
  { id: 'gr-3', category: 'gratitude', title: 'Your Own Doing',
    prompt: "What's one thing you did this week that your past self would be relieved to see?",
    ctaLabel: 'Write it down', ctaRoute: J },

  // Resilience
  { id: 'rs-1', category: 'resilience', title: '\'You\'ve Been Here Before',
    prompt: '\'You\'ve survived 100% of your hardest days. What helped last time?',
    ctaLabel: 'Reflect on this', ctaRoute: J },
  { id: 'rs-2', category: 'resilience', title: 'Small Forward',
    prompt: '\'\'\'Resilience isn\'t bouncing back. It\'s taking the next small step. What\'s yours?',
    ctaLabel: 'Reflect on this', ctaRoute: J },
  { id: 'rs-3', category: 'resilience', title: 'This Is a Chapter',
    prompt: 'How you feel today is information, not a forecast. What might shift in a week?',
    ctaLabel: 'Reflect on this', ctaRoute: J },

  // Self-Compassion
  { id: 'sc-1', category: 'self_compassion', title: 'Talk Like a Friend',
    prompt: 'Speak to yourself the way you would speak to a close friend going through this.',
    ctaLabel: 'Reflect on this', ctaRoute: J },
  { id: 'sc-2', category: 'self_compassion', title: 'Hand on Heart',
    prompt: '\'Put a hand on your chest. Say: "This is hard, and I\'m allowed to find it hard."',
    ctaLabel: 'Reflect on this', ctaRoute: J },
  { id: 'sc-3', category: 'self_compassion', title: '\'You\'re Not Behind',
    prompt: '\'\'There is no schedule for healing. You\'re where you are, and that\'s allowed.',
    ctaLabel: 'Reflect on this', ctaRoute: J },
  { id: 'sc-4', category: 'self_compassion', title: '\'Tend, Don\'t Fix',
    prompt: "You don't need to fix yourself today. Just tend to yourself. like you would a tired friend.",
    ctaLabel: 'Reflect on this', ctaRoute: J },
];

export function focusesByCategory(cat: FocusCategory): DailyFocus[] {
  return FOCUS_LIBRARY.filter(f => f.category === cat);
}

// Orientation pool — gentle, focus-area-agnostic prompts shown to people
// who haven't told us yet what they're carrying. Time-of-day aware so the
// suggestion still feels right when nothing else is known.
export const ORIENTATION_FOCUSES: DailyFocus[] = [
  {
    id: 'orient-morning',
    category: 'self_compassion',
    title: 'A soft start',
    prompt: 'A two-minute check in is the gentlest place to begin. Just notice how today is landing. no judgement, no plan.',
    ctaLabel: 'Start a check in',
    ctaRoute: '/check-in',
  },
  {
    id: 'orient-midday',
    category: 'mindfulness',
    title: 'One honest line',
    prompt: 'What is one true thing about how today is going so far? It can be small. boring even. Just true.',
    ctaLabel: 'Write a line',
    ctaRoute: '/journal/new',
  },
  {
    id: 'orient-afternoon',
    category: 'stress_management',
    title: 'A 60-second reset',
    prompt: 'Pause whatever you are doing. Four slow breaths, shoulders dropped, jaw loose. Then carry on.',
    ctaLabel: 'Try grounding',
    ctaRoute: '/skills',
  },
  {
    id: 'orient-evening',
    category: 'self_compassion',
    title: 'Letting the day land',
    prompt: 'Before the night picks up speed, one slow exhale. What part of today are you still carrying?',
    ctaLabel: 'Reflect on this',
    ctaRoute: '/journal/new',
  },
];

export function orientationFocusForHour(hour: number): DailyFocus {
  if (hour < 11) return ORIENTATION_FOCUSES[0];
  if (hour < 15) return ORIENTATION_FOCUSES[1];
  if (hour < 18) return ORIENTATION_FOCUSES[2];
  return ORIENTATION_FOCUSES[3];
}
