import { DEEP_GUIDES } from './libraryGuidesDeep';
import { GUIDE_REWRITES as BASE_REWRITES } from './libraryGuideRewrites';
import { WELLBEING_MAP_GUIDES } from './humanWellbeingMap';
import { CLINICAL_GUIDES as CLINICAL_1 } from './libraryGuidesClinical';
import { CLINICAL_GUIDES_2 } from './libraryGuidesClinical2';
import { CLINICAL_GUIDES_3 } from './libraryGuidesClinical3';
import { CLINICAL_GUIDES_4, ANXIETY_REWRITES } from './libraryGuidesClinical4';
import { CLINICAL_GUIDES_5, FAMILY_REWRITES } from './libraryGuidesClinical5';
import { CLINICAL_GUIDES_6 } from './libraryGuidesClinical6';
import { CLINICAL_GUIDES_7 } from './libraryGuidesClinical7';
import { CLINICAL_GUIDES_8, EATING_REWRITES } from './libraryGuidesClinical8';
import { CLINICAL_GUIDES_9, IDENTITY_REWRITES } from './libraryGuidesClinical9';
import { CLINICAL_GUIDES_10, HEALTH_REWRITES } from './libraryGuidesClinical10';
import { CLINICAL_GUIDES_11 } from './libraryGuidesClinical11';
import { CLINICAL_GUIDES_12 } from './libraryGuidesClinical12';
import { SAFETY_GUIDES } from './libraryGuidesSafety';
import { HEALTH_GUIDES } from './libraryGuidesHealth';
import { CLOSENESS_GUIDES } from './libraryGuidesCloseness';
import { BRAIN_GUIDES } from './libraryGuidesBrain';
import { FAMILY_GUIDES } from './libraryGuidesFamily';
import { EVERYDAY_REWRITES_A } from './libraryGuidesClinical13';
import { EVERYDAY_REWRITES_B } from './libraryGuidesClinical14';
import { PRESSURE_REWRITES_A } from './libraryGuidesClinical15';
import { PRESSURE_REWRITES_B } from './libraryGuidesClinical16';
import { PRESSURE_REWRITES_C } from './libraryGuidesClinical17';
import { PRESSURE_REWRITES_D } from './libraryGuidesClinical18';
import { REMAINING_REWRITES_1 } from './libraryGuidesClinical19';
import { REMAINING_REWRITES_2 } from './libraryGuidesClinical20';
import { REMAINING_REWRITES_3 } from './libraryGuidesClinical21';
import { REMAINING_REWRITES_4 } from './libraryGuidesClinical22';
import { REMAINING_REWRITES_5 } from './libraryGuidesClinical23';
import { REMAINING_REWRITES_6 } from './libraryGuidesClinical24';
import { GUIDE_DEPTH_1 } from './libraryDepth1';
import { GUIDE_DEPTH_2 } from './libraryDepth2';
import { GUIDE_DEPTH_3 } from './libraryDepth3';
import { TOPIC_SUMMARIES } from './libraryTopicSummaries';
import { GUIDE_DEPTH_4 } from './libraryDepth4';
import { GUIDE_DEPTH_5 } from './libraryDepth5';
const CLINICAL_GUIDES = [...CLINICAL_1, ...CLINICAL_GUIDES_2, ...CLINICAL_GUIDES_3, ...CLINICAL_GUIDES_4, ...CLINICAL_GUIDES_5, ...CLINICAL_GUIDES_6, ...CLINICAL_GUIDES_7, ...CLINICAL_GUIDES_8, ...CLINICAL_GUIDES_9, ...CLINICAL_GUIDES_10, ...CLINICAL_GUIDES_11, ...CLINICAL_GUIDES_12, ...FAMILY_GUIDES, ...BRAIN_GUIDES, ...HEALTH_GUIDES, ...CLOSENESS_GUIDES, ...SAFETY_GUIDES];
const GUIDE_REWRITES = { ...BASE_REWRITES, ...ANXIETY_REWRITES, ...FAMILY_REWRITES, ...EATING_REWRITES, ...IDENTITY_REWRITES, ...HEALTH_REWRITES, ...EVERYDAY_REWRITES_A, ...EVERYDAY_REWRITES_B, ...PRESSURE_REWRITES_A, ...PRESSURE_REWRITES_B, ...PRESSURE_REWRITES_C, ...PRESSURE_REWRITES_D, ...REMAINING_REWRITES_1, ...REMAINING_REWRITES_2, ...REMAINING_REWRITES_3, ...REMAINING_REWRITES_4, ...REMAINING_REWRITES_5, ...REMAINING_REWRITES_6 };
/**
 * Library reading guides. Plain-English summaries of well-established
 * psychological ideas, each with the published sources they draw on and a
 * link to the matching exercise. Educational only, not a diagnosis.
 */
/**
 * Category taxonomy decision (follow-up to
 * docs/audit/MENTAL_HEALTH_LANDSCAPE_AND_ROADMAP.md's "Safe to add now"
 * list): that doc flagged `work_and_money`, `identity_and_meaning` and
 * `parenthood` as onboarding-taxonomy groups with no matching Library
 * category, and left adding a category vs folding into an existing one as
 * an open decision. Resolved here as:
 * - `work-and-money` and `identity-and-meaning` and `parenting` are added
 *   as new categories, because each is a genuinely distinct life domain
 *   (money, identity, raising a child) that doesn't sit honestly under any
 *   existing label -- forcing "financial stress" under `burnout` or "who am
 *   I right now" under `acceptance`, for instance, would mislabel the
 *   content for anyone scanning by category.
 * - The other 5 new guides fold into existing categories instead, because
 *   each already has a natural home: anger under `emotions` (alongside
 *   `big-emotions`), breakup/divorce and trust-after-letdown under
 *   `relationships` (alongside `attachment-relationships` and
 *   `healthy-boundaries`), a new diagnosis under `life-transitions` (it is
 *   a destabilising life change even though its content, correctly, does
 *   not reuse the "neutral zone" framing verbatim -- see that guide's own
 *   body), and the shame/secrecy guide under `self-compassion` (alongside
 *   the existing self-compassion guide, since secrecy here is a shame
 *   response, not a relationship or identity issue).
 */
export type LibraryGuideCategory =
  | 'anxiety'
  | 'thinking'
  | 'acceptance'
  | 'emotions'
  | 'mood'
  | 'burnout'
  | 'sleep'
  | 'self-compassion'
  | 'relationships'
  | 'self-esteem'
  | 'boundaries'
  | 'grief'
  | 'healthy-habits'
  | 'trauma-informed'
  | 'loneliness'
  | 'life-transitions'
  | 'work-and-money'
  | 'identity-and-meaning'
  | 'parenting'
  | 'pressure-and-overload'
  | 'body-image-and-eating'
  | 'neurodivergence'
  | 'addiction-and-recovery';

export interface LibraryGuide {
  id: string;
  category: LibraryGuideCategory;
  title: string;
  summary: string;
  minutes: number;
  sections: { heading: string; body: string }[];
  tryIt?: { label: string; to: string };
  references: string[];
  /** Subtopic heading inside a category, so people can find what they are experiencing. */
  subtopic?: string;
  /** Other categories this guide also appears under (no duplicate content). */
  alsoIn?: { category: LibraryGuideCategory; subtopic: string }[];
  /** Opening for "Talk it through with Thera" from this guide. */
  talkPrompt?: string;
  /** Short questions people search, answered on the page (shown and marked up for search). */
  faq?: { q: string; a: string }[];
  /** Date this read was last changed (YYYY-MM-DD). Defaults to LIBRARY_LAST_REVIEWED. */
  updated?: string;
}

/** Ordered subtopics for categories that group their guides. */
export const LIBRARY_SUBTOPICS: Partial<Record<LibraryGuideCategory, string[]>> = {
  anxiety: ['Panic', 'Social anxiety', 'Health worries', 'Phobias and avoidance', 'Performance and public speaking', 'Intrusive thoughts and OCD'],
  'trauma-informed': ['Understanding trauma', 'Childhood experiences', 'Complex and long-term trauma', 'Abuse and violence'],
  relationships: ['Breakups and endings', 'Conflict and communication', 'Closeness and distance', 'Trust and betrayal', 'Healthy and unhealthy relationships', 'Family'],
  'work-and-money': ['Work and study stress'],
  'addiction-and-recovery': ['Alcohol and drugs', 'Gambling', 'Screens and gaming', 'Sex and porn', 'Recovery', 'Family and friends'],
  neurodivergence: ['ADHD', 'Autism', 'Both and more', 'Learning differences', "Tics and Tourette's", 'Everyday life'],
  parenting: ['Becoming a parent', 'Parenting stress', 'Separation and new families', 'Caring for others'],
  mood: ['Low mood and depression', 'Bipolar and mood swings', 'Psychosis and unusual experiences'],
  emotions: ['Intense emotions', 'Anger', 'Self-harm', 'Suicidal thoughts and crisis'],
  'life-transitions': ['Big changes', 'Health and the body'],
  'identity-and-meaning': ['Who you are', 'Gender and sexuality', 'Faith and meaning', 'Culture and race'],
  'body-image-and-eating': ['Body image', 'Food and feelings', 'Eating disorders', 'Supporting someone'],
  'pressure-and-overload': [
    'Overwhelm and too much to do',
    'Expectations and perfectionism',
    'Fear of failure and the future',
    'Comparison and feeling behind',
    'Rest, guilt and burnout',
    'Responsibility and people pleasing',
    'Motivation and feeling stuck',
    'The inner critic',
  ],
};

/** Guides shown under a category, including ones that also live there. */
export function guidesInCategory(category: LibraryGuideCategory): LibraryGuide[] {
  return LIBRARY_GUIDES.filter((g) => g.category === category || g.alsoIn?.some((a) => a.category === category));
}

export function subtopicFor(g: LibraryGuide, category: LibraryGuideCategory): string | undefined {
  if (g.category === category) return g.subtopic;
  return g.alsoIn?.find((a) => a.category === category)?.subtopic;
}

export const LIBRARY_GUIDE_CATEGORIES: LibraryGuideCategory[] = [
  'anxiety', 'thinking', 'acceptance', 'emotions', 'mood', 'burnout', 'sleep', 'self-compassion',
  'relationships', 'self-esteem', 'boundaries', 'grief', 'healthy-habits',
  'trauma-informed', 'loneliness', 'life-transitions',
  'work-and-money', 'identity-and-meaning', 'parenting', 'pressure-and-overload',
  'body-image-and-eating', 'neurodivergence', 'addiction-and-recovery',
];

