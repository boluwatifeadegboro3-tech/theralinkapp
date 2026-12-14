// The pre-session brief: what a therapist needs in the two minutes before a
// session, in the order they need it. Kept apart from the request handler so
// the headings, the instructions and the no-AI fallback stay in step and can
// be tested without calling a model.

export const BRIEF_HEADINGS = [
  'Safety first',
  'Carried from earlier sessions',
  'Since you last met',
  'Between-session work',
  'What they want to bring',
  'Plan and goals',
  'Suggested focus and questions',
] as const;

export interface BriefDataset {
  client: { name: string; goals: string[]; copingPatterns?: string[]; profileNotes?: string };
  sinceLastSessionLabel: string;
  measurementSummary: {
    checkInCount90Days: number;
    checkInsSinceLastSession: number;
    averageMood: string;
    averageStress: string;
    averageSleep: string;
    averageEnergy: string;
    moodTrend: string;
    stressTrend: string;
    sleepTrend?: string;
    energyTrend?: string;
    dominantEmotionWords: string[];
    assessments?: string[];
  };
  inTheirWords: string[];
  practices: { sent: number; completed: number; overdue: string[]; items: string[] };
  toolsUsed: string[];
  clientTopics: string[];
  therapistTopics: string[];
  carriedFromLastNote: string[];
  /** Dated lines from earlier session notes: themes, what was agreed, what to pick up. */
  earlierSessions?: string[];
  plan: { workingOn: string; approach: string; betweenSessions: string; reviewDate: string; goals: string[] } | null;
  risk: { activeRiskFlags: string[]; recentResolvedRiskFlags: string[]; safeguardingAlerts: string[] };
  lowestDays: string[];
  clinicalTimeline: string[];
  [extra: string]: unknown;
}

export const BRIEF_SYSTEM_PROMPT = `You prepare a therapist for a session that starts in a few minutes. They will read this once, quickly. Write only what changes how they run the session.

You do not diagnose, label or interpret beyond the evidence, and you do not replace the therapist's judgement. Everything comes from what the client entered in Theralink and what the therapist recorded.

Rules:
- Use the client's own words in short quotation marks wherever a short quote says it better than a summary.
- Give numbers with their dates ("mood 3/10 on Tue 4 Mar"), never vague words like "lower recently" without the figure.
- Report only what is in the data. Never infer a cause, a pattern or progress that the data does not show. A single entry is not a pattern.
- When a section has nothing recorded, write one bullet saying so plainly. Do not pad.
- Plain clinical English. No internal names, codes, snake_case or JSON keys.
- Bullets only, at most four per section, at most 25 words each.
- No introduction and no closing remarks.

Output exactly these seven numbered headings, in this order:

1. Safety first
Open risk flags and safeguarding alerts that are not reviewed, with dates. Then the lowest mood or highest stress days since the last session. If there is nothing, say "No open safety flags."

2. Carried from earlier sessions
What the therapist's own earlier session notes say that is easy to forget and still matters today, each with the date of the note it comes from: dates or events the client said were coming (say if the date has now passed or is this week), what they agreed to try, people or situations named in more than one note, and anything the therapist wrote to pick up. Use only what the notes say. If there are no earlier notes, say "No earlier session notes saved."

3. Since you last met
How many check-ins since the last session, and how mood, stress, sleep and energy moved, with figures. The feelings they chose most. One or two short quotes that show what the time was like.

4. Between-session work
Practices you sent: how many were done, which are outstanding or overdue, and anything they wrote about them. Tools or Moments they chose to use themselves.

5. What they want to bring
Topics the client added for this session, in their words, first. Then topics the therapist added.

6. Plan and goals
Where each tracked goal stands and whether anything since the last session bears on it. If the review date is near or past, say so. If there is no plan, say "No treatment plan saved yet."

7. Suggested focus and questions
Up to three things worth the time in this session, most important first, each tied to something above. Then up to three open questions the therapist could ask, phrased as they would be said aloud.

End with one final line starting "Based on:" stating how much this rests on (for example "Based on: 5 check-ins, 2 practices and 1 topic since 3 Mar. Limited evidence, treat as a starting point.").`;

const list = (items: string[], empty: string, max = 4) =>
  (items.length ? items.slice(0, max).map((i) => `- ${i}`) : [`- ${empty}`]);

/** The brief written straight from the records, used when no AI reply is available. Never estimates. */
export function buildFallbackBrief(d: BriefDataset): string {
  const m = d.measurementSummary;
  const safety = [...d.risk.activeRiskFlags.map((f) => `Open flag: ${f}`), ...d.risk.safeguardingAlerts.filter((s) => s.includes('(not reviewed)')).map((s) => `Alert: ${s}`)];
  const figures = m.checkInsSinceLastSession > 0 || m.checkInCount90Days > 0
    ? [
        `${m.checkInsSinceLastSession} check-in${m.checkInsSinceLastSession === 1 ? '' : 's'} since ${d.sinceLastSessionLabel}.`,
        `Averages over recorded check-ins: mood ${m.averageMood}, stress ${m.averageStress}, sleep ${m.averageSleep}, energy ${m.averageEnergy}.`,
        `Mood: ${m.moodTrend.toLowerCase()}. Stress: ${m.stressTrend.toLowerCase()}.`,
        ...(m.dominantEmotionWords.length ? [`Feelings chosen most: ${m.dominantEmotionWords.slice(0, 5).join(', ')}.`] : []),
      ]
    : [];
  const practiceLines = d.practices.sent
    ? [`${d.practices.completed} of ${d.practices.sent} practices done.`, ...d.practices.overdue.map((o) => `Overdue: ${o}`)]
    : [];
  const planLines = d.plan
    ? [
        ...(d.plan.workingOn ? [`Working on: ${d.plan.workingOn}`] : []),
        ...d.plan.goals,
        ...(d.plan.reviewDate ? [`Review date: ${d.plan.reviewDate}`] : []),
      ]
    : [];
  const lines = [
    '1. Safety first',
    ...list(safety, 'No open safety flags.', 6),
    ...d.lowestDays.slice(0, 2).map((l) => `- ${l}`),
    '',
    '2. Carried from earlier sessions',
    ...list([...d.carriedFromLastNote.map((t) => `To pick up from your last note: ${t}`), ...(d.earlierSessions ?? [])], 'No earlier session notes saved.', 6),
    '',
    '3. Since you last met',
    ...list(figures, 'No check-ins recorded yet.', 5),
    ...d.inTheirWords.slice(-2).map((q) => `- In their words: ${q}`),
    '',
    '4. Between-session work',
    ...list(practiceLines, 'No practices sent yet.', 5),
    ...d.toolsUsed.slice(-3).map((u) => `- Chose themselves: ${u}`),
    '',
    '5. What they want to bring',
    ...list(d.clientTopics.map((t) => `From them: ${t}`), 'They have not added any topics.', 5),
    ...d.therapistTopics.slice(0, 3).map((t) => `- From you: ${t}`),
    '',
    '6. Plan and goals',
    ...list(planLines, 'No treatment plan saved yet.', 8),
    '',
    '7. Suggested focus and questions',
    '- The written suggestions are unavailable right now, so this brief lists the records only. Clinical judgement remains with you.',
    '',
    `Based on: ${m.checkInsSinceLastSession} check-in${m.checkInsSinceLastSession === 1 ? '' : 's'}, ${d.practices.sent} practice${d.practices.sent === 1 ? '' : 's'} and ${d.clientTopics.length} topic${d.clientTopics.length === 1 ? '' : 's'} since ${d.sinceLastSessionLabel}.`,
  ];
  return lines.join('\n');
}
