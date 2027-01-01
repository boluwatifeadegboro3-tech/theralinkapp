import { describe, it, expect } from 'vitest';
import { parseGuideBrief, parseSessionBrief } from '@/lib/sessionBrief';
import { BRIEF_HEADINGS, BRIEF_SYSTEM_PROMPT, buildFallbackBrief, findHardToSay, type BriefDataset } from '../../../supabase/functions/generate-session-prep/brief';

const sample = `1. Safety
- No open safety flags or alerts.

2. Their week
A hard start after the Monday review at work; steadier from Thursday once they talked to their sister.

3. In their words
- "I froze again when my manager asked for the update." | Check-in · Tue 4 Mar
- "Writing the first sentence down helped." | Moment "Before a hard conversation" · Fri 7 Mar

4. What they are going through
- [4 of 6] Work pressure, mostly the manager and the Friday deadline.
- [New] Their sister came up for the first time.
- [Helped] Used "Before a hard conversation" twice.

5. They may not bring up
- [Hard to say] Wrote twice that they "don't know why" Sundays feel heavy. Ask about Sunday evenings.
- [Not done] Worry Tree, due Wed 5 Mar.

6. They want to talk about
- From them: The argument with my sister

7. Focus for this session
Focus: The freeze with the manager, which is in most entries.
- Ask: "What happened just before you froze on Tuesday?"
- Ask: "Where else could the first sentence help?"

8. From your earlier notes
- Mon 17 Feb: agreed to tell her sister

9. Plan and goals
- No treatment plan saved yet.

Based on: 6 check-ins, 3 Moments and 2 practices since Mon 3 Mar.`;

const oldShape = `1. Safety
- No open safety flags or alerts.

2. In their words
- "I froze again." | Check-in · Tue 4 Mar

3. What has been going on
- [4 of 6] Work pressure.

4. They want to talk about
- No topics added.

5. Start with
Focus: The freeze with the manager.

6. From your earlier notes
- No earlier session notes saved.

7. Plan and goals
- No treatment plan saved yet.`;

const empty: BriefDataset = {
  client: { name: 'Jordan', goals: [] },
  sinceLastSessionLabel: 'Mon 3 Mar',
  measurementSummary: { checkInCount90Days: 0, checkInsSinceLastSession: 0, dominantEmotionWords: [] },
  inTheirWords: [], practices: { sent: 0, completed: 0, overdue: [], items: [] }, toolsUsed: [],
  clientTopics: [], therapistTopics: [], carriedFromLastNote: [], plan: null,
  risk: { activeRiskFlags: [], recentResolvedRiskFlags: [], safeguardingAlerts: [] },
  lowestDays: [], clinicalTimeline: [],
};

describe('session brief', () => {
  it('the server writes the headings the screen reads', () => {
    const text = buildFallbackBrief(empty);
    BRIEF_HEADINGS.forEach((h, i) => expect(text).toContain(`${i + 1}. ${h}`));
    expect(parseGuideBrief(text)).not.toBeNull();
  });

  it('reads every section of a written brief', () => {
    const b = parseSessionBrief(sample)!;
    expect(b.safety).toEqual([]);
    expect(b.week).toContain('steadier from Thursday');
    expect(b.mayNotSay.map((m) => m.tag)).toEqual(['Hard to say', 'Not done']);
    expect(b.quotes[0]).toEqual({ text: 'I froze again when my manager asked for the update.', source: 'Check-in · Tue 4 Mar' });
    expect(b.goingOn.map((g) => g.tag)).toEqual(['4 of 6', 'New', 'Helped']);
    expect(b.bring).toEqual([{ from: 'them', text: 'The argument with my sister' }]);
    expect(b.focus).toContain('freeze with the manager');
    expect(b.questions).toHaveLength(2);
    expect(b.earlier).toEqual(['Mon 17 Feb: agreed to tell her sister']);
    expect(b.plan).toEqual([]);
    expect(b.basedOn).toContain('6 check-ins');
  });

  it('still reads briefs saved in the previous shape', () => {
    const b = parseSessionBrief(oldShape)!;
    expect(b.week).toBe('');
    expect(b.mayNotSay).toEqual([]);
    expect(b.goingOn[0].tag).toBe('4 of 6');
    expect(b.focus).toContain('freeze');
  });

  it('notices lines that were hard to put into words', () => {
    expect(findHardToSay([
      { text: "I don't know why Sundays feel so heavy", source: 'Check-in', date: 'Sun 2 Mar' },
      { text: 'Work was busy', source: 'Check-in', date: 'Mon 3 Mar' },
      { text: "Something feels off and I can't explain it", source: 'Journal', date: 'Tue 4 Mar' },
    ])).toEqual([
      '"I don\'t know why Sundays feel so heavy" (Check-in, Sun 2 Mar)',
      '"Something feels off and I can\'t explain it" (Journal, Tue 4 Mar)',
    ]);
  });

  it('shows older briefs the old way', () => {
    expect(parseSessionBrief('1. Safety first\n- x\n3. Since you last met\n- y')).toBeNull();
  });

  it('the record-only brief reads back with topics, words and practices, and no numbers', () => {
    const text = buildFallbackBrief({
      ...empty,
      measurementSummary: { checkInCount90Days: 6, checkInsSinceLastSession: 3, dominantEmotionWords: ['Anxious (3)'] },
      inTheirWords: [{ text: 'I could not face the meeting', source: 'Check-in', date: 'Tue 4 Mar' }],
      practices: { sent: 2, completed: 1, overdue: ['Worry Tree (due Wed 5 Mar)'], items: [] },
      clientTopics: ['The argument with my sister'],
      hardToSay: ['"I don\'t know why" (Check-in, Sun 2 Mar)'],
    });
    const b = parseGuideBrief(text)!;
    expect(b.points.map((p) => p.title)).toEqual(['The argument with my sister', 'Something hard to put into words', 'Their latest words', 'A practice not done yet']);
    expect(b.points[2].said[0].text).toBe('I could not face the meeting');
    expect(b.recordOnly).toBe(true);
    expect(text).not.toMatch(/\b\d+ (check-ins?|of \d)|\/5|\/10|\(3\)/i);
  });

  it('asks the AI for one layout only, in the order the screen reads it', () => {
    const asked = [...BRIEF_SYSTEM_PROMPT.matchAll(/^(\d+)\. (.+)$/gm)].map((m) => `${m[1]}. ${m[2]}`);
    expect(asked).toEqual(BRIEF_HEADINGS.map((h, i) => `${i + 1}. ${h}`));
  });

  it('reads each day with what happened and the feelings they chose', () => {
    const b = parseGuideBrief('1. Since last session\nA hard week.\n2. Their days\n- Tue 29 Dec | Said no to Saturday. | proud, guilty\n- Wed 30 Dec | Walked home.\n3. Points to talk about\n- Point: Saying no')!;
    expect(b.since).toBe('A hard week.');
    expect(b.days).toEqual([{ day: 'Tue 29 Dec', text: 'Said no to Saturday.', felt: 'proud, guilty' }, { day: 'Wed 30 Dec', text: 'Walked home.', felt: '' }]);
    expect(b.points).toHaveLength(1);
  });

  it('an empty record says so without inventing anything', () => {
    const b = parseGuideBrief(buildFallbackBrief(empty))!;
    expect(b).toMatchObject({ since: '', points: [], fromLast: [], helped: [], changed: [] });
  });
});
