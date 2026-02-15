export type SpiralV2Phase =
  | 'interrupt'
  | 'situational'
  | 'protocol'
  | 'regulate'
  | 'dump'
  | 'crisis'
  | 'time-horizon'
  | 'tag-exit'
  | 'ai-analysis'
  | 'exit';

export type SituationType =
  | 'panic'
  | 'relationship'
  | 'work'
  | 'suicidal'
  | 'overthinking'
  | 'shame'
  | 'anger';

export interface SpiralSessionData {
  startedAt: number;
  situationType: SituationType | null;
  thoughtDump: string | null;
  sharedWithThera: boolean;
  selectedAction: string | null;
  triggerTags: string[];
  customTrigger: string | null;
  stateStabilised: boolean | null;
  loopedBack: boolean;
  durationSeconds: number;
}

export const TRIGGER_TAGS = [
  'Failure',
  'Rejection',
  'Control',
  'Uncertainty',
  'Shame',
  'Other',
] as const;

export type TriggerTag = typeof TRIGGER_TAGS[number];

export const NEXT_ACTIONS = [
  { id: 'walk', label: 'Walk', emoji: '🚶' },
  { id: 'water', label: 'Water', emoji: '💧' },
  { id: 'pause', label: 'Pause', emoji: '⏸️' },
  { id: 'message', label: 'Message Someone', emoji: '💬' },
] as const;

export const SITUATIONS: { id: SituationType; label: string; emoji: string }[] = [
  { id: 'panic', label: 'Panic attack', emoji: '😰' },
  { id: 'relationship', label: 'Relationship anxiety', emoji: '💔' },
  { id: 'work', label: 'Work stress', emoji: '💼' },
  { id: 'suicidal', label: 'Suicidal thoughts', emoji: '🆘' },
  { id: 'overthinking', label: 'Overthinking', emoji: '🌀' },
  { id: 'shame', label: 'Shame', emoji: '😞' },
  { id: 'anger', label: 'Anger', emoji: '😡' },
];

export const CRISIS_KEYWORDS = [
  'self-harm', 'suicide', 'kill myself', 'end it',
  "can't go on", 'want to die', 'hurt myself',
];

export interface ProtocolStage {
  title: string;
  instruction: string;
  durationSeconds: number;
}

