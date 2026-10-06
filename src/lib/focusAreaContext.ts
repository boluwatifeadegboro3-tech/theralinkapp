// Focus-area ids specific enough on their own that generic coping steps already
// fit (e.g. "burnt out", "feel lonely") get no question. These ids name a
// *situation* instead of a feeling, so the right steps genuinely differ person
// to person — a short, skippable question lets Today's Focus ask for the one
// detail that would change what it suggests, rather than guessing.
export const NEEDS_CONTEXT_IDS = new Set<string>([
  // daily_life_and_self — the most common everyday concerns (stress,
  // overwhelm, racing mind) used to be excluded here on the assumption
  // generic coping steps already fit them. In practice they're exactly
  // where a little real detail (what's actually driving it, what the day
  // looks like) changes what step genuinely helps, so they get the same
  // short, skippable question as the situational ids below.
  'mind_wont_switch_off',
  'cant_switch_mind_off',
  'overthinking_everything',
  'feel_overwhelmed',
  'everything_too_much',
  'burnt_out',
  'struggling_to_cope',
  // relationships
  'friendship_ending',
  'unsure_about_partner',
  'breakup_or_divorce',
  'conflict_with_family',
  'caring_for_someone',
  'someone_let_me_down',
  'struggling_to_trust',
  'worried_about_relationship',
  // loss_and_change
  'grieving_someone',
  'pregnancy_loss',
  'a_diagnosis',
  'parent_ageing_or_dying',
  'major_change_affected_me',
  // identity_and_meaning
  'sexuality_or_gender',
  'faith_shift',
  'lost_about_direction',
  'imposter_syndrome',
  'body_image',
  'coming_to_terms',
  // work_and_money
  'toxic_workplace',
  'job_loss_or_change',
  'trapped_in_work',
  // trauma_and_past (every item here is situational by nature)
  'childhood_still_affects',
  'specific_event_unhealed',
  'repeating_patterns',
  'past_still_affects_me',
  'replaying_things',
  'cant_let_something_go',
  'dont_feel_emotionally_safe',
  // parenthood
  'new_baby',
  'losing_touch_with_teenager',
  'co_parenting_hard',
  'worried_about_my_child',
  // big_life_moments
  'move_country_or_city',
  'annual_anniversary',
  'difficult_decision',
  'starting_a_new_job',
  'getting_married_or_engaged',
  'becoming_a_parent',
  // hidden_struggles — only the one item where "what kind of situation" is
  // safe to ask generically; the other two stay question-free on purpose.
  'carrying_a_secret',
]);

export const focusAreaNeedsContext = (id: string) => NEEDS_CONTEXT_IDS.has(id);
