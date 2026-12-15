// "Your first week": seven short steps, each one applied to something the
// person chose as a focus area, so the week works on what they came for.
// Each day asks one question about their actual situation and gives one
// practical thing to do about it. Breathing is never the answer to a problem
// that needs solving; it is offered only as an optional extra.
// Everything here is authored text. Nothing is inferred about the person:
// the only personal input is the list of areas they selected themselves.

import { LIFE_EXPERIENCE_GROUPS, type LifeExperienceGroup } from '@/lib/lifeExperiences';

export const FIRST_WEEK_DAYS = 7;

export interface FocusPick {
  /** Taxonomy group, or null for something the person typed themselves. */
  group: LifeExperienceGroup | null;
  /** The area in the person's own or chosen words. */
  label: string;
  /** The chosen item, when it came from the list; lets a day speak to that exact situation. */
  id?: string;
}

export interface FirstWeekDayGuide {
  day: number;
  /** Why this step matters, in a therapist's plain words. */
  why: string;
  /** The chosen area this day is applied to; null when none was chosen. */
  focus: FocusPick | null;
  /** One question about their situation, answered in their own words. Null on the last day. */
  ask: string | null;
  /** The practical thing to do today about that area. */
  lens: string;
  /** Something small to carry into the rest of the day. */
  untilThen: string | null;
  /** What tomorrow's step is for. */
  tomorrow: string | null;
  /** The question tomorrow opens with, for the area tomorrow is applied to; a reason to come back. */
  tomorrowAsk: string | null;
  /** The area tomorrow is applied to. */
  tomorrowFocus: FocusPick | null;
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
      if (items[round]) picks.push({ group, label: labelFor(items[round]), id: items[round] });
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

/** What each day is for. Shown as the day's title. */
export const FIRST_WEEK_TITLES: Record<number, string> = {
  1: 'Say what is actually going on',
  2: 'A plan for the hardest moment',
  3: 'The thought that keeps it going',
  4: 'A fairer way to see it',
  5: 'What sets it off, and what you will do',
  6: 'How you speak to yourself about it',
  7: 'Look back and choose what to keep',
};

const WHY: Record<number, string> = {
  1: 'Nothing gets easier while it stays a blur. Putting the situation into plain words shows you which part hurts most and which part you can do something about.',
  2: 'The worst moments are usually predictable: a time of day, a place, a message. Deciding now what you will do in that moment is what gets you through it when it comes.',
  3: 'Under most stuck situations there is one sentence your mind keeps repeating. Once you can see it written down, you can work with it instead of obeying it.',
  4: 'A fairer view is not positive thinking. It is the whole picture, including the parts a hurting mind leaves out, and it usually points to a next step.',
  5: 'Hard moments rarely come from nowhere. Knowing what sets them off, and having a plan for each one, turns a surprise into something you were ready for.',
  6: 'How you speak to yourself after a hard moment decides how long it lasts. A fairer voice is not letting yourself off; it is what lets you keep going.',
  7: 'Looking back turns a week of small steps into something you know about yourself and can use again.',
};

const TOMORROW: Record<number, string> = {
  1: 'Tomorrow you make a plan for the hardest moment of your day, so it stops catching you out.',
  2: 'Tomorrow you find the thought that keeps this going.',
  3: 'Tomorrow you take that same thought and test it against what you actually know.',
  4: 'Tomorrow you map what sets things off, and decide what you will do each time.',
  5: 'Tomorrow is about the way you speak to yourself when it goes wrong.',
  6: 'Tomorrow you look back over the week in your own words and choose what to keep.',
};

const UNTIL_THEN: Record<number, string> = {
  1: 'Until then, do the one small thing you wrote down. If you did not write one, choose it now.',
  2: 'Until then, use your plan once, even if the moment is a small one. Notice what helped and what you would change.',
  3: 'Until then, when the thought returns, say "there is that thought again" and carry on with what you were doing.',
  4: 'Until then, read your fairer version once this evening and act on the next step it points to.',
  5: 'Until then, when one of these shows up, do what you planned for it rather than what you usually do.',
  6: 'Until then, when the harsh voice speaks, answer it once with the fairer line you wrote.',
};

/** What to carry until tomorrow, written for each kind of difficulty so it follows from that day's step. */
const UNTIL_GROUP: Record<LifeExperienceGroup, Record<number, string>> = {
  daily_life_and_self: {
    1: 'Until then, deal with the one item you marked, or the first ten minutes of it. Leave the rest of the list on the page.',
    2: 'Until then, when it tips into too much, do the first thing you chose and let the rest wait, exactly as you wrote it.',
    3: 'Until then, when that sentence shows up, notice what you were doing just before it. You will use that tomorrow.',
    4: 'Until then, do the first of your three things before you look at anything else.',
    5: 'Until then, make the one change you wrote down, tonight if it is about sleep.',
    6: 'Until then, leave undone the thing you gave yourself permission to drop, and notice that nothing falls apart.',
  },
  relationships: {
    1: 'Until then, do not try to settle it. If you speak to them, say one true thing about how it left you, and nothing about who was right.',
    2: 'Until then, keep to your rule once: write it here first, and send nothing until morning.',
    3: 'Until then, look for one thing they do or say that does not fit that belief. Just one.',
    4: 'Until then, read your "When you..., I felt..., I need..." sentence aloud once. Decide tomorrow whether it should be said.',
    5: 'Until then, use your calm sentence the next time it starts, even if your voice shakes.',
    6: 'Until then, if you owe a repair, send or say its first line. If you do not, put down the part that was never yours.',
  },
  loss_and_change: {
    1: 'Until then, hand one practical thing to someone else, or leave it until next week on purpose.',
    2: 'Until then, tell the person you named when the hard moment is, so they know to check in.',
    3: 'Until then, when that thought comes, add "yet" or "today" to the end of it and see what changes.',
    4: 'Until then, do the ordinary thing you chose to pick back up, even for ten minutes.',
    5: 'Until then, tell one person about the date or place you are dreading, so you do not meet it alone.',
    6: 'Until then, when the blame comes back, read the line about what you could have known at the time.',
  },
  identity_and_meaning: {
    1: 'Until then, notice the next time the doubt speaks, and what you were about to do when it did.',
    2: 'Until then, do the small thing you chose, at the time you set. Done badly still counts.',
    3: 'Until then, count how many times that sentence turns up. Counting it is the start of doubting it.',
    4: 'Until then, read the fair judge\'s version before the next thing that makes you nervous.',
    5: 'Until then, cut the one trigger you chose: mute it, close it or step away from it.',
    6: 'Until then, when the critic speaks, answer it out loud with the line you wrote.',
  },
  work_and_money: {
    1: 'Until then, keep the facts and figures you wrote where you can see them, and add anything you find out.',
    2: 'Until then, do your fifteen minutes on the thing you have been avoiding, then stop.',
    3: 'Until then, when the prediction comes, write down whether it happened today. Keep the tally.',
    4: 'Until then, take the one action in your hands, or contact the person who could help.',
    5: 'Until then, keep the worry to the time you set. Outside it, write the thought down and return to what you were doing.',
    6: 'Until then, ask for the one thing you wrote down. A short message is enough.',
  },
  trauma_and_past: {
    1: 'Until then, be gentle with the rest of today. Do one ordinary thing that belongs to now: a meal, a walk, a call.',
    2: 'Until then, practise your three things once while you feel all right, so they are ready when you need them.',
    3: 'Until then, when that belief arrives, say today\'s date and where you are.',
    4: 'Until then, keep your list of what is different now somewhere you can reach it.',
    5: 'Until then, if one of these comes up, use your plan, then tell someone you trust that it happened.',
    6: 'Until then, when the blame comes, read what you wrote for someone else and let it be about you too.',
  },
  parenthood: {
    1: 'Until then, ask for the one thing you needed in that moment, from whoever could give it.',
    2: 'Until then, try your plan at the next hard moment. Getting part of it right is enough.',
    3: 'Until then, notice one thing you do for your child today without thinking about it.',
    4: 'Until then, if there is something to repair, say your sentence to your child today.',
    5: 'Until then, make the practical change you chose, starting tomorrow morning.',
    6: 'Until then, ask someone for the one thing you wrote. Parents who ask for help last longer.',
  },
  big_life_moments: {
    1: 'Until then, keep the question as you wrote it. When it grows back into "my whole life", shrink it again.',
    2: 'Until then, find out the first thing on your list: one call, one message or one search.',
    3: 'Until then, when the "what if" comes, write beside it what you would actually do if it happened.',
    4: 'Until then, make the one small decision you can make this week, and tell someone you have made it.',
    5: 'Until then, keep the decision to its set time. Outside it, note the thought and carry on.',
    6: 'Until then, when you compare your life with a timetable, ask whose timetable it is.',
  },
  hidden_struggles: {
    1: 'Until then, notice how it feels to have it written down. You do not have to do anything else with it today.',
    2: 'Until then, keep that first sentence ready. If a good moment comes you may say it; you do not have to.',
    3: 'Until then, think of one person who has responded kindly to something hard before.',
    4: 'Until then, treat yourself for one evening the way you would treat that friend.',
    5: 'Until then, use your plan the next time it weighs on you: the person, the place or the line.',
    6: 'Until then, read what you wrote for someone you care about, with your own name in it.',
  },
  anxiety_and_fear: {
    1: 'Until then, when the fear shows up, write down the time and what you were doing. Nothing else.',
    2: 'Until then, use your plan once, even in a small moment. Note what you did and what happened.',
    3: 'Until then, when the fear speaks, answer it with one word: "prediction". Then carry on.',
    4: 'Until then, read the likely version once before the situation you are most nervous about.',
    5: 'Until then, do the smallest step towards the thing you avoid, and stay with it until the fear drops a little.',
    6: 'Until then, when you call yourself weak for being anxious, read the line you wrote for a friend.',
  },
  health_and_body: {
    1: 'Until then, plan the rest of today around the energy you actually have, not the energy you wish you had.',
    2: 'Until then, use your plan for the hardest part of the day once, and note whether it helped.',
    3: 'Until then, when that sentence comes, add what your body did manage today.',
    4: 'Until then, write down the one question you want to ask your GP or specialist, so it is ready.',
    5: 'Until then, make the one change you chose to how you pace the day, even if it feels too small.',
    6: 'Until then, rest once without earning it first, and notice that nothing bad comes of it.',
  },
  habits_and_coping: {
    1: 'Until then, notice the next time the urge comes. Write the time and what was happening, then decide.',
    2: 'Until then, put your one obstacle in place: the app moved, the bottle out of sight, the plan ready.',
    3: 'Until then, when the urge comes, wait ten minutes before acting on it. Write what happened to the urge.',
    4: 'Until then, try the replacement you chose once, at the time the habit usually happens.',
    5: 'Until then, change one thing about the place or time where the habit happens most.',
    6: 'Until then, if you slip, write one line about what happened and start again. A slip is not the end.',
  },
  belonging_and_identity: {
    1: 'Until then, notice one moment today when you felt even slightly at ease, and where you were.',
    2: 'Until then, send the message or go to the place you chose. A short first step is enough.',
    3: 'Until then, when that belief comes, ask whether it is about you or about the room you are in.',
    4: 'Until then, keep your list of the people and places where you can be yourself somewhere you can see it.',
    5: 'Until then, use your plan the next time it happens: who you will tell and what you will do afterwards.',
    6: 'Until then, read what you wrote about what makes you, you. Say one line of it out loud.',
  },
};

interface DayStep { ask: string; lens: string }

const GENERIC: Record<number, DayStep> = {
  1: { ask: 'What is happening, and which part of it is hardest right now?', lens: 'Write what brought you here in plain words, then anything else weighing on you. Finish with one thing about it that is in your hands this week.' },
  2: { ask: 'When in your day does this hit hardest?', lens: 'Name that moment, then write exactly what you will do when it comes: who you will contact, where you will go, what you will do with your hands.' },
  3: { ask: 'What sentence does your mind repeat about this?', lens: 'Write it word for word, as harsh or as frightened as it really sounds.' },
  4: { ask: 'What do you know for certain, and what is your mind filling in?', lens: 'Write both, then the next step the certain part points to.' },
  5: { ask: 'What tends to happen just before it gets bad?', lens: 'List what sets it off: a time, a place, a person, being tired. For the one that happens most, decide what you will do next time.' },
  6: { ask: 'What do you say to yourself about this that you would never say to a friend?', lens: 'Write it, then write what you would say to a friend in exactly your position.' },
};

const STEPS: Record<LifeExperienceGroup, Record<number, DayStep>> = {
  daily_life_and_self: {
    1: { ask: 'What is taking up the most room in your head: one big thing, or lots of small ones piling up?', lens: 'Empty it onto the page, everything, in any order. Then mark the one item that would bring the most relief if it were dealt with.' },
    2: { ask: 'When does it tip from busy into too much: mornings, late at night, a certain task?', lens: 'For that moment, write the one thing you will do first and the things you will let wait until tomorrow. Decide it now, so you do not have to decide it then.' },
    3: { ask: 'What does your mind say when it all piles up?', lens: 'Catch the exact sentence, often something like "I can\'t cope" or "I am behind on everything".' },
    4: { ask: 'What have you actually got through in the last week, even badly?', lens: 'Write the version of yesterday\'s thought that includes those. Then cut today down to three things, and choose which comes first.' },
    5: { ask: 'What comes just before the overwhelm: too little sleep, too many open tasks, no break, saying yes too often?', lens: 'Pick the one you can change this week and write the change: an earlier night, one task dropped, one "no".' },
    6: { ask: 'What do you call yourself when you are worn out and behind?', lens: 'Write it, then what you would say to a friend who was this tired. Add one thing you will give yourself permission not to do this week.' },
  },
  relationships: {
    1: { ask: 'Who is this about, and what happened most recently between you?', lens: 'Write what was said or done, as a camera would have recorded it. Then write what you wish had happened instead.' },
    2: { ask: 'When are you most tempted to say or send something you will regret: late at night, straight after a message, when you are alone?', lens: 'Write what you will do in that moment instead. A rule helps: draft it here, wait until morning, then decide whether to send it.' },
    3: { ask: 'What do you believe the other person thinks or feels about you right now?', lens: 'Write that belief as one sentence.' },
    4: { ask: 'What have they actually said or done, and what are you guessing?', lens: 'Separate the two. If something still needs saying, write it as "When you..., I felt..., and I need...". You do not have to send it.' },
    5: { ask: 'What sets it off: a tone of voice, silence after a message, being left out, a certain subject?', lens: 'Choose the one that happens most and decide what you will say or do next time. One calm sentence, written here, is enough.' },
    6: { ask: 'What are you telling yourself about your part in this?', lens: 'Write what is fairly yours to own, and what is not yours to carry. If you owe someone a repair, write the first line of it.' },
  },
  loss_and_change: {
    1: { ask: 'What has changed, or who is missing, and what part of daily life does it touch most?', lens: 'Name it plainly. Then name the practical thing that is hardest now: evenings, meals, paperwork, telling people.' },
    2: { ask: 'When does it hit hardest: a time of day, a place, a date coming up?', lens: 'Plan that moment. Write who you could be with or call, what you will do, and one thing that lets you remember without being flattened by it.' },
    3: { ask: 'What does your mind say about how you are coping?', lens: 'Catch it, often "I should be over this by now" or "I will never feel normal again".' },
    4: { ask: 'What would you say to someone else this far into the same loss?', lens: 'Write a version that leaves room for missing what was and for carrying on. Then name one ordinary thing you will pick back up this week.' },
    5: { ask: 'What brings it back: dates, places, songs, quiet evenings, other people\'s good news?', lens: 'For the next one you can see coming, write a plan: where you will be, who knows, and what you will do afterwards.' },
    6: { ask: 'What are you blaming yourself for?', lens: 'Write it, then separate what you could have known at the time from what you only know now.' },
  },
  identity_and_meaning: {
    1: { ask: 'Where does the doubt show up most: at work, with people, in the mirror, about your direction?', lens: 'Describe the last time it showed up: where you were, what happened, what you did next.' },
    2: { ask: 'What do you avoid or put off because of it?', lens: 'Choose one small version of that thing to do this week, small enough that you would bet on yourself doing it. Write when and where.' },
    3: { ask: 'What is the sentence you say about yourself most often?', lens: 'Write it exactly as it sounds in your head.' },
    4: { ask: 'What evidence is there for that sentence, and what evidence is there against it?', lens: 'List both, honestly. Then write a version a fair judge would sign.' },
    5: { ask: 'When is the doubt loudest: comparing yourself, being watched, making a mistake, scrolling?', lens: 'Choose the trigger you can reduce this week and say how. For the ones you cannot avoid, write what you will tell yourself as they happen.' },
    6: { ask: 'Whose voice does your inner critic sound like?', lens: 'Write its usual line, then answer it the way you would defend someone you respect.' },
  },
  work_and_money: {
    1: { ask: 'What exactly is the pressure: a deadline, a person, a bill, a decision, the fear of losing something?', lens: 'Write the facts and the figures. Vague dread is heavier than a number or a date on a page.' },
    2: { ask: 'What are you avoiding looking at or dealing with?', lens: 'Choose the smallest first step on it: open the letter, write down the balance, draft the email without sending it. Set a time and stop after fifteen minutes.' },
    3: { ask: 'What does your mind predict will happen?', lens: 'Write the prediction, such as "If I get this wrong, everything falls apart".' },
    4: { ask: 'What is most likely to happen, and what would you do if the worst did?', lens: 'Write both. Then write the one action in your hands and who could help: a manager, a colleague, a free debt or advice service.' },
    5: { ask: 'What sets off the dread: Sunday evenings, a name in your inbox, checking your balance?', lens: 'For the one that happens most, decide what you will do instead of worrying, such as a set time each week to deal with it, and nothing outside that time.' },
    6: { ask: 'What are you telling yourself this says about you?', lens: 'Write a fairer account that includes what you are managing. Then write one thing you will ask for: help, more time, a clear answer.' },
  },
  trauma_and_past: {
    1: { ask: 'How does the past show up in your days now: in sleep, in your body, with certain people?', lens: 'A few words is enough. You do not need to describe what happened, only how it affects today.' },
    2: { ask: 'When it comes back, what helps you know you are here and it is now?', lens: 'Write three things you will do: look round and name what you can see, press your feet into the floor, say today\'s date and where you are. Keep the list where you can reach it.' },
    3: { ask: 'What does the past make you believe about today?', lens: 'Catch the present-day thought, such as "It is happening again" or "I am not safe". Stay with today only.' },
    4: { ask: 'What is different now from then?', lens: 'Write where you are, how old you are, who is on your side and what you can do today that you could not do then.' },
    5: { ask: 'What tends to bring it back: sounds, places, a tone of voice, certain dates?', lens: 'List them gently. For one, write what you will do when it happens. If this becomes too much, stop here; this is work best done with a therapist.' },
    6: { ask: 'What do you blame yourself for?', lens: 'Write what you would say to anyone else who had lived the same thing, at the age you were.' },
  },
  parenthood: {
    1: { ask: 'What is parenting asking of you right now, and which part is hardest?', lens: 'Describe one recent moment that went badly, and what you needed in it that you did not have.' },
    2: { ask: 'When in the day do you most often lose your footing: mornings, bedtime, the hour after work?', lens: 'Plan that moment. Write what you will say to your child, what you will let go of, and who could take over for ten minutes.' },
    3: { ask: 'What do you tell yourself about the kind of parent you are?', lens: 'Write the sentence, such as "I am getting this wrong".' },
    4: { ask: 'What did you do this week that was good enough?', lens: 'Write the version that includes it. If something needs repairing with your child, write the sentence you will say: "I was sharp earlier. That was not your fault."' },
    5: { ask: 'What tips you over: tiredness, noise, rushing, no time alone, conflict with a co-parent?', lens: 'Choose one to change this week and write the practical change: an earlier start, a swap, ten minutes that are yours.' },
    6: { ask: 'What does the critic say about your parenting?', lens: 'Write what you would say to another parent on the same day, then one thing you will ask someone for.' },
  },
  big_life_moments: {
    1: { ask: 'What is the change or decision, and what about it feels heaviest?', lens: 'Write it as a question you could actually answer, such as "Do I take the job?" rather than "What am I doing with my life?"' },
    2: { ask: 'What do you need to know before you can move forward?', lens: 'Write the two or three things you still need to find out, and who or what could tell you. Do the first one this week.' },
    3: { ask: 'Which "what if" comes back most?', lens: 'Write that one sentence.' },
    4: { ask: 'What do you know, what do you not know yet, and what can you decide this week?', lens: 'Write all three. A big decision is usually several small ones, and one of them can be made now.' },
    5: { ask: 'What sets off the worry: other people\'s opinions, a deadline, thinking about it late at night?', lens: 'Give the decision a set time and place, such as twenty minutes on paper in daylight, and write what you will do when it turns up outside that time.' },
    6: { ask: 'What are you telling yourself about where your life should be by now?', lens: 'Write whose timetable that is. Then write a fairer version based on your own circumstances.' },
  },
  hidden_struggles: {
    1: { ask: 'What have you been carrying on your own, and for how long?', lens: 'Write it here. This page is private to you, and writing it is the first time it has been outside your head.' },
    2: { ask: 'Who is the safest person you could tell even a small part of this to?', lens: 'Write their name and the first sentence you would say, such as "There is something I have been finding hard". You do not have to say it yet.' },
    3: { ask: 'What do you expect would happen if someone knew?', lens: 'Write the thought that keeps you quiet, such as "They would think less of me".' },
    4: { ask: 'What would you think of a friend who told you the same thing?', lens: 'Write that honestly. Then write what it costs you to keep carrying this alone.' },
    5: { ask: 'When does it weigh most: being asked how you are, being alone at night, around certain people?', lens: 'For that moment, write what you will do: a person to message, a place to go, a line that is true without telling everything.' },
    6: { ask: 'What does shame say about you?', lens: 'Write it, then what you would say to someone you care about. If part of this is not safe to carry alone, Get help lists people you can talk to today.' },
  },
  anxiety_and_fear: {
    1: { ask: 'What are you most afraid of right now, in one plain sentence?', lens: 'Write it, then where and when the fear shows up most. Finish with one thing it has stopped you doing lately.' },
    2: { ask: 'When does the anxiety peak: a place, a time of day, a kind of situation?', lens: 'For that moment, write what you will do: put your feet flat and name five things you can see, carry on with the task slowly, or text one person. Decide it now so you do not have to decide it then.' },
    3: { ask: 'What does the fear predict will happen?', lens: 'Write the prediction word for word, as frightening as it sounds.' },
    4: { ask: 'How many times has that prediction come true, and what is most likely instead?', lens: 'Write the most likely version, then what you would do if the feared thing did happen. Most people find they could cope with more than the fear says.' },
    5: { ask: 'What do you avoid because of it?', lens: 'List those things from easiest to hardest. Choose the easiest and plan when you will do a small version of it this week.' },
    6: { ask: 'What do you call yourself for being anxious?', lens: 'Write it, then what you would say to a friend who felt this. Anxiety is a body trying to protect you, not a flaw.' },
  },
  health_and_body: {
    1: { ask: 'How is your health affecting your days right now?', lens: 'Write what has changed: what you can no longer do, what takes longer, what you worry about. Then one thing your body still lets you enjoy.' },
    2: { ask: 'Which part of the day is hardest for your body?', lens: 'Plan that part: what you will do less of, what you will ask someone to help with, and how you will rest before it rather than after.' },
    3: { ask: 'What does your mind say about your body or your health?', lens: 'Catch the sentence, such as "I am useless now" or "It will only get worse".' },
    4: { ask: 'What do you actually know about your health, and what are you guessing?', lens: 'Separate the two. Write the questions you could take to your GP or specialist so the guessing has somewhere to go.' },
    5: { ask: 'What makes it worse: overdoing it on good days, poor sleep, stress, skipped meals?', lens: 'Choose the one you can change this week and write how. Pacing means doing a little less on good days so bad days come less often.' },
    6: { ask: 'What do you tell yourself when you have to rest or cancel?', lens: 'Write it, then what you would say to a friend with the same body. Write one thing you will stop apologising for.' },
  },
  habits_and_coping: {
    1: { ask: 'What is the habit, and what does it do for you in the moment?', lens: 'Be honest about what it gives you: relief, numbness, a break, a reward. Then write what it costs you afterwards.' },
    2: { ask: 'When and where does it happen most?', lens: 'Choose one obstacle you can put in its way: delete the app from your home screen, keep it out of the house, tell someone your plan. Write exactly what you will change.' },
    3: { ask: 'What does your mind say just before you do it?', lens: 'Catch the sentence, such as "Just this once" or "I deserve it after today".' },
    4: { ask: 'What else could give you some of what the habit gives?', lens: 'Write two things you could do instead in that moment, such as a walk round the block, a shower, calling someone or a glass of water first. Pick one to try next time.' },
    5: { ask: 'What tends to set it off: a feeling, a time, a person, being tired or bored?', lens: 'For the trigger that happens most, write what you will do in the ten minutes after it.' },
    6: { ask: 'What do you say to yourself after you have done it?', lens: 'Write it, then a fairer line that admits it happened and names what you will do next. Shame tends to feed the habit; a plan weakens it.' },
  },
  belonging_and_identity: {
    1: { ask: 'Where do you feel most out of place, and where do you feel most at ease?', lens: 'Write both. Then one thing the places where you feel at ease have in common.' },
    2: { ask: 'Who or what helps you feel you belong, even a little?', lens: 'Choose one way to have more of it this week: a message, a group, a place, a call home. Write when.' },
    3: { ask: 'What do you believe about yourself because of how others have treated you or seen you?', lens: 'Write that belief as one sentence.' },
    4: { ask: 'What is true about that belief, and what came from other people\'s view of you?', lens: 'Separate the two. Write a version that belongs to you, not to them.' },
    5: { ask: 'What tends to make you feel most different or unwelcome?', lens: 'For the one that happens most, write what you will do: who you will tell, how you will look after yourself afterwards, and whether it needs reporting.' },
    6: { ask: 'What would you like people to understand about you?', lens: 'Write it as if to someone who wanted to know. Then write one thing about who you are that you are proud of.' },
  },
};

/** Steps written for one exact situation; they replace the wider area's step for that day. */
const ITEM_STEPS: Record<string, Partial<Record<number, DayStep>>> = {
  breakup_or_divorce: {
    1: { ask: 'How recent is it, and what is hardest right now: missing them, the anger, being alone, or what happens next?', lens: 'Write what has ended and what you are left dealing with: the home, money, children, friends, the empty evenings. Mark the one that needs attention first.' },
    2: { ask: 'When is the pull to contact them, or to check what they are doing, strongest?', lens: 'Make a plan for that hour. Write what you will do instead, who you will message, and where your phone will be. If you still want to send something, draft it here and decide in the morning.' },
    3: { ask: 'What does your mind keep saying about why it ended, or about what comes next?', lens: 'Write the sentence, such as "I will never find this again" or "It was all my fault".' },
    4: { ask: 'What was good, what was not, and what are you leaving out when you look back?', lens: 'Write the whole relationship, not only the best or the worst of it. Then write one thing that is still yours: a friend, a skill, a place, a plan.' },
    5: { ask: 'What sends you back into it: their photos, a song, mutual friends, a place, weekends?', lens: 'Decide what to do about each: mute, put away, avoid for now, or face with someone beside you. Then put one thing in this weekend that has nothing to do with them.' },
    6: { ask: 'What are you blaming yourself for?', lens: 'Write what was yours, what was theirs and what was nobody\'s fault. Then write what you would tell a close friend who was a few weeks out of the same thing.' },
  },
  friendship_ending: {
    2: { ask: 'When do you most notice the gap they have left?', lens: 'Decide whether you want to try once more or let it rest. If you want to try, write one honest message here. If not, write who you will give that time to this week.' },
  },
  conflict_with_family: {
    2: { ask: 'Which conversation or occasion are you dreading most?', lens: 'Write the one thing you need them to understand, in a single calm sentence, and what you will do if it turns into an argument: say "I will come back to this later" and leave the room.' },
  },
  feel_lonely: {
    2: { ask: 'When is the loneliness loudest: evenings, weekends, in a room full of people?', lens: 'Write one person you could contact and the message you would send, even "It has been a while, how are you?". Then one place you could be around people this week without having to perform.' },
  },
  miss_someone: {
    2: { ask: 'When do you miss them most?', lens: 'Decide whether contact is possible and wanted. If it is, write what you would say. If it is not, write what you will do with that moment: a walk, a call to someone else, something made with your hands.' },
  },
  grieving_someone: {
    2: { ask: 'Which part of the day or week is hardest without them?', lens: 'Plan it: who you could be with, something of theirs or about them you could keep near, and one practical thing you can hand to someone else this week.' },
  },
  sleep_stopped_working: {
    2: { ask: 'What happens in the hour before bed, and what does your mind do once the light is off?', lens: 'Choose a fixed time to get up, whatever the night was like, and one thing to stop in the last hour: news, work or your phone. If you are awake after twenty minutes, get up and read somewhere dim until you feel sleepy.' },
  },
  burnt_out: {
    2: { ask: 'What is taking more than it gives back right now?', lens: 'Write one thing you will stop, hand over or do less well this week, and the sentence you will use to say so. Rest that is not planned does not happen.' },
  },
  feel_stuck: {
    2: { ask: 'What have you been meaning to start and not started?', lens: 'Shrink it until it takes ten minutes. Write the first physical action, such as "open the document and write the title", and the time today you will do it.' },
  },
  money_stress: {
    2: { ask: 'Which bill, debt or figure are you avoiding?', lens: 'Write down what comes in, what goes out and what is owed, in one place. Then one call or message to make this week: the lender, the provider or a free debt advice service.' },
  },
  worried_about_money: {
    2: { ask: 'Which bill, debt or figure are you avoiding?', lens: 'Write down what comes in, what goes out and what is owed, in one place. Then one call or message to make this week: the lender, the provider or a free debt advice service.' },
  },
  job_loss_or_change: {
    2: { ask: 'What is the most pressing practical question: money for the next month, what to tell people, or what to apply for?', lens: 'Write how many weeks you are covered for, one person to tell or ask for a lead, and one thing to do tomorrow morning so the day has a shape.' },
  },
  toxic_workplace: {
    2: { ask: 'What happened most recently, and who was involved?', lens: 'Start a dated record of what is said and done, in facts only. Then write who you could raise it with and the first sentence you would say.' },
  },
  difficult_decision: {
    2: { ask: 'What are the real options, including the one you keep dismissing?', lens: 'Write each option with what it costs and what it gives. Then write what you would choose if nobody else had an opinion.' },
  },
  worried_about_my_child: {
    2: { ask: 'What have you actually seen or heard that worries you?', lens: 'Write the facts, then who should know: their teacher, a GP, the other parent. Write the question you will ask them this week.' },
  },
  co_parenting_hard: {
    2: { ask: 'Which handover or subject causes the most trouble?', lens: 'Write the next message to the other parent in three lines: the fact, what you need, and by when. Leave out the history.' },
  },
  havent_told_anyone: {
    2: { ask: 'If you could tell one person, who would it be?', lens: 'Write the first sentence you would say to them. You can keep it here until you are ready.' },
  },
  thoughts_that_scare_me: {
    2: { ask: 'When do these thoughts come, and how strong do they get?', lens: 'Write who you can tell when they come: one person, and a helpline number saved in your phone. If any of them are about harming yourself or someone else, open Get help now; this is not something to manage alone.' },
  },
  panic_attacks: {
    2: { ask: 'When do the attacks tend to come, and what do you do when one starts?', lens: 'Write what you will do next time: stay where you are, put your feet flat, name what you can see, and remind yourself that a panic attack peaks and passes within minutes. If the symptoms are new, see a doctor to rule out other causes.' },
  },
  health_worries: {
    2: { ask: 'How often do you check your body or search symptoms?', lens: 'Set one rule for this week: when the worry comes, wait 30 minutes and do something active before you check or search. Write any real symptom down for your GP instead of searching it.' },
  },
  drinking_more_than_id_like: {
    2: { ask: 'When do you drink more than you meant to, and how much is it in a usual week?', lens: 'Write the number honestly. Then choose one drink-free day this week and what you will do that evening instead. If stopping makes you shaky or unwell, speak to your GP before cutting down.' },
  },
  cant_stop_scrolling: {
    2: { ask: 'When do you scroll most, and how do you feel when you stop?', lens: 'Choose one change for this week: the phone charges outside the bedroom, or the app comes off your home screen. Write what you will do in the first ten minutes of that time instead.' },
  },
  hurt_myself_when_too_much: {
    2: { ask: 'When does the urge to hurt yourself usually come?', lens: 'Write three things you will try first when it comes: hold ice, go where other people are, call or text someone. Save a helpline number in your phone now. If you are in danger or have hurt yourself badly, open Get help now.' },
  },
  eating_hard_to_manage: {
    2: { ask: 'When is eating hardest: certain meals, times, places or feelings?', lens: 'Write the regular meal times you will aim for this week, even small meals. If eating feels out of control or you are restricting, speak to your GP; eating difficulties are best worked through with support.' },
  },
  racism_or_discrimination: {
    2: { ask: 'What happened, and how has it stayed with you?', lens: 'Write the facts and the date. Then write who you could tell or report it to, and one person or community who understands without needing it explained.' },
  },
  might_be_neurodivergent: {
    2: { ask: 'What makes you think you might be neurodivergent?', lens: 'Write the examples, from childhood to now. Then decide whether you want to ask your GP about an assessment, and write the first sentence you would say.' },
  },
};

/** The guidance shown with one day's step. */
export function firstWeekGuide(day: number, picks: FocusPick[]): FirstWeekDayGuide {
  const d = Math.min(Math.max(Math.round(day), 1), FIRST_WEEK_DAYS);
  const focus = focusForDay(d, picks);
  if (d === FIRST_WEEK_DAYS) {
    return {
      day: d, why: WHY[d], focus, ask: null,
      lens: 'For each thing you worked on, write what has changed, what you did that helped, and the one step you will keep doing next week.',
      untilThen: null, tomorrow: null, tomorrowAsk: null, tomorrowFocus: null,
    };
  }
  const stepFor = (day: number, pick: FocusPick | null): DayStep =>
    (pick?.id && ITEM_STEPS[pick.id]?.[day]) || (pick?.group ? STEPS[pick.group][day] : GENERIC[day]);
  const step = stepFor(d, focus);
  const next = d + 1;
  const tomorrowFocus = next < FIRST_WEEK_DAYS ? focusForDay(next, picks) : null;
  return {
    day: d, why: WHY[d], focus, ask: step.ask, lens: step.lens,
    untilThen: (focus?.group ? UNTIL_GROUP[focus.group][d] : UNTIL_THEN[d]) ?? null,
    tomorrow: TOMORROW[d] ?? null,
    tomorrowAsk: next < FIRST_WEEK_DAYS ? stepFor(next, tomorrowFocus).ask : null,
    tomorrowFocus,
  };
}
