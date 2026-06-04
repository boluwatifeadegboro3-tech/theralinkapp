# Expand Focus Areas taxonomy

Single-file change to `src/lib/lifeExperiences.ts`. No DB, no UI changes — `FocusAreas.tsx`, onboarding, check-in, and digest all read from this list and pick up new items automatically.

## What changes

**Keep every existing item.** Add new items into existing groups, dedup against current ones, and add a new "Hidden struggles" group at the end.

### Daily life and self — add
- can't_switch_mind_off — "I can't switch my mind off"
- overthinking_everything — "I'm overthinking everything"
- feel_overwhelmed — "I feel overwhelmed"
- feel_stuck — "I feel stuck"
- emotionally_exhausted — "I feel emotionally exhausted"
- dont_know_what_feeling — "I don't know what I'm feeling"
- feel_numb — "I feel numb"
- struggling_to_cope — "I'm struggling to cope"
- everything_too_much — "Everything feels too much"

(Existing "My mind feels busy and won't switch off", "Everything feels heavier than it should", "I'm not feeling like myself", "Sleep has stopped working", "Burnt out", "Anger" stay.)

### Relationships — add
- feel_lonely — "I feel lonely"
- dont_feel_understood — "I don't feel understood"
- someone_let_me_down — "Someone has let me down"
- struggling_to_trust — "I'm struggling to trust people"
- keep_people_at_distance — "I keep people at a distance"
- disconnected_from_people — "I feel disconnected from people"
- worried_about_relationship — "I'm worried about a relationship"
- miss_someone — "I miss someone"

### Identity and meaning — add (covers "Identity & Self-Worth")
- not_good_enough — "I don't feel good enough"
- low_confidence — "My confidence is low"
- comparing_myself — "I'm constantly comparing myself to others"
- too_hard_on_myself — "I'm too hard on myself"
- feel_like_failure — "I feel like a failure"
- dont_know_who_i_am — "I don't know who I am anymore"
- feel_lost — "I feel lost"

### Work and money — add (covers "Work & Study")
- work_stressing_me — "Work is stressing me out"
- hate_my_job — "I hate my job"
- worried_about_money — "I'm worried about money"
- struggling_motivation — "I'm struggling with motivation"
- pressure_to_succeed — "I'm under pressure to succeed"
- unsure_about_future — "I don't know what to do with my future"

(Existing burnt_out already covers "I'm burnt out"; reuse it via a legacy alias.)

### Loss and change — add
- struggling_to_move_on — "I'm struggling to move on"
- major_change_affected_me — "A major change has affected me"
- finding_change_difficult — "I'm finding change difficult"
- miss_how_things_were — "I miss how things used to be"

### Trauma and past — add
- past_still_affects_me — "Something from my past still affects me"
- replaying_things — "I keep replaying things in my head"
- cant_let_something_go — "I can't let something go"
- dont_feel_emotionally_safe — "I don't feel safe emotionally"

### Big life moments — add
- difficult_decision — "I'm facing a difficult decision"
- uncertain_about_future — "I feel uncertain about the future"
- life_not_where_thought — "My life isn't where I thought it would be"
- everything_changing_at_once — "Everything is changing at once"

### NEW group: Hidden struggles
Subtitle: "Things you've kept inside"
- keeping_to_myself — "Something I'm keeping to myself"
- havent_told_anyone — "I haven't told anyone about this"
- carrying_a_secret — "I'm carrying a secret"
- ashamed_of_something — "I'm ashamed of something"
- dont_know_who_to_talk_to — "I don't know who to talk to"
- alone_in_this — "I feel alone in this"

## Technical notes

- Add `'hidden_struggles'` to the `LifeExperienceGroup` union and as a new entry at the end of `LIFE_EXPERIENCE_GROUPS`.
- Add legacy aliases in `LEGACY_MAP` so partial overlaps fold cleanly:
  - `burnt_out_v2 → burnt_out`
  - `grieving_someone_or_something → grieving_someone`
  - `i_keep_replaying → replaying_things`
- `ITEM_TO_GROUP`, `normaliseLifeExperiences`, `flattenItemIds`, `describeFocusAreas` rebuild from `LIFE_EXPERIENCE_GROUPS` — no further code changes needed.
- `FocusAreas.tsx` already iterates `LIFE_EXPERIENCE_GROUPS` — new group + items render automatically with the same chip styling.
- No migration: `profiles.life_experiences` is `jsonb` storing `{group, items}` shape; new ids just persist.

## Out of scope
- Translations (only English labels updated; other locales fall back to ids until you ask for i18n).
- Reordering or renaming existing items.
- Therapist-side `FOCUS_AREAS` list in `therapistFocusAreas.ts` (different taxonomy, untouched).

After approval I'll update `mem://features/life-experience-taxonomy` to reflect the new count (~85 items, 9 groups).