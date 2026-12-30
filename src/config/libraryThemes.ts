import { MOMENT_IMAGES } from '@/lib/momentImages';

/** Library areas grouped under a few headings, with a short tile name and a photo for each. */
export interface LibraryTheme {
  /** Its address: /library?topics=<id>. */
  id: string;
  title: string;
  /** The group's photo on the list of groups, borrowed from this topic. */
  photoOf: string;
  /** Named under the group, so people can tell where to look. */
  examples: string[];
  areas: string[];
}

export const LIBRARY_THEMES: LibraryTheme[] = [
  { id: 'feelings', title: 'Feelings', photoOf: 'grief-loss', examples: ['anxiety-fear', 'low-mood', 'grief-loss'], areas: ['anxiety-fear', 'thought-patterns', 'low-mood', 'emotional-regulation', 'anger-conflict', 'grief-loss', 'trauma-recovery', 'hope-rebuilding'] },
  { id: 'stress', title: 'Stress, work and study', photoOf: 'burnout-recovery', examples: ['burnout-recovery', 'perfectionism', 'money-anxiety'], areas: ['stress-overwhelm', 'burnout-recovery', 'perfectionism', 'work-purpose', 'study-learning', 'money-anxiety', 'motivation-stuck', 'digital-life'] },
  { id: 'people', title: 'People', photoOf: 'relationships-love', examples: ['relationships-love', 'family-childhood', 'loneliness-connection'], areas: ['relationships-love', 'family-childhood', 'friendships', 'loneliness-connection', 'boundaries', 'parenting-caregiving', 'vulnerability-trust'] },
  { id: 'you', title: 'You', photoOf: 'discrimination', examples: ['self-worth', 'identity-belonging', 'life-transitions'], areas: ['self-worth', 'body-image', 'identity-belonging', 'discrimination', 'meaning-existential', 'happiness-fulfilment', 'life-transitions', 'destructive-patterns', 'habits-compulsions'] },
  { id: 'body', title: 'Body and mind', photoOf: 'sleep-rest', examples: ['sleep-rest', 'health-illness', 'attention-neurodivergence'], areas: ['sleep-rest', 'health-illness', 'attention-neurodivergence'] },
  { id: 'help', title: 'Getting help', photoOf: 'professional-help', examples: ['professional-help'], areas: ['professional-help'] },
];

export const AREA_SHORT: Record<string, string> = {
  'anxiety-fear': 'Anxiety and worry', 'thought-patterns': 'Overthinking', 'low-mood': 'Low mood', 'emotional-regulation': 'Big emotions',
  'anger-conflict': 'Anger and conflict', 'grief-loss': 'Grief and loss', 'trauma-recovery': 'Trauma and recovery', 'hope-rebuilding': 'Hope and rebuilding',
  'stress-overwhelm': 'Stress', 'burnout-recovery': 'Burnout', 'perfectionism': 'Perfectionism', 'work-purpose': 'Work and career',
  'study-learning': 'Study', 'money-anxiety': 'Money worries', 'motivation-stuck': 'Feeling stuck', 'digital-life': 'Digital life',
  'relationships-love': 'Relationships', 'family-childhood': 'Family', 'friendships': 'Friendships', 'loneliness-connection': 'Loneliness',
  'boundaries': 'Boundaries', 'parenting-caregiving': 'Parenting and caring', 'vulnerability-trust': 'Trust and opening up',
  'self-worth': 'Self-worth', 'body-image': 'Body image', 'identity-belonging': 'Identity', 'discrimination': 'Unfair treatment',
  'meaning-existential': 'Meaning and purpose', 'happiness-fulfilment': 'Happiness', 'life-transitions': 'Big decisions',
  'destructive-patterns': 'Self-sabotage', 'habits-compulsions': 'Habits and addiction',
  'sleep-rest': 'Sleep', 'health-illness': 'Health worries', 'attention-neurodivergence': 'Focus and ADHD',
  'professional-help': 'Serious struggles and help',
};

/** One photo each, so topics shown side by side never repeat a picture. */
const PHOTO: Record<string, string> = {
  'anxiety-fear': 'anxious', 'thought-patterns': 'overthinking', 'low-mood': 'low', 'emotional-regulation': 'racing-heart',
  'anger-conflict': 'anger', 'grief-loss': 'grief', 'trauma-recovery': 'guilty', 'hope-rebuilding': 'starting-again',
  'stress-overwhelm': 'sensory-overload', 'burnout-recovery': 'overwhelmed', 'perfectionism': 'all-or-nothing', 'work-purpose': 'fear-of-failure',
  'study-learning': 'self-doubt', 'money-anxiety': 'control-everything', 'motivation-stuck': 'feeling-stuck', 'digital-life': 'restless',
  'relationships-love': 'disappointing-people', 'family-childhood': 'homesick', 'friendships': 'after-argument', 'loneliness-connection': 'lonely',
  'boundaries': 'saying-no', 'parenting-caregiving': 'ashamed', 'vulnerability-trust': 'asking-for-help', 'self-worth': 'not-enough',
  'body-image': 'too-hard-on-yourself', 'identity-belonging': 'exam-nerves', 'discrimination': 'worst-best-likely', 'meaning-existential': 'life-figured-out',
  'happiness-fulfilment': 'rest-guilt', 'life-transitions': 'dreading', 'destructive-patterns': 'jealous', 'habits-compulsions': 'ground',
  'sleep-rest': 'cant-sleep', 'health-illness': 'panicky', 'attention-neurodivergence': 'faraway', 'professional-help': 'spiralling',
};

export const areaPhoto = (id: string): string | undefined => MOMENT_IMAGES[PHOTO[id] ?? 'starting-again'];

/** A few calm first reads shown as "Start here". */
export const START_HERE_GUIDES = ['anxiety-body', 'racing-mind-at-night', 'thinking-traps', 'low-mood-action'];
