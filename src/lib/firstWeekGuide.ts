// "Your first week": seven short steps, each one applied to something the
// person chose as a focus area, so the week works on what they came for.
// Everything here is authored text. Nothing is inferred about the person:
// the only personal input is the list of areas they selected themselves.

import { LIFE_EXPERIENCE_GROUPS, type LifeExperienceGroup } from '@/lib/lifeExperiences';

export const FIRST_WEEK_DAYS = 7;

export interface FocusPick {
  /** Taxonomy group, or null for something the person typed themselves. */
  group: LifeExperienceGroup | null;
  /** The area in the person's own or chosen words. */
  label: string;
}

export interface FirstWeekDayGuide {
  day: number;
  /** Why this step matters, in a therapist's plain words. */
  why: string;
  /** The chosen area this day is applied to; null when none was chosen. */
  focus: FocusPick | null;
  /** How to apply today's step to that area. */
  lens: string;
  /** Something small to carry into the rest of the day. */
  untilThen: string | null;
  /** What tomorrow's step is for. */
  tomorrow: string | null;
}

const GROUP_OF_ITEM: Record<string, LifeExperienceGroup> = {};
LIFE_EXPERIENCE_GROUPS.forEach((g) => g.items.forEach((i) => { GROUP_OF_ITEM[i.id] = g.id; }));

/**
 * Orders the chosen areas so each group gets a turn before any group gets a
 * second one, then the person's own typed entries. Unknown ids are dropped.
 */
export function orderFocusPicks(ids: string[], customEntries: string[], labelFor: (id: string) => string): FocusPick[] {
  const byGroup = new Map<LifeExperienceGroup, string[]>();
  for (const id of ids) {
    const group = GROUP_OF_ITEM[id];
    if (!group) continue;
    byGroup.set(group, [...(byGroup.get(group) ?? []), id]);
  }
  const customs = customEntries.map((c) => c.trim()).filter(Boolean);
  const picks: FocusPick[] = [];
  const longest = Math.max(0, ...[...byGroup.values()].map((v) => v.length));
  for (let round = 0; round < Math.max(longest, 1); round += 1) {
    for (const [group, items] of byGroup) {
      if (items[round]) picks.push({ group, label: labelFor(items[round]) });
    }
    if (round === 0) customs.forEach((label) => picks.push({ group: null, label }));
  }
  return picks;
}

/** The area a given day is applied to. Days 1 to 6 take turns; day 7 looks back over all of them. */
export function focusForDay(day: number, picks: FocusPick[]): FocusPick | null {
  if (!picks.length || day >= FIRST_WEEK_DAYS) return null;
  return picks[(day - 1) % picks.length];
}

const WHY: Record<number, string> = {
  1: 'Before anything can change, it helps to see clearly what you are carrying. Most people find the list is shorter, and more specific, than the feeling.',
  2: 'Stress is in the body before it is a thought. A longer out-breath slows the heart and tells the body it is safe enough to settle.',
  3: 'A feeling usually follows a thought that arrives too fast to notice. Catching it in words is the skill the rest of the week builds on.',
  4: 'A balanced thought is not positive thinking. It is the fuller picture, including the parts a stressed mind leaves out.',
  5: 'Hard moments rarely come from nowhere. Knowing what sets them off gives you a few seconds of warning, and a choice.',
  6: 'How you speak to yourself after a hard moment decides how long it lasts. This is practice, not a change of personality.',
  7: 'Looking back turns a week of exercises into something you know about yourself.',
};

const TOMORROW: Record<number, string> = {
  1: 'Tomorrow you learn the quickest way to settle your body when one of these flares up.',
  2: 'Tomorrow you look at what your mind says when the pressure rises.',
  3: 'Tomorrow you take this same thought and test it.',
  4: 'Tomorrow you map what sets things off, so hard moments stop arriving as a surprise.',
  5: 'Tomorrow is about the voice you use with yourself when things go wrong.',
  6: 'Tomorrow you look back over the week in your own words and choose what to keep.',
};

const UNTIL_THEN: Record<number, string> = {
  1: 'Until then, when one of these comes up, notice it and name it to yourself. That is all.',
  2: 'Until then, try three slow out-breaths the next time you feel your shoulders rise.',
  3: 'Until then, if the thought returns, say "there is that thought again" and carry on.',
  4: 'Until then, read your balanced thought once more this evening.',
  5: 'Until then, if one of these shows up, take one slow breath before you respond.',
  6: 'Until then, when the critic speaks, answer once with the kinder line you wrote.',
};

const GENERIC_LENS: Record<number, string> = {
  1: 'Start with what brought you here, in your own words, then anything else that is weighing on you.',
  2: 'Use this the next time it starts to build, before you do anything else.',
  3: 'Catch the thought that comes with it, the sentence your mind repeats most.',
  4: 'Write what you know for certain, and what your mind has been filling in.',
  5: 'Notice what comes just before it: a time of day, a place, a person, being tired.',
  6: 'Write what you tell yourself about it, then what you would say to a friend in the same place.',
  7: 'For each thing you worked on, note one thing you understand better than you did a week ago.',
};

