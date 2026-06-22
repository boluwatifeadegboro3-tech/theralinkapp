// Pure-frontend demo client used by the therapist onboarding "aha" flow.
// No DB writes, no RLS surface. Read-only.

export type DemoCheckIn = {
  date: string; // ISO date
  mood: number; // 1-10
  stress: number; // 1-10
  sleepHours: number;
};

export type DemoJournal = {
  date: string;
  text: string;
  tags: string[];
};

export const DEMO_CLIENT = {
  id: 'demo-sarah',
  name: 'Sarah M.',
  age: 32,
  sessionsCadence: 'Weekly',
  lastCheckInLabel: '4h ago',
  riskNow: 'moderate' as const,
  riskPrev: 'low' as const,
  // 7-day trend (oldest -> newest)
  checkIns: [
    { date: '2026-06-16', mood: 7, stress: 4, sleepHours: 7.0 },
    { date: '2026-06-17', mood: 6, stress: 5, sleepHours: 6.5 },
    { date: '2026-06-18', mood: 6, stress: 6, sleepHours: 6.0 },
    { date: '2026-06-19', mood: 5, stress: 7, sleepHours: 5.5 },
    { date: '2026-06-20', mood: 5, stress: 8, sleepHours: 5.0 },
    { date: '2026-06-21', mood: 4, stress: 8, sleepHours: 4.5 },
    { date: '2026-06-22', mood: 4, stress: 9, sleepHours: 4.0 },
  ] as DemoCheckIn[],
  recentJournal: {
    date: '2026-06-22',
    text:
      "I've been struggling with work and haven't been sleeping. Every meeting feels like a wall I can't get past. I tried to rest last night but kept replaying tomorrow's deadline.",
    tags: ['work', 'sleep', 'anxious'],
  } as DemoJournal,
  reflectionsMentioningWork: 3,
  anxietyMentionsThisWeek: 4,
  aiInsight:
    'Client has reported worsening mood and increased stress for 5 consecutive days. Sleep has dropped from 7h to 4h. Consider opening the session with a check on workload and sleep hygiene.',
  minutesSavedPerSession: 12,
};

export const DEMO_OUTCOMES = [
  'See how clients are doing between sessions',
  'Spot deterioration before the next appointment',
  'Track mood, stress, sleep and reflections over time',
  'Reduce time spent gathering updates at the start of sessions',
];

export const DEMO_PRE_SESSION_BULLETS = [
  'Reported anxiety 4 times this week',
  'Sleep decreased from 7h to 4h',
  'Mentioned work stress in 3 reflections',
  'Risk level: Low → Moderate',
];
