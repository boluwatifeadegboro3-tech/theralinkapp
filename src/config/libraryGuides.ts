/**
 * Library reading guides. Plain-English summaries of well-established
 * psychological ideas, each with the published sources they draw on and a
 * link to the matching exercise. Educational only, not a diagnosis.
 */
export type LibraryGuideCategory =
  | 'anxiety'
  | 'thinking'
  | 'acceptance'
  | 'emotions'
  | 'mood'
  | 'burnout'
  | 'sleep'
  | 'self-compassion';

export interface LibraryGuide {
  id: string;
  category: LibraryGuideCategory;
  title: string;
  summary: string;
  minutes: number;
  sections: { heading: string; body: string }[];
  tryIt?: { label: string; to: string };
  references: string[];
}

export const LIBRARY_GUIDE_CATEGORIES: LibraryGuideCategory[] = [
  'anxiety', 'thinking', 'acceptance', 'emotions', 'mood', 'burnout', 'sleep', 'self-compassion',
];

export const LIBRARY_GUIDES: LibraryGuide[] = [
  {
    id: 'anxiety-body',
    category: 'anxiety',
    title: 'Why anxiety lives in the body',
    summary: 'What the stress response is doing, and why slow breathing out calms it.',
    minutes: 5,
    sections: [
      { heading: 'The alarm system', body: 'When the brain reads a situation as a threat, the sympathetic nervous system prepares you to act. Heart rate rises, breathing gets shallow and fast, and muscles tense. This is useful in real danger, but it can also fire in response to worries, memories or uncertainty.' },
      { heading: 'Why it feels so physical', body: 'Stress hormones such as adrenaline act within seconds. That is why anxiety often shows up as a racing heart, a tight chest, a churning stomach or shaky hands before you can name a thought.' },
      { heading: 'How the body switches back', body: 'The parasympathetic system works like a brake. A longer out-breath than in-breath, cold water on the face, and relaxing the jaw and shoulders all send a signal of safety. Research on paced breathing at around six breaths a minute shows a measurable shift in heart rate variability, a marker of this calming system.' },
      { heading: 'What this means day to day', body: 'You do not have to argue with anxious thoughts first. Settling the body often makes the thoughts easier to look at afterwards.' },
    ],
    tryIt: { label: 'Try slow breathing', to: '/emergency-calm?start=breathing' },
    references: [
      'McEwen, B. S. (1998). Protective and damaging effects of stress mediators. New England Journal of Medicine, 338(3), 171 to 179.',
      'Zaccaro, A. et al. (2018). How breath-control can change your life: a systematic review on psycho-physiological correlates of slow breathing. Frontiers in Human Neuroscience, 12, 353.',
      'Laborde, S. et al. (2017). Heart rate variability and cardiac vagal tone in psychophysiological research. Frontiers in Psychology, 8, 213.',
    ],
  },
  {
    id: 'thinking-traps',
    category: 'thinking',
    title: 'Thinking traps and how to step out of them',
    summary: 'Common patterns like catastrophising and mind reading, and a simple way to test them.',
    minutes: 6,
    sections: [
      { heading: 'Thoughts are not facts', body: 'Cognitive therapy starts from a simple idea: how we interpret an event shapes how we feel about it. When we are stressed or low, interpretations tend to slide into predictable patterns.' },
      { heading: 'Common traps', body: 'Catastrophising: jumping to the worst outcome. Mind reading: assuming you know what others think. All or nothing: seeing things as total success or total failure. Should statements: harsh rules about how you must be. Emotional reasoning: "I feel it, so it must be true."' },
      { heading: 'Testing a thought', body: 'Write the thought down. Ask what supports it and what does not. Ask what you would say to a friend thinking the same thing. Then write a more balanced version that is still honest.' },
      { heading: 'Why it helps', body: 'Large reviews find cognitive behavioural therapy effective for anxiety and depression. The skill improves with practice, so short, regular attempts matter more than getting it perfect.' },
    ],
    tryIt: { label: 'Open Thought Challenger', to: '/tools?tool=thought-challenge' },
    references: [
      'Beck, A. T. (1979). Cognitive Therapy and the Emotional Disorders. Penguin.',
      'Burns, D. D. (1980). Feeling Good: The New Mood Therapy. William Morrow.',
      'Hofmann, S. G. et al. (2012). The efficacy of cognitive behavioral therapy: a review of meta-analyses. Cognitive Therapy and Research, 36(5), 427 to 440.',
    ],
  },
  {
    id: 'defusion-values',
    category: 'acceptance',
    title: 'Making room for hard thoughts',
    summary: 'Acceptance and values: moving towards what matters even when feelings are loud.',
    minutes: 5,
    sections: [
      { heading: 'Struggling makes it louder', body: 'Trying hard not to think something often brings it back more often. Acceptance and Commitment Therapy suggests a different move: noticing thoughts as passing events rather than instructions.' },
      { heading: 'Defusion', body: 'Saying "I am having the thought that I will fail" creates a little distance from "I will fail". The thought is still there, but it has less grip on what you do next.' },
      { heading: 'Values as a compass', body: 'Values are the qualities you want to live by, such as kindness, curiosity or courage. They are never finished, so they can guide small actions on any day, including bad ones.' },
      { heading: 'Small committed steps', body: 'Pick one small action that fits a value and do it with the feelings present. Over time this builds a life that feels more like yours.' },
    ],
    tryIt: { label: 'Try Leaves on a Stream', to: '/tools?tool=leaves-stream' },
    references: [
      'Hayes, S. C., Strosahl, K. D. & Wilson, K. G. (2012). Acceptance and Commitment Therapy (2nd ed.). Guilford Press.',
      'Wegner, D. M. et al. (1987). Paradoxical effects of thought suppression. Journal of Personality and Social Psychology, 53(1), 5 to 13.',
      'A-Tjak, J. G. et al. (2015). A meta-analysis of the efficacy of ACT for clinically relevant mental and physical health problems. Psychotherapy and Psychosomatics, 84(1), 30 to 36.',
    ],
  },
  {
    id: 'big-emotions',
    category: 'emotions',
    title: 'Riding out big emotions',
    summary: 'DBT skills for moments when feelings are at their peak.',
    minutes: 6,
    sections: [
      { heading: 'The window of tolerance', body: 'Everyone has a range in which they can think clearly while feeling things. Above it we feel flooded; below it we feel numb or shut down. Skills help you get back into that range.' },
      { heading: 'TIPP', body: 'Temperature (cold water on the face), Intense exercise for a few minutes, Paced breathing, and Paired muscle relaxation. These act on the body quickly, which is why they are used at peak distress.' },
      { heading: 'Naming the feeling', body: 'Putting a feeling into words, sometimes called affect labelling, has been shown to reduce activity in brain areas linked to alarm. "I am feeling ashamed" is a small but real step.' },
      { heading: 'Opposite action', body: 'When an emotion does not fit the facts, acting opposite to its urge can shift it. Fear says avoid; opposite action is approaching gently.' },
    ],
    tryIt: { label: 'Open the TIPP skill', to: '/tools/tipp' },
    references: [
      'Linehan, M. M. (2014). DBT Skills Training Manual (2nd ed.). Guilford Press.',
      'Lieberman, M. D. et al. (2007). Putting feelings into words: affect labeling disrupts amygdala activity. Psychological Science, 18(5), 421 to 428.',
      'Siegel, D. J. (1999). The Developing Mind. Guilford Press.',
    ],
  },
  {
    id: 'low-mood-action',
    category: 'mood',
    title: 'Low mood and the action trap',
    summary: 'Why waiting to feel motivated keeps mood low, and how small actions help.',
    minutes: 5,
    sections: [
      { heading: 'The cycle', body: 'Low mood reduces energy, so we do less. Doing less removes the small rewards that lift mood, so mood drops further. This loop is one of the most consistent findings in depression research.' },
      { heading: 'Action before motivation', body: 'Behavioural activation reverses the order: you do a small, planned activity first, and motivation often follows. It does not need to be enjoyable at first to help.' },
      { heading: 'Choosing activities', body: 'Mix things that give a sense of pleasure with things that give a sense of achievement. Make them small and specific, such as a ten minute walk after lunch.' },
      { heading: 'Track what happens', body: 'Rating your mood before and after shows you, with your own data, which activities help. That is the basis of the What helps section in Progress.' },
    ],
    tryIt: { label: 'Open the activity log', to: '/tools?tool=behaviour-log' },
    references: [
      'Martell, C. R., Dimidjian, S. & Herman-Dunn, R. (2010). Behavioral Activation for Depression. Guilford Press.',
      'Cuijpers, P., van Straten, A. & Warmerdam, L. (2007). Behavioral activation treatments of depression: a meta-analysis. Clinical Psychology Review, 27(3), 318 to 326.',
    ],
  },
  {
    id: 'burnout-rest',
    category: 'burnout',
    title: 'Burnout and real rest',
    summary: 'What burnout is, and the different kinds of rest that refill you.',
    minutes: 5,
    sections: [
      { heading: 'What burnout is', body: 'Burnout is described as exhaustion, growing distance or cynicism about work or caring, and a sense of being less effective. It builds from long periods of demand without enough recovery.' },
      { heading: 'Recovery is active', body: 'Research on recovery from work points to four things: psychological detachment, relaxation, mastery (learning something unrelated), and control over your own time.' },
      { heading: 'Different kinds of rest', body: 'Sleep is only one. Others include sensory rest (less noise and screens), social rest (time with people who ask nothing of you), and creative rest (time in nature or with art).' },
      { heading: 'Start with one boundary', body: 'A fixed finishing time, a phone free first hour, or a protected lunch break are small, testable changes.' },
    ],
    tryIt: { label: 'Try the energy audit', to: '/tools?tool=energy-audit' },
    references: [
      'Maslach, C. & Leiter, M. P. (2016). Understanding the burnout experience. World Psychiatry, 15(2), 103 to 111.',
      'Sonnentag, S. & Fritz, C. (2007). The Recovery Experience Questionnaire. Journal of Occupational Health Psychology, 12(3), 204 to 221.',
      'World Health Organization (2019). Burn-out an "occupational phenomenon": ICD-11.',
    ],
  },
  {
    id: 'sleep',
    category: 'sleep',
    title: 'Sleep that comes more easily',
    summary: 'The core habits behind the most effective non-medication approach to poor sleep.',
    minutes: 5,
    sections: [
      { heading: 'Why trying harder backfires', body: 'Lying awake and willing sleep to come raises arousal. Over time the bed itself can become linked with frustration.' },
      { heading: 'Keep the bed for sleep', body: 'If you are awake for what feels like twenty minutes, get up, do something calm in dim light, and return when sleepy. This rebuilds the link between bed and sleep.' },
      { heading: 'A steady wake time', body: 'Getting up at the same time every day, even after a bad night, is one of the strongest levers on your body clock.' },
      { heading: 'Wind down', body: 'An hour of lower light, fewer screens and something repetitive helps the body shift towards sleep. Writing tomorrow\'s worries down earlier in the evening can quiet the mind at night.' },
    ],
    tryIt: { label: 'Open worry time', to: '/tools?tool=worry-time' },
    references: [
      'Bootzin, R. R. (1972). Stimulus control treatment for insomnia. Proceedings of the American Psychological Association, 7, 395 to 396.',
      'Trauer, J. M. et al. (2015). Cognitive behavioral therapy for chronic insomnia: a systematic review and meta-analysis. Annals of Internal Medicine, 163(3), 191 to 204.',
    ],
  },
  {
    id: 'self-compassion',
    category: 'self-compassion',
    title: 'Self-compassion, not self-criticism',
    summary: 'Why being kind to yourself supports change rather than letting you off the hook.',
    minutes: 4,
    sections: [
      { heading: 'The inner critic', body: 'Many people believe harsh self-talk keeps them motivated. Research suggests it more often feeds shame, avoidance and low mood.' },
      { heading: 'Three parts', body: 'Self-compassion includes mindfulness (noticing you are struggling), common humanity (remembering others struggle too), and kindness (speaking to yourself as you would to a friend).' },
      { heading: 'What the research shows', body: 'Higher self-compassion is linked with lower anxiety and depression, and with people being more willing to own mistakes and try again.' },
      { heading: 'A short practice', body: 'Place a hand on your chest and say: "This is hard right now. Others feel this too. May I be kind to myself."' },
    ],
    tryIt: { label: 'Try the inner critic exercise', to: '/tools?tool=belief-examination' },
    references: [
      'Neff, K. D. (2003). Self-compassion: an alternative conceptualization of a healthy attitude toward oneself. Self and Identity, 2(2), 85 to 101.',
      'MacBeth, A. & Gumley, A. (2012). Exploring compassion: a meta-analysis of the association between self-compassion and psychopathology. Clinical Psychology Review, 32(6), 545 to 552.',
      'Breines, J. G. & Chen, S. (2012). Self-compassion increases self-improvement motivation. Personality and Social Psychology Bulletin, 38(9), 1133 to 1143.',
    ],
  },
];

/**
 * Reverse of each guide's own tryIt link: given an AllToolsHub tool id
 * (useToolSections.tsx's ToolDef.id), finds the one guide, if any, whose
 * "try it" points back at that same tool -- so opening a Toolkit exercise
 * can link forward to the Library guide behind it, not just the other way
 * around. Derived from tryIt.to rather than duplicated as a second map, so
 * the two links can never point at different things.
 */
const TOOL_ID_TO_GUIDE = new Map<string, LibraryGuide>();
for (const guide of LIBRARY_GUIDES) {
  const match = guide.tryIt?.to.match(/[?&]tool=([a-z-]+)/);
  if (match) TOOL_ID_TO_GUIDE.set(match[1], guide);
}
// TIPP's guide links to the standalone /tools/tipp route rather than
// AllToolsHub's ?tool= query form, so it doesn't match the pattern above.
TOOL_ID_TO_GUIDE.set('tipp', LIBRARY_GUIDES.find((g) => g.id === 'big-emotions')!);

export function findGuideForTool(toolId: string): LibraryGuide | undefined {
  return TOOL_ID_TO_GUIDE.get(toolId);
}
