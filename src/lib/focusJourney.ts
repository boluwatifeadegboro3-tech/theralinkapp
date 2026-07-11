// Maps a user's Focus Areas to a personalised "first journey" — a skill,
// a journal prompt, and a Circle pointer.
//
// Resolution order:
//   1. Item-level deterministic map (ITEM_JOURNEY) — the user's most specific
//      ticked experience wins, so two users with different selections see
//      genuinely different journeys.
//   2. Group-level fallback (GROUP_JOURNEY) — covers anything outside the
//      curated item map.
//   3. DEFAULT_JOURNEY when the user has no selections at all.

import type { LifeExperienceGroup } from '@/lib/lifeExperiences';
import { derivedGroupsFromIds } from '@/lib/focusLens';

export interface FocusJourney {
  themeLabel: string;
  builtAround: string;
  skill:   { route: string; label: string; description: string };
  circle:  { route: string; label: string; description: string };
  journal: { route: string; label: string; description: string };
}

// ---------- Item-level map (primary) ----------

const J = (
  themeLabel: string,
  builtAround: string,
  skill: FocusJourney['skill'],
  journal: FocusJourney['journal'],
  circle: FocusJourney['circle'],
): FocusJourney => ({ themeLabel, builtAround, skill, journal, circle });

const ITEM_JOURNEY: Record<string, FocusJourney> = {
  // ---- daily_life_and_self ----
  mind_wont_switch_off: J(
    'a busy mind',
    'a mind that will not switch off',
    { route: '/moments/ground', label: 'Try a 2-minute grounding skill', description: 'Bring the body down before the thoughts.' },
    { route: '/journal?compose=1', label: 'Write what is loudest right now', description: 'Get one thought out of your head.' },
    { route: '/circles', label: 'Find a Circle for overthinking', description: 'People with the same kind of busy mind.' },
  ),
  cant_switch_mind_off: J(
    'a busy mind',
    'a mind that will not switch off',
    { route: '/moments/ground', label: 'Try a 2-minute grounding skill', description: 'Settle the body before the thoughts.' },
    { route: '/journal?compose=1', label: 'Write down the loop', description: 'Naming it slows it.' },
    { route: '/circles', label: 'Find a Circle for overthinking', description: 'You are not the only one in this loop.' },
  ),
  overthinking_everything: J(
    'overthinking',
    'overthinking and second-guessing',
    { route: '/moments/ground', label: 'Try a grounding skill', description: 'A short break from the loop.' },
    { route: '/journal?compose=1', label: 'Write the thought you keep replaying', description: 'On the page it gets smaller.' },
    { route: '/circles', label: 'Find a Circle for overthinking', description: 'Others in the same loop.' },
  ),
  feel_overwhelmed: J(
    'overwhelm',
    'a day that feels like too much',
    { route: '/moments/ground', label: 'Try a 2-minute reset', description: 'Lower the volume before you do anything else.' },
    { route: '/journal?compose=1', label: 'Write everything you are carrying', description: 'A brain dump, no order.' },
    { route: '/circles', label: 'Find a Circle for overwhelm', description: 'People carrying a lot too.' },
  ),
  everything_too_much: J(
    'overwhelm',
    'everything feeling like too much',
    { route: '/moments/ground', label: 'Try a 2-minute reset', description: 'Body first, plan later.' },
    { route: '/journal?compose=1', label: 'Write one thing you can put down', description: 'Even just for today.' },
    { route: '/circles', label: 'Find a Circle for overwhelm', description: 'You are not the only one.' },
  ),
  everything_heavier: J(
    'low mood',
    'a heaviness that will not lift',
    { route: '/moments/ground', label: 'Try a gentle grounding skill', description: 'A small kindness for a heavy body.' },
    { route: '/journal?compose=1', label: 'Write the weight in your own words', description: 'No need to fix it. Just name it.' },
    { route: '/circles', label: 'Find a Circle for low mood', description: 'People who understand the weight.' },
  ),
  feel_stuck: J(
    'feeling stuck',
    'a stuckness that will not shift',
    { route: '/moments/ground', label: 'Try a 2-minute reset', description: 'Sometimes the body has to move first.' },
    { route: '/journal?compose=1', label: 'Write what stuck looks like today', description: 'Naming it is a first step.' },
    { route: '/circles', label: 'Find a Circle for feeling stuck', description: 'Others in the same place.' },
  ),
  feel_numb: J(
    'numbness',
    'feeling cut off from yourself',
    { route: '/moments/ground', label: 'Try a 5-4-3-2-1 grounding skill', description: 'A small way back into your senses.' },
    { route: '/journal?compose=1', label: 'Write what you wish you could feel', description: 'Even one sentence counts.' },
    { route: '/circles', label: 'Find a Circle for low mood', description: 'People who understand numbness too.' },
  ),
  dont_know_what_feeling: J(
    'naming what you feel',
    'not knowing what you are feeling',
    { route: '/moments/ground', label: 'Try a grounding skill', description: 'Come back to the body first.' },
    { route: '/journal?compose=1', label: 'Write whatever comes. even if it makes no sense', description: 'The words come after.' },
    { route: '/circles', label: 'Find a Circle for low mood', description: 'You do not have to have the words.' },
  ),
  emotionally_exhausted: J(
    'exhaustion',
    'being emotionally exhausted',
    { route: '/moments/ground', label: 'Try a soothing skill', description: 'A small rest for a tired system.' },
    { route: '/journal?compose=1', label: 'Write what has been costing you', description: 'A quiet inventory.' },
    { route: '/circles', label: 'Find a Circle for burnout', description: 'Others running on empty.' },
  ),
  struggling_to_cope: J(
    'coping',
    'a day where coping feels hard',
    { route: '/moments/ground', label: 'Try a 2-minute reset', description: 'One small thing before anything else.' },
    { route: '/journal?compose=1', label: 'Write what is making today hard', description: 'You do not have to solve it.' },
    { route: '/circles', label: 'Find a Circle for hard days', description: 'People who get it.' },
  ),
  not_feeling_like_myself: J(
    'feeling like yourself',
    'not feeling like yourself',
    { route: '/moments/ground', label: 'Try a grounding skill', description: 'A small way back to you.' },
    { route: '/journal?compose=1', label: 'Write the version of you that feels missing', description: 'Even one line is enough.' },
    { route: '/circles', label: 'Find a Circle for identity and self', description: 'Others rebuilding a sense of self.' },
  ),
  burnt_out: J(
    'burnout',
    'burnout and an empty tank',
    { route: '/moments/ground', label: 'Try a 2-minute work reset', description: 'A small body break.' },
    { route: '/journal?compose=1', label: 'Write what is actually on your plate', description: 'Get it out of your head.' },
    { route: '/circles', label: 'Join a Work & Burnout Circle', description: 'People carrying the same load.' },
  ),
  sleep_stopped_working: J(
    'sleep',
    'sleep that has stopped working',
    { route: '/moments/ground', label: 'Try a wind-down grounding skill', description: 'A short skill before bed.' },
    { route: '/journal?compose=1', label: 'Write what is keeping you up', description: 'On the page, not in your head.' },
    { route: '/circles', label: 'Find a Circle for hard days', description: 'Other people running on no sleep.' },
  ),
  anger_dont_know: J(
    'anger',
    'anger you do not know what to do with',
    { route: '/moments/ground', label: 'Try a settling skill', description: 'Lower the heat before you speak.' },
    { route: '/journal?compose=1', label: 'Write what the anger is protecting', description: 'It is usually pointing at something.' },
    { route: '/circles', label: 'Find a Circle for hard days', description: 'A place to be honest about it.' },
  ),

  // ---- relationships ----
  friendship_ending: J(
    'a friendship ending',
    'a friendship that is ending or fading',
    { route: '/moments/ground', label: 'Try a soothing skill', description: 'A small kindness while it hurts.' },
    { route: '/journal?compose=1', label: 'Write what you wish you could say to them', description: 'A letter you do not have to send.' },
    { route: '/circles', label: 'Join a Relationships Circle', description: 'Others losing people they love too.' },
  ),
  unsure_about_partner: J(
    'a relationship in question',
    'a relationship you are unsure about',
    { route: '/moments/ground', label: 'Try a clarity skill', description: 'Settle the body so you can hear yourself.' },
    { route: '/journal?compose=1', label: 'Write what you actually want', description: 'No edits. No should.' },
    { route: '/circles', label: 'Join a Relationships Circle', description: 'People navigating similar choices.' },
  ),
  breakup_or_divorce: J(
    'a breakup',
    'a breakup or a divorce',
    { route: '/moments/ground', label: 'Try a soothing breath skill', description: 'A small kindness for a heavy chest.' },
    { route: '/journal?compose=1', label: 'Write the letter you cannot send', description: 'A safe place for the unsaid.' },
    { route: '/circles', label: 'Join a Relationships Circle', description: 'People through the same.' },
  ),
  conflict_with_family: J(
    'family conflict',
    'conflict at home',
    { route: '/moments/ground', label: 'Try a settling skill before a hard talk', description: 'A short body-first reset.' },
    { route: '/journal?compose=1', label: 'Write what you wish they understood', description: 'A private rehearsal.' },
    { route: '/circles', label: 'Join a Relationships Circle', description: 'Others navigating family too.' },
  ),
  caring_for_someone: J(
    'caregiving',
    'caring for someone who is struggling',
    { route: '/moments/ground', label: 'Try a 2-minute reset between roles', description: 'A small skill just for you.' },
    { route: '/journal?compose=1', label: 'Write what nobody asks you about', description: 'Your side of it.' },
    { route: '/circles', label: 'Join a Caregivers Circle', description: 'People carrying the same kind of weight.' },
  ),
  feel_lonely: J(
    'loneliness',
    'feeling lonely',
    { route: '/moments/ground', label: 'Try a gentle grounding skill', description: 'A small way back to yourself.' },
    { route: '/journal?compose=1', label: 'Write who you miss being known by', description: 'Naming it helps.' },
    { route: '/circles', label: 'Find a Circle so you are not alone in this', description: 'Others who get it.' },
  ),
  dont_feel_understood: J(
    'feeling unseen',
    'not feeling understood',
    { route: '/moments/ground', label: 'Try a self-compassion skill', description: 'A small kindness for being unseen.' },
    { route: '/journal?compose=1', label: 'Write the version they have not heard', description: 'A safe place to be fully honest.' },
    { route: '/circles', label: 'Join a Relationships Circle', description: 'People who will get it.' },
  ),
  someone_let_me_down: J(
    'being let down',
    'being let down by someone',
    { route: '/moments/ground', label: 'Try a settling skill', description: 'Body first, decisions later.' },
    { route: '/journal?compose=1', label: 'Write what you wish they had done', description: 'For your eyes only.' },
    { route: '/circles', label: 'Join a Relationships Circle', description: 'People in the same place.' },
  ),
  struggling_to_trust: J(
    'trust',
    'struggling to trust people',
    { route: '/moments/ground', label: 'Try a safe-body skill', description: 'Help the body learn safe again.' },
    { route: '/journal?compose=1', label: 'Write what trust would feel like', description: 'A small map.' },
    { route: '/circles', label: 'Join a Healing & Trauma Circle', description: 'Others rebuilding trust too.' },
  ),
  keep_people_at_distance: J(
    'closeness',
    '\ukeeping people at arm\u2019s length',
    { route: '/moments/ground', label: 'Try a self-compassion skill', description: 'Be gentle with the part that protects you.' },
    { route: '/journal?compose=1', label: 'Write what closeness costs you', description: 'A quiet honesty.' },
    { route: '/circles', label: 'Join a Relationships Circle', description: 'A low-pressure place to be seen.' },
  ),
  disconnected_from_people: J(
    'disconnection',
    'feeling disconnected from people',
    { route: '/moments/ground', label: 'Try a grounding skill', description: 'Come back into your body first.' },
    { route: '/journal?compose=1', label: 'Write what connection would look like', description: 'Even one small picture.' },
    { route: '/circles', label: 'Find a Circle so you are not alone in this', description: 'A small step back in.' },
  ),
  worried_about_relationship: J(
    'a relationship in question',
    'a relationship you are worried about',
    { route: '/moments/ground', label: 'Try a settling skill', description: 'Quieten the body before the spiral.' },
    { route: '/journal?compose=1', label: 'Write what you are actually scared of', description: 'Name the fear underneath.' },
    { route: '/circles', label: 'Join a Relationships Circle', description: 'Others sitting with the same worry.' },
  ),
  miss_someone: J(
    'missing someone',
    'missing someone',
    { route: '/moments/ground', label: 'Try a soothing skill', description: 'A small kindness for a missing-shaped ache.' },
    { route: '/journal?compose=1', label: 'Write the letter you cannot send', description: 'Somewhere for the love to go.' },
    { route: '/circles', label: 'Join a Grief & Loss Circle', description: 'People who understand missing.' },
  ),

  // ---- loss_and_change ----
  grieving_someone: J(
    'grief',
    'grief that has not gone anywhere',
    { route: '/moments/ground', label: 'Try a soothing skill', description: 'A small kindness for a heavy body.' },
    { route: '/journal?compose=1', label: 'Write a letter you will not send', description: 'A safe place for the love and the pain.' },
    { route: '/circles', label: 'Join a Grief & Loss Circle', description: 'People who understand the weight.' },
  ),
  pregnancy_loss: J(
    'pregnancy loss',
    'a miscarriage or pregnancy loss',
    { route: '/moments/ground', label: 'Try a soothing skill', description: 'A small kindness for your body too.' },
    { route: '/journal?compose=1', label: 'Write the words there are not always space for', description: 'Yours, no edits.' },
    { route: '/circles', label: 'Join a Grief & Loss Circle', description: 'People who hold this kind of loss.' },
  ),
  a_diagnosis: J(
    'a diagnosis',
    'a diagnosis sitting with you',
    { route: '/moments/ground', label: 'Try a soothing skill', description: 'A small steadying for hard news.' },
    { route: '/journal?compose=1', label: 'Write what changed when you heard the words', description: 'For your eyes only.' },
    { route: '/circles', label: 'Find a Circle for what you carry', description: 'Others alongside something similar.' },
  ),
  parent_ageing_or_dying: J(
    'a parent ageing',
    'a parent ageing or dying',
    { route: '/moments/ground', label: 'Try a soothing skill', description: 'A small steadying for an aching chest.' },
    { route: '/journal?compose=1', label: 'Write what you wish you could say to them', description: 'For yourself first.' },
    { route: '/circles', label: 'Join a Grief & Loss Circle', description: 'People holding similar loss.' },
  ),
  struggling_to_move_on: J(
    'moving on',
    'struggling to move on',
    { route: '/moments/ground', label: 'Try a grounding skill', description: 'Come back to now, gently.' },
    { route: '/journal?compose=1', label: 'Write what you are still carrying', description: 'It does not have to be tidy.' },
    { route: '/circles', label: 'Join a Grief & Loss Circle', description: 'People who get the weight.' },
  ),
  major_change_affected_me: J(
    'change',
    'a change that left a mark',
    { route: '/moments/ground', label: 'Try a clarity skill', description: 'Slow the noise so you can hear yourself.' },
    { route: '/journal?compose=1', label: 'Write what changed and what did not', description: 'A small map of where you are.' },
    { route: '/circles', label: 'Join a Transitions Circle', description: 'People moving through change too.' },
  ),
  finding_change_difficult: J(
    'change',
    'finding change difficult',
    { route: '/moments/ground', label: 'Try a steadying skill', description: 'A small reset between then and now.' },
    { route: '/journal?compose=1', label: 'Write what feels different lately', description: 'Just for you.' },
    { route: '/circles', label: 'Join a Transitions Circle', description: 'Others in the in-between.' },
  ),
  miss_how_things_were: J(
    'change',
    'missing how things used to be',
    { route: '/moments/ground', label: 'Try a soothing skill', description: 'A small kindness for nostalgia.' },
    { route: '/journal?compose=1', label: 'Write what you are missing from then', description: 'A quiet honour.' },
    { route: '/circles', label: 'Join a Transitions Circle', description: 'People in the same shifting place.' },
  ),

  // ---- identity_and_meaning ----
  sexuality_or_gender: J(
    'identity',
    'questioning your sexuality or gender',
    { route: '/moments/ground', label: 'Try a self-compassion skill', description: 'A gentler voice for a brave question.' },
    { route: '/journal?compose=1', label: 'Write what is true for you today', description: 'No labels needed.' },
    { route: '/circles', label: 'Join an Identity Circle', description: 'Others working it out too.' },
  ),
  faith_shift: J(
    'faith shift',
    'a faith crisis or shift',
    { route: '/moments/ground', label: 'Try a grounding skill', description: 'Steady the body when the framework moves.' },
    { route: '/journal?compose=1', label: 'Write what you still believe today', description: 'In your own words.' },
    { route: '/circles', label: 'Join an Identity Circle', description: 'People in similar shifts.' },
  ),
  lost_about_direction: J(
    'direction',
    'feeling lost about your direction',
    { route: '/moments/ground', label: 'Try a clarity skill', description: 'A short way to slow the noise.' },
    { route: '/journal?compose=1', label: 'Write what would feel meaningful this week', description: 'Small is fine.' },
    { route: '/circles', label: 'Join an Identity Circle', description: 'Others rebuilding direction.' },
  ),
  imposter_syndrome: J(
    'imposter syndrome',
    'imposter syndrome',
    { route: '/moments/ground', label: 'Try a self-compassion skill', description: 'A kinder voice for the critic.' },
    { route: '/journal?compose=1', label: 'Write the proof your critic ignores', description: 'A small inventory.' },
    { route: '/circles', label: 'Join a Work & Burnout Circle', description: 'You are not the only one.' },
  ),
  body_image: J(
    'body image',
    'a hard relationship with your body',
    { route: '/moments/ground', label: 'Try a gentle body skill', description: 'A small kindness to the body.' },
    { route: '/journal?compose=1', label: 'Write the kinder version of today', description: 'A small reframe in your own words.' },
    { route: '/circles', label: 'Join an Identity Circle', description: 'People navigating similar.' },
  ),
  coming_to_terms: J(
    'past',
    'coming to terms with your past',
    { route: '/moments/ground', label: 'Try a 5-4-3-2-1 grounding skill', description: 'Come back to now.' },
    { route: '/journal?compose=1', label: 'Write one line about what came up', description: 'You do not have to explain it all.' },
    { route: '/circles', label: 'Join a Healing & Trauma Circle', description: 'People who understand.' },
  ),
  not_good_enough: J(
    'self-worth',
    'feeling not good enough',
    { route: '/moments/ground', label: 'Try a self-compassion skill', description: 'A short pattern for the inner critic.' },
    { route: '/journal?compose=1', label: 'Write what you would say to a friend in this', description: 'Then read it back to yourself.' },
    { route: '/circles', label: 'Join an Identity Circle', description: 'You are not the only one.' },
  ),
  low_confidence: J(
    'confidence',
    'low confidence',
    { route: '/moments/ground', label: 'Try a self-compassion skill', description: 'A kinder voice for today.' },
    { route: '/journal?compose=1', label: 'Write something you did this week that took something', description: 'Even small counts.' },
    { route: '/circles', label: 'Join an Identity Circle', description: 'Others rebuilding too.' },
  ),
  comparing_myself: J(
    'comparison',
    'comparing yourself to other people',
    { route: '/moments/ground', label: 'Try a 2-minute reset', description: 'Put the phone down. Come back to you.' },
    { route: '/journal?compose=1', label: 'Write what is actually true about your week', description: 'Not what it looks like.' },
    { route: '/circles', label: 'Join an Identity Circle', description: 'You are not the only one comparing.' },
  ),
  too_hard_on_myself: J(
    'self-criticism',
    'being too hard on yourself',
    { route: '/moments/ground', label: 'Try a self-compassion skill', description: 'A short pattern for the inner critic.' },
    { route: '/journal?compose=1', label: 'Write the kinder sentence', description: 'Even one.' },
    { route: '/circles', label: 'Join an Identity Circle', description: 'Others practicing the same.' },
  ),
  feel_like_failure: J(
    'self-worth',
    'feeling like a failure',
    { route: '/moments/ground', label: 'Try a self-compassion skill', description: 'A kinder voice for a hard belief.' },
    { route: '/journal?compose=1', label: 'Write what would help right now if it were true about a friend', description: 'Then offer it to yourself.' },
    { route: '/circles', label: 'Join an Identity Circle', description: 'People walking this back too.' },
  ),
  dont_know_who_i_am: J(
    'identity',
    'not knowing who you are anymore',
    { route: '/moments/ground', label: 'Try a grounding skill', description: 'Come back to the body first.' },
    { route: '/journal?compose=1', label: 'Write what still feels like you', description: 'Even one thing.' },
    { route: '/circles', label: 'Join an Identity Circle', description: 'Others rebuilding a sense of self.' },
  ),
  feel_lost: J(
    'feeling lost',
    'feeling lost',
    { route: '/moments/ground', label: 'Try a grounding skill', description: 'Anchor the body. Map can come later.' },
    { route: '/journal?compose=1', label: 'Write where you would like to be in a month', description: 'Vague is fine.' },
    { route: '/circles', label: 'Join an Identity Circle', description: 'Others in the in-between too.' },
  ),

  // ---- work_and_money ----
  toxic_workplace: J(
    'a hard workplace',
    'a workplace that is wearing you down',
    { route: '/moments/ground', label: 'Try a 2-minute work reset', description: 'A short skill between difficult tasks.' },
    { route: '/journal?compose=1', label: 'Write what is actually happening at work', description: 'For your record.' },
    { route: '/circles', label: 'Join a Work & Burnout Circle', description: 'People in similar places.' },
  ),
  job_loss_or_change: J(
    'work change',
    'a job loss or career change',
    { route: '/moments/ground', label: 'Try a steadying skill', description: 'A small reset between chapters.' },
    { route: '/journal?compose=1', label: 'Write what you actually want next', description: 'No filter.' },
    { route: '/circles', label: 'Join a Transitions Circle', description: 'People in the same shift.' },
  ),
  money_stress: J(
    'money stress',
    'money pressure',
    { route: '/moments/ground', label: 'Try a 2-minute reset', description: 'Drop the body before the spiral.' },
    { route: '/journal?compose=1', label: 'Write what you are actually scared of about money', description: 'Just for you.' },
    { route: '/circles', label: 'Join a Work & Burnout Circle', description: 'Others holding similar pressure.' },
  ),
  trapped_in_work: J(
    'feeling trapped',
    'feeling trapped in work',
    { route: '/moments/ground', label: 'Try a 2-minute reset', description: 'A small body break.' },
    { route: '/journal?compose=1', label: 'Write what trapped looks like right now', description: 'Naming it makes room.' },
    { route: '/circles', label: 'Join a Work & Burnout Circle', description: 'People in similar places.' },
  ),
  work_stressing_me: J(
    'work stress',
    'work that is stressing you out',
    { route: '/moments/ground', label: 'Try a 2-minute work reset', description: 'Between tasks, not after.' },
    { route: '/journal?compose=1', label: 'Write what is actually on your plate', description: 'Get it out of your head.' },
    { route: '/circles', label: 'Join a Work & Burnout Circle', description: 'People carrying the same load.' },
  ),
  hate_my_job: J(
    'hating your work',
    'a job you do not want to be in',
    { route: '/moments/ground', label: 'Try a 2-minute reset', description: 'A short skill between meetings.' },
    { route: '/journal?compose=1', label: 'Write what you would do if you could', description: 'No realism filter.' },
    { route: '/circles', label: 'Join a Work & Burnout Circle', description: 'People in the same place.' },
  ),
  worried_about_money: J(
    'money worry',
    'worry about money',
    { route: '/moments/ground', label: 'Try a 2-minute reset', description: 'Body first. The numbers can wait a minute.' },
    { route: '/journal?compose=1', label: 'Write the worst case you are scared of', description: 'On the page it is smaller.' },
    { route: '/circles', label: 'Join a Work & Burnout Circle', description: 'Others under the same weight.' },
  ),
  struggling_motivation: J(
    'motivation',
    'struggling with motivation',
    { route: '/moments/ground', label: 'Try a small body skill', description: 'Sometimes motion comes after movement.' },
    { route: '/journal?compose=1', label: 'Write one thing you would do if it felt easy', description: 'Even tiny.' },
    { route: '/circles', label: 'Join a Work & Burnout Circle', description: 'People in the same place.' },
  ),
  pressure_to_succeed: J(
    'pressure',
    'pressure to succeed',
    { route: '/moments/ground', label: 'Try a 2-minute reset', description: 'Lower the volume.' },
    { route: '/journal?compose=1', label: 'Write whose voice the pressure is in', description: 'Naming it loosens it.' },
    { route: '/circles', label: 'Join a Work & Burnout Circle', description: 'You are not the only one carrying it.' },
  ),
  unsure_about_future: J(
    'the future',
    'not knowing what comes next',
    { route: '/moments/ground', label: 'Try a clarity skill', description: 'A short way to slow the noise.' },
    { route: '/journal?compose=1', label: 'Write what feels true about you, not the plan', description: 'A starting point.' },
    { route: '/circles', label: 'Join a Transitions Circle', description: 'Others in the in-between.' },
  ),

  // ---- trauma_and_past ----
  childhood_still_affects: J(
    'childhood',
    'childhood that still affects you',
    { route: '/moments/ground', label: 'Try a 5-4-3-2-1 grounding skill', description: 'A short skill to come back to now.' },
    { route: '/journal?compose=1', label: 'Write one line about what came up', description: 'You do not have to explain it all.' },
    { route: '/circles', label: 'Join a Healing & Trauma Circle', description: 'People learning to feel safe again.' },
  ),
  specific_event_unhealed: J(
    'something that happened',
    'a specific event that has not healed',
    { route: '/moments/ground', label: 'Try a 5-4-3-2-1 grounding skill', description: 'Come back to your body and now.' },
    { route: '/journal?compose=1', label: 'Write one safe sentence about it', description: 'You set the pace.' },
    { route: '/circles', label: 'Join a Healing & Trauma Circle', description: 'People who get it.' },
  ),
  repeating_patterns: J(
    'patterns',
    'patterns you keep repeating',
    { route: '/moments/ground', label: 'Try a grounding skill', description: 'A short pause before the pattern.' },
    { route: '/journal?compose=1', label: 'Write the pattern you keep noticing', description: 'No fixing yet, just noticing.' },
    { route: '/circles', label: 'Join a Healing & Trauma Circle', description: 'Others working with patterns too.' },
  ),
  past_still_affects_me: J(
    'the past',
    'something from your past still showing up',
    { route: '/moments/ground', label: 'Try a 5-4-3-2-1 grounding skill', description: 'A small way back to now.' },
    { route: '/journal?compose=1', label: 'Write one line about what came up', description: 'A safe pace.' },
    { route: '/circles', label: 'Join a Healing & Trauma Circle', description: 'You are not the only one.' },
  ),
  replaying_things: J(
    'replaying things',
    'replaying things in your head',
    { route: '/moments/ground', label: 'Try a grounding skill', description: 'A small interrupt for the loop.' },
    { route: '/journal?compose=1', label: 'Write the moment you keep going back to', description: 'Once, on the page.' },
    { route: '/circles', label: 'Join a Healing & Trauma Circle', description: 'Others in the same loop.' },
  ),
  cant_let_something_go: J(
    'letting go',
    'something you cannot let go of',
    { route: '/moments/ground', label: 'Try a soothing skill', description: 'A kindness for what you are still holding.' },
    { route: '/journal?compose=1', label: 'Write what holding on is costing you', description: 'A quiet honesty.' },
    { route: '/circles', label: 'Join a Healing & Trauma Circle', description: 'People who get the weight.' },
  ),
  dont_feel_emotionally_safe: J(
    'feeling safe',
    'not feeling emotionally safe',
    { route: '/moments/ground', label: 'Try a safe-body skill', description: 'A small way back to safe inside.' },
    { route: '/journal?compose=1', label: 'Write what would feel safer this week', description: 'Even one small thing.' },
    { route: '/circles', label: 'Join a Healing & Trauma Circle', description: 'Others rebuilding safety too.' },
  ),

  // ---- parenthood ----
  new_baby: J(
    'a new baby',
    'a new baby and the weight of it',
    { route: '/moments/ground', label: 'Try a 2-minute reset between roles', description: 'A small skill before the next moment.' },
    { route: '/journal?compose=1', label: 'Write the version of today nobody saw', description: 'A private record, just for you.' },
    { route: '/circles', label: 'Join a Parenting Circle', description: 'People doing the same hard work.' },
  ),
  losing_touch_with_teenager: J(
    'a teenager you are losing touch with',
    'a teenager you are losing touch with',
    { route: '/moments/ground', label: 'Try a settling skill before a hard talk', description: 'Body first, words later.' },
    { route: '/journal?compose=1', label: 'Write what you wish they understood', description: 'A private rehearsal.' },
    { route: '/circles', label: 'Join a Parenting Circle', description: 'Others through the same chapter.' },
  ),
  parenting_through_healing: J(
    'parenting and your own healing',
    'parenting while you are still healing',
    { route: '/moments/ground', label: 'Try a self-compassion skill', description: 'A kindness for the parent and the kid you were.' },
    { route: '/journal?compose=1', label: 'Write what you are doing differently', description: 'Even small counts.' },
    { route: '/circles', label: 'Join a Parenting Circle', description: 'People holding both at once.' },
  ),
  co_parenting_hard: J(
    'co-parenting',
    'co-parenting that is harder than expected',
    { route: '/moments/ground', label: 'Try a settling skill before contact', description: 'Body first, decisions later.' },
    { route: '/journal?compose=1', label: 'Write what you wish were different', description: 'For your eyes only.' },
    { route: '/circles', label: 'Join a Parenting Circle', description: 'People navigating similar.' },
  ),
  worried_about_my_child: J(
    'worry for your child',
    'worry about your child',
    { route: '/moments/ground', label: 'Try a steadying skill', description: 'Quieten the body before the spiral.' },
    { route: '/journal?compose=1', label: 'Write what you are actually scared of', description: 'Name it once.' },
    { route: '/circles', label: 'Join a Parenting Circle', description: 'Others holding similar worry.' },
  ),
  feel_like_failing_parent: J(
    'parenting self-worth',
    'feeling like you are failing as a parent',
    { route: '/moments/ground', label: 'Try a self-compassion skill', description: 'A kinder voice for a hard role.' },
    { route: '/journal?compose=1', label: 'Write what you did well this week, even small', description: 'A small inventory.' },
    { route: '/circles', label: 'Join a Parenting Circle', description: 'You are not the only one.' },
  ),
  no_time_for_myself: J(
    'no time for yourself',
    'having no time left for yourself',
    { route: '/moments/ground', label: 'Try a 2-minute reset just for you', description: 'A small piece of the day, claimed.' },
    { route: '/journal?compose=1', label: 'Write what you would do with an hour', description: 'No realism filter.' },
    { route: '/circles', label: 'Join a Parenting Circle', description: 'People in the same place.' },
  ),

  // ---- big_life_moments ----
  move_country_or_city: J(
    'a move',
    'a move to a new country or city',
    { route: '/moments/ground', label: 'Try a grounding skill', description: 'Anchor the body somewhere new.' },
    { route: '/journal?compose=1', label: 'Write what you miss and what is new', description: 'Both can be true.' },
    { route: '/circles', label: 'Join a Transitions Circle', description: 'People moving through change too.' },
  ),
  new_chapter_unready: J(
    'a new chapter',
    'a chapter you do not feel ready for',
    { route: '/moments/ground', label: 'Try a clarity skill', description: 'Slow the noise.' },
    { route: '/journal?compose=1', label: 'Write what you would need to feel ready', description: 'Even one thing.' },
    { route: '/circles', label: 'Join a Transitions Circle', description: 'Others in the same in-between.' },
  ),
  annual_anniversary: J(
    'an anniversary',
    'an anniversary that hits every year',
    { route: '/moments/ground', label: 'Try a soothing skill', description: 'A small kindness for a heavy day.' },
    { route: '/journal?compose=1', label: 'Write the letter you would want to read today', description: 'From you, to you.' },
    { route: '/circles', label: 'Join a Grief & Loss Circle', description: 'People who understand the weight.' },
  ),
  difficult_decision: J(
    'a hard decision',
    'a difficult decision in front of you',
    { route: '/moments/ground', label: 'Try a clarity skill', description: 'Settle the body so you can hear yourself.' },
    { route: '/journal?compose=1', label: 'Write what you would tell a friend in this', description: 'Then read it to yourself.' },
    { route: '/circles', label: 'Join a Transitions Circle', description: 'People making similar calls.' },
  ),
  uncertain_about_future: J(
    'uncertainty',
    'uncertainty about the future',
    { route: '/moments/ground', label: 'Try a grounding skill', description: 'Come back to today first.' },
    { route: '/journal?compose=1', label: 'Write what is true about now, not next', description: 'A small footing.' },
    { route: '/circles', label: 'Join a Transitions Circle', description: 'Others in the same fog.' },
  ),
  life_not_where_thought: J(
    'where life is',
    'a life that is not where you thought it would be',
    { route: '/moments/ground', label: 'Try a self-compassion skill', description: 'A kinder voice for the gap.' },
    { route: '/journal?compose=1', label: 'Write what you would honour about your story', description: 'Not the comparison version.' },
    { route: '/circles', label: 'Join an Identity Circle', description: 'People in similar places.' },
  ),
  everything_changing_at_once: J(
    'change',
    'everything changing at once',
    { route: '/moments/ground', label: 'Try a grounding skill', description: 'Anchor first. Decisions later.' },
    { route: '/journal?compose=1', label: 'Write what is changing and what is not', description: 'A small map of the moment.' },
    { route: '/circles', label: 'Join a Transitions Circle', description: 'Others in the same shifting place.' },
  ),
  starting_a_new_job: J(
    'a new job',
    'starting a new job or role',
    { route: '/moments/ground', label: 'Try a 2-minute reset', description: 'A small skill before stepping in.' },
    { route: '/journal?compose=1', label: 'Write what you actually want from this role', description: 'Not what looks good.' },
    { route: '/circles', label: 'Join a Work & Burnout Circle', description: 'Others in similar shifts.' },
  ),
  getting_married_or_engaged: J(
    'a relationship milestone',
    'getting married or engaged',
    { route: '/moments/ground', label: 'Try a steadying skill', description: 'A small reset in a big moment.' },
    { route: '/journal?compose=1', label: 'Write what you want this chapter to feel like', description: 'Yours, not the optics.' },
    { route: '/circles', label: 'Join a Relationships Circle', description: 'Others in similar chapters.' },
  ),
  becoming_a_parent: J(
    'becoming a parent',
    'becoming a parent',
    { route: '/moments/ground', label: 'Try a 2-minute reset', description: 'A small skill between roles.' },
    { route: '/journal?compose=1', label: 'Write the parent you want to be', description: 'No edits.' },
    { route: '/circles', label: 'Join a Parenting Circle', description: 'People stepping into the same role.' },
  ),

  // ---- hidden_struggles ----
  keeping_to_myself: J(
    'what you carry quietly',
    'something you have been keeping to yourself',
    { route: '/moments/ground', label: 'Try a gentle grounding skill', description: 'A safe step back into the body.' },
    { route: '/journal?compose=1', label: 'Write what you have not told anyone', description: 'A private place for the unsaid.' },
    { route: '/circles', label: 'Find a Circle of people who understand', description: 'You do not have to carry it alone.' },
  ),
  havent_told_anyone: J(
    'the unsaid',
    'something you have not told anyone',
    { route: '/moments/ground', label: 'Try a soothing skill', description: 'A small kindness for the weight.' },
    { route: '/journal?compose=1', label: 'Write the thing you have not said', description: 'Only for you.' },
    { route: '/circles', label: 'Find a Circle of people who understand', description: 'You are not the only one.' },
  ),
  carrying_a_secret: J(
    'a secret',
    'a secret you have been carrying',
    { route: '/moments/ground', label: 'Try a soothing skill', description: 'A small kindness for what is heavy.' },
    { route: '/journal?compose=1', label: 'Write what carrying it costs you', description: 'A quiet honesty.' },
    { route: '/circles', label: 'Find a Circle of people who understand', description: 'A safer place to be seen.' },
  ),
  ashamed_of_something: J(
    'shame',
    'shame about something',
    { route: '/moments/ground', label: 'Try a self-compassion skill', description: 'A kinder voice for the shame.' },
    { route: '/journal?compose=1', label: 'Write the version a friend would forgive', description: 'Then offer it to yourself.' },
    { route: '/circles', label: 'Join a Healing & Trauma Circle', description: 'People who get it.' },
  ),
  dont_know_who_to_talk_to: J(
    'who to talk to',
    'not knowing who to talk to',
    { route: '/moments/ground', label: 'Try a gentle grounding skill', description: 'A small step in for now.' },
    { route: '/journal?compose=1', label: 'Write what you would say if you could', description: 'For your eyes only.' },
    { route: '/circles', label: 'Find a Circle of people who understand', description: 'A low-pressure place to start.' },
  ),
  alone_in_this: J(
    'feeling alone in it',
    'feeling alone in this',
    { route: '/moments/ground', label: 'Try a self-compassion skill', description: 'A small kindness on a lonely day.' },
    { route: '/journal?compose=1', label: 'Write what you wish someone would say to you', description: 'Then read it to yourself.' },
    { route: '/circles', label: 'Find a Circle so you are not alone in this', description: 'Others who get it.' },
  ),
  pretending_im_fine: J(
    'pretending',
    'pretending you are fine',
    { route: '/moments/ground', label: 'Try a grounding skill', description: 'A small space where you do not have to perform.' },
    { route: '/journal?compose=1', label: 'Write how you actually are today', description: 'No edits.' },
    { route: '/circles', label: 'Find a Circle of people who understand', description: 'A place to be honest.' },
  ),
  scared_to_be_judged: J(
    'fear of being judged',
    'being scared of being judged',
    { route: '/moments/ground', label: 'Try a self-compassion skill', description: 'A softer voice for a watched feeling.' },
    { route: '/journal?compose=1', label: 'Write what you wish you could share without fear', description: 'Yours, safe.' },
    { route: '/circles', label: 'Find a Circle of people who understand', description: 'No judgement, just listening.' },
  ),
  thoughts_that_scare_me: J(
    'thoughts that scare you',
    'thoughts that have been scaring you',
    { route: '/moments/ground', label: 'Try a 5-4-3-2-1 grounding skill', description: 'A small way back to now.' },
    { route: '/journal?compose=1', label: 'Write one safe sentence about what is going on', description: 'You set the pace.' },
    { route: '/circles', label: 'Find a Circle of people who understand', description: 'You do not have to carry it alone.' },
  ),
};

