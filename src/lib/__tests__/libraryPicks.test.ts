import { describe, expect, it } from 'vitest';
import { FOCUS_TOPICS } from '@/config/focusTopics';
import { FOCUS_READS, MOMENT_READS } from '@/config/focusReads';
import { LIBRARY_LIST } from '@/config/libraryLists';
import { MOMENT_GROUPS } from '@/config/momentGroups';
import { focusIdsForSuggestions, focusIdsLike } from '@/lib/focusWords';
import { pickLibraryReads, writingFocus } from '@/lib/libraryPicks';

const ids = (input: Partial<Parameters<typeof pickLibraryReads>[0]>) => pickLibraryReads({ focusIds: [], momentCounts: {}, ...input }).map((g) => g.id);
const LEADS_TO_PEOPLE = ['hurt_myself_when_too_much', 'thoughts_that_scare_me'];

describe('Library reads picked for someone', () => {
  it('has real reads for every focus area and every Moment, and none for self-harm answers', () => {
    const real = new Set(LIBRARY_LIST.map((g) => g.id));
    for (const id of Object.keys(FOCUS_TOPICS)) {
      if (LEADS_TO_PEOPLE.includes(id)) expect(FOCUS_READS[id], id).toBeUndefined();
      else expect(FOCUS_READS[id]?.length, id).toBeGreaterThan(1);
    }
    for (const id of [...Object.values(FOCUS_READS).flat(), ...Object.values(MOMENT_READS)]) expect(real.has(id), id).toBe(true);
    for (const item of MOMENT_GROUPS.flatMap((g) => g.items)) expect(MOMENT_READS[item.id], item.id).toBeTruthy();
  });

  it('gives each focus area its own read before a second one for any of them', () => {
    expect(ids({ focusIds: ['sleep_stopped_working', 'getting_married_or_engaged'] })).toEqual(['sleep', 'life-transitions', 'racing-mind-at-night', 'needs-in-relationships']);
  });

  it('keeps one place for what they wrote this week, and never uses crisis writing', () => {
    const focusIds = ['feel_lonely', 'anger_dont_know', 'worried_about_money', 'panic_attacks'];
    expect(ids({ focusIds, recentWriting: ['Lay awake, no sleep at all'] })).toEqual(['loneliness-connection', 'anger-secondary-emotion', 'financial-stress', 'sleep']);
    expect(writingFocus(['I want to kill myself, cannot sleep'])).toEqual([]);
  });

  it('uses Moments opened at least twice only to fill what is left', () => {
    expect(ids({ momentCounts: { heartbreak: 3, low: 1 } })).toEqual(['why-breakups-hurt']);
    expect(ids({ focusIds: LEADS_TO_PEOPLE })).toEqual([]);
    expect(ids({})).toEqual([]);
  });
});

describe('Areas in someone\'s own words', () => {
  it('finds the closest focus area for what they typed or noted', () => {
    expect(focusIdsLike('My manager keeps changing my shifts')).toEqual(['work_stressing_me']);
    expect(focusIdsLike('Since my dad died in May')).toEqual(['grieving_someone', 'conflict_with_family']);
    expect(focusIdsForSuggestions(['feel_stuck'], ['IVF round three'], { feel_stuck: 'I owe money on two cards' })).toEqual(['feel_stuck', 'pregnancy_loss', 'worried_about_money']);
    expect(focusIdsLike("I don't know")).toEqual([]);
  });

  it('only ever leads to human help when the words may mean danger', () => {
    expect(focusIdsLike('I want to end my life because of work')).toEqual(['thoughts_that_scare_me']);
  });

  it('points at areas that exist', () => {
    for (const text of ['panic', 'sleep', 'debt', 'exam', 'affair', 'my son', 'dementia', 'wedding', 'adhd', 'wine', 'betting', 'binge', 'pmdd', 'pain', 'racist', 'gay', 'church', 'ptsd', 'childhood', 'perfectionism', 'burnout', 'anxiety', 'depressed', 'stress', 'decision']) {
      const found = focusIdsLike(text);
      expect(found.length, text).toBeGreaterThan(0);
      for (const id of found) expect(FOCUS_TOPICS[id], text).toBeTruthy();
    }
  });
});
