import { normaliseLifeExperiences, type LifeExperienceGroup } from './lifeExperiences';

export interface EveningClosureStep {
  id: string;
  eyebrow: string;
  title: string;
  helper: string;
  placeholder: string;
  label: string;
}

const step = (id: string, eyebrow: string, title: string, helper: string, placeholder: string, label: string): EveningClosureStep => ({ id, eyebrow, title, helper, placeholder, label });
const ARRIVE = step('arrived', 'Arrive', 'Let today come to an end', 'Sit or lie down somewhere comfortable. Let your breathing slow.', 'A few words about arriving here, if you want…', 'Arriving');
const CLOSE = step('close', 'Close', 'Nothing more is needed tonight', 'Lower the light. Let your shoulders drop. Leave the rest of today here.', 'What can you gently leave here for tonight?', 'Closing the day');
const MIND = step('mind', 'A quieter mind', 'Put the unfinished thoughts down', 'Write the thought that keeps coming back. No need to solve it tonight.', 'One thought I am leaving on this page…', 'Putting thoughts down');
const SLEEP = step('sleep', 'Rest', 'Make room for rest, not perfect sleep', 'Put one screen away. Resting is enough, even without sleep.', 'One comfort for resting tonight…', 'Room for rest');
const BODY = step('body', 'Unclench', 'Step out of the effort of today', 'Notice your jaw, hands or shoulders. Let one of them soften.', 'What can stop working for tonight?', 'Resting from effort');
const GROUP_STEPS: Record<LifeExperienceGroup, EveningClosureStep> = {
  daily_life_and_self: BODY,
  relationships: step('relationships', 'Relationships', 'Let conversations rest until another day', 'No need to replay it or reply tonight. Put the phone aside.', 'A conversation I can leave for tonight…', 'Letting conversations rest'),
  loss_and_change: step('loss_and_change', 'Loss and change', 'Make a little room for tenderness', 'You do not need to make sense of it tonight. Hold something comforting.', 'A gentle word for this evening…', 'A tender pause'),
  identity_and_meaning: step('identity_and_meaning', 'Your sense of self', 'End the measuring for tonight', 'No comparing or judging yourself tonight. Today was enough.', 'Something I do not need to prove tonight…', 'Setting down self-evaluation'),
  work_and_money: step('work_and_money', 'Work and money', 'Close the working part of the day', 'Close the laptop or put the list away. It can wait until tomorrow.', 'One responsibility I am putting aside tonight…', 'Closing work and money tasks'),
  trauma_and_past: step('trauma_and_past', 'Here, this evening', 'Stay with the room, not the past', 'Look around and name one ordinary thing you can see. Skip this if it does not feel right.', 'One ordinary thing around me right now…', 'Returning to this evening'),
  parenthood: step('parenthood', 'Caring and parenting', 'Let caring include a pause for you', 'Once others are settled, take one small moment just for you.', 'One small comfort for me tonight…', 'A pause from caring'),
  big_life_moments: step('big_life_moments', 'Life changes', 'Leave the next chapter unopened tonight', 'The future does not need an answer before bed.', 'A question I can leave unanswered tonight…', 'Leaving tomorrow unopened'),
  hidden_struggles: step('hidden_struggles', 'What you carry', 'You do not have to explain tonight', 'You do not have to explain anything tonight. Let the next minute be quiet.', 'A kind word I can leave for myself…', 'Resting without explaining'),
  anxiety_and_fear: step('anxiety_and_fear', 'Anxiety and fear', 'Leave the what-ifs on the page', 'Write tomorrow\'s worry down and when you will deal with it. It does not need you tonight.', 'A worry I am parking until tomorrow…', 'Parking the worry'),
  health_and_body: step('health_and_body', 'Your body', 'Let your body be done for today', 'Get as comfortable as you can. What it managed today was enough.', 'Something my body did today…', 'Resting the body'),
  habits_and_coping: step('habits_and_coping', 'Habits', 'Make tonight easier for tomorrow', 'Put one thing out of reach before bed: the phone, the drink, the snack. Tonight counts whatever happened today.', 'One thing I am putting out of reach…', 'Making it easier'),
  belonging_and_identity: step('belonging_and_identity', 'Belonging', 'You do not have to fit in tonight', 'Spend a few minutes with something that feels like yours: a song, a photo, a message from someone who gets you.', 'Something that feels like mine…', 'Being yourself'),
};

/** Only the person's explicitly chosen areas (or their choice on Home) shape this closure, never inferred causes. */
export function eveningClosureSteps(focusAreas: unknown, customAreas: unknown = [], pause?: string | null): EveningClosureStep[] {
  const areas = normaliseLifeExperiences(focusAreas);
  const middle: EveningClosureStep[] = [];
  for (const area of areas) {
    if (area.group === 'daily_life_and_self') {
      if (area.items.some(id => ['mind_wont_switch_off', 'cant_switch_mind_off', 'overthinking_everything', 'replaying_things'].includes(id))) middle.push(MIND);
      if (area.items.includes('sleep_stopped_working')) middle.push(SLEEP);
      if (!middle.length || area.items.some(id => !['mind_wont_switch_off', 'cant_switch_mind_off', 'overthinking_everything', 'sleep_stopped_working'].includes(id))) middle.push(BODY);
    } else middle.push(GROUP_STEPS[area.group]);
  }
  if (Array.isArray(customAreas) && customAreas.some(value => typeof value === 'string' && value.trim())) {
    middle.push(step('personal', 'Your chosen focus', 'Let your personal focus rest tonight', 'What you are working on can stay unfinished tonight.', 'Something I can stop working on tonight…', 'Resting from my focus'));
  }
  const chosen = pause === 'worry' ? MIND : pause === 'body' ? BODY : pause === 'sleep' ? SLEEP : null;
  // Always three short steps: arrive, one middle step, close. A choice made on Home wins; otherwise the first chosen focus area.
  return [ARRIVE, chosen ?? middle[0] ?? SLEEP, CLOSE];
}