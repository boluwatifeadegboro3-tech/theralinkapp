/**
 * Which Toolkit topics fit each focus area, closest first, so the Toolkit can
 * open on the few that match instead of every topic. `exercises` are group ids
 * from useNeedGroups; `practices` are Daily practice group ids.
 */
interface Topics { exercises: string[]; practices: string[] }
const t = (exercises: string, practices: string): Topics => ({ exercises: exercises.split(' '), practices: practices.split(' ') });

export const FOCUS_TOPICS: Record<string, Topics> = {
  // Also what people who chose "anxiety" at sign-up in the older version are stored as.
  mind_wont_switch_off: t('thought-loop anxious-now sleep-difficulties', 'worry sleep'),
  cant_switch_mind_off: t('thought-loop sleep-difficulties anxious-now', 'worry sleep'),
  overthinking_everything: t('thought-loop anxious-now', 'worry thoughts'),
  everything_heavier: t('low-mood running-empty', 'mood kindness'),
  everything_too_much: t('running-empty anxious-now', 'body focus'),
  feel_overwhelmed: t('anxious-now running-empty', 'body focus'),
  feel_stuck: t('decisions low-mood', 'mood focus'),
  feel_numb: t('low-mood anxious-now', 'body mood'),
  dont_know_what_feeling: t('check-in-self low-mood', 'feelings'),
  emotionally_exhausted: t('running-empty low-mood', 'kindness body'),
  struggling_to_cope: t('anxious-now safety-planning', 'body kindness'),
  not_feeling_like_myself: t('check-in-self low-mood', 'feelings mood'),
  burnt_out: t('running-empty work-study', 'kindness focus'),
  sleep_stopped_working: t('sleep-difficulties', 'sleep breathing'),
  anger_dont_know: t('anger', 'anger'),
  friendship_ending: t('loneliness rejection', 'loneliness grief'),
  unsure_about_partner: t('relationships decisions', 'relationships'),
  breakup_or_divorce: t('breakup-betrayal rejection', 'grief kindness'),
  conflict_with_family: t('family-parenting relationships', 'relationships anger'),
  caring_for_someone: t('caring-for-someone running-empty', 'kindness'),
  feel_lonely: t('loneliness', 'loneliness'),
  dont_feel_understood: t('relationships loneliness', 'relationships people'),
  someone_let_me_down: t('breakup-betrayal relationships', 'relationships kindness'),
  struggling_to_trust: t('relationships breakup-betrayal', 'relationships trauma'),
  keep_people_at_distance: t('relationships loneliness', 'relationships loneliness'),
  disconnected_from_people: t('loneliness relationships', 'loneliness people'),
  worried_about_relationship: t('relationships dating-intimacy', 'relationships'),
  miss_someone: t('grief-loss breakup-betrayal', 'grief'),
  grieving_someone: t('grief-loss', 'grief'),
  pregnancy_loss: t('fertility-baby-loss grief-loss', 'grief kindness'),
  a_diagnosis: t('health-pain life-changes', 'pain changes'),
  parent_ageing_or_dying: t('caring-for-someone grief-loss', 'grief kindness'),
  struggling_to_move_on: t('breakup-betrayal grief-loss', 'grief changes'),
  major_change_affected_me: t('life-changes', 'changes'),
  finding_change_difficult: t('life-changes', 'changes'),
  miss_how_things_were: t('life-changes grief-loss', 'changes grief'),
  sexuality_or_gender: t('identity-belonging', 'kindness confidence'),
  faith_shift: t('between-worlds', 'meaning'),
  lost_about_direction: t('decisions', 'meaning focus'),
  imposter_syndrome: t('self-worth work-study', 'confidence'),
  body_image: t('body-food self-worth', 'bodyimage'),
  coming_to_terms: t('identity-belonging life-changes', 'changes kindness'),
  not_good_enough: t('self-worth', 'kindness confidence'),
  low_confidence: t('self-worth', 'confidence'),
  comparing_myself: t('self-worth', 'confidence bodyimage'),
  too_hard_on_myself: t('self-worth perfectionism-procrastination', 'kindness'),
  feel_like_failure: t('self-worth low-mood', 'kindness confidence'),
  dont_know_who_i_am: t('identity-belonging decisions', 'meaning'),
  feel_lost: t('decisions identity-belonging', 'meaning mood'),
  toxic_workplace: t('work-study running-empty', 'focus'),
  job_loss_or_change: t('life-changes work-study', 'changes confidence'),
  money_stress: t('money', 'worry'),
  trapped_in_work: t('work-study decisions', 'focus'),
  work_stressing_me: t('work-study running-empty', 'focus worry'),
  hate_my_job: t('work-study decisions', 'focus meaning'),
  worried_about_money: t('money thought-loop', 'worry'),
  struggling_motivation: t('low-mood perfectionism-procrastination', 'mood focus'),
  pressure_to_succeed: t('perfectionism-procrastination work-study', 'kindness focus'),
  unsure_about_future: t('decisions life-changes', 'worry changes'),
  childhood_still_affects: t('hard-memories family-parenting', 'trauma kindness'),
  specific_event_unhealed: t('hard-memories', 'trauma'),
  repeating_patterns: t('relationships hard-memories', 'relationships feelings'),
  past_still_affects_me: t('hard-memories', 'trauma'),
  replaying_things: t('thought-loop hard-memories', 'worry trauma'),
  cant_let_something_go: t('thought-loop anger', 'worry anger'),
  dont_feel_emotionally_safe: t('unsafe-relationships hard-memories', 'trauma'),
  new_baby: t('pregnancy-parenthood', 'parenting kindness'),
  losing_touch_with_teenager: t('family-parenting', 'parenting'),
  parenting_through_healing: t('family-parenting hard-memories', 'parenting trauma'),
  co_parenting_hard: t('family-parenting relationships', 'parenting relationships'),
  worried_about_my_child: t('family-parenting worried-about-someone', 'parenting worry'),
  feel_like_failing_parent: t('family-parenting self-worth', 'parenting kindness'),
  no_time_for_myself: t('running-empty caring-for-someone', 'kindness'),
  move_country_or_city: t('life-changes between-worlds', 'changes loneliness'),
  new_chapter_unready: t('life-changes', 'changes'),
  annual_anniversary: t('grief-loss', 'grief'),
  difficult_decision: t('decisions', 'worry'),
  uncertain_about_future: t('decisions life-changes', 'worry changes'),
  life_not_where_thought: t('decisions self-worth', 'meaning kindness'),
  everything_changing_at_once: t('life-changes anxious-now', 'changes'),
  starting_a_new_job: t('work-study life-changes', 'confidence changes'),
  getting_married_or_engaged: t('relationships life-changes', 'relationships changes'),
  becoming_a_parent: t('pregnancy-parenthood life-changes', 'parenting changes'),
  // No breathing practices: several hold the breath, which can make panic worse.
  panic_attacks: t('fears-panic anxious-now', 'worry thoughts'),
  health_worries: t('health-pain thought-loop', 'worry'),
  social_situations_anxious: t('fears-panic relationships', 'social-anxiety'),
  on_edge_most_of_time: t('anxious-now thought-loop', 'body worry'),
  avoid_what_scares_me: t('fears-panic', 'confidence worry'),
  afraid_something_bad: t('thought-loop fears-panic', 'worry'),
  long_term_illness_or_pain: t('health-pain', 'pain'),
  body_working_against_me: t('health-pain body-food', 'pain bodyimage'),
  recovering_from_illness: t('health-pain', 'pain'),
  eating_hard_to_manage: t('body-food', 'bodyimage kindness'),
  tired_all_the_time: t('running-empty sleep-difficulties', 'sleep mood'),
  hormones_affecting_mood: t('hormones', 'feelings kindness'),
  drinking_more_than_id_like: t('habits-urges', 'habits'),
  cant_stop_scrolling: t('habits-urges new-habit', 'habits focus'),
  food_to_cope: t('body-food habits-urges', 'habits bodyimage'),
  habit_to_break: t('habits-urges new-habit', 'habits'),
  keep_putting_off: t('perfectionism-procrastination', 'focus'),
  // Serious answers open on the safety plan and human help, not a fix.
  hurt_myself_when_too_much: t('safety-planning', 'body kindness'),
  thoughts_that_scare_me: t('safety-planning', 'body kindness'),
  dont_belong_anywhere: t('identity-belonging loneliness', 'loneliness'),
  racism_or_discrimination: t('discrimination-bullying identity-belonging', 'kindness confidence'),
  far_from_home: t('between-worlds loneliness', 'loneliness changes'),
  might_be_neurodivergent: t('neurodivergence', 'focus'),
  diagnosed_adhd_or_autism: t('neurodivergence', 'focus'),
  feel_different: t('identity-belonging', 'kindness loneliness'),
  keeping_to_myself: t('loneliness self-worth', 'loneliness people'),
  havent_told_anyone: t('self-worth loneliness', 'people kindness'),
  carrying_a_secret: t('self-worth', 'kindness'),
  ashamed_of_something: t('self-worth', 'kindness'),
  dont_know_who_to_talk_to: t('loneliness therapy-prep', 'people loneliness'),
  alone_in_this: t('loneliness', 'loneliness'),
  pretending_im_fine: t('pleasing-others self-worth', 'feelings kindness'),
  scared_to_be_judged: t('self-worth fears-panic', 'social-anxiety confidence'),
};

const MAX_TOPICS = 8;
/** With one or two focus areas, their second choices are shown too. */
const MIN_TOPICS = 3;

/** The closest topic of every focus area; second choices only when that leaves too few. */
export function closestFirst(lists: string[][], min: number, max: number): string[] {
  const out: string[] = [];
  const longest = Math.max(0, ...lists.map((l) => l.length));
  for (let i = 0; i < longest && (i === 0 || out.length < min); i += 1) {
    for (const l of lists) if (l[i] && !out.includes(l[i])) out.push(l[i]);
  }
  return out.slice(0, max);
}

export function topicsForFocus(focusIds: string[], kind: keyof Topics, available: string[]): string[] {
  return closestFirst(focusIds.map((id) => (FOCUS_TOPICS[id]?.[kind] ?? []).filter((topic) => available.includes(topic))), MIN_TOPICS, MAX_TOPICS);
}
