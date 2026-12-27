import { describe, it, expect } from 'vitest';
import { applyWeek, buildWeek, checkInWords, exerciseWords, summaryStart, weekLines } from '../../../supabase/functions/generate-session-prep/week';
import { buildFallbackBrief } from '../../../supabase/functions/generate-session-prep/brief';
import { parseGuideBrief, parseSessionBrief } from '@/lib/sessionBrief';

const base = { reflections: [], writing: [], tools: [], assignments: [], since: '2026-03-02T17:00:00Z', now: '2026-03-09T09:00:00Z', timeZone: 'Europe/London' };
const checkIns = [
  { created_at: '2026-02-20T09:00:00Z', entry_type: 'check_in', mode: 'flow_v1', opening_answer: 'Before the last session' },
  { created_at: '2026-03-03T20:10:00Z', entry_type: 'check_in', mode: 'flow_v1', opening_answer: 'I froze when my manager asked for the update.', one_sentence: 'I sat in the car for twenty minutes after.', reflection: 'That sounds so hard.', mood_words: ['anxious', 'ashamed'], body_zones: ['tight_chest'], mood_int: 2, next_steps: { steps: [{ title: 'Write the first sentence down' }] } },
  { created_at: '2026-03-06T08:00:00Z', entry_type: 'moment', mode: 'moment', moment_type: 'hard_conversation', free_text: 'Need to tell her before Friday.', trigger_text: 'Her text at breakfast', helped_response: 'better' },
];
const week = buildWeek({
  ...base, checkIns,
  writing: [{ created_at: '2026-03-06T08:01:00Z', text: 'Need to tell her before Friday.' }],
  tools: [{ created_at: '2026-03-06T21:00:00Z', tool_type: 'worry_tree', entry_data: { worry: 'Losing the job', intensity: 8, mood_after: 'better', id: 'abc' } }],
  assignments: [{ title: 'Ten minute walk', completed_at: '2026-03-07T12:00:00Z', client_notes: 'Went with my sister.' }],
});