// ---------- Group-level fallback ----------

const GROUP_JOURNEY: Record<LifeExperienceGroup, FocusJourney> = {
  daily_life_and_self: {
    themeLabel: 'overwhelm',
    builtAround: 'overwhelm and a busy mind',
    skill:   { route: '/moments/ground', label: 'Try a 2-minute grounding skill', description: 'Bring the body down.' },
    circle:  { route: '/circles', label: 'Find a Circle for what you carry', description: 'People navigating something similar.' },
    journal: { route: '/journal?compose=1', label: 'Write what is loudest right now', description: 'Get one thought out of your head.' },
  },
  relationships: {
    themeLabel: 'relationships',
    builtAround: 'a relationship that is weighing on you',
    skill:   { route: '/moments/ground', label: 'Try a settling skill', description: 'A short body-first reset.' },
    circle:  { route: '/circles', label: 'Join a Relationships Circle', description: 'Others navigating similar.' },
    journal: { route: '/journal?compose=1', label: 'Write what you wish you could say', description: 'A private place for the unsaid.' },
  },
  loss_and_change: {
    themeLabel: 'grief and change',
    builtAround: 'grief and change',
    skill:   { route: '/moments/ground', label: 'Try a soothing breath skill', description: 'A small kindness for a heavy body.' },
    circle:  { route: '/circles', label: 'Join a Grief & Loss Circle', description: 'People who understand the weight.' },
    journal: { route: '/journal?compose=1', label: 'Write a letter you will not send', description: 'A safe place for what hurts.' },
  },
  identity_and_meaning: {
    themeLabel: 'self-worth',
    builtAround: 'identity and self-worth',
    skill:   { route: '/moments/ground', label: 'Try a self-compassion skill', description: 'A short pattern for the inner critic.' },
    circle:  { route: '/circles', label: 'Join an Identity Circle', description: 'Others rebuilding a sense of self.' },
    journal: { route: '/journal?compose=1', label: 'Write the kinder version of today', description: 'A small reframe in your own words.' },
  },
  work_and_money: {
    themeLabel: 'burnout',
    builtAround: 'work pressure and burnout',
    skill:   { route: '/moments/ground', label: 'Try a 2-minute work reset', description: 'A short skill between tasks.' },
    circle:  { route: '/circles', label: 'Join a Work & Burnout Circle', description: 'People carrying the same pressure.' },
    journal: { route: '/journal?compose=1', label: 'Write what you are carrying at work', description: 'Get it on the page.' },
  },
  trauma_and_past: {
    themeLabel: 'the past',
    builtAround: 'things from your past still showing up',
    skill:   { route: '/moments/ground', label: 'Try a 5-4-3-2-1 grounding skill', description: 'A short skill to come back to now.' },
    circle:  { route: '/circles', label: 'Join a Healing & Trauma Circle', description: 'People learning to feel safe again.' },
    journal: { route: '/journal?compose=1', label: 'Write one line about what came up', description: 'You do not have to explain it all.' },
  },
  parenthood: {
    themeLabel: 'parenthood',
    builtAround: 'parenting and the weight of it',
    skill:   { route: '/moments/ground', label: 'Try a 2-minute reset between roles', description: 'A small skill before the next moment.' },
    circle:  { route: '/circles', label: 'Join a Parenting Circle', description: 'People doing the same hard work.' },
    journal: { route: '/journal?compose=1', label: 'Write the version of today nobody saw', description: 'A private record, just for you.' },
  },
  big_life_moments: {
    themeLabel: 'change',
    builtAround: 'a chapter that is shifting',
    skill:   { route: '/moments/ground', label: 'Try a clarity skill', description: 'A short way to slow the noise.' },
    circle:  { route: '/circles', label: 'Join a Transitions Circle', description: 'People moving through change too.' },
    journal: { route: '/journal?compose=1', label: 'Write what is changing and what is not', description: 'A small map of the moment.' },
  },
  hidden_struggles: {
    themeLabel: 'what you carry quietly',
    builtAround: 'the things you have kept inside',
    skill:   { route: '/moments/ground', label: 'Try a gentle grounding skill', description: 'A safe step back into your body.' },
    circle:  { route: '/circles', label: 'Find a Circle of people who understand', description: 'You do not have to carry it alone.' },
    journal: { route: '/journal?compose=1', label: 'Write what you have not told anyone', description: 'A private place for the unsaid.' },
  },
};

