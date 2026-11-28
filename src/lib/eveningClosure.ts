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
const ARRIVE = step('arrived', 'Arrive', 'Let today come to an end', 'Sit or lie somewhere comfortable. Notice the support beneath you. Let your breathing find its own pace; nothing needs to be forced.', 'A few words about arriving here, if you want…', 'Arriving');
const CLOSE = step('close', 'Close', 'Nothing more is needed tonight', 'Lower the light if you can. Let your shoulders rest, and choose one small comfort: a blanket, some water, or a quiet place. Leave the rest of this day here.', 'What can you gently leave here for tonight?', 'Closing the day');
const MIND = step('mind', 'A quieter mind', 'Put the unfinished thoughts down', 'If a thought keeps returning, give it one short sentence below. No explanation, decision or solution tonight. Then let the page hold it while you rest.', 'One thought I am leaving on this page…', 'Putting thoughts down');
const SLEEP = step('sleep', 'Rest', 'Make room for rest, not perfect sleep', 'Dim one light or put one screen aside. Let your jaw soften if that feels comfortable. You do not have to make sleep happen; resting is enough for now.', 'One comfort for resting tonight…', 'Room for rest');
const BODY = step('body', 'Unclench', 'Step out of the effort of today', 'Notice one place that has been working hard: your hands, jaw or shoulders. Let it soften a little, without stretching or trying to change how you feel.', 'What can stop working for tonight?', 'Resting from effort');
const GROUP_STEPS: Record<LifeExperienceGroup, EveningClosureStep> = {
  daily_life_and_self: BODY,
  relationships: step('relationships', 'Relationships', 'Let conversations rest until another day', 'You do not need to replay a conversation, send a reply or settle a disagreement tonight. If it helps, place the phone aside and name what you are leaving unfinished.', 'A conversation I can leave for tonight…', 'Letting conversations rest'),
  loss_and_change: step('loss_and_change', 'Loss and change', 'Make a little room for tenderness', 'You do not need to make sense of the loss or feel differently. Hold something comforting, or simply notice the room around you. Let this be a quiet ending, not a lesson.', 'A gentle word for this evening…', 'A tender pause'),
  identity_and_meaning: step('identity_and_meaning', 'Your sense of self', 'End the measuring for tonight', 'Set aside comparisons and questions about who you should be. You do not need to evaluate yourself before resting. Let one ordinary part of today be enough.', 'Something I do not need to prove tonight…', 'Setting down self-evaluation'),
  work_and_money: step('work_and_money', 'Work and money', 'Close the working part of the day', 'Close a work tab, put a task list out of sight or turn over a money-related letter. Leave it for another day without making a plan now. Your attention can stop here.', 'One responsibility I am putting aside tonight…', 'Closing work and money tasks'),
  trauma_and_past: step('trauma_and_past', 'Here, this evening', 'Stay with the room, not the past', 'No memories need to be revisited tonight. With your eyes open if you prefer, notice one ordinary object and the surface supporting you. Skip this if it does not feel comfortable.', 'One ordinary thing around me right now…', 'Returning to this evening'),
  parenthood: step('parenthood', 'Caring and parenting', 'Let caring include a pause for you', 'When immediate care needs are attended to, take one small moment that asks nothing of you. You do not need to review how well you cared today. Rest beside a drink or something comfortable.', 'One small comfort for me tonight…', 'A pause from caring'),
  big_life_moments: step('big_life_moments', 'Life changes', 'Leave the next chapter unopened tonight', 'The future does not need an answer before bed. Put any decision notes aside and return to something familiar in this room. Tonight can be only tonight.', 'A question I can leave unanswered tonight…', 'Leaving tomorrow unopened'),
  hidden_struggles: step('hidden_struggles', 'What you carry', 'You do not have to explain tonight', 'There is no need to disclose, justify or make sense of what you carry. Let the next minute be quiet. Notice a simple comfort without asking it to fix anything.', 'A kind word I can leave for myself…', 'Resting without explaining'),
};

/** Only the person's explicitly chosen areas shape this closure, never inferred causes. */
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
    middle.push(step('personal', 'Your chosen focus', 'Let your personal focus rest tonight', 'Whatever you have chosen to work on can remain unfinished for this evening. Put away any notes and give yourself permission not to make progress right now.', 'Something I can stop working on tonight…', 'Resting from my focus'));
  }
  if (!middle.length) middle.push(pause === 'worry' ? MIND : pause === 'body' ? BODY : SLEEP);
  return [ARRIVE, ...Array.from(new Map(middle.map(item => [item.id, item])).values()), CLOSE];
}