const HARD_NEXT = 'When might it be hard next?';

/**
 * The first thing a plan asks: one real moment, in the person's own words.
 * Written by hand for every topic. Where telling the story could hurt
 * (trauma, unfair treatment, body image), the hint says what to leave out.
 */
export const PLAN_STORIES: Record<string, { question: string; hint?: string; when?: string }> = {
  'anxiety-fear': { question: 'Tell us about the last time anxiety got in the way.' },
  'low-mood': { question: 'Tell us about the last day that felt heavy.', when: HARD_NEXT },
  'sleep-rest': { question: 'Tell us about your last bad night.' },
  'stress-overwhelm': { question: 'Tell us about the last time it all piled up.' },
  'thought-patterns': { question: 'Tell us about the last thing you went over and over.' },
  'emotional-regulation': { question: 'Tell us about the last time a feeling got too big.' },
  'anger-conflict': { question: 'Tell us about the last time you lost your temper.' },
  'grief-loss': { question: 'Tell us about a recent moment when you missed them, or what you lost.', hint: 'Where were you, and what did you do next? A few words are enough.', when: HARD_NEXT },
  'trauma-recovery': { question: 'When did you last feel on edge or unsteady?', hint: 'Only where you were and what your body did. Please leave out what happened in the past.', when: HARD_NEXT },
  'hope-rebuilding': { question: 'Tell us about the last time it felt pointless to try.', when: HARD_NEXT },
  'health-illness': { question: 'Tell us about the last day your health got in the way.', when: HARD_NEXT },
  'attention-neurodivergence': { question: 'Tell us about the last time you could not start, or lost track.' },
  'relationships-love': { question: 'Tell us about the last hard moment between you.' },
  'family-childhood': { question: 'Tell us about the last hard moment with your family.' },
  'friendships': { question: 'Tell us about the last time a friendship felt hard.' },
  'loneliness-connection': { question: 'Tell us about the last time you felt alone.' },
  'boundaries': { question: 'Tell us about the last time you said yes and meant no.' },
  'parenting-caregiving': { question: 'Tell us about the last hard moment while caring for someone.' },
  'vulnerability-trust': { question: 'Tell us about the last time you kept something to yourself.' },
  'burnout-recovery': { question: 'Tell us about the last time you had nothing left.' },
  'perfectionism': { question: 'Tell us about the last thing that never felt good enough.', when: HARD_NEXT },
  'work-purpose': { question: 'Tell us about the last hard day at work.' },
  'study-learning': { question: 'Tell us about the last time you sat down to study.' },
  'money-anxiety': { question: 'Tell us about the last time money worried you.' },
  'motivation-stuck': { question: 'Tell us about the last thing you meant to do and did not.' },
  'digital-life': { question: 'Tell us about the last time you were on your phone longer than you wanted.' },
  'self-worth': { question: 'Tell us about the last time you were hard on yourself.' },
  'body-image': { question: 'Tell us about the last time you felt bad about your body.', hint: 'Where were you, and what did you do next? Please leave out weights and sizes.', when: HARD_NEXT },
  'identity-belonging': { question: 'Tell us about the last time you felt you did not belong.', when: HARD_NEXT },
  'discrimination': { question: 'Tell us about a recent time you were treated unfairly.', hint: 'Share only as much as you want to. Where were you, and what did you do afterwards?', when: HARD_NEXT },
  'meaning-existential': { question: 'Tell us about the last time you wondered what it was all for.', when: HARD_NEXT },
  'happiness-fulfilment': { question: 'Tell us about the last time you felt properly good.', hint: 'Where were you, and what were you doing?' },
  'life-transitions': { question: 'Tell us about the hardest part of this change so far.', when: HARD_NEXT },
  'destructive-patterns': { question: 'Tell us about the last time the pattern came back.' },
  'habits-compulsions': { question: 'Tell us about the last time the habit took over.' },
};

export const WHEN_AGAIN = 'When could it happen again?';
export const STORY_HINT = 'Where were you, and what did you do?';