export const SITUATION_PROTOCOLS: Record<SituationType, { name: string; stages: ProtocolStage[] }> = {
  panic: {
    name: 'Grounding Protocol',
    stages: [
      { title: 'Slow Body', instruction: 'Place both hands under cold water or hold something cold. Focus on the temperature against your skin.', durationSeconds: 30 },
      { title: 'Name Emotion', instruction: 'Say to yourself: "I am having a panic attack. It will pass. My body is safe."', durationSeconds: 20 },
      { title: 'Cognitive Reframe', instruction: '5-4-3-2-1: Name 5 things you see, 4 you hear, 3 you can touch, 2 you smell, 1 you taste.', durationSeconds: 45 },
      { title: 'Immediate Action', instruction: 'Drink a glass of cold water slowly. Feel each sip.', durationSeconds: 20 },
      { title: 'Follow-Up', instruction: 'You made it through. Your body is calming down. Schedule a check-in for later.', durationSeconds: 15 },
    ],
  },
  relationship: {
    name: 'Narrative Check',
    stages: [
      { title: 'Slow Body', instruction: 'Place one hand on your chest. Breathe slowly. Feel your heartbeat settling.', durationSeconds: 25 },
      { title: 'Name Emotion', instruction: 'What story is your mind telling you? Name it: "The story I\'m telling myself is..."', durationSeconds: 25 },
      { title: 'Cognitive Reframe', instruction: 'What would a friend say about this situation? Is there another way to read what happened?', durationSeconds: 30 },
      { title: 'Immediate Action', instruction: 'Write one sentence about what you actually know vs. what you\'re assuming.', durationSeconds: 25 },
      { title: 'Follow-Up', instruction: 'You separated fact from fear. That takes courage. Check in with yourself later.', durationSeconds: 15 },
    ],
  },
  work: {
    name: 'Boundary Reset',
    stages: [
      { title: 'Slow Body', instruction: 'Drop your shoulders away from your ears. Unclench your jaw. Relax your hands.', durationSeconds: 20 },
      { title: 'Name Emotion', instruction: 'What specifically is overwhelming you? Name just one thing — not everything.', durationSeconds: 25 },
      { title: 'Cognitive Reframe', instruction: 'What is in your control right now? What is not? Let go of what isn\'t.', durationSeconds: 30 },
      { title: 'Immediate Action', instruction: 'Choose the smallest possible next step. Just one. Write it down or say it aloud.', durationSeconds: 20 },
      { title: 'Follow-Up', instruction: 'You don\'t have to solve it all. One step is enough. Check in later.', durationSeconds: 15 },
    ],
  },
  suicidal: {
    name: 'Crisis Support',
    stages: [
      { title: 'Slow Body', instruction: 'You are here. You are breathing. Place both feet flat on the floor and feel the ground.', durationSeconds: 20 },
      { title: 'Name Emotion', instruction: 'What you\'re feeling is real and it matters. You don\'t have to face this alone.', durationSeconds: 20 },
      { title: 'Cognitive Reframe', instruction: 'This moment of pain is not permanent. You have survived hard moments before.', durationSeconds: 20 },
      { title: 'Immediate Action', instruction: 'Please reach out now — call Samaritans (116 123), text SHOUT to 85258, or call 999.', durationSeconds: 20 },
      { title: 'Follow-Up', instruction: 'You matter. Reaching out is strength, not weakness.', durationSeconds: 15 },
    ],
  },
  overthinking: {
    name: 'Thought Defusion',
    stages: [
      { title: 'Slow Body', instruction: 'Close your eyes. Take three slow breaths. Feel the weight of your body in the chair.', durationSeconds: 25 },
      { title: 'Name Emotion', instruction: 'Notice the thought loop. Label it: "I\'m having the thought that..." Don\'t fight it.', durationSeconds: 25 },
      { title: 'Cognitive Reframe', instruction: 'Imagine placing each thought on a leaf floating down a stream. Watch them drift away.', durationSeconds: 30 },
      { title: 'Immediate Action', instruction: 'Set a 10-minute timer. Give yourself permission to think about it later — not now.', durationSeconds: 20 },
      { title: 'Follow-Up', instruction: 'You broke the loop. That\'s powerful. Check in with yourself in a couple of hours.', durationSeconds: 15 },
    ],
  },
  shame: {
    name: 'Self-Compassion',
    stages: [
      { title: 'Slow Body', instruction: 'Wrap your arms around yourself gently. This is called a "self-hold." Breathe.', durationSeconds: 25 },
      { title: 'Name Emotion', instruction: 'Whose voice is shaming you? Is it yours, or someone else\'s? Name it.', durationSeconds: 25 },
      { title: 'Cognitive Reframe', instruction: 'Would you say this to someone you love? Speak to yourself the way you\'d speak to them.', durationSeconds: 30 },
      { title: 'Immediate Action', instruction: 'Write one thing you did well today — however small. Own it.', durationSeconds: 20 },
      { title: 'Follow-Up', instruction: 'Shame loses power when you name it. You just did something brave.', durationSeconds: 15 },
    ],
  },
  anger: {
    name: 'Somatic Release',
    stages: [
      { title: 'Slow Body', instruction: 'Tense every muscle in your body for 5 seconds. Then release completely. Repeat twice.', durationSeconds: 25 },
      { title: 'Name Emotion', instruction: 'What\'s underneath the anger? Hurt? Fear? Frustration? Name what\'s really there.', durationSeconds: 25 },
      { title: 'Cognitive Reframe', instruction: 'Count backwards from 10. With each number, imagine the intensity dropping by 10%.', durationSeconds: 25 },
      { title: 'Immediate Action', instruction: 'Move your body — walk, stretch, or shake your hands out. Release the energy physically.', durationSeconds: 25 },
      { title: 'Follow-Up', instruction: 'You chose to pause instead of react. That\'s real strength. Check in later.', durationSeconds: 15 },
    ],
  },
};
