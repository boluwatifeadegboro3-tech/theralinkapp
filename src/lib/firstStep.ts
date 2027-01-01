import type { LifeExperienceGroup, UserLifeExperience } from '@/lib/lifeExperiences';

/**
 * "Your first step" at sign-up: one Moment that fits what the person chose.
 * The words are ones the Moment itself uses, so the card never promises
 * something the exercise does not do.
 */
export interface FirstStep { title: string; body: string; to: string }

const STEPS = {
  thought: { title: 'Settle one thought', body: 'Write down what you keep going over, then choose what to do about it for now.', to: '/moments/overthinking' },
  sleep: { title: 'Make the room sleep-friendly', body: 'Dim the light, make the room a little cooler, and put your phone out of reach.', to: '/moments/cant-sleep' },
  start: { title: 'Find the one thing to start with', body: 'Write down what is weighing on you, then get help choosing just one.', to: '/moments/overwhelmed' },
  low: { title: 'Pick one ten-minute thing', body: 'Choose one, do it now, then come back. It does not have to feel good yet.', to: '/moments/low' },
  lonely: { title: 'Who could you message in the next hour?', body: 'One name is enough. Someone you would be glad to hear from.', to: '/moments/lonely' },
  heartbreak: { title: 'A plan for this evening', body: 'Evenings are usually the hardest part. What will you do this evening? Go hour by hour if it helps.', to: '/moments/heartbreak' },
  grief: { title: 'Write to them', body: 'Tell them one thing about today, or something you did not get to say.', to: '/moments/grief' },
  anger: { title: 'Say it here first', body: 'Write exactly what you want to say, as strongly as you feel it. Nothing is sent to them.', to: '/moments/anger' },
  anxious: { title: 'What are you worried will happen?', body: 'One sentence is enough.', to: '/moments/anxious' },
  kinder: { title: 'Your kinder words', body: 'What would you tell a friend in your place? Say it to yourself.', to: '/moments/too-hard-on-yourself' },
  stuck: { title: 'What matters here?', body: 'Not what you should want. What do you actually want here?', to: '/moments/feeling-stuck' },
  ask: { title: 'Who could you ask?', body: 'One safe, kind person: a friend, family, a colleague or your therapist.', to: '/moments/asking-for-help' },
  panic: { title: 'Let it be there', body: "You don't have to make it stop. Loosen your hands and shoulders, and let it rise and fall.", to: '/moments/panicky' },
} satisfies Record<string, FirstStep>;
type StepName = keyof typeof STEPS;

/** What fits most choices in a group; anything that needs something else is listed below. */
const BY_GROUP: Record<LifeExperienceGroup, StepName> = {
  daily_life_and_self: 'start',
  relationships: 'lonely',
  loss_and_change: 'grief',
  identity_and_meaning: 'kinder',
  work_and_money: 'start',
  trauma_and_past: 'ask',
  parenthood: 'start',
  big_life_moments: 'anxious',
  hidden_struggles: 'ask',
  anxiety_and_fear: 'anxious',
  health_and_body: 'ask',
  habits_and_coping: 'stuck',
  belonging_and_identity: 'ask',
};

const BY_CHOICE: Record<string, StepName> = {
  mind_wont_switch_off: 'thought', cant_switch_mind_off: 'thought', overthinking_everything: 'thought',
  everything_heavier: 'low', feel_stuck: 'stuck', feel_numb: 'low', emotionally_exhausted: 'low',
  not_feeling_like_myself: 'low', burnt_out: 'low', sleep_stopped_working: 'sleep', anger_dont_know: 'anger',
  friendship_ending: 'grief', unsure_about_partner: 'thought', breakup_or_divorce: 'heartbreak', conflict_with_family: 'anger',
  caring_for_someone: 'ask', dont_feel_understood: 'ask', someone_let_me_down: 'anger', struggling_to_trust: 'ask',
  worried_about_relationship: 'anxious', miss_someone: 'grief',
  a_diagnosis: 'ask', struggling_to_move_on: 'stuck', major_change_affected_me: 'start', finding_change_difficult: 'start', miss_how_things_were: 'stuck',
  sexuality_or_gender: 'ask', faith_shift: 'ask', lost_about_direction: 'stuck', coming_to_terms: 'ask', dont_know_who_i_am: 'stuck', feel_lost: 'stuck',
  toxic_workplace: 'ask', money_stress: 'anxious', trapped_in_work: 'stuck', hate_my_job: 'stuck', worried_about_money: 'anxious',
  struggling_motivation: 'stuck', unsure_about_future: 'stuck',
  repeating_patterns: 'stuck', replaying_things: 'thought', cant_let_something_go: 'thought',
  losing_touch_with_teenager: 'ask', parenting_through_healing: 'ask', worried_about_my_child: 'anxious', feel_like_failing_parent: 'kinder',
  annual_anniversary: 'grief', difficult_decision: 'thought', life_not_where_thought: 'kinder', everything_changing_at_once: 'start',
  panic_attacks: 'panic', tired_all_the_time: 'low',
};

/** One step for the first thing chosen. Danger is checked before this and shows human help instead. */
export function firstStepFor(value: UserLifeExperience[]): { step: FirstStep; group: LifeExperienceGroup; id: string } | null {
  const chosen = value.find((v) => v.items.length > 0);
  if (!chosen) return null;
  const id = chosen.items[0];
  // Their own words could be about anything: getting it out of their head fits all of it.
  const name = id.startsWith('custom:') ? 'start' : BY_CHOICE[id] ?? BY_GROUP[chosen.group] ?? 'start';
  return { step: STEPS[name], group: chosen.group, id };
}