describe('their week, day by day', () => {
  it('lists every day since the last session, and says when nothing was shared', () => {
    expect(week.rows.map((r) => (r.kind === 'day' ? r.day.label : r.label))).toEqual(['Tue 3 Mar', 'Wed 4 Mar to Thu 5 Mar', 'Fri 6 Mar', 'Sat 7 Mar', 'Sun 8 Mar']);
    expect(week.overview).toBe('They shared something on 3 days: 1 check-in, 1 Moment and 1 exercise. Nothing was shared on Wed 4 Mar to Thu 5 Mar and Sun 8 Mar.');
  });

  it('keeps the whole answer, the feelings, the body, what they tried and how it left them', () => {
    const [tue, fri, sat] = week.days;
    expect(tue.entries[0]).toMatchObject({ when: 'Evening', words: 'I froze when my manager asked for the update. I sat in the car for twenty minutes after.', appSuggested: ['Write the first sentence down'] });
    expect(tue).toMatchObject({ felt: ['anxious', 'ashamed'], body: ['tight chest'] });
    expect(fri.entries.map((e) => e.from)).toEqual(['Moment: Hard conversation', 'Exercise: Worry tree']); // the same words saved twice count once
    expect(fri.after).toEqual(['Hard conversation: felt better', 'Worry tree: felt better']);
    expect(sat.tried).toEqual(['Ten minute walk (you set this)']);
  });

  it("never passes off Thera's reply, a button label or a rating as the client's words", () => {
    expect(checkInWords(checkIns[1])).not.toContain('That sounds so hard');
    expect(checkInWords({ mode: 'quick', free_text: 'Work, Sleep' })).toBe('');
    expect(exerciseWords({ worry: 'Losing the job', intensity: 8, mood_after: 'better' })).toBe('Losing the job');
    expect(weekLines(week).join('\n')).not.toMatch(/\b8\b(?! Mar)|\/10/);
    const evening = buildWeek({ ...base, checkIns: [{ created_at: '2026-03-04T21:00:00Z', entry_type: 'check_in', mode: 'evening_ritual', feeling_tags: ['evening_ritual'], reflection_text: 'A calmer day' }] });
    expect(evening.days[0].felt).toEqual([]);
  });

  it("uses the client's own time zone for the day", () => {
    const late = [{ created_at: '2026-03-04T03:30:00Z', entry_type: 'check_in', mode: 'flow_v1', opening_answer: 'Could not sleep' }];
    expect(buildWeek({ ...base, checkIns: late, timeZone: 'America/New_York' }).days[0].label).toBe('Tue 3 Mar');
    expect(buildWeek({ ...base, checkIns: late, timeZone: 'not a zone' }).days[0].label).toBe('Wed 4 Mar');
  });

  it('keeps what the model wrote for real days, fills the ones it missed and drops the ones it made up', () => {
    const written = ['1. Safety', '- No open safety flags or alerts.', '', '2. Their week', 'It started badly at work and eased by the weekend.', '- Tue 3 Mar | They froze in front of their manager and sat in the car afterwards. | Felt: furious', '- Sun 8 Mar | They went to church.', '', '3. In their words', '- "I froze" | Check-in · Tue 3 Mar', '', '4. What they are going through', '- [New] Work.', '', '7. Focus for this session', 'Focus: The freeze.'].join('\n');
    const b = parseSessionBrief(applyWeek(written, week))!;
    expect(b.week).toBe('It started badly at work and eased by the weekend.');
    expect(b.days.map((d) => [d.day, d.quiet])).toEqual([['Tue 3 Mar', false], ['Wed 4 Mar to Thu 5 Mar', true], ['Fri 6 Mar', false], ['Sat 7 Mar', false], ['Sun 8 Mar', true]]);
    expect(b.days[0]).toMatchObject({ text: 'They froze in front of their manager and sat in the car afterwards.', felt: ['anxious', 'ashamed'] });
    expect(b.days[2].text).toContain('Need to tell her before Friday');
    expect(b.quotes).toHaveLength(1);
    expect(b.focus).toBe('The freeze.');
  });

  it('the record-only hand-over keeps what helped, what was agreed and their topics', () => {
    const text = buildFallbackBrief({
      client: { name: 'Jordan', goals: [] }, sinceLastSessionLabel: 'Mon 2 Mar',
      measurementSummary: { checkInCount90Days: 2, checkInsSinceLastSession: 2, dominantEmotionWords: [] },
      inTheirWords: [], practices: { sent: 2, completed: 1, overdue: [], items: ['Ten minute walk'] }, toolsUsed: [],
      clientTopics: ['The meeting'], therapistTopics: [], carriedFromLastNote: ['Try telling her'],
      plan: null,
      risk: { activeRiskFlags: [], recentResolvedRiskFlags: [], safeguardingAlerts: [] }, lowestDays: [], clinicalTimeline: [], week,
    });
    const b = parseGuideBrief(text)!;
    expect(b.since).toContain('Jordan shared something on');
    expect(b.points[0].title).toBe('The meeting');
    expect(b.helped[0].what).toContain('Hard conversation: felt better');
    expect(b.fromLast.map((x) => x.agreed)).toEqual(['Try telling her', 'Ten minute walk']);
    expect(text).not.toMatch(/Body:|Tried:|After:/);
  });

  it('shows at most fourteen days and says how many came before', () => {
    const many = Array.from({ length: 20 }, (_, i) => ({ created_at: new Date(Date.UTC(2026, 1, 1 + i, 12)).toISOString(), entry_type: 'check_in', mode: 'flow_v1', opening_answer: `Day ${i}` }));
    const w = buildWeek({ ...base, since: '2026-01-31T12:00:00Z', now: '2026-02-21T09:00:00Z', checkIns: many });
    expect(w.days).toHaveLength(14);
    expect(w.rows[0]).toEqual({ kind: 'earlier', label: 'Before Sat 7 Feb', count: 6 });
  });

  it('says nothing about a week with nothing in it', () => {
    const w = buildWeek({ ...base, checkIns: [] });
    expect(w.rows).toEqual([]);
    expect(applyWeek('2. Their week\nNothing recorded since you last met.', w)).toBe('2. Their week\nNothing recorded since you last met.');
  });

  it('names a journal entry as one, and never presents suggested steps as the client\'s plan', () => {
    const w = buildWeek({ ...base, checkIns: [
      { created_at: '2026-03-04T08:00:00Z', entry_type: 'journal', free_text: 'Telling my flatmate helped.' },
      { created_at: '2026-03-04T07:00:00Z', entry_type: 'check_in', opening_answer: 'I barely slept.', next_steps: { steps: [{ title: 'Slow breathing' }] } },
    ] });
    const day = weekLines(w).join(' ');
    expect(day).toContain('Journal: "Telling my flatmate helped."');
    expect(day).toContain('The app suggested: Slow breathing.');
    expect(day).not.toMatch(/planned/i);
    expect(w.overview).toContain('1 check-in and 1 piece of writing');
  });
});

describe('where the summary starts', () => {
  const fallback = '2026-09-28T00:00:00.000Z';
  const connectedAt = '2026-12-27T04:38:00.000Z';
  const checkIn = { created_at: '2026-12-27T03:49:00.000Z', entry_type: 'check_in', opening_answer: 'Nervous about the presentation' };
  it('includes something the client shared from before connecting', () => {
    const since = summaryStart({ connectedAt, shared: [checkIn], fallback });
    expect(since).toBe(checkIn.created_at);
    const week = buildWeek({ checkIns: [checkIn], reflections: [], writing: [], tools: [], assignments: [], since, now: '2026-12-27T05:00:00.000Z' });
    expect(week.days).toHaveLength(1);
    expect(week.overview).toContain('1 check-in');
  });
  it('starts at the last session once they have met', () => {
    expect(summaryStart({ lastSession: '2026-12-20T10:00:00.000Z', connectedAt, shared: [checkIn], fallback })).toBe('2026-12-20T10:00:00.000Z');
  });
  it('starts at the connection when nothing is shared', () => {
    expect(summaryStart({ connectedAt, shared: [], fallback })).toBe(connectedAt);
    expect(summaryStart({ shared: [], fallback })).toBe(fallback);
  });
});