const LENS: Record<LifeExperienceGroup, Record<number, string>> = {
  daily_life_and_self: {
    1: 'List what is taking up the most room in your head and body right now. Naming it is the first way to make it smaller.',
    2: 'When your mind will not slow down, the out-breath is the one lever you can pull directly. Use it again tonight before bed.',
    3: 'Notice the thought that arrives when everything feels too much, often something like "I can\'t cope with this".',
    4: 'Yesterday\'s thought probably leaves out the days you did cope. Write the version that includes them.',
    5: 'Look for what comes just before the overwhelm: a time of day, too little sleep, too many open tasks.',
    6: 'Tiredness makes the inner voice harsher. Write what you would say to a friend who was this worn out.',
  },
  relationships: {
    1: 'Include the people in it: who you are worried about, missing or in conflict with.',
    2: 'Slow breathing before a hard conversation, or after one, brings your body down so you can choose your words.',
    3: 'Catch the thought you have about what the other person thinks or feels about you.',
    4: 'You cannot read their mind. Write what you actually know, and what you are filling in.',
    5: 'Notice what sets it off: a tone of voice, silence after a message, being left out.',
    6: 'Write what you tell yourself about why this is hard, then what a kind friend would say.',
  },
  loss_and_change: {
    1: 'Name what has changed or who is missing. Grief and change count as weight even on days when nothing new has gone wrong.',
    2: 'Grief moves through the body in waves. A long out-breath will not remove the wave; it helps you stay steady while it passes.',
    3: 'Catch the thought that comes with the ache, such as "I should be over this by now".',
    4: 'Loss has no timetable. Write a version that makes room for missing them and for carrying on.',
    5: 'Notice what brings it back: dates, places, songs, quiet evenings. Knowing them lets you plan for them.',
    6: 'Write what you tell yourself about how you are handling this, then what you would say to someone else in your place.',
  },
  identity_and_meaning: {
    1: 'Include the doubts about yourself: where you feel not good enough, lost or unsure who you are.',
    2: 'Self-doubt tightens the chest and shortens the breath. Slowing it gives you a steadier place to think from.',
    3: 'Catch the sentence you say about yourself most often.',
    4: 'Treat yesterday\'s sentence as a claim, not a fact. Write what the evidence on both sides shows.',
    5: 'Notice when the doubt is loudest: comparing yourself, being watched, making a mistake.',
    6: 'This step matters most for what you chose. Write the critic\'s line, then answer it as you would for someone you respect.',
  },
  work_and_money: {
    1: 'Put the work and money pressures on the page: a deadline, a person, a bill, a decision.',
    2: 'Use this before a meeting, after a difficult email or before you look at your balance.',
    3: 'Catch the thought that arrives with the pressure, such as "If I get this wrong, everything falls apart".',
    4: 'Write what is most likely to happen, not the worst case, and the one step that is in your hands.',
    5: 'Notice what sets it off: Sunday evenings, a name in your inbox, checking your balance.',
    6: 'Write what you tell yourself about your work or money, then a fairer version that includes what you are managing.',
  },
  trauma_and_past: {
    1: 'Name what from the past is showing up in the present. A few words is enough; you do not need to go into detail.',
    2: 'When the past comes back, a slow out-breath and feeling your feet on the floor remind your body that it is now, not then.',
    3: 'Catch the present-day thought the past brings with it, such as "It is happening again". Stay with today only.',
    4: 'Write what is different now: where you are, how old you are, what you can do today that you could not then.',
    5: 'Notice what brings it back: sounds, places, a tone of voice. Go gently. If it becomes too much, stop and open Calm now.',
    6: 'Many people blame themselves for what happened to them. Write what you would say to anyone else who had lived it.',
  },
  parenthood: {
    1: 'Include what parenting is asking of you right now, and what you are worried about for your child.',
    2: 'Use this in the moment before you respond to your child, or in the minute after bedtime.',
    3: 'Catch the thought you have about yourself as a parent, such as "I am getting this wrong".',
    4: 'Write the version that includes what you did today that was good enough.',
    5: 'Notice what tips you over: tiredness, mornings, noise, having no time alone.',
    6: 'Write what the critic says about your parenting, then what you would say to another parent on the same day.',
  },
  big_life_moments: {
    1: 'Name the change or decision in front of you and what about it feels heaviest.',
    2: 'Uncertainty keeps the body braced. Slow breathing lets it stand down while the question stays open.',
    3: 'Catch the "what if" that repeats most.',
    4: 'Write what you know, what you do not know yet, and what you can decide this week.',
    5: 'Notice what sets off the worry: other people\'s opinions, deadlines, thinking late at night.',
    6: 'Write what you tell yourself about where your life should be by now, then a fairer version.',
  },
  hidden_struggles: {
    1: 'Write down what you have been carrying on your own. This page is private to you.',
    2: 'Holding something in takes effort the body feels. A few slow breaths give it a rest.',
    3: 'Catch the thought that keeps you quiet, such as "They would think less of me".',
    4: 'Write what you would think of a friend who told you the same thing.',
    5: 'Notice when it weighs most: being asked how you are, being alone at night, seeing certain people.',
    6: 'Write what shame says about you, then what you would say to someone you care about.',
  },
};

/** The guidance shown with one day's step. */
export function firstWeekGuide(day: number, picks: FocusPick[]): FirstWeekDayGuide {
  const d = Math.min(Math.max(Math.round(day), 1), FIRST_WEEK_DAYS);
  const focus = focusForDay(d, picks);
  const lens = d === FIRST_WEEK_DAYS
    ? GENERIC_LENS[FIRST_WEEK_DAYS]
    : (focus?.group ? LENS[focus.group][d] : GENERIC_LENS[d]);
  return { day: d, why: WHY[d], focus, lens, untilThen: UNTIL_THEN[d] ?? null, tomorrow: TOMORROW[d] ?? null };
}
