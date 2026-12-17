// The pre-session brief: what a therapist needs in the two minutes before a
// session, in the order they need it. Kept apart from the request handler so
// the headings, the instructions and the no-AI fallback stay in step and can
// be tested without calling a model.

export const BRIEF_HEADINGS = [
  'Safety',
  'In their words',
  'What has been going on',
  'They want to talk about',
  'Start with',
  'From your earlier notes',
  'Plan and goals',
] as const;

export interface BriefDataset {
  client: { name: string; goals: string[]; copingPatterns?: string[]; profileNotes?: string };
  sinceLastSessionLabel: string;
  measurementSummary: {
    checkInCount90Days: number;
    checkInsSinceLastSession: number;
    dominantEmotionWords: string[];
    assessments?: string[];
  };
  /** Their own words since the last session: { text, source, date }. */
  inTheirWords: { text: string; source: string; date: string }[];
  /** Moments they used since the last session and what they said helped. */
  momentsUsed?: string[];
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

export const BRIEF_SYSTEM_PROMPT = `You prepare a therapist for a session that starts in a few minutes. They read it once, quickly, so it must be short and specific. Everything comes from what the client did and wrote in Theralink and what the therapist recorded.

You do not diagnose, label or interpret beyond the evidence, and you do not replace the therapist's judgement.

Rules:
- Never give mood, stress, sleep or energy ratings or scores, and never describe them as numbers or trends. Work from their words.
- Report only what is in the data. A single entry is not a pattern. Never invent a cause.
- Plain clinical English. No internal names, codes, snake_case or JSON keys. No introduction, no closing remarks, no bold or markdown other than what is shown below.
- Keep every line under 30 words.

Output exactly these numbered headings, in this order, with lines in exactly these shapes:

1. Safety
One line per open risk flag or unreviewed safeguarding alert, with its date, starting "- ". If there is none, write exactly "- No open safety flags or alerts."

2. In their words
At most two lines, the most telling short quotes from inTheirWords since the last session, each shaped exactly:
- "quote" | source · date
Use the source and date given. If there is nothing, write "- Nothing written since you last met."

3. What has been going on
Two to four lines, most important first, each shaped exactly:
- [tag] sentence
The tag is one to three words: how often it came up ("4 of 6", "3 entries"), "New" for something first mentioned since the last session, "Helped" for what they said helped or practices done, or "Overdue" for practice not done. Name situations and people concretely (the manager, the Friday deadline, their sister). Include the Moments they used and what they said helped, and how their practices went. If there is nothing, write "- [Quiet] No entries since you last met."

4. They want to talk about
Topics the client added, word for word, as "- From them: topic". Then topics the therapist added as "- From you: topic". If none, write "- No topics added."

5. Start with
One line starting "Focus: " naming the single most useful place to start and why, tied to the evidence above, and anything to leave time for. Then up to two lines starting "- Ask: " with an open question phrased as the therapist would say it aloud, in quotation marks.

6. From your earlier notes
Up to four lines from the therapist's earlier session notes that still matter today, each with the note's date: what was agreed, dates or events coming up (say if the date has passed), and anything they wrote to pick up. If there are none, write "- No earlier session notes saved."

7. Plan and goals
Up to four lines: what they are working on, each goal and where it stands, and the review date if near or past. If there is no plan, write "- No treatment plan saved yet."

End with one final line starting "Based on:" stating what this rests on, for example "Based on: 6 check-ins, 3 Moments and 2 practices since Mon 3 Mar."`;

const list = (items: string[], empty: string, max = 4) =>
  (items.length ? items.slice(0, max).map((i) => `- ${i}`) : [`- ${empty}`]);

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;

/** The brief written straight from the records, used when no AI reply is available. Never estimates. */
export function buildFallbackBrief(d: BriefDataset): string {
  const m = d.measurementSummary;
  const safety = [...d.risk.activeRiskFlags.map((f) => `Open flag: ${f}`), ...d.risk.safeguardingAlerts.filter((s) => s.includes('(not reviewed)')).map((s) => `Alert: ${s}`)];
  const quotes = d.inTheirWords.slice(-2).map((q) => `"${q.text}" | ${q.source} · ${q.date}`);
  const going: string[] = [];
  if (m.checkInsSinceLastSession > 0) going.push(`[${plural(m.checkInsSinceLastSession, 'check-in')}] Since ${d.sinceLastSessionLabel}.${m.dominantEmotionWords.length ? ` Feelings chosen most: ${m.dominantEmotionWords.slice(0, 4).join(', ')}.` : ''}`);
  (d.momentsUsed ?? []).slice(-2).forEach((u) => going.push(`[Moment] ${u}`));
  if (d.practices.sent) going.push(`[Practices] ${d.practices.completed} of ${d.practices.sent} practices done.`);
  d.practices.overdue.slice(0, 2).forEach((o) => going.push(`[Overdue] ${o}`));
  const bring = [...d.clientTopics.map((t) => `From them: ${t}`), ...d.therapistTopics.slice(0, 3).map((t) => `From you: ${t}`)];
  const planLines = d.plan
    ? [
        ...(d.plan.workingOn ? [`Working on: ${d.plan.workingOn}`] : []),
        ...d.plan.goals,
        ...(d.plan.reviewDate ? [`Review date: ${d.plan.reviewDate}`] : []),
      ]
    : [];
  const lines = [
    '1. Safety',
    ...list(safety, 'No open safety flags or alerts.', 6),
    '',
    '2. In their words',
    ...list(quotes, 'Nothing written since you last met.', 2),
    '',
    '3. What has been going on',
    ...list(going, '[Quiet] No entries since you last met.', 4),
    '',
    '4. They want to talk about',
    ...list(bring, 'No topics added.', 6),
    '',
    '5. Start with',
    d.clientTopics.length ? `Focus: Start with what they asked to talk about: ${d.clientTopics[0]}.` : 'Focus: The written suggestions are unavailable right now, so this brief lists the records only.',
    '',
    '6. From your earlier notes',
    ...list([...d.carriedFromLastNote.map((t) => `To pick up from your last note: ${t}`), ...(d.earlierSessions ?? [])], 'No earlier session notes saved.', 4),
    '',
    '7. Plan and goals',
    ...list(planLines, 'No treatment plan saved yet.', 4),
    '',
    `Based on: ${plural(m.checkInsSinceLastSession, 'check-in')}, ${plural(d.practices.sent, 'practice')} and ${plural(d.clientTopics.length, 'topic')} since ${d.sinceLastSessionLabel}.`,
  ];
  return lines.join('\n');
}