export const LIBRARY_GUIDES: LibraryGuide[] = [
  {
    id: 'conflict-without-damage',
    category: 'relationships',
    subtopic: "Conflict and communication",
    title: "Arguing without damaging the relationship",
    summary: "Disagreement is normal. What matters is how you come back to each other afterwards.",
    minutes: 4,
    sections: [
      { heading: "Pause when flooded", body: "When your heart is racing, it is hard to listen. Taking a twenty minute break and coming back is a skill, not avoidance." },
      { heading: "Start softly", body: "Begin with how you feel and what you need, rather than what the other person always does." },
      { heading: "Repair attempts", body: "A small joke, a touch or saying I am sorry, that came out wrong can turn a conversation around." },
      { heading: "Aim to understand first", body: "You do not have to agree to say I can see why that hurt you." },
    ],
    tryIt: { label: "Open Communication scripts", to: '/tools?tool=communication-templates' },
    talkPrompt: "I keep having the same argument with someone close to me. Can you help me think it through?",
    references: ["Gottman, J. M. & Silver, N. (2015). The Seven Principles for Making Marriage Work. Harmony."],
  },
  {
    id: 'feeling-disconnected',
    category: 'relationships',
    subtopic: "Closeness and distance",
    title: "When you feel distant from someone you love",
    summary: "Drifting apart often happens slowly, through busy weeks rather than one big event.",
    minutes: 4,
    sections: [
      { heading: "Notice bids", body: "People reach out in small ways, a comment or a look. Turning towards these moments builds closeness." },
      { heading: "Name it gently", body: "Saying I miss us lately opens a door without blame." },
      { heading: "Small rituals", body: "A regular walk, meal or ten minutes of real talk can matter more than grand gestures." },
    ],
    tryIt: { label: "Explore your attachment style", to: '/tools?tool=attachment-styles' },
    talkPrompt: "I feel disconnected from someone I care about. Can we talk about it?",
    references: ["Gottman, J. M. & DeClaire, J. (2001). The Relationship Cure. Crown."],
  },
  {
    id: 'family-tension',
    category: 'relationships',
    subtopic: "Family",
    title: "Handling family tension",
    summary: "Family can bring out old roles and reactions faster than anyone else.",
    minutes: 4,
    sections: [
      { heading: "Old patterns return", body: "It is common to feel younger or smaller around family. Noticing this gives you a little more choice." },
      { heading: "Decide your limits beforehand", body: "Before a visit, choose what you will talk about, how long you will stay and how you will leave." },
      { heading: "You can love and step back", body: "Caring about family and protecting your wellbeing can both be true." },
    ],
    tryIt: { label: "Build a boundary", to: '/tools?tool=boundary-builder' },
    talkPrompt: "Things are tense with my family. Can you help me work out what to do?",
    references: ["Linehan, M. M. (2014). DBT Skills Training Manual (2nd ed.). Guilford Press."],
  },
  {
    id: 'work-stress',
    category: 'work-and-money',
    subtopic: "Work and study stress",
    title: "When work or study feels like too much",
    summary: "Stress at work or study is a signal about demands and resources, not a sign that you are failing.",
    minutes: 4,
    sections: [
      { heading: "Demands and control", body: "Stress rises when demands are high and you have little say. Look for one small area you can influence." },
      { heading: "Recover between efforts", body: "Short breaks and clear finishing times help more than pushing through for hours." },
      { heading: "Talk to someone", body: "A manager, tutor or colleague may not know how stretched you are until you tell them." },
    ],
    tryIt: { label: "Try Getting unstuck", to: '/tools?tool=task-deescalator' },
    talkPrompt: "Work or study is really stressing me out. Can you help me sort through it?",
    references: ["Karasek, R. (1979). Job demands, job decision latitude, and mental strain. Administrative Science Quarterly, 24(2), 285 to 308."],
  },
  {
    id: 'exam-and-deadline-anxiety',
    category: 'work-and-money',
    subtopic: "Work and study stress",
    title: "Exams, deadlines and performance anxiety",
    summary: "Some nerves help you focus. Too much makes it hard to think. There are ways to bring it down.",
    minutes: 4,
    sections: [
      { heading: "Your body is getting ready", body: "A racing heart before an exam is your body preparing. Slow breathing out tells it you are safe enough." },
      { heading: "Plan in small pieces", body: "Break revision or a project into short blocks with clear endings." },
      { heading: "One result is not your worth", body: "A grade or review is information about one moment, not a verdict on you." },
    ],
    tryIt: { label: "Open worry time", to: '/tools?tool=worry-time' },
    talkPrompt: "I am anxious about an exam or a deadline. Can we talk it through?",
    references: ["Putwain, D. W. (2008). Deconstructing test anxiety. Emotional and Behavioural Difficulties, 13(2), 141 to 155."],
  },
  {
    id: 'switching-off-after-work',
    category: 'work-and-money',
    subtopic: "Work and study stress",
    title: "Switching off after work or study",
    summary: "When your mind keeps working after you stop, rest never quite arrives.",
    minutes: 4,
    sections: [
      { heading: "Close the day", body: "Write down what is unfinished and the first step for tomorrow. Your mind can let go once it is on paper." },
      { heading: "A clear ending", body: "Change clothes, take a short walk or tidy your space to mark the end of the day." },
      { heading: "Protect some hours", body: "Choose times when messages wait. Most things can." },
    ],
    tryIt: { label: "Check your energy", to: '/tools?tool=energy-audit' },
    talkPrompt: "I cannot switch off from work or study. Can you help?",
    references: ["Sonnentag, S. & Fritz, C. (2007). The Recovery Experience Questionnaire. Journal of Occupational Health Psychology, 12(3), 204 to 221."],
  },
  {
    id: 'body-image',
    category: 'body-image-and-eating',
    subtopic: "Body image",
    title: "Living more peacefully with your body",
    summary: "How you feel about your body can change from day to day. You do not have to love it to treat it kindly.",
    minutes: 4,
    sections: [
      { heading: "Thoughts are not facts", body: "I look awful is a thought, often louder on hard days. You can notice it without arguing or obeying." },
      { heading: "What your body does", body: "Try noticing what your body lets you do, such as walk, hug or taste, not only how it looks." },
      { heading: "Curate what you see", body: "Unfollow accounts that leave you feeling worse. Comparison is built into many feeds." },
      { heading: "Body neutrality", body: "Aiming for neutral, rather than loving every part, is a valid and gentler goal." },
    ],
    tryIt: { label: "Try the inner critic exercise", to: '/tools?tool=belief-examination' },
    talkPrompt: "I have been struggling with how I feel about my body. Can we talk?",
    references: ["Tylka, T. L. & Wood-Barcalow, N. L. (2015). What is and what is not positive body image? Body Image, 14, 118 to 129."],
  },
  {
    id: 'comparing-bodies',
    category: 'body-image-and-eating',
    subtopic: "Body image",
    title: "When you compare your body to others",
    summary: "Comparing is automatic, but it rarely tells you anything true or useful.",
    minutes: 4,
    sections: [
      { heading: "Edited images", body: "Many pictures are posed, filtered or edited. You are comparing yourself to something that is not real." },
      { heading: "Notice the moment", body: "When you catch yourself comparing, name it: I am comparing again. Then bring attention back to what you were doing." },
      { heading: "Kinder words", body: "Ask what you would say to a friend who said this about themselves." },
    ],
    tryIt: { label: "Learn the thinking traps", to: '/tools?tool=cognitive-distortions' },
    talkPrompt: "I keep comparing my body to other people. Can you help?",
    references: ["Fardouly, J. & Vartanian, L. R. (2016). Social media and body image concerns. Current Opinion in Psychology, 9, 1 to 5."],
  },
  {
    id: 'eating-and-emotions',
    category: 'body-image-and-eating',
    subtopic: "Food and feelings",
    title: "Food, feelings and being kind to yourself",
    summary: "Eating for comfort is human. Guilt afterwards often hurts more than the food.",
    minutes: 4,
    sections: [
      { heading: "Food is not a moral choice", body: "There are no good or bad people based on what they ate today." },
      { heading: "Pause and ask", body: "Before eating, you might ask what you need right now. Sometimes it is food, sometimes rest or company." },
      { heading: "Regular meals help", body: "Long gaps without food can make strong urges more likely later on." },
      { heading: "When to get help", body: "If eating, restricting or making up for food is taking over your life, speak to a GP or an eating disorder service. Support helps." },
    ],
    tryIt: { label: "Try the Self-soothing kit", to: '/tools?tool=self-soothing' },
    talkPrompt: "I have been having a hard time around food and my feelings. Can we talk gently about it?",
    references: ["Tylka, T. L. (2006). Development and psychometric evaluation of a measure of intuitive eating. Journal of Counseling Psychology, 53(2), 226 to 240."],
  },
  {
    id: 'too-much-to-do',
    category: 'pressure-and-overload',
    subtopic: 'Overwhelm and too much to do',
    title: 'When everything feels like too much',
    summary: 'Overwhelm is a signal that your load is bigger than your capacity right now, not proof you are failing.',
    minutes: 4,
    sections: [
      { heading: 'What overwhelm does', body: 'When too many demands pile up, the brain struggles to hold them all at once. Thinking narrows, everything feels equally urgent, and starting anything becomes hard.' },
      { heading: 'Get it out of your head', body: 'Write every task down in one place. A list you can see takes less effort to carry than one you keep rehearsing.' },
      { heading: 'Make it smaller', body: 'Break one task into steps so small they feel almost too easy. The first step only needs to be possible, not impressive.' },
      { heading: 'One thing, then pause', body: 'Choose a single step, do it, and stop to notice that it is done before picking the next.' },
    ],
    tryIt: { label: 'Break a task into small steps', to: '/tools?tool=task-deescalator' },
    talkPrompt: 'I feel overwhelmed by everything I have to do. Can you help me make it feel more manageable?',
    references: [
      'Allen, D. (2001). Getting Things Done. Viking.',
      'Masicampo, E. J. & Baumeister, R. F. (2011). Consider it done! Plan making can eliminate the cognitive effects of unfulfilled goals. Journal of Personality and Social Psychology, 101(4), 667 to 683.',
    ],
  },
  {
    id: 'what-is-urgent',
    category: 'pressure-and-overload',
    subtopic: 'Overwhelm and too much to do',
    title: 'Working out what is genuinely urgent',
    summary: 'Under pressure everything feels urgent. A few honest questions can show what truly needs you today.',
    minutes: 4,
    sections: [
      { heading: 'Urgent is not the same as important', body: 'Urgent means it has a real deadline soon. Important means it matters to you or someone you care about. Many things feel urgent only because they are loud.' },
      { heading: 'Ask three questions', body: 'What happens if this waits until tomorrow? Who is actually affected? Is the deadline real, or one I set for myself?' },
      { heading: 'Sort, do not judge', body: 'Put each task in one of four groups: do today, schedule, ask someone else, or let go. Letting go is a valid choice.' },
      { heading: 'Protect one block', body: 'Give the truly urgent task one protected block of time, then let yourself stop.' },
    ],
    tryIt: { label: 'Plan a focus block', to: '/tools?tool=focus-block' },
    talkPrompt: 'Everything feels urgent and I can\'t tell what to do first. Can you help me sort it?',
    references: [
      'Covey, S. R. (1989). The 7 Habits of Highly Effective People. Free Press.',
      'Zhu, M., Yang, Y. & Hsee, C. K. (2018). The mere urgency effect. Journal of Consumer Research, 45(3), 673 to 690.',
    ],
  },
  {
    id: 'decision-fatigue',
    category: 'pressure-and-overload',
    subtopic: 'Overwhelm and too much to do',
    title: 'When every decision feels heavy',
    summary: 'Making many choices in a day wears down your ability to make the next one. That is tiredness, not weakness.',
    minutes: 4,
    sections: [
      { heading: 'Why choices tire you', body: 'Each decision uses attention. After many, even small choices like what to eat can feel impossible.' },
      { heading: 'Decide once', body: 'Set simple defaults for repeated choices, such as a usual breakfast or a fixed time for emails, so you are not deciding them again each day.' },
      { heading: 'Good enough is allowed', body: 'For most choices, picking an option that meets your needs is enough. Searching for the perfect one costs more than it gives.' },
      { heading: 'Choose when you are fresher', body: 'Leave bigger decisions for a time when you are rested, if you can.' },
    ],
    tryIt: { label: 'Set a few small goals', to: '/tools?tool=micro-goals' },
    talkPrompt: 'I\'m struggling to make decisions and feel worn out by it. Can we talk it through?',
    references: [
      'Schwartz, B. et al. (2002). Maximizing versus satisficing. Journal of Personality and Social Psychology, 83(5), 1178 to 1197.',
    ],
  },
  {
    id: 'unrealistic-expectations',
    category: 'pressure-and-overload',
    subtopic: 'Expectations and perfectionism',
    title: 'Expecting less of yourself, kindly',
    summary: 'High standards can help, but standards no one could meet only leave you feeling behind.',
    minutes: 4,
    sections: [
      { heading: 'Notice the rule', body: 'Many of us carry silent rules like I must never let anyone down, or I should be able to do it all. Name the rule you are holding yourself to.' },
      { heading: 'Would you ask this of a friend?', body: 'If a friend had your load, what would you think is reasonable for them? Use that as a starting point for yourself.' },
      { heading: 'Rewrite it gently', body: 'Turn the rule into a preference: I would like to do this well, and it is okay if it is not perfect.' },
      { heading: 'All or nothing thinking', body: 'If you cannot do it all, doing some still counts. Ten minutes is not zero.' },
    ],
    tryIt: { label: 'Challenge a thought', to: '/tools?tool=thought-challenge' },
    talkPrompt: 'I think I\'m expecting too much of myself. Can you help me look at it more kindly?',
    references: [
      'Shafran, R., Cooper, Z. & Fairburn, C. G. (2002). Clinical perfectionism: a cognitive behavioural analysis. Behaviour Research and Therapy, 40(7), 773 to 791.',
      'Beck, J. S. (2011). Cognitive Behavior Therapy: Basics and Beyond (2nd ed.). Guilford Press.',
    ],
  },
  {
    id: 'fear-of-failure',
    category: 'pressure-and-overload',
    subtopic: 'Fear of failure and the future',
    title: 'Living with the fear of failing',
    summary: 'Fear of failure often protects something you care about. It can also keep you from trying at all.',
    minutes: 4,
    sections: [
      { heading: 'What the fear is guarding', body: 'Often it is not the task we fear but what failing would mean: being judged, letting people down, or proving a harsh belief about ourselves.' },
      { heading: 'Separate the outcome from you', body: 'Not getting something right is an event. It is not a verdict on who you are.' },
      { heading: 'Plan for the worst, honestly', body: 'Ask what you would actually do if it went wrong. Most people find they could cope more than the fear suggests.' },
      { heading: 'Try something small', body: 'Practise taking small, low-stakes risks so your mind learns that mistakes are survivable.' },
    ],
    tryIt: { label: 'Use the worry tree', to: '/tools?tool=worry-tree' },
    talkPrompt: 'I\'m scared of failing and it\'s holding me back. Can we talk about it?',
    references: [
      'Conroy, D. E. (2001). Progress in the development of a multidimensional measure of fear of failure. Anxiety, Stress and Coping, 14(4), 431 to 452.',
    ],
  },
  {
    id: 'future-anxiety',
    category: 'pressure-and-overload',
    subtopic: 'Fear of failure and the future',
    title: 'Worrying about the future',
    summary: 'Thinking ahead can help. Endless what ifs about a future you cannot control mostly wear you out.',
    minutes: 4,
    sections: [
      { heading: 'Problem or worry?', body: 'Ask whether there is something you can do about this now. If there is, plan one step. If not, it is a worry to set down for now.' },
      { heading: 'Give worry a time', body: 'Set aside fifteen minutes a day for worries. When one appears at other times, note it and save it for then.' },
      { heading: 'Come back to today', body: 'The future is built from ordinary days. Ask what would make today a little steadier.' },
      { heading: 'Wasting your potential', body: 'Fear of wasting potential treats life like a test. Potential is not used up by resting or taking a slower path.' },
    ],
    tryIt: { label: 'Set up worry time', to: '/tools?tool=worry-time' },
    talkPrompt: 'I keep worrying about my future. Can you help me feel steadier about it?',
    references: [
      'Borkovec, T. D. et al. (1983). Stimulus control applications to the treatment of worry. Behaviour Research and Therapy, 21(3), 247 to 251.',
    ],
  },
  {
    id: 'feeling-behind',
    category: 'pressure-and-overload',
    subtopic: 'Comparison and feeling behind',
    title: 'Feeling behind in life',
    summary: 'Feeling behind usually means comparing your life to a timeline that was never really yours.',
    minutes: 4,
    sections: [
      { heading: 'Where the timeline comes from', body: 'Ideas about where you should be by now come from family, culture and other people\'s highlights. They are not rules.' },
      { heading: 'Comparison sees only the outside', body: 'You compare your whole inner life with the parts other people choose to show. That is never a fair match.' },
      { heading: 'Your own direction', body: 'Instead of asking whether you are ahead, ask what matters to you and whether today moved you a little towards it.' },
      { heading: 'Notice how far you have come', body: 'Look back a year or two. What have you learned, survived or changed?' },
    ],
    tryIt: { label: 'Find your values', to: '/tools?tool=values-compass' },
    talkPrompt: 'I feel like I\'m behind everyone else in life. Can we talk about it?',
    references: [
      'Festinger, L. (1954). A theory of social comparison processes. Human Relations, 7(2), 117 to 140.',
      'Hayes, S. C., Strosahl, K. D. & Wilson, K. G. (2012). Acceptance and Commitment Therapy (2nd ed.). Guilford Press.',
    ],
  },
  {
    id: 'rest-without-guilt',
    category: 'pressure-and-overload',
    subtopic: 'Rest, guilt and burnout',
    title: 'Resting without guilt',
    summary: 'Rest is not a reward you have to earn. It is part of what makes everything else possible.',
    minutes: 4,
    sections: [
      { heading: 'Productivity guilt', body: 'If you feel guilty when you stop, you may have learned that your worth depends on what you get done. That belief is common and it can be unlearned.' },
      { heading: 'Rest is maintenance', body: 'Bodies and minds need recovery to function. Rest prevents burnout rather than causing you to fall behind.' },
      { heading: 'Notice the guilt, rest anyway', body: 'You do not have to wait for the guilt to go before you rest. Let it be there and rest anyway.' },
      { heading: 'Different kinds of rest', body: 'Sleep is one kind. Others include quiet, time outside, fun, connection, and a break from screens.' },
    ],
    tryIt: { label: 'Check your energy', to: '/tools?tool=energy-audit' },
    talkPrompt: 'I feel guilty whenever I try to rest. Can you help me with that?',
    references: [
      'Sonnentag, S. & Fritz, C. (2007). The Recovery Experience Questionnaire. Journal of Occupational Health Psychology, 12(3), 204 to 221.',
    ],
  },
  {
    id: 'people-pleasing',
    category: 'pressure-and-overload',
    subtopic: 'Responsibility and people pleasing',
    title: 'People pleasing and saying no',
    summary: 'Wanting others to be happy is kind. Doing it at your own expense, every time, wears you down.',
    minutes: 4,
    sections: [
      { heading: 'Why we people please', body: 'Often it began as a way to stay safe or loved. It made sense then, even if it costs you now.' },
      { heading: 'Small noes', body: 'Start with a low-stakes no or a not right now. Notice that the relationship usually survives.' },
      { heading: 'Pause before yes', body: 'Try saying let me check and get back to you. A short pause gives you room to choose.' },
      { heading: 'Other people\'s feelings', body: 'You can care about how someone feels without being responsible for fixing it.' },
    ],
    tryIt: { label: 'Build a boundary', to: '/tools?tool=boundary-builder' },
    talkPrompt: 'I find it really hard to say no to people. Can we talk about it?',
    references: [
      'Linehan, M. M. (2014). DBT Skills Training Manual (2nd ed.). Guilford Press.',
    ],
  },
  {
    id: 'not-your-responsibility',
    category: 'pressure-and-overload',
    subtopic: 'Responsibility and people pleasing',
    title: 'Putting down what is not yours to carry',
    summary: 'Some of what weighs on you may belong to someone else. Naming it can lighten the load.',
    minutes: 4,
    sections: [
      { heading: 'Too much responsibility', body: 'Some people feel responsible for everyone\'s mood, every outcome, every problem. It is exhausting, and it is not fair to you.' },
      { heading: 'Sort what is yours', body: 'List what you are carrying. For each item ask: is this mine to fix, mine to support, or not mine at all?' },
      { heading: 'Support without rescuing', body: 'You can be there for someone without taking over their problem.' },
      { heading: 'Let one thing go', body: 'Choose one thing that is not yours and practise putting it down, even if it feels uncomfortable at first.' },
    ],
    tryIt: { label: 'Write a boundary', to: '/tools?tool=boundary-builder' },
    talkPrompt: 'I feel responsible for too many things and people. Can you help me sort out what\'s mine?',
    references: [
      'Linehan, M. M. (2014). DBT Skills Training Manual (2nd ed.). Guilford Press.',
    ],
  },
  {
    id: 'feeling-stuck',
    category: 'pressure-and-overload',
    subtopic: 'Motivation and feeling stuck',
    title: 'When you feel stuck and unmotivated',
    summary: 'Waiting to feel motivated often means waiting a long time. Small actions tend to bring motivation, not the other way round.',
    minutes: 4,
    sections: [
      { heading: 'Motivation follows action', body: 'Low motivation is common when you are tired, low or overwhelmed. Doing something small often comes first, and the feeling follows.' },
      { heading: 'Shrink the start', body: 'Pick a step that takes two minutes. Open the document. Put on your shoes.' },
      { heading: 'Track what helps', body: 'Notice which small activities lift your mood or energy, even slightly, and do more of those.' },
      { heading: 'Stuck is not forever', body: 'Feeling stuck describes a moment, not your whole life.' },
    ],
    tryIt: { label: 'Log what you do and how it feels', to: '/tools?tool=behaviour-log' },
    talkPrompt: 'I feel stuck and can\'t get myself going. Can we talk about it?',
    references: [
      'Martell, C. R., Dimidjian, S. & Herman-Dunn, R. (2010). Behavioral Activation for Depression. Guilford Press.',
    ],
  },
  {
    id: 'pressure-to-succeed',
    category: 'pressure-and-overload',
    subtopic: 'The inner critic',
    title: 'Pressure to succeed and the inner critic',
    summary: 'A harsh inner voice can feel like what keeps you going. More often it makes things heavier.',
    minutes: 4,
    sections: [
      { heading: 'Where the pressure comes from', body: 'Pressure to succeed can come from family, school, work, money or your own hopes. Name where yours comes from.' },
      { heading: 'Hear the critic', body: 'Notice the words your inner critic uses. Would you speak to someone you love like that?' },
      { heading: 'A kinder coach', body: 'Try answering with the voice of a fair coach: what went well, what to try next, and that you are doing your best.' },
      { heading: 'Success, your way', body: 'Ask what success would mean if no one else were watching.' },
    ],
    tryIt: { label: 'Talk back to the inner critic', to: '/tools?tool=belief-examination' },
    talkPrompt: 'I feel a lot of pressure to succeed and I\'m really hard on myself. Can we talk?',
    references: [
      'Gilbert, P. (2009). The Compassionate Mind. Constable.',
      'Neff, K. D. (2003). Self-compassion. Self and Identity, 2(2), 85 to 101.',
    ],
  },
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
    alsoIn: [{ category: 'pressure-and-overload', subtopic: 'Rest, guilt and burnout' }],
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
    id: 'racing-mind-at-night',
    category: 'sleep',
    title: 'When your mind races at night',
    summary: 'Why thoughts get louder in the dark, and simple ways to quiet them.',
    minutes: 4,
    sections: [
      { heading: 'Why night feels louder', body: 'With fewer distractions and a tired brain, worries feel bigger and harder to put down. That does not mean they are more true.' },
      { heading: 'Park it earlier', body: 'Ten minutes in the early evening writing what is on your mind, and one next step for each, gives the brain less to rehearse at bedtime.' },
      { heading: 'Make the mind boring', body: 'Picturing calm, neutral scenes or slowly naming objects in a category can replace worry with something the mind finds easy to let go of.' },
      { heading: 'Breathe longer out', body: 'A longer out-breath than in-breath helps the body settle. Try in for four, out for six, for a few minutes.' },
    ],
    tryIt: { label: 'Open worry time', to: '/tools?tool=worry-time' },
    references: [
      'Harvey, A. G. & Payne, S. (2002). The management of unwanted pre-sleep thoughts in insomnia. Behaviour Research and Therapy, 40(3), 267 to 277.',
      'Digdon, N. & Koble, A. (2011). Effects of constructive worry, imagery distraction, and gratitude interventions on sleep quality. Applied Psychology: Health and Well-Being, 3(2), 193 to 206.',
    ],
  },
  {
    id: 'after-a-bad-night',
    category: 'sleep',
    title: 'Getting through the day after a bad night',
    summary: 'How to look after yourself without making the next night harder.',
    minutes: 3,
    sections: [
      { heading: 'Keep your wake time', body: 'Getting up at your usual time protects tonight\'s sleep, even though a lie-in feels tempting.' },
      { heading: 'Get daylight early', body: 'Time outside in the morning helps reset your body clock and lifts alertness.' },
      { heading: 'Nap with care', body: 'If you need a nap, keep it under twenty minutes and before mid-afternoon.' },
      { heading: 'Go easy on yourself', body: 'Tired days feel harder emotionally. Lower the bar for what counts as enough today.' },
    ],
    references: [
      'Morin, C. M. et al. (2006). Psychological and behavioral treatment of insomnia: update of the recent evidence. Sleep, 29(11), 1398 to 1414.',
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
  {
    id: 'attachment-relationships',
    category: 'relationships',
    title: 'How early bonds shape adult relationships',
    summary: 'Attachment styles, where they come from, and how to recognise your own pattern.',
    minutes: 6,
    sections: [
      { heading: 'Where attachment comes from', body: 'As infants, we learn whether the people around us are reliably available. That early experience builds a template, called an attachment style, for what to expect from closeness as adults. It is a pattern, not a diagnosis, and it can shift with new relationships and reflection.' },
      { heading: 'The four broad patterns', body: 'Secure: comfortable with closeness and with being alone. Anxious: craves closeness but worries about rejection or abandonment. Avoidant: values independence and can feel crowded by closeness. Disorganised: wants closeness but also fears it, often after inconsistent or frightening early care.' },
      { heading: 'Patterns are not a life sentence', body: 'Attachment research describes these as tendencies, not fixed traits. A steady relationship, therapy, or simply noticing your own pattern in the moment can move it towards security over time.' },
      { heading: 'Noticing your pattern in real time', body: 'Ask what you tend to do when a relationship feels uncertain: reach out more, pull away, or feel both at once. Naming the pattern, without judging it, is usually the first step to responding differently.' },
    ],
    tryIt: { label: 'Explore your attachment style', to: '/tools?tool=attachment-styles' },
    references: [
      'Bowlby, J. (1969). Attachment and Loss, Vol. 1: Attachment. Hogarth Press.',
      'Ainsworth, M. D. S. et al. (1978). Patterns of Attachment. Lawrence Erlbaum.',
      'Mikulincer, M. & Shaver, P. R. (2007). Attachment in Adulthood: Structure, Dynamics, and Change. Guilford Press.',
    ],
  },
  {
    id: 'self-esteem-evidence',
    category: 'self-esteem',
    title: 'Building self-esteem on evidence, not affirmations',
    summary: 'Why repeating positive statements rarely works, and what actually moves self-esteem.',
    minutes: 5,
    sections: [
      { heading: 'Why affirmations often fall flat', body: 'Telling yourself "I am worthy" when you do not believe it can make the gap between the statement and how you feel more obvious, not less. Self-esteem research finds this approach is weakest for the people who need it most.' },
      { heading: 'Self-esteem as a running total', body: 'Self-esteem tends to track what you have actually done and how you have actually treated others and yourself, more than what you say to yourself. It behaves like a running total built from real evidence, not a switch you can flip with words alone.' },
      { heading: 'The trap of fragile high self-esteem', body: 'Self-esteem that depends on constantly proving yourself, such as through appearance, approval or performance, tends to be unstable and can fuel anxiety when those props wobble. Steadier self-esteem comes from a broader sense of self, not any single area.' },
      { heading: 'Building it with small evidence', body: 'Keep a short record of things you handled reasonably well, however small, and times you acted in line with your own values. Over weeks this becomes real evidence to draw on, which outlasts any single pep talk.' },
    ],
    tryIt: { label: 'Open the Values Compass', to: '/tools?tool=values-compass' },
    references: [
      'Crocker, J. & Park, L. E. (2004). The costly pursuit of self-esteem. Psychological Bulletin, 130(3), 392 to 414.',
      'Baumeister, R. F. et al. (2003). Does high self-esteem cause better performance, interpersonal success, happiness, or healthier lifestyles? Psychological Science in the Public Interest, 4(1), 1 to 44.',
      'Mruk, C. J. (2013). Self-Esteem and Positive Psychology (4th ed.). Springer.',
    ],
  },
  {
    id: 'healthy-boundaries',
    category: 'boundaries',
    title: 'Boundaries without the guilt',
    summary: 'What a boundary actually is, why saying it feels so hard, and a simple way to say it.',
    minutes: 5,
    sections: [
      { heading: 'What a boundary actually is', body: 'A boundary is a limit on what you will do or accept, not a demand about what someone else must do. "I will not discuss this after 9pm" is a boundary. "You have to stop texting me" is a request, which is a different, and harder to guarantee, thing.' },
      { heading: 'Why it feels so uncomfortable', body: 'Stating a limit often triggers a fear of conflict, of being seen as selfish, or of losing the relationship. That discomfort is a normal, learnable response to render, not a sign you are doing something wrong.' },
      { heading: 'A simple structure for saying it', body: 'Describe the situation factually. Express how it affects you. Assert the specific limit. Reinforce why it matters to the relationship, not just to you. Keeping it brief and unapologetic makes it easier to hold.' },
      { heading: 'Expect some pushback', body: 'People used to a boundary not existing often test it at first. Repeating the same limit calmly, without a longer explanation each time, tends to work better than justifying it further.' },
    ],
    tryIt: { label: 'Open the Boundary Builder', to: '/tools?tool=boundary-builder' },
    references: [
      'Linehan, M. M. (2014). DBT Skills Training Manual (2nd ed.). Guilford Press.',
      'Speed, B. C., Goldstein, B. L. & Goldfried, M. R. (2018). Assertiveness training: a forgotten evidence-based treatment. Clinical Psychology: Science and Practice, 25(1), e12216.',
    ],
  },
  {
    id: 'grief-process',
    category: 'grief',
    title: 'Grief does not move in a straight line',
    summary: 'Why the "five stages" idea is misleading, and what grief research actually shows.',
    minutes: 6,
    sections: [
      { heading: 'The five stages were never a map', body: 'The well-known stages of grief were originally described in terminally ill patients coming to terms with their own death, not in bereaved people generally, and their author never meant them as a fixed sequence everyone must pass through in order.' },
      { heading: 'Moving back and forth, not through', body: 'Grief research describes people moving back and forth between confronting the loss and taking a break from it, sometimes within the same hour. Both are part of coping, not a sign that one is healthier than the other.' },
      { heading: 'Staying connected rather than letting go', body: 'Rather than needing to "move on," many people adapt by keeping an ongoing bond with who or what they lost, through memory, ritual or continued values. This is now understood as a normal and often helpful part of adjusting, not unfinished grief.' },
      { heading: 'When to seek extra support', body: 'Most people adapt gradually without it stopping their life. If grief feels frozen for a long period, or daily functioning stays severely disrupted months on, that is worth bringing to a professional, not something to push through alone.' },
    ],
    tryIt: { label: 'Open the Grieving moment', to: '/moments/grief' },
    references: [
      'Stroebe, M. & Schut, H. (1999). The dual process model of coping with bereavement: rationale and description. Death Studies, 23(3), 197 to 224.',
      'Klass, D., Silverman, P. R. & Nickman, S. L. (eds.) (1996). Continuing Bonds: New Understandings of Grief. Taylor & Francis.',
      'Bonanno, G. A. (2009). The Other Side of Sadness: What the New Science of Bereavement Tells Us About Life After Loss. Basic Books.',
    ],
  },
  {
    id: 'habits-that-stick',
    category: 'healthy-habits',
    title: 'Habits that actually stick',
    summary: 'Why habits take longer than you think, and the small design choices that make them last.',
    minutes: 5,
    sections: [
      { heading: 'Forget the 21-day myth', body: 'The oft-quoted "21 days to a habit" is not well supported. A real study tracking daily habits found the average time for a new behaviour to become automatic was closer to two to three months, and it varied widely by person and habit.' },
      { heading: 'Attach it to something already automatic', body: 'A new habit sticks faster when it rides on an existing routine, such as "after I pour my morning coffee" rather than a vague intention to do it "sometime today." The existing routine becomes the cue.' },
      { heading: 'Decide the if-then in advance', body: 'Written as "If it is 7pm, then I will lay out tomorrow\'s gym clothes," this kind of specific plan, known as an implementation intention, reliably outperforms a general goal like "exercise more" across dozens of studies.' },
      { heading: 'Expect it to feel fragile at first', body: 'Early repetitions feel effortful because the automatic pathway has not formed yet. Missing a day occasionally does not meaningfully slow the process, provided you pick it back up rather than treating the slip as failure.' },
    ],
    tryIt: { label: 'Open the Habit Tracker', to: '/tools?tool=habit-tracker' },
    references: [
      'Lally, P. et al. (2010). How are habits formed: modelling habit formation in the real world. European Journal of Social Psychology, 40(6), 998 to 1009.',
      'Gollwitzer, P. M. (1999). Implementation intentions: strong effects of simple plans. American Psychologist, 54(7), 493 to 503.',
      'Gardner, B. (2015). A review and analysis of the use of "habit" in understanding, predicting and influencing health-related behaviour. Health Psychology Review, 9(3), 277 to 295.',
    ],
  },
  {
    id: 'trauma-informed-support',
    category: 'trauma-informed',
    title: 'What trauma-informed support actually means',
    summary: 'Why safety and choice come first, and how the body can carry old threat long after the danger has passed.',
    minutes: 6,
    sections: [
      { heading: "What 'trauma-informed' means", body: 'A trauma-informed approach starts from the idea that a strong reaction today can be a sensible response to something threatening that happened before, not a sign of being broken. It does not require retelling what happened. The widely used framework names safety, trustworthiness, choice, collaboration and cultural respect as what helps, regardless of the details of any one story.' },
      { heading: 'The body keeps its own record', body: 'Threat responses are held partly as a body memory, not only as a narrative you can recall on demand. A racing heart, a frozen feeling or sudden anger can be triggered by something that resembles an old threat, even when nothing dangerous is actually happening now. This is a nervous system doing its job a little too well, not a character flaw.' },
      { heading: 'Grounding comes before the story', body: 'Trauma-informed practice generally works from the body and the present moment inward, rather than starting by reliving what happened. Building a felt sense of safety right now, through breath, orientation to the room or a steady presence, tends to come first; making sense of the past is paced to what a person can tolerate, never forced.' },
      { heading: 'What this means day to day', body: 'Small amounts of choice and control, over pace, over what is discussed and when, over who is in the room, matter more than they might seem to. A simple, personal "safe place" you can return to in your mind, built in a calm moment, gives you somewhere to go before a wave of reaction takes over.' },
    ],
    tryIt: { label: 'Build your safe place', to: '/tools?tool=safe-place' },
    references: [
      "Substance Abuse and Mental Health Services Administration (2014). SAMHSA's Concept of Trauma and Guidance for a Trauma-Informed Approach. HHS Publication No. (SMA) 14-4884.",
      'van der Kolk, B. A. (2014). The Body Keeps the Score: Brain, Mind, and Body in the Healing of Trauma. Viking.',
      'Porges, S. W. (2011). The Polyvagal Theory: Neurophysiological Foundations of Emotions, Attachment, Communication, and Self-regulation. W. W. Norton.',
    ],
  },
  {
    id: 'loneliness-connection',
    category: 'loneliness',
    title: 'Loneliness is a signal, not a flaw',
    summary: 'What loneliness is actually telling you, and why small, low-pressure contact tends to ease it faster than big plans.',
    minutes: 5,
    sections: [
      { heading: 'An old alarm, not a character flaw', body: 'Loneliness research describes it as a biological signal, closer to hunger or thirst than to a personality trait: a gap between the connection you have and the connection you want. It evolved to push social animals back towards the group, which is why it can feel so urgent even when nothing is wrong with you.' },
      { heading: 'Alone is not the same as lonely', body: 'How connected someone feels tracks the quality of their contact far more closely than the number of people around them. Someone in a crowd can feel deeply lonely, while a single reliable relationship can be enough to feel supported. The goal is not a full social calendar, just a few contacts that feel real.' },
      { heading: 'The withdrawal trap', body: 'Prolonged loneliness tends to raise alertness to social threat: people start reading neutral faces and comments as more negative than they are. That guardedness is protective in the short term, but it can come across as distant, which makes the next interaction feel less warm, and the loneliness continues.' },
      { heading: 'Small, repeated, low-stakes contact', body: 'Familiarity tends to build through showing up in the same low-pressure place again and again, such as the same class or the same regular spot, more than through one big effort to make a new best friend. A short, genuine exchange, even just being noticed again, counts as real progress.' },
    ],
    tryIt: { label: 'Open the Social Confidence Tracker', to: '/tools?tool=social-confidence' },
    references: [
      'Cacioppo, J. T. & Patrick, W. (2008). Loneliness: Human Nature and the Need for Social Connection. W. W. Norton.',
      'Hawkley, L. C. & Cacioppo, J. T. (2010). Loneliness matters: a theoretical and empirical review of consequences and mechanisms. Annals of Behavioral Medicine, 40(2), 218 to 227.',
      'Holt-Lunstad, J., Smith, T. B., Baker, M., Harris, T. & Stephenson, D. (2015). Loneliness and social isolation as risk factors for mortality: a meta-analytic review. Perspectives on Psychological Science, 10(2), 227 to 237.',
    ],
  },
  {
    id: 'life-transitions',
    category: 'life-transitions',
    title: "Why transitions feel destabilising even when they're good",
    summary: 'What is actually happening during a big change, and why the messy middle is not a sign something has gone wrong.',
    minutes: 5,
    sections: [
      { heading: 'Change ends something before it begins something', body: 'A well-known model of transitions describes every change, wanted or not, as starting with an ending: the old routine, role or identity has to loosen before a new one can take hold. This is why even a change you chose, a new job, a move, a relationship starting or ending, can carry a real sense of loss alongside anything good about it.' },
      { heading: 'The neutral zone', body: 'Between the old and the new sits what is sometimes called the neutral zone: a stretch where the old way does not quite work any more and the new way does not feel solid yet. Feeling unmoored, unproductive or unlike yourself here is a normal part of reorientation, not evidence that the change was a mistake.' },
      { heading: 'Readiness moves, it does not just arrive', body: 'Research on how people actually change describes readiness as something that fluctuates rather than a single switch flipped once. Going back to an earlier stage, feeling ready one day and unsure the next, is a typical part of the process, not a failure to commit.' },
      { heading: 'Anchor what stays the same', body: 'During a big change, keeping one or two small routines fixed, a regular meal time, a short walk, a weekly call, gives you something steady to stand on while everything else resettles. Naming where you are in the process can also make the disorientation feel more like a stage to move through than a problem to fix.' },
    ],
    tryIt: { label: 'Open the Change Readiness worksheet', to: '/tools?tool=change-readiness' },
    references: [
      "Bridges, W. (2004). Transitions: Making Sense of Life's Changes (2nd ed.). Da Capo Press.",
      'Prochaska, J. O. & DiClemente, C. C. (1983). Stages and processes of self-change of smoking: toward an integrative model of change. Journal of Consulting and Clinical Psychology, 51(3), 390 to 395.',
      'Schlossberg, N. K. (1981). A model for analyzing human adaptation to transition. The Counseling Psychologist, 9(2), 2 to 18.',
    ],
  },
  {
    id: 'anger-secondary-emotion',
    category: 'emotions',
    title: 'Anger as a secondary emotion',
    summary: 'Why anger so often sits on top of hurt, fear or exhaustion, and what changes when you look underneath it.',
    minutes: 5,
    sections: [
      { heading: 'What anger is usually protecting', body: 'Anger tends to arrive fast and loud, which makes it easy to treat as the whole story. Appraisal research describes it as a response to a perceived wrong or a blocked goal, often standing in front of something more vulnerable, such as hurt, fear, shame or exhaustion, that is harder to feel or to show.' },
      { heading: 'The body gets there before you do', body: 'Anger shares the same fast physiology as the threat response: heart rate and blood pressure rise, muscles tense, thinking narrows to the immediate problem. That is useful for acting quickly, but it also means anger can be in full swing before you have had a chance to notice what triggered it.' },
      { heading: 'Finding what is underneath', body: 'A useful question in the moment, or shortly after, is: "If I were not angry right now, what else would I be feeling?" Underneath irritation at being interrupted might be a fear of not being taken seriously. Underneath anger at a friend might be hurt that they forgot something that mattered to you.' },
      { heading: 'Anger is still a real signal', body: 'None of this means anger is wrong or should be talked out of existing. It often marks a boundary that has been crossed or a need that is not being met. The aim is not to suppress it, but to pause between feeling it and acting on it, long enough to respond to what is actually going on rather than to the loudest part of it.' },
    ],
    tryIt: { label: 'Try the Opposite Action planner', to: '/tools?tool=opposite-action' },
    references: [
      'Lazarus, R. S. (1991). Emotion and Adaptation. Oxford University Press.',
      'Novaco, R. W. (1976). The functions and regulation of the emotion of anger. American Journal of Psychiatry, 133(10), 1124 to 1128.',
      'Lerner, H. G. (1985). The Dance of Anger: A Woman\'s Guide to Changing the Patterns of Intimate Relationships. Harper & Row.',
    ],
  },
  {
    id: 'breakup-or-divorce',
    category: 'relationships',
    subtopic: 'Breakups and endings',
    title: 'After a breakup or divorce',
    summary: 'Why the end of a relationship can feel like grief, relief and a loss of self all at once, and what tends to actually help.',
    minutes: 6,
    sections: [
      { heading: 'More than one loss at once', body: 'A breakup or divorce is rarely just the loss of a person. It is often also the loss of an imagined future, daily routines, shared friends, and a role, "someone\'s partner", that had quietly become part of how you saw yourself. Feeling the size of this, even for a relationship you are relieved to leave, is common, not a sign you are overreacting.' },
      { heading: 'Why it can feel like grief, even when it is a relief', body: 'Studies of couples separating, including in low-stakes moments like an airport goodbye, find the same attachment-related distress researchers see in other kinds of loss: protest, searching, a pull back towards the person even when the relationship was not working. Relief and grief showing up together is a known pattern, not a contradiction.' },
      { heading: 'Rebuilding a sense of self, on purpose', body: 'Research on self-concept after a breakup finds that people often describe themselves in fewer, less clear terms right afterwards, something researchers call a loss of self-concept clarity. Deliberately reconnecting with interests, friendships and routines that predate the relationship, rather than waiting to "feel like yourself" first, is one of the more consistent ways people rebuild that clarity.' },
      { heading: 'A timeline that is not a straight line', body: 'Tracking people\'s mood after a breakup over weeks and months shows real ups and downs rather than a steady climb back to normal. A hard day two months in does not mean you have gone backwards. It is part of how adjustment to this kind of loss normally looks.' },
    ],
    tryIt: { label: 'Try the Self-soothing kit', to: '/tools?tool=self-soothing' },
    references: [
      'Fraley, R. C. & Shaver, P. R. (1998). Airport separations: a naturalistic study of adult attachment dynamics in separating couples. Journal of Personality and Social Psychology, 75(5), 1198 to 1212.',
      'Slotter, E. B., Gardner, W. L. & Finkel, E. J. (2010). Who am I without you? The influence of romantic breakup on the self-concept. Personality and Social Psychology Bulletin, 36(2), 147 to 160.',
      'Sbarra, D. A. & Emery, R. E. (2005). The emotional sequelae of nonmarital relationship dissolution: analysis of change and intraindividual variability over time. Personal Relationships, 12(2), 213 to 232.',
    ],
  },
  {
    id: 'trust-after-being-let-down',
    category: 'relationships',
    title: 'Trust after being let down',
    summary: 'Why one broken trust can make everyone feel riskier, and how trust tends to actually get rebuilt.',
    minutes: 5,
    sections: [
      { heading: 'Trust is a bet, not just a feeling', body: 'Researchers who study trust across different fields converge on a similar definition: a willingness to be vulnerable to someone else\'s actions, based on a positive expectation of them. Being let down does not just hurt in the moment, it updates that expectation, which is exactly why it can make trusting the next person feel riskier too.' },
      { heading: 'Why it generalises further than it should', body: 'One person\'s broken trust can quietly turn into a wider belief, "people always let you down", that then gets applied to people who have not actually done anything to deserve it. It can help to separate what actually happened from the broader story you are now telling yourself about everyone, not just the one person involved.' },
      { heading: 'Trust rebuilds in small, testable pieces', body: 'Research on repairing trust, including after a specific violation, finds that it is rebuilt gradually, through small, consistent actions that match what someone says, rather than restored all at once by an apology or a promise. The same applies to trusting new people: small, low-stakes tests tend to work better than deciding to trust fully right away.' },
      { heading: 'Staying open without ignoring the evidence', body: 'Healthy caution after being let down is different from deciding, in advance, that everyone will do the same thing. The aim is to keep noticing actual evidence as it comes in, good and bad, rather than either assuming the worst every time or forcing yourself back to full trust before it is earned.' },
    ],
    tryIt: { label: 'Open Rejection reframe', to: '/tools?tool=rejection-reframe' },
    references: [
      'Rousseau, D. M., Sitkin, S. B., Burt, R. S. & Camerer, C. (1998). Not so different after all: a cross-discipline view of trust. Academy of Management Review, 23(3), 393 to 404.',
      'Lewicki, R. J. & Bunker, B. B. (1996). Developing and maintaining trust in work relationships. In Kramer, R. M. & Tyler, T. R. (eds.), Trust in Organizations. Sage.',
      'Simpson, J. A. (2007). Psychological foundations of trust. Current Directions in Psychological Science, 16(5), 264 to 268.',
    ],
  },
  {
    id: 'coping-with-a-new-diagnosis',
    category: 'life-transitions',
    title: 'Coping with a new diagnosis',
    summary: 'What tends to happen psychologically right after a diagnosis, yours or someone you love\'s, and how to get steady enough for the next step.',
    minutes: 6,
    sections: [
      { heading: 'Why the news can feel unreal at first', body: 'A sense of shock, numbness or disbelief right after a diagnosis is a well-documented early response to a sudden, threatening piece of information, not a sign of denial or of not caring enough. Classic research on adjusting to threatening events describes this early period as the mind giving itself time before it can absorb the full weight of what it has just heard.' },
      { heading: 'A diagnosis is information, not a verdict on your whole life', body: 'Sociological research on chronic illness describes a diagnosis as a "biographical disruption": something that interrupts the story you were telling about your life, without necessarily rewriting all of it. It is common, and understandable, for a diagnosis to feel like it has taken over your identity at first. For most conditions, most of who you are stays exactly who you were.' },
      { heading: 'Living with uncertainty is its own skill', body: 'Research on coping with illness finds that not knowing what happens next is often harder to carry than any single piece of bad news. That discomfort is a normal response to genuine uncertainty, not evidence that you are coping badly, and it tends to ease as you gather real information and find small routines that feel steady regardless of what the next test or appointment brings.' },
      { heading: 'Letting the practical and the emotional move at different speeds', body: 'Some people want the facts and the next steps before they can feel anything. Others need to feel the news first and cannot take in logistics yet. Neither order is required or wrong, for your own diagnosis or for a loved one\'s, and it is fine for support, practical or emotional, to arrive in stages rather than all at once.' },
    ],
    tryIt: { label: 'Understand the stress response', to: '/tools?tool=stress-response' },
    references: [
      'Taylor, S. E. (1983). Adjustment to threatening events: a theory of cognitive adaptation. American Psychologist, 38(11), 1161 to 1173.',
      'Bury, M. (1982). Chronic illness as biographical disruption. Sociology of Health & Illness, 4(2), 167 to 182.',
      'Mishel, M. H. (1988). Uncertainty in illness. Image: The Journal of Nursing Scholarship, 20(4), 225 to 232.',
    ],
  },
  {
    id: 'financial-stress',
    category: 'work-and-money',
    title: 'The weight of financial stress',
    summary: 'Why money worry is exhausting rather than just worrying, and small, practical ways to loosen its grip. Not financial advice.',
    minutes: 5,
    sections: [
      { heading: 'Why it drains more than it should', body: 'Experimental research on financial scarcity finds that money worry uses up the same limited mental bandwidth needed for planning, patience and problem-solving elsewhere in life. That is why financial stress can leave you short-tempered or forgetful about things that have nothing to do with money, not just anxious about bills.' },
      { heading: 'The avoidance trap', body: 'Leaving a statement unopened or a number unchecked brings short-term relief, which is exactly what keeps the avoidance going, while the underlying worry keeps circling in the background and often grows. This is the same avoidance-anxiety loop seen in other kinds of worry: avoiding the trigger relieves anxiety briefly and reinforces avoiding it next time too.' },
      { heading: 'Separating the facts from the catastrophe', body: 'Financial psychology research describes "money scripts", largely unexamined beliefs about money picked up early in life, that can turn an ordinary setback into a catastrophic story about your worth or your future. Writing down the actual number, separately from the worst-case story your mind is telling about it, is a specific version of the thinking-trap work described elsewhere in this Library.' },
      { heading: 'One small, concrete step', body: 'Facing a vague mountain of "my finances" is overwhelming by design. A single, specific action, such as opening one account, naming one number, or making one phone call, is both more doable and more informative than the mountain, and tends to lower the dread around the whole area faster than thinking about it more.' },
    ],
    tryIt: { label: 'Try Getting unstuck', to: '/tools?tool=task-deescalator' },
    references: [
      'Mani, A., Mullainathan, S., Shafir, E. & Zhao, J. (2013). Poverty impedes cognitive function. Science, 341(6149), 976 to 980.',
      'Klontz, B., Britt, S. L., Mentzer, J. & Klontz, T. (2011). Money beliefs and financial behaviors: development of the Klontz Money Script Inventory. Journal of Financial Therapy, 2(1), 1 to 22.',
      'Barlow, D. H. (2002). Anxiety and Its Disorders: The Nature and Treatment of Anxiety and Panic (2nd ed.). Guilford Press.',
    ],
  },
  {
    id: 'parenting-when-stretched-thin',
    category: 'parenting',
    title: "Parenting when you're already stretched thin",
    summary: 'Why ordinary parenting exhaustion is not the same as failing, and what helps when there is nothing left over for yourself.',
    minutes: 6,
    sections: [
      { heading: 'Depleted, not failing', body: 'Parental burnout is now studied as its own distinct state, separate from general work burnout: exhaustion specific to the parenting role, a sense of being a shadow of the parent you want to be, and emotional distance from your own children that you would never have chosen. Recognising it as a measurable, common state, not a personal failing, is often the first relief.' },
      { heading: 'Co-parenting conflict adds its own weight', body: 'Research on co-parenting after separation finds that ongoing friction with an ex-partner, over decisions, schedules or money, is a distinct source of strain on top of parenting itself, not just an extension of it. Naming that the conflict is its own load can make it easier to seek support for that specifically, rather than folding it into "I\'m just bad at parenting."' },
      { heading: '"Failing" is often just exhausted, not actually failing', body: 'A widely used idea in parenting psychology, the "good enough" parent, describes a bar that is realistic and protective rather than a consolation prize: children do not need constant attunement, they need enough of it, enough of the time. The gap you feel between your standards and your energy on a hard day is usually a capacity problem, not evidence you are getting it wrong.' },
      { heading: 'Protecting a sliver of time for yourself', body: 'Studies of parental burnout consistently find that having some time, however small, that belongs to you and not to caregiving, is one of the strongest protective factors against it. This is not indulgence competing with your children\'s needs. A less depleted parent has more, not less, to give.' },
    ],
    tryIt: { label: 'Open Communication scripts', to: '/tools?tool=communication-templates' },
    references: [
      'Roskam, I., Raes, M.-E. & Mikolajczak, M. (2017). Exhausted parents: development and preliminary validation of the Parental Burnout Inventory. Frontiers in Psychology, 8, 163.',
      'Markham, M. S. & Coleman, M. (2012). The good, the bad, and the ugly: divorced mothers\' experiences of co-parenting. Family Relations, 61(4), 586 to 600.',
      'Winnicott, D. W. (1953). Transitional objects and transitional phenomena. International Journal of Psychoanalysis, 34, 89 to 97.',
    ],
  },
  {
    id: 'carrying-something-unsaid',
    category: 'self-compassion',
    title: "Carrying something you haven't told anyone",
    summary: 'Why keeping something to yourself can be a reasonable way to cope, and why shame, not the secret itself, usually does the damage.',
    minutes: 5,
    sections: [
      { heading: 'Keeping something private is often protective, not a problem', body: 'Research on secrecy finds that most people are holding at least one thing they have not told anyone, and that choosing not to disclose something is frequently a sensible, protective choice, not avoidance or dishonesty. Needing to keep something to yourself for now does not mean something is wrong with you.' },
      { heading: 'What actually wears on you is the thinking, not the hiding', body: 'That same research finds the cost of a secret comes mainly from how often your mind wanders back to it, turning it over, rather than from the moments you actively conceal it from someone. This matters: the goal is not to get better at hiding something, it is to have somewhere to put the thinking down, even briefly.' },
      { heading: 'Shame thrives on feeling like the only one', body: 'Shame research describes a specific mechanism: shame convinces you that what you are carrying is uniquely disqualifying, which is exactly what keeps it unspoken. Most things people are most ashamed of are, in fact, extremely common. Remembering that others carry something similar, even if you never find out whose, can loosen shame\'s grip a little without requiring you to tell anyone anything.' },
      { heading: 'You decide if, when and who', body: 'None of this means a secret needs to be disclosed to be "resolved." Some things are reasonable to keep private indefinitely. If and when you do want to share something, choosing one trusted person, or a therapist, and going at your own pace, tends to go better than deciding you suddenly owe anyone the whole story at once.' },
    ],
    references: [
      'Slepian, M. L., Chun, J. S. & Mason, M. F. (2017). The experience of secrecy. Journal of Personality and Social Psychology, 113(1), 1 to 33.',
      'Brown, B. (2006). Shame resilience theory: a grounded theory study on women and shame. Families in Society, 87(1), 43 to 52.',
      'Neff, K. D. (2003). Self-compassion: an alternative conceptualization of a healthy attitude toward oneself. Self and Identity, 2(2), 85 to 101.',
    ],
  },
  {
    id: 'who-am-i-right-now',
    category: 'identity-and-meaning',
    title: 'Who am I right now',
    summary: 'Why identity can feel unsteady during change, and a gentler way to sit with the question than demanding a finished answer.',
    minutes: 5,
    sections: [
      { heading: 'Identity is not one fixed thing', body: 'Research on self-concept finds that people who see themselves in several distinct ways, not just through one role or relationship, tend to be more resilient when any single part of their life is shaken. If a job, a relationship or a role you relied on has changed, it is the structure of relying on one thing, not something wrong with you, that makes the ground feel unsteady.' },
      { heading: 'Why it feels loudest during change', body: 'Identity questions tend to surface most during exactly the kind of change this Library also covers elsewhere: a big transition, a loss, a new diagnosis, becoming a parent. Long-standing psychological theory treats identity as something reworked across a whole life, in response to exactly these moments, not something you were supposed to have finished deciding by now.' },
      { heading: 'Values travel better than roles', body: 'A job title, a relationship status, or a role like parent or carer can change or end. The qualities you want to bring to whatever you do, such as honesty, curiosity or care for people, tend to travel with you through a change far more reliably than any one role does, and can offer something steadier to stand on while the rest resettles.' },
      { heading: 'Explore rather than demand an answer', body: 'Research on how people actually build a sense of identity describes it as an ongoing, revisable story rather than a single correct answer to find. Treating "who am I right now" as a question to stay curious about, trying a small new interest, noticing what still fits and what does not, tends to go further than waiting for a finished answer before you feel allowed to move forward.' },
    ],
    tryIt: { label: 'Open the Joy menu', to: '/tools?tool=joy-menu' },
    references: [
      'Linville, P. W. (1987). Self-complexity as a cognitive buffer against stress-related illness and depression. Journal of Personality and Social Psychology, 52(4), 663 to 676.',
      'Erikson, E. H. (1968). Identity: Youth and Crisis. W. W. Norton.',
      'McAdams, D. P. (2001). The psychology of life stories. Review of General Psychology, 5(2), 100 to 122.',
    ],
  },
  {
    id: 'panic-attacks',
    category: 'anxiety',
    title: 'What a panic attack is, and how it ends',
    summary: 'Why panic feels so frightening, why it always passes, and what to do while it is happening.',
    minutes: 5,
    sections: [
      { heading: 'A false alarm at full volume', body: 'A panic attack is a sudden surge of the body\'s alarm response: pounding heart, breathlessness, dizziness, tingling, and a strong sense that something terrible is happening. It usually peaks within about ten minutes and then fades, even if you do nothing.' },
      { heading: 'The fear of the fear', body: 'Panic often keeps going because the body sensations are read as danger, such as "I am having a heart attack" or "I am losing control". That fear adds more adrenaline, which makes the sensations stronger. Psychologists call this the panic cycle.' },
      { heading: 'What helps in the moment', body: 'Slow your out-breath so it is longer than your in-breath. Name what is happening: "This is panic. It is uncomfortable, and it will pass." Let the sensations rise and fall instead of fighting them, and stay where you are if it is safe to do so.' },
      { heading: 'When to get checked', body: 'If you have chest pain, pressure, fainting or breathing that does not settle, or if this is the first time this has happened, contact a doctor or emergency services. Panic is common and treatable, and CBT for panic has strong evidence.' },
    ],
    tryIt: { label: 'Open the panicky moment', to: '/moments/panicky' },
    references: [
      'Clark, D. M. (1986). A cognitive approach to panic. Behaviour Research and Therapy, 24(4), 461 to 470.',
      'Craske, M. G. & Barlow, D. H. (2007). Mastery of Your Anxiety and Panic (4th ed.). Oxford University Press.',
      'National Institute for Health and Care Excellence (2011). Generalised anxiety disorder and panic disorder in adults: management (CG113).',
    ],
  },
  {
    id: 'avoidance-and-exposure',
    category: 'anxiety',
    title: 'Why avoiding things makes fear grow',
    summary: 'How small, planned steps towards what you fear teach the brain it is safer than it thinks.',
    minutes: 5,
    sections: [
      { heading: 'Relief now, more fear later', body: 'Avoiding a feared situation brings instant relief, so the brain learns that avoiding kept you safe. Over time the list of things that feel too hard tends to grow.' },
      { heading: 'Learning by doing', body: 'Exposure means facing the feared situation in small, planned steps and staying long enough to notice what actually happens. Each step gives the brain new information: "I coped", or "it was not as bad as I expected".' },
      { heading: 'Build a ladder', body: 'List situations from mildly uncomfortable to very hard. Start near the bottom, repeat a step until it feels easier, then move up. Going at your own pace is part of the method, not a failure of it.' },
      { heading: 'Drop the safety behaviours', body: 'Small habits such as avoiding eye contact or always having an exit plan can stop you learning that you are safe. Try letting go of one at a time.' },
    ],
    tryIt: { label: 'Build an exposure ladder', to: '/tools?tool=exposure-ladder' },
    references: [
      'Craske, M. G. et al. (2014). Maximizing exposure therapy: an inhibitory learning approach. Behaviour Research and Therapy, 58, 10 to 23.',
      'Abramowitz, J. S., Deacon, B. J. & Whiteside, S. P. H. (2019). Exposure Therapy for Anxiety (2nd ed.). Guilford Press.',
      'Salkovskis, P. M. (1991). The importance of behaviour in the maintenance of anxiety and panic. Behavioural Psychotherapy, 19(1), 6 to 19.',
    ],
  },
  {
    id: 'perfectionism',
    alsoIn: [{ category: 'pressure-and-overload', subtopic: 'Expectations and perfectionism' }],
    category: 'self-esteem',
    title: 'When good enough never feels good enough',
    summary: 'The difference between high standards and perfectionism, and how to loosen its grip.',
    minutes: 5,
    sections: [
      { heading: 'High standards are not the problem', body: 'Caring about doing well is healthy. Perfectionism is different: your worth depends on meeting very high standards, and anything short of perfect feels like failure.' },
      { heading: 'Why it backfires', body: 'Perfectionism is linked with anxiety, low mood, burnout and procrastination. When the bar is impossible, starting feels risky, finishing feels unsafe, and success brings only brief relief.' },
      { heading: 'Spot the rules', body: 'Notice the rules you live by, such as "If it is not perfect, it is worthless" or "Mistakes mean I am not good enough". Ask whether you would apply the same rule to someone you care about.' },
      { heading: 'Practise "good enough"', body: 'Choose one low-stakes task and do it at 80 percent on purpose, such as sending an email without rereading it three times. Notice what actually happens. Most people find the feared outcome rarely arrives.' },
    ],
    tryIt: { label: 'Learn the thinking traps', to: '/tools?tool=cognitive-distortions' },
    references: [
      'Shafran, R., Cooper, Z. & Fairburn, C. G. (2002). Clinical perfectionism: a cognitive-behavioural analysis. Behaviour Research and Therapy, 40(7), 773 to 791.',
      'Egan, S. J., Wade, T. D. & Shafran, R. (2011). Perfectionism as a transdiagnostic process: a clinical review. Clinical Psychology Review, 31(2), 203 to 212.',
      'Curran, T. & Hill, A. P. (2019). Perfectionism is increasing over time. Psychological Bulletin, 145(4), 410 to 429.',
    ],
  },
  {
    id: 'procrastination',
    alsoIn: [{ category: 'pressure-and-overload', subtopic: 'Motivation and feeling stuck' }],
    category: 'healthy-habits',
    title: 'Procrastination is about feelings, not laziness',
    summary: 'Why we put things off, and small ways to get started when a task feels heavy.',
    minutes: 4,
    sections: [
      { heading: 'Avoiding a feeling', body: 'Research suggests procrastination is mostly a way of avoiding an unpleasant feeling linked to a task, such as boredom, self-doubt or fear of getting it wrong. Putting it off brings short-term relief, which makes it more likely next time.' },
      { heading: 'Be kind to yourself about it', body: 'Students who forgave themselves for procrastinating on one exam procrastinated less on the next. Harsh self-criticism tends to add more of the feelings you are avoiding.' },
      { heading: 'Make the first step tiny', body: 'Shrink the task until it feels almost too easy: open the document, write one sentence, set a timer for five minutes. Starting is usually the hardest part.' },
      { heading: 'Plan when and where', body: 'Deciding "When it is 10am, I will sit at my desk and open the report" makes action more likely than a general intention to "do it later".' },
    ],
    tryIt: { label: 'Set a micro-goal', to: '/tools?tool=micro-goals' },
    references: [
      'Sirois, F. & Pychyl, T. (2013). Procrastination and the priority of short-term mood regulation. Social and Personality Psychology Compass, 7(2), 115 to 127.',
      'Wohl, M. J. A., Pychyl, T. A. & Bennett, S. H. (2010). I forgive myself, now I can study. Personality and Individual Differences, 48(7), 803 to 808.',
      'Gollwitzer, P. M. & Sheeran, P. (2006). Implementation intentions and goal achievement: a meta-analysis. Advances in Experimental Social Psychology, 38, 69 to 119.',
    ],
  },
  {
    id: 'worry-vs-problem-solving',
    category: 'thinking',
    title: 'Worrying versus solving a problem',
    summary: 'How to tell a worry you can act on from one you cannot, and what to do with each.',
    minutes: 4,
    sections: [
      { heading: 'Worry feels useful', body: 'Worry can feel like preparing, but it often goes round in circles without reaching a decision. A useful question is: "Is there something I can do about this now?"' },
      { heading: 'Practical worries', body: 'If there is something you can do, turn it into a plan. Write down the problem, list a few options, pick one, and decide when you will do the first step.' },
      { heading: 'Hypothetical worries', body: 'If it is a "what if" you cannot act on yet, solving it is not possible. Notice the worry, name it, and gently bring your attention back to what you are doing. Some people find it helps to save worries for a set worry time later.' },
      { heading: 'Why this helps', body: 'CBT for generalised anxiety teaches this sorting skill, and studies find that learning to tolerate uncertainty reduces worry over time.' },
    ],
    tryIt: { label: 'Open the worry tree', to: '/tools?tool=worry-tree' },
    references: [
      'Butler, G. & Hope, T. (2007). Manage Your Mind (2nd ed.). Oxford University Press.',
      'Dugas, M. J. & Robichaud, M. (2007). Cognitive-Behavioral Treatment for Generalized Anxiety Disorder. Routledge.',
      'Borkovec, T. D. et al. (1983). Stimulus control applications to the treatment of worry. Behaviour Research and Therapy, 21(3), 247 to 251.',
    ],
  },
  {
    id: 'urges-and-cravings',
    category: 'emotions',
    title: 'Riding out an urge without acting on it',
    summary: 'Why urges rise and fall like waves, and how to let one pass.',
    minutes: 4,
    sections: [
      { heading: 'Urges are temporary', body: 'An urge to drink, scroll, snap at someone or check something again usually builds, peaks and then fades, often within 20 to 30 minutes. Acting on it ends the discomfort quickly, which teaches the brain to want it again.' },
      { heading: 'Surf it instead', body: 'Urge surfing means noticing where the urge sits in your body, describing it with curiosity, and breathing with it as it rises and falls, without trying to make it go away.' },
      { heading: 'Buy some time', body: 'Telling yourself "I can decide in ten minutes" often gives the wave time to pass. Changing your surroundings or doing something with your hands can also help.' },
      { heading: 'Be patient with yourself', body: 'Mindfulness-based approaches to urges have evidence for reducing relapse. If you act on the urge, that is information, not failure. Try again next time.' },
    ],
    tryIt: { label: 'Try urge surfing', to: '/tools?tool=urge-surfing' },
    references: [
      'Marlatt, G. A. & Gordon, J. R. (1985). Relapse Prevention. Guilford Press.',
      'Bowen, S. et al. (2014). Relative efficacy of mindfulness-based relapse prevention, standard relapse prevention, and treatment as usual. JAMA Psychiatry, 71(5), 547 to 556.',
      'Linehan, M. M. (2015). DBT Skills Training Manual (2nd ed.). Guilford Press.',
    ],
  },
  {
    id: 'window-of-tolerance',
    category: 'trauma-informed',
    title: 'Your window of tolerance',
    summary: 'Why you sometimes feel wired or shut down, and how to come back to a steadier middle.',
    minutes: 4,
    sections: [
      { heading: 'The middle zone', body: 'The window of tolerance describes the range in which you can feel emotions and still think clearly. Inside it, things can be hard and you can still cope.' },
      { heading: 'Above and below', body: 'Above the window, the body is in overdrive: panic, anger, racing thoughts. Below it, the body shuts down: numbness, fog, feeling far away. Both are protective responses, not personal failings.' },
      { heading: 'Coming back', body: 'If you are above the window, slow breathing, cold water and movement can bring you down. If you are below it, gentle activation helps: stand up, name five things you can see, hold something with texture.' },
      { heading: 'Widening it over time', body: 'Sleep, connection, routine and practising calming skills when you are not in distress can widen your window, so stress pushes you out of it less often.' },
    ],
    tryIt: { label: 'Explore the window of tolerance', to: '/tools?tool=window-of-tolerance' },
    references: [
      'Siegel, D. J. (1999). The Developing Mind. Guilford Press.',
      'Ogden, P., Minton, K. & Pain, C. (2006). Trauma and the Body. W. W. Norton.',
      'Corrigan, F. M., Fisher, J. J. & Nutt, D. J. (2011). Autonomic dysregulation and the window of tolerance model. Journal of Psychopharmacology, 25(1), 17 to 25.',
    ],
  },
  {
    id: 'movement-and-mood',
    category: 'mood',
    title: 'How moving your body helps your mood',
    summary: 'What the research says about movement, mood and stress, and how little you need to start.',
    minutes: 4,
    sections: [
      { heading: 'A real effect', body: 'Large reviews find that regular physical activity reduces symptoms of depression and anxiety, with effects comparable to other first-line options for mild to moderate low mood.' },
      { heading: 'It does not need to be exercise', body: 'Walking, dancing in the kitchen, gardening or stretching all count. The benefit comes from moving regularly, not from intensity.' },
      { heading: 'Start smaller than you think', body: 'When mood is low, motivation usually comes after action, not before. Five or ten minutes of walking is a good start. Pairing it with daylight or another person can help more.' },
      { heading: 'Listen to your body', body: 'If you have a health condition or pain, check with a doctor about what suits you. Gentle movement still counts.' },
    ],
    tryIt: { label: 'Open the restless moment', to: '/moments/restless' },
    references: [
      'Singh, B. et al. (2023). Effectiveness of physical activity interventions for improving depression, anxiety and distress: an overview of systematic reviews. British Journal of Sports Medicine, 57(18), 1203 to 1209.',
      'Pearce, M. et al. (2022). Association between physical activity and risk of depression: a systematic review and meta-analysis. JAMA Psychiatry, 79(6), 550 to 559.',
      'Schuch, F. B. et al. (2016). Exercise as a treatment for depression: a meta-analysis adjusting for publication bias. Journal of Psychiatric Research, 77, 42 to 51.',
    ],
  },
  ...DEEP_GUIDES,
  ...CLINICAL_GUIDES,
  ...WELLBEING_MAP_GUIDES,
  {
    id: 'social-anxiety',
    category: 'anxiety',
    title: 'When other people make you anxious',
    summary: 'Why social situations can feel so exposing, and small steps that help confidence grow.',
    minutes: 5,
    sections: [
      { heading: 'More than shyness', body: 'Social anxiety is a strong fear of being judged, embarrassed or found lacking by other people. It can make meetings, phone calls, parties or even ordering food feel like a test you might fail.' },
      { heading: 'Turning attention inwards', body: 'When anxious, attention swings inwards to how you look and sound: "My face is red", "I sound stupid". That self-focus makes you feel more conspicuous and leaves less attention for the conversation itself.' },
      { heading: 'The safety behaviours trap', body: 'Rehearsing sentences, avoiding eye contact or staying quiet feel protective, but they stop you finding out that people are usually less critical than you fear, and they can make you seem distant.' },
      { heading: 'Small experiments', body: 'Pick one situation and try it with one safety behaviour dropped. Put your attention on the other person and what they are saying. Afterwards, note what actually happened, not what you feared.' },
    ],
    tryIt: { label: 'Try social confidence practice', to: '/tools?tool=social-confidence' },
    references: [
      'Clark, D. M. & Wells, A. (1995). A cognitive model of social phobia. In R. Heimberg et al. (Eds.), Social Phobia: Diagnosis, Assessment, and Treatment. Guilford Press.',
      'National Institute for Health and Care Excellence (2013). Social anxiety disorder: recognition, assessment and treatment (CG159).',
    ],
  },
  {
    id: 'health-anxiety',
    category: 'anxiety',
    title: 'When worry fixes on your health',
    summary: 'How checking and searching can keep health worries going, and gentler ways to respond.',
    minutes: 5,
    sections: [
      { heading: 'Ordinary sensations, frightening meanings', body: 'Everyone has aches, twinges and odd feelings. With health anxiety, these are quickly read as signs of serious illness, and the worry can take up hours of the day.' },
      { heading: 'Why reassurance stops working', body: 'Checking your body, searching symptoms online or asking for reassurance brings brief relief, then the doubt returns, often stronger. The relief teaches the brain to keep checking.' },
      { heading: 'Try a different response', body: 'Notice the urge to check, and delay it, first by ten minutes, then longer. Write the worry down for a set worry time. Limit symptom searching to one trusted source.' },
      { heading: 'Stay connected to real care', body: 'Keep regular check-ups with one doctor you trust and agree a plan together. Get new, severe or persistent symptoms checked promptly. Health anxiety responds well to CBT.' },
    ],
    tryIt: { label: 'Set up worry time', to: '/tools?tool=worry-time' },
    references: [
      'Salkovskis, P. M. & Warwick, H. M. C. (1986). Morbid preoccupations, health anxiety and reassurance. Behaviour Research and Therapy, 24(5), 597 to 602.',
      'Tyrer, P. et al. (2014). Clinical and cost-effectiveness of cognitive behaviour therapy for health anxiety in medical patients. The Lancet, 383(9913), 219 to 225.',
    ],
  },
  {
    id: 'rumination',
    category: 'thinking',
    title: 'Going over and over things',
    summary: 'Why replaying the past rarely brings answers, and how to step out of the loop.',
    minutes: 4,
    sections: [
      { heading: 'Thinking that goes in circles', body: 'Rumination is going over the same thoughts again and again: why did this happen, what is wrong with me, what if I had acted differently. It feels like problem-solving, but it rarely reaches an answer.' },
      { heading: 'Why it pulls you down', body: 'Research links rumination with low mood and anxiety lasting longer. The more time spent in the loop, the heavier things tend to feel, and the harder it is to act.' },
      { heading: 'Ask a better question', body: 'Swap "why" questions for "how" questions: not "why do I always mess up?" but "how could I handle this next time?". "How" questions point towards something you can do.' },
      { heading: 'Shift your attention', body: 'When you notice the loop, name it: "I am ruminating". Then move your attention to something absorbing, such as a task, a conversation or your senses. You are not ignoring the problem, just stepping off the circle.' },
    ],
    tryIt: { label: 'Try leaves on a stream', to: '/tools?tool=leaves-stream' },
    references: [
      'Nolen-Hoeksema, S., Wisco, B. E. & Lyubomirsky, S. (2008). Rethinking rumination. Perspectives on Psychological Science, 3(5), 400 to 424.',
      'Watkins, E. R. (2016). Rumination-Focused Cognitive-Behavioral Therapy for Depression. Guilford Press.',
    ],
  },
  {
    id: 'noticing-the-good',
    category: 'mood',
    title: 'Noticing what goes well',
    summary: 'How small daily habits of noticing and savouring can gently lift your mood over time.',
    minutes: 4,
    sections: [
      { heading: 'The brain leans towards the negative', body: 'Bad moments tend to stick more than good ones. That bias kept our ancestors safe, but it means pleasant moments can pass by without registering.' },
      { heading: 'Three good things', body: 'Each evening, write down three things that went well and why they happened. Studies suggest doing this for a week can lift mood for some time afterwards.' },
      { heading: 'Savouring', body: 'When something pleasant happens, pause and stay with it for a few breaths. Notice what you can see, hear and feel. Telling someone about it later helps it last.' },
      { heading: 'Not forced positivity', body: 'This is not about pretending things are fine. Hard feelings still count. It is about making sure the good moments also get noticed.' },
    ],
    tryIt: { label: 'Build your joy menu', to: '/tools?tool=joy-menu' },
    references: [
      'Seligman, M. E. P., Steen, T. A., Park, N. & Peterson, C. (2005). Positive psychology progress: empirical validation of interventions. American Psychologist, 60(5), 410 to 421.',
      'Bryant, F. B. & Veroff, J. (2007). Savoring: A New Model of Positive Experience. Lawrence Erlbaum.',
    ],
  },
  {
    id: 'asking-for-what-you-need',
    category: 'relationships',
    subtopic: 'Conflict and communication',
    title: 'Asking for what you need',
    summary: 'A clear, kind way to make a request or say no without starting a fight.',
    minutes: 4,
    sections: [
      { heading: 'Why it feels hard', body: 'Many people stay quiet to avoid conflict or seeming demanding. But unspoken needs often turn into resentment, and other people cannot respond to what they do not know.' },
      { heading: 'A simple structure', body: 'Describe the situation in plain facts. Say how you feel about it. Ask clearly for what you want. Say why it helps. For example: "When plans change last minute, I feel stressed. Could you tell me a day before? Then I can still make it work."' },
      { heading: 'Stay steady', body: 'Keep your voice calm and your request short. If the other person changes the subject, gently repeat your request. Be open to a middle ground.' },
      { heading: 'Saying no counts too', body: 'The same structure works for saying no. A short, kind no protects your time and energy, and it makes your yes mean more.' },
    ],
    tryIt: { label: 'Use communication templates', to: '/tools?tool=communication-templates' },
    references: [
      'Linehan, M. M. (2015). DBT Skills Training Manual (2nd ed.). Guilford Press.',
      'Alberti, R. & Emmons, M. (2017). Your Perfect Right: Assertiveness and Equality in Your Life and Relationships (10th ed.). New Harbinger.',
    ],
  },
  {
    id: 'shame',
    category: 'self-compassion',
    title: 'Shame, and how to loosen it',
    summary: 'The difference between guilt and shame, and why kindness works better than punishment.',
    minutes: 5,
    sections: [
      { heading: 'Guilt and shame are different', body: 'Guilt says "I did something bad". Shame says "I am bad". Guilt can help you put things right. Shame tends to make people hide, withdraw or attack themselves.' },
      { heading: 'Why shame grows in silence', body: 'Shame feeds on secrecy and the sense that you are uniquely flawed. Hiding it can make it feel bigger and more true.' },
      { heading: 'Common humanity', body: 'Remind yourself that mistakes and struggles are part of being human, not proof that something is wrong with you. Many people feel exactly this way, even if they do not say so.' },
      { heading: 'Speak to yourself as you would to a friend', body: 'Notice the harsh voice and try answering it in the tone you would use with someone you care about. If it feels safe, sharing what you feel with someone you trust can take much of shame\'s power away.' },
    ],
    tryIt: { label: 'Open self-soothing', to: '/tools?tool=self-soothing' },
    references: [
      'Tangney, J. P. & Dearing, R. L. (2002). Shame and Guilt. Guilford Press.',
      'Gilbert, P. (2010). Compassion Focused Therapy: Distinctive Features. Routledge.',
      'Neff, K. D. (2003). Self-compassion: an alternative conceptualization of a healthy attitude toward oneself. Self and Identity, 2(2), 85 to 101.',
    ],
  },
  {
    id: 'imposter-feelings',
    category: 'work-and-money',
    subtopic: 'Work and study stress',
    title: 'Feeling like a fraud',
    summary: 'Why capable people often feel they will be found out, and how to answer that voice.',
    minutes: 4,
    sections: [
      { heading: 'Very common, rarely said', body: 'Imposter feelings are the sense that you are not as capable as others think, and that your success is down to luck. They are common in new roles, study and high-pressure jobs.' },
      { heading: 'The cycle', body: 'A new task brings anxiety, which leads to over-preparing or putting things off. When it goes well, the success is put down to effort or luck, not ability, so the next task feels just as risky.' },
      { heading: 'Look at the evidence', body: 'Keep a short record of things you did well and the feedback you received. When the fraud feeling appears, read it back. Feelings are real, but they are not facts.' },
      { heading: 'Talk about it', body: 'Saying it out loud to a trusted colleague or friend often reveals they feel the same. Asking for help is part of doing a job well, not proof you cannot do it.' },
    ],
    tryIt: { label: 'Examine the belief', to: '/tools?tool=belief-examination' },
    references: [
      'Clance, P. R. & Imes, S. A. (1978). The imposter phenomenon in high achieving women. Psychotherapy: Theory, Research and Practice, 15(3), 241 to 247.',
      'Bravata, D. M. et al. (2020). Prevalence, predictors, and treatment of impostor syndrome: a systematic review. Journal of General Internal Medicine, 35(4), 1252 to 1275.',
    ],
  },
  {
    id: 'caring-for-someone',
    category: 'burnout',
    title: 'Looking after yourself while caring for someone',
    summary: 'Caring for a loved one is demanding. Small ways to protect your own wellbeing.',
    minutes: 5,
    sections: [
      { heading: 'Care takes a lot', body: 'Looking after a partner, parent, child or friend who is unwell can bring love and meaning, but also exhaustion, worry, guilt and isolation. Many carers do not see themselves as carers at all.' },
      { heading: 'Mixed feelings are normal', body: 'Frustration, resentment or sadness alongside love does not make you a bad person. These feelings are a sign of strain, not of not caring.' },
      { heading: 'Protect small pockets of rest', body: 'Look for short breaks you can rely on, even ten minutes. Accept specific offers of help and say what would help most. Keep one thing that is just for you.' },
      { heading: 'You do not have to do it alone', body: 'Talk to your doctor about how caring is affecting you, and look into local carer support, which may include breaks and practical help. Looking after yourself helps you keep caring.' },
    ],
    tryIt: { label: 'Do an energy audit', to: '/tools?tool=energy-audit' },
    references: [
      'Pinquart, M. & Sörensen, S. (2003). Differences between caregivers and noncaregivers in psychological health and physical health: a meta-analysis. Psychology and Aging, 18(2), 250 to 267.',
      'National Institute for Health and Care Excellence (2020). Supporting adult carers (NG150).',
    ],
  },
  {
    id: 'living-with-uncertainty',
    category: 'acceptance',
    title: 'Living with uncertainty',
    summary: 'Why not knowing feels so hard, and how to make room for it instead of fighting it.',
    minutes: 4,
    sections: [
      { heading: 'Not knowing is uncomfortable', body: 'Waiting for results, decisions or news can feel harder than the bad outcome itself. Some people find uncertainty especially hard to bear, which fuels worry.' },
      { heading: 'Searching for certainty', body: 'Checking, asking for reassurance and planning for every possibility are attempts to remove uncertainty. They rarely succeed, because most of life cannot be known in advance.' },
      { heading: 'Practise small doses', body: 'Try small experiments with not knowing: send a message without rereading it, try a new place without researching it first. Notice that you cope with the uncertainty that follows.' },
      { heading: 'Focus on what you can do now', body: 'Ask: what is in my control today? Do that one thing, then bring your attention back to the present moment. You can care about the future without needing to know it.' },
    ],
    tryIt: { label: 'Use the worry tree', to: '/tools?tool=worry-tree' },
    references: [
      'Dugas, M. J. & Robichaud, M. (2007). Cognitive-Behavioral Treatment for Generalized Anxiety Disorder: From Science to Practice. Routledge.',
      'Carleton, R. N. (2016). Into the unknown: a review and synthesis of contemporary models involving uncertainty. Journal of Anxiety Disorders, 39, 30 to 43.',
    ],
  },
  {
    id: 'comparison-online',
    category: 'self-esteem',
    alsoIn: [{ category: 'pressure-and-overload', subtopic: 'Comparison and feeling behind' }],
    title: 'Comparing yourself online',
    summary: 'Why scrolling can leave you feeling worse, and how to use it more on your own terms.',
    minutes: 4,
    sections: [
      { heading: 'Everyone else\'s highlights', body: 'Social media mostly shows the best moments of other people\'s lives. Comparing your ordinary days with their highlights makes it easy to feel behind.' },
      { heading: 'Notice how you feel', body: 'After scrolling, check in: do you feel connected, inspired or worse? Research suggests passive scrolling is more linked with low mood than actively chatting with people.' },
      { heading: 'Curate your feed', body: 'Mute or unfollow accounts that reliably leave you feeling bad. Follow ones that make you laugh, learn or feel more like yourself.' },
      { heading: 'Set gentle limits', body: 'Try phone-free times, such as the first hour of the day or meals. Replace a scroll with something that fills you up, even for a few minutes.' },
    ],
    tryIt: { label: 'Challenge the thought', to: '/tools?tool=thought-challenge' },
    references: [
      'Verduyn, P. et al. (2015). Passive Facebook usage undermines affective well-being. Journal of Experimental Psychology: General, 144(2), 480 to 488.',
      'Hunt, M. G., Marx, R., Lipson, C. & Young, J. (2018). No more FOMO: limiting social media decreases loneliness and depression. Journal of Social and Clinical Psychology, 37(10), 751 to 768.',
    ],
  },
  {
    id: 'why-breakups-hurt',
    category: 'relationships',
    subtopic: 'Breakups and endings',
    title: 'Why a breakup hurts so much',
    summary: 'Why the end of a relationship can feel physical, and what tends to help in the first weeks.',
    minutes: 5,
    sections: [
      { heading: 'It hurts in the body too', body: 'Brain imaging studies show that being rejected by someone you love activates areas linked with physical pain, craving and reward. The ache in your chest, poor sleep and loss of appetite are real effects, not overreacting.' },
      { heading: 'Like withdrawal', body: 'A close partner becomes part of how your body regulates stress. When they are gone, the mind keeps reaching for them: checking their profile, replaying memories, wanting to talk. That pull fades with time and distance.' },
      { heading: 'Many feelings at once', body: 'Sadness, anger, relief, guilt and hope can all show up in the same day. Even if you chose to end it, you can still grieve what you hoped the relationship would be.' },
      { heading: 'What helps early on', body: 'Keep the basics steady: sleep, food, movement and daylight. Let a few people know what is happening. Limit what keeps the wound open, such as checking their social media. Expect waves rather than a straight line.' },
      { heading: 'When to get more support', body: 'If after several weeks you cannot function at work or at home, feel hopeless, or have thoughts of harming yourself, talk to a doctor or therapist. If you feel unsafe, get help now.' },
    ],
    tryIt: { label: "Open I'm heartbroken", to: '/moments/heartbreak' },
    talkPrompt: 'My relationship has ended and I am finding it really hard.',
    references: [
      'Fisher, H. E., Brown, L. L., Aron, A., Strong, G. & Mashek, D. (2010). Reward, addiction, and emotion regulation systems associated with rejection in love. Journal of Neurophysiology, 104(1), 51 to 60.',
      'Kross, E., Berman, M. G., Mischel, W., Smith, E. E. & Wager, T. D. (2011). Social rejection shares somatosensory representations with physical pain. Proceedings of the National Academy of Sciences, 108(15), 6270 to 6275.',
      'Sbarra, D. A. & Hazan, C. (2008). Coregulation, dysregulation, self-regulation: an integrative analysis and empirical agenda for understanding adult attachment, separation, loss, and recovery. Personality and Social Psychology Review, 12(2), 141 to 167.',
    ],
  },
  {
    id: 'wanting-to-text-your-ex',
    category: 'relationships',
    subtopic: 'Breakups and endings',
    title: 'Wanting to text your ex',
    summary: 'Why the urge to reach out is so strong, and a gentle plan for the moments it comes back.',
    minutes: 4,
    sections: [
      { heading: 'Why the pull is so strong', body: 'Reaching out promises quick relief from the ache. Sometimes there is a reply, sometimes not, and that unpredictability can make the urge even stronger, much like other habits that are hard to break.' },
      { heading: 'Urges come in waves', body: 'An urge rises, peaks and falls, often within 20 to 30 minutes, whether you act on it or not. Each time you let it pass, the next one tends to be a little weaker.' },
      { heading: 'A plan for the moment', body: 'Pause and breathe before you type. Write the message somewhere it cannot be sent. Ask what you need most, such as comfort, company or answers, and find another way to meet it: call a friend, go outside, or open a Moment.' },
      { heading: 'Make it easier on yourself', body: 'Mute or archive their chat and social media for now. That is not about punishing them, it is about giving yourself space to heal. If you share children or practical matters, keep contact short, kind and about the practical thing.' },
      { heading: 'If you do send it', body: 'Be kind to yourself. One message does not undo your progress. Notice what led up to it and what you might try next time.' },
    ],
    tryIt: { label: 'Open I want to message my ex', to: '/moments/message-my-ex' },
    talkPrompt: 'I keep wanting to message my ex and I do not know what to do.',
    references: [
      'Bowen, S. & Marlatt, A. (2009). Surfing the urge: brief mindfulness-based intervention for college student smokers. Psychology of Addictive Behaviors, 23(4), 666 to 671.',
      'Marshall, T. C. (2012). Facebook surveillance of former romantic partners: associations with postbreakup recovery and personal growth. Cyberpsychology, Behavior, and Social Networking, 15(10), 521 to 526.',
    ],
  },
  {
    id: 'rebuilding-after-a-breakup',
    category: 'relationships',
    subtopic: 'Breakups and endings',
    title: 'Rebuilding yourself after a breakup',
    summary: 'Small, steady ways to feel more like yourself again, at your own pace.',
    minutes: 5,
    sections: [
      { heading: 'Who am I without us?', body: 'After a long relationship, routines, friends and even your sense of self can be shared. Feeling a bit lost is common, and research links a clearer sense of who you are with feeling better after a breakup.' },
      { heading: 'Notice what is still yours', body: 'Make a short list of things you enjoyed before or during the relationship that are still yours: interests, people, places, values. Pick one to reconnect with this week.' },
      { heading: 'Make sense of it, kindly', body: 'Writing about the relationship and what you learned, without blaming yourself or them, can help you move from going over it to understanding it. Short sessions work better than hours of replaying.' },
      { heading: 'Build new small routines', body: 'Fill the gaps the relationship left with small, regular things: a weekly call with a friend, a walk at the same time each day, a class. Routines give the week shape while feelings settle.' },
      { heading: 'Dating again, when you are ready', body: 'There is no right timeline. You might be ready when you can think about the past relationship without it taking over your day, and when you want to meet someone rather than needing to fill a gap.' },
    ],
    tryIt: { label: "Open I can't stop thinking about them", to: '/moments/thinking-about-them' },
    talkPrompt: 'I want to start feeling like myself again after my breakup.',
    references: [
      'Slotter, E. B., Gardner, W. L. & Finkel, E. J. (2010). Who am I without you? The influence of romantic breakup on the self-concept. Personality and Social Psychology Bulletin, 36(2), 147 to 160.',
      'Larson, G. M. & Sbarra, D. A. (2015). Participating in research on romantic breakups promotes emotional recovery via changes in self-concept clarity. Social Psychological and Personality Science, 6(4), 399 to 406.',
      'Lewandowski, G. W. & Bizzoco, N. M. (2007). Addition through subtraction: growth following the dissolution of a low quality relationship. The Journal of Positive Psychology, 2(1), 40 to 54.',
    ],
  },
];

/**
 * Every quick read ends with two fuller sections for its theme: what the idea
 * looks like in an ordinary day, and when it is worth getting more support.
 * Shared per theme so the guidance stays consistent and never overclaims.
 */
const THEME_DEPTH: Record<LibraryGuideCategory, { everyday: string; support: string }> = {
  anxiety: { everyday: "Anxiety often shows up as a tight chest before a message, checking things twice, or avoiding a call. Each time you stay with the feeling a little longer instead of escaping it, your body learns that the alarm can pass on its own.", support: "If worry takes up most days, stops you sleeping or working, or you have started avoiding places and people, talking to a GP or therapist can help. Anxiety is one of the most treatable difficulties." },
  thinking: { everyday: "Thought patterns show up in quick moments: assuming a friend is annoyed, deciding a mistake means you are useless, or replaying a conversation at night. Noticing the pattern, rather than arguing with every thought, is usually enough to loosen it.", support: "If the same thoughts loop for hours, feel frightening, or you cannot tell them apart from facts, a therapist trained in CBT or ACT can help you work with them safely." },
  acceptance: { everyday: "Acceptance is small: letting a feeling be there while you make the tea, or noticing a hard thought and still doing what matters to you. It is not giving up, it is spending less energy fighting what you cannot change right now.", support: "If you feel stuck fighting the same feelings for weeks, an ACT or mindfulness-based therapist can guide you through this more fully." },
  emotions: { everyday: "Strong feelings often arrive at awkward times, like snapping at someone after a long day or tears in the car park. Naming the feeling, even silently, and giving your body a few slow breaths often takes the edge off.", support: "If feelings regularly feel out of control, you hurt yourself to cope, or relationships keep breaking down because of them, skills-based therapy such as DBT can make a real difference." },
  mood: { everyday: "Low mood tends to shrink life: fewer plans, less energy, and more time alone, which then lowers mood further. Small, planned activities, even when you do not feel like them, are one of the most reliable ways to turn this around.", support: "If low mood lasts more than two weeks, you lose interest in most things, or you have thoughts that life is not worth living, please speak to your GP or a therapist, or use Get help now if you feel unsafe." },
  burnout: { everyday: "Burnout looks like dreading Mondays, feeling numb about things you used to care about, and being tired even after rest. Protecting small pockets of recovery each day matters more than one big holiday.", support: "If exhaustion is affecting your health, you feel hopeless about work, or rest no longer helps, talk to your GP and, if you can, your employer about adjustments." },
  sleep: { everyday: "Sleep problems often come from trying too hard to sleep. A steady wake-up time, a calm wind-down and getting up when you cannot sleep tend to work better than lying there willing it to happen.", support: "If poor sleep lasts more than a month or leaves you struggling to function, ask your GP about CBT for insomnia, which is the recommended first treatment." },
  'self-compassion': { everyday: "Self-compassion is the moment after a mistake: noticing the harsh voice and choosing to speak to yourself the way you would to a good friend. It makes it easier to try again, not easier to give up.", support: "If self-criticism is constant, linked to shame you cannot share, or comes with urges to hurt yourself, compassion-focused therapy can help." },
  relationships: { everyday: "Relationships are built in small repeated moments: how you greet each other, how you repair after a sharp word, and whether you turn towards each other when one of you needs it.", support: "If conflict feels unsafe, you feel controlled or afraid, or the same argument keeps causing real harm, a couples or individual therapist can help. If you are in danger, use Get help now." },
  'self-esteem': { everyday: "Low self-esteem often shows up as not speaking up, brushing off compliments, or assuming others are better. Collecting small, real evidence of what you do well slowly shifts how you see yourself.", support: "If feeling worthless is affecting your work, relationships or safety, a therapist can help you understand where the beliefs came from and how to change them." },
  boundaries: { everyday: "Boundaries are often small: saying you need to check your diary before agreeing, leaving a conversation that turns hurtful, or switching off messages after a certain time.", support: "If saying no feels impossible, or someone reacts with threats or anger when you set limits, talking it through with a therapist or a support service can help you stay safe." },
  grief: { everyday: "Grief comes in waves: a song in a shop, a date on the calendar, or reaching for your phone to tell them something. There is no right way or timetable, and good days are not a betrayal.", support: "If grief stops you functioning for a long time, you feel you cannot go on, or the loss was sudden or traumatic, a bereavement service or therapist can help you carry it." },
  'healthy-habits': { everyday: "Habits stick best when they are tiny and attached to something you already do, like stretching after brushing your teeth. Missing a day is normal; coming back is what counts.", support: "If changes in eating, drinking or activity feel out of your control, speak to your GP or a specialist service for proper support." },
  'trauma-informed': { everyday: "After difficult experiences, the body can react to reminders before your mind catches up: a jump at a loud noise or feeling far away. Grounding through your senses helps you come back to the present.", support: "If memories, nightmares or flashbacks are frequent, or you feel unsafe, trauma-focused therapy such as EMDR or trauma-focused CBT is recommended. You do not have to go into details before you feel ready." },
  loneliness: { everyday: "Loneliness can happen even around people. Small, regular contact, like a short message, a chat with a neighbour or a regular class, often helps more than waiting for a big connection.", support: "If loneliness comes with low mood that will not lift, or you feel no one would notice if you were gone, please talk to your GP or use Get help now." },
  'life-transitions': { everyday: "Big changes, even good ones, unsettle routines and identity. Keeping a few anchors steady, such as sleep, meals and one familiar activity, makes the uncertain parts easier to handle.", support: "If a change has left you unable to cope for several weeks, or brought up older difficulties, a therapist can help you find your footing." },
  'work-and-money': { everyday: "Money and work stress often shows as avoiding bank apps or checking emails late at night. Looking at one small, specific part of the problem at a set time can feel more manageable than facing it all at once.", support: "If debt or work stress is overwhelming, free debt advice services and your GP can help, and if you feel unsafe use Get help now." },
  'identity-and-meaning': { everyday: "Questions about who you are and what matters often surface at turning points. Noticing what you care about in small daily choices can be a gentle way to explore them.", support: "If questions about identity bring distress, rejection or unsafe situations, an affirming therapist or community service can offer support." },
  parenting: { everyday: "Parenting stress shows up in rushed mornings and bedtime battles. Pausing for one breath before you respond, and repairing afterwards when things go wrong, matters more than getting it right every time.", support: "If you feel unable to cope, low after having a baby, or worried about your child's safety or your own, speak to your health visitor, GP or a parenting service." },
  'pressure-and-overload': { everyday: "Overload often looks like jumping between tasks, forgetting things and feeling behind all day. Choosing one next step, and letting the rest wait, is a real skill, not laziness.", support: "If pressure has led to exhaustion, panic or feeling unable to stop, talk to your GP, your employer or place of study, and a therapist." },
  neurodivergence: { everyday: "Working with your brain often looks like small adjustments: a visible timer, headphones on a busy train, written instructions, or time alone after a social day. These are ways of meeting real needs, not giving in.", support: "If you think you may be neurodivergent, or daily life feels much harder than it should, ask your GP about an assessment and look for neurodiversity-affirming support." },
  'addiction-and-recovery': { everyday: "Changing a habit like drinking, gambling or scrolling usually starts with noticing when and why it happens. Planning for your hardest moments helps more than relying on willpower.", support: "If you cannot cut down despite trying, get withdrawal symptoms, or the habit is harming your health, money or relationships, speak to your GP or a specialist service. Support works." },
  'body-image-and-eating': { everyday: "Body worries can show up in mirror checking, comparing yourself online, or skipping meals before events. Treating your body with ordinary care, regardless of how it looks today, helps loosen their hold.", support: "If eating feels out of control, you are restricting, bingeing or purging, or your weight is changing quickly, please speak to your GP or an eating disorder service early. Help works best sooner." },
};

// Full-length rewrites replace the short originals and already include
// everyday examples and when to look for more support.
for (const guide of LIBRARY_GUIDES) {
  const rewrite = GUIDE_REWRITES[guide.id];
  if (!rewrite) continue;
  guide.summary = rewrite.summary;
  if (rewrite.subtopic) guide.subtopic = rewrite.subtopic;
  guide.sections = rewrite.sections.map((sec) => ({ ...sec }));
  for (const ref of rewrite.extraReferences ?? []) if (!guide.references.includes(ref)) guide.references.push(ref);
}

for (const guide of LIBRARY_GUIDES) {
  if (guide.id.startsWith('wellbeing-') || GUIDE_REWRITES[guide.id] || CLINICAL_GUIDES.includes(guide)) continue;
  const depth = THEME_DEPTH[guide.category];
  if (!depth || guide.sections.some((sec) => sec.heading === 'In everyday life')) continue;
  guide.sections.push(
    { heading: 'In everyday life', body: depth.everyday },
    { heading: 'When to look for more support', body: depth.support },
  );
}

// Extra depth for reads that were complete but short: new sections go just
// before "When to look for more support", so that stays last.
const GUIDE_DEPTH = { ...GUIDE_DEPTH_1, ...GUIDE_DEPTH_2, ...GUIDE_DEPTH_3, ...GUIDE_DEPTH_4, ...GUIDE_DEPTH_5 };
for (const guide of LIBRARY_GUIDES) {
  const depth = GUIDE_DEPTH[guide.id];
  if (!depth) continue;
  const at = guide.sections.findIndex((sec) => sec.heading === 'When to look for more support' || sec.heading === 'Choosing the right support');
  if (GUIDE_DEPTH_4[guide.id] || GUIDE_DEPTH_5[guide.id]) guide.updated = '2026-12-26';
  if (TOPIC_SUMMARIES[guide.id]) guide.summary = TOPIC_SUMMARIES[guide.id];
  const extra = depth.sections.filter((sec) => !guide.sections.some((own) => own.heading === sec.heading));
  guide.sections.splice(at === -1 ? guide.sections.length : at, 0, ...extra.map((sec) => ({ ...sec })));
  for (const ref of depth.extraReferences ?? []) if (!guide.references.includes(ref)) guide.references.push(ref);
}

// Reading time comes from the words actually on the page (about 200 words a
// minute), so a short read is never labelled as a long one.
for (const guide of LIBRARY_GUIDES) {
  const words = [guide.summary, ...guide.sections.flatMap((sec) => [sec.heading, sec.body])].join(' ').split(/\s+/).filter(Boolean).length;
  guide.minutes = Math.max(1, Math.round(words / 200));
}

/**
 * Reverse of each guide's own tryIt link: given an AllToolsHub tool id
 * (useToolSections.tsx's ToolDef.id), finds the one guide, if any, whose
 * "try it" points back at that same tool -- so opening a Toolkit exercise
 * can link forward to the Library guide behind it, not just the other way
 * around. Derived from tryIt.to rather than duplicated as a second map, so
 * the two links can never point at different things.
 */
export const TOOL_ID_TO_GUIDE = new Map<string, LibraryGuide>();
// Short reads added later link to existing exercises; they never take over an
// exercise's "related read", which stays with the guide written for it.
const LATER_SHORT_READS = new Set([
  'social-anxiety', 'health-anxiety', 'rumination', 'noticing-the-good', 'asking-for-what-you-need',
  'shame', 'imposter-feelings', 'caring-for-someone', 'living-with-uncertainty', 'comparison-online',
]);
for (const guide of LIBRARY_GUIDES) {
  const match = guide.tryIt?.to.match(/[?&]tool=([a-z-]+)/);
  const yields = DEEP_GUIDES.includes(guide) || LATER_SHORT_READS.has(guide.id);
  if (match && (!yields || !TOOL_ID_TO_GUIDE.has(match[1]))) TOOL_ID_TO_GUIDE.set(match[1], guide);
}
// TIPP's guide links to the standalone /tools/tipp route rather than
// AllToolsHub's ?tool= query form, so it doesn't match the pattern above.
TOOL_ID_TO_GUIDE.set('tipp', LIBRARY_GUIDES.find((g) => g.id === 'big-emotions')!);

export function findGuideForTool(toolId: string): LibraryGuide | undefined {
  return TOOL_ID_TO_GUIDE.get(toolId);
}