const DEFAULT_JOURNEY: FocusJourney = {
  themeLabel: 'support',
  builtAround: 'what matters to you',
  skill:   { route: '/moments/ground', label: 'Try a grounding skill', description: 'A 2-minute reset for the body.' },
  circle:  { route: '/circles', label: 'Explore a Circle', description: 'Find people on a similar path.' },
  journal: { route: '/journal?compose=1', label: 'Write a journal entry', description: 'Get one thought out of your head.' },
};

/**
 * Resolve the journey for a user based on their ticked life-experience ids.
 *
 * Priority:
 *   1. The first ticked id that has an item-level mapping wins. This is what
 *      makes the journey genuinely different per user.
 *   2. Otherwise, the group with the most ticked items wins.
 *   3. Otherwise, the default journey.
 */
export function resolveFocusJourney(activeIds: string[]): FocusJourney {
  if (!activeIds.length) return DEFAULT_JOURNEY;

  // 1. Item-level — first ticked id with a mapping wins.
  for (const id of activeIds) {
    const j = ITEM_JOURNEY[id];
    if (j) return j;
  }

  // 2. Group-level fallback — pick the group with the most picks.
  const groups = derivedGroupsFromIds(activeIds);
  if (!groups.length) return DEFAULT_JOURNEY;
  const counts = new Map<LifeExperienceGroup, number>();
  groups.forEach((g) => counts.set(g, 0));
  activeIds.forEach((id) => {
    const g = derivedGroupsFromIds([id])[0];
    if (g) counts.set(g, (counts.get(g) ?? 0) + 1);
  });
  let topGroup: LifeExperienceGroup = groups[0];
  let topCount = -1;
  counts.forEach((v, k) => {
    if (v > topCount) { topCount = v; topGroup = k; }
  });
  return GROUP_JOURNEY[topGroup] ?? DEFAULT_JOURNEY;
}
