// Companion library — short read-only guided pieces a person can reach for between sessions.
// Each companion has 3–6 sections so it can be read like a guided-track lesson:
// one section at a time, "Next" between, and a "Mark as complete" at the end.
// `category_tags` match life-experience keys so the library surfaces what's most relevant first.

export type CompanionKind = 'read';

export type TrackSlug =
  | 'anxiety'
  | 'burnout'
  | 'conflict'
  | 'emotional-regulation'
  | 'focus'
  | 'life-transitions'
  | 'loneliness'
  | 'depression'
  | 'addiction'
  | 'overthinking'
  | 'relationships'
  | 'self-worth'
  | 'trauma';

export const TRACK_META: Record<TrackSlug, { id: string; name: string }> = {
  'anxiety':              { id: '22222222-2222-2222-2222-222222222222', name: 'Anxiety Basics' },
  'burnout':              { id: '1ffefb4e-ec44-4981-8bc1-f357b61d1a8d', name: 'Burnout & Mental Fatigue' },
  'conflict':             { id: '82e216d7-57b7-46bd-8bcc-8f325467a1a3', name: 'Emotional Control in Conflict' },
  'emotional-regulation': { id: '11111111-1111-1111-1111-111111111111', name: 'Emotional Regulation' },
  'focus':                { id: '6c41b52d-3a26-459d-9927-afb94c04ef0c', name: 'Focus, Discipline & Mental Clarity' },
  'life-transitions':     { id: '075cb92f-dd58-4029-9d9a-f4d1dc7f7167', name: 'Life Transitions & Uncertainty' },
  'loneliness':           { id: '33333333-3333-3333-3333-333333333333', name: 'Loneliness & Social Confidence' },
  'depression':           { id: 'ab839867-0eb7-4a27-91d8-446cb161ea1c', name: 'Low Mood & Depression' },
  'addiction':            { id: '4f2f198c-1c59-4200-8225-5a880b55fb55', name: 'Overcoming Addiction' },
  'overthinking':         { id: 'f8186e67-389f-415c-9f7c-140bda0637e0', name: 'Overthinking & Rumination' },
  'relationships':        { id: '44444444-4444-4444-4444-444444444444', name: 'Relationship Stress' },
  'self-worth':           { id: '224c36de-6c9a-459c-981e-a7d9179dd26e', name: 'Self-Worth & Confidence' },
  'trauma':               { id: 'b4b68fd4-1665-4276-badd-a4052f3a23e8', name: 'Trauma & Grounding' },
};

export interface CompanionSection {
  heading?: string;
  body: string;
}

export interface Companion {
  id: string;
  kind: CompanionKind;
  title: string;
  description: string;
  durationLabel: string;
  sections: CompanionSection[];
  category_tags: string[];
  track_slug: TrackSlug;
}

const c = (
  id: string,
  title: string,
  description: string,
  durationLabel: string,
  category_tags: string[],
  track_slug: TrackSlug,
  sections: CompanionSection[],
): Companion => ({ id, kind: 'read', title, description, durationLabel, category_tags, track_slug, sections });

export const COMPANIONS: Companion[] = [
  // ── Daily life and self ──────────────────────────────────────────────
  c('co-stress-soft-landing', 'A soft landing for an overstimulated day',
    'A few minutes to slow your nervous system before bed.', '3 min read',
    ['stress_wont_switch_off', 'burnout', 'sleep_stopped_working'], 'burnout',
    [
      { heading: 'Notice the day in your body', body: "You don't have to think back through the day to know it was a lot. Your shoulders already know. Your jaw already knows. Start there." },
      { heading: 'A longer breath out', body: "For one minute, make your out-breath a little longer than your in-breath. Four in, six out. That's the breath that tells your body it's safe to slow down." },
      { heading: 'One thing at a time', body: "Tonight isn't for finishing anything. Pick one small kindness — water, a warm shower, the lamp instead of the overhead light — and let that be enough." },
      { heading: 'A line for tomorrow', body: "If your mind is racing, write one sentence about tomorrow on paper. Just one. The brain doesn't have to keep guarding it overnight if it's written down." },
    ]),

  c('co-burnout-permission', "When you're burnt out and can't tell anyone",
    'Permission to slow down without the guilt narrative.', '3 min read',
    ['burnout', 'feeling_stuck_or_numb'], 'burnout',
    [
      { heading: "It doesn't always look dramatic", body: "Burnout isn't always collapse. Sometimes it's everything taking a little more than it used to. The dishes. The text reply. Standing up. None of that is laziness — it's a body asking for less, not more." },
      { heading: 'Subtract instead of adding', body: "Today, see if you can subtract one thing instead of adding one. The one you'd usually push through. That's the one." },
      { heading: 'You are allowed to be tired', body: "You don't have to earn rest by hitting a wall first. Tired is reason enough." },
    ]),

  c('co-numb', 'Feeling flat is information, not failure',
    'Why numbness shows up — and what gently helps.', '3 min read',
    ['feeling_stuck_or_numb', 'not_feeling_like_myself'], 'depression',
    [
      { heading: 'Numbness is rarely empty', body: "It's usually too much feeling, turned down to a hum so you can keep going. Bodies do this on purpose. It's protective, not broken." },
      { heading: 'Start with one sense', body: "You don't have to chase the feelings back. Start with the texture of your sleeve. The temperature of the room. The shape of your breath. That's enough for now." },
      { heading: 'Small inputs, slowly', body: "Warm water. A song you used to like. Walking outside for two minutes. Numbness softens by being given something to notice — gently, not all at once." },
    ]),

  c('co-anger-where', "Anger you don't know what to do with",
    'A short reflection on where anger sits in the body.', '3 min read',
    ['anger'], 'emotional-regulation',
    [
      { heading: 'Anger is a messenger', body: "It usually shows up when something matters to you and a line has been crossed — sometimes a line you didn't even know you had." },
      { heading: 'Find it in the body first', body: "Before you decide what the anger means, notice where it lives. Jaw? Chest? Hands? The body knew before the words did." },
      { heading: "You don't have to act on it tonight", body: "Feeling it fully isn't the same as acting on it. You can let it move through without sending the message, having the argument, or making the decision today." },
    ]),

  // ── Relationships ────────────────────────────────────────────────────
  c('co-friendship-fade', 'When a friendship fades quietly',
    'No one announces the end. It just thins.', '3 min read',
    ['friendship_ending'], 'loneliness',
    [
      { heading: "Quiet endings are still endings", body: "Friendships don't always end with a fight. Sometimes they just stop showing up — for them, for you, for each other. That kind of ending is harder to grieve because there's nothing to point to." },
      { heading: 'Both things can be true', body: "You're allowed to miss someone who isn't gone. You're allowed to feel relieved about it, too. Both can sit in the same chest." },
      { heading: 'You haven\'t failed at this', body: "Some friendships are for a season, not a lifetime. The fact that it changed doesn't undo what it was." },
    ]),

  c('co-breakup-not-okay', "It's allowed to still hurt",
    'For a breakup that won\'t soften on schedule.', '4 min read',
    ['breakup_or_divorce', 'newly_single'], 'relationships',
    [
      { heading: 'There is no "should" timeline', body: "There is no number of weeks or months at which you're supposed to be over it. Bodies grieve at their own pace. Yours isn't wrong." },
      { heading: 'The future you also has to be grieved', body: "You're not just missing them. You're missing the version of your life you were already imagining. That's a real loss too." },
      { heading: 'One ordinary thing today', body: "Not a transformation. Not a glow-up. One ordinary, kind thing — a meal, a walk, a shower, calling someone safe. That's how you move through this, not over it." },
    ]),

  c('co-partner-uncertain', "A partner you're not sure about",
    'How to sit with not-knowing without forcing a decision today.', '3 min read',
    ['unsure_about_partner'], 'relationships',
    [
      { heading: "You don't have to decide today", body: "The pressure to know is often louder than the question itself. Uncertainty isn't a sign you're failing the relationship — it's information you haven't finished gathering." },
      { heading: 'Notice what your body says after', body: "Pay attention to how you feel after time with them, not just during it. Bodies tell us things minds want to argue with." },
      { heading: "Bring it into the room", body: "If you have a therapist, this is a good thing to bring. The point isn't to be told what to do. It's to think out loud somewhere safe." },
    ]),

  c('co-family-conflict', 'Old family patterns, present body',
    'When the conversation is now but the feeling is from years ago.', '4 min read',
    ['family_conflict'], 'conflict',
    [
      { heading: 'The feeling is usually older than the moment', body: "Family arguments rarely take place in the present tense. The words are now. The feelings are usually from when you were much younger and didn't have the words yet." },
      { heading: 'Name what your nervous system is bracing for', body: "Before the next call or visit, name one specific thing your body is bracing for. Naming it doesn't stop it. But it stops it from running the show." },
      { heading: 'You can be related and still have limits', body: "Loving them and protecting yourself are not opposites. You're allowed to take a beat, a breath, or a break." },
    ]),

  c('co-caring', "When you're the one holding it all together",
    'A pause for the carer who never gets to be cared for.', '3 min read',
    ['caring_for_someone'], 'burnout',
    [
      { heading: 'Carrying is heavy. Always carrying is heavier.', body: "If you're the steady one for everyone else, your own tiredness has probably been quiet for a long time." },
      { heading: 'Five minutes that are only yours', body: "Not productive. Not useful to anyone else. Five minutes that exist for no reason except that you're a person too." },
      { heading: 'It is not selfish to be a person', body: "You can love them and still need a moment that isn't about them. Both are allowed in the same day." },
    ]),

  // ── Loss and change ──────────────────────────────────────────────────
  c('co-grief-waves', 'Grief comes in waves, not stages',
    'There is no schedule. There is only what arrives today.', '3 min read',
    ['grief'], 'life-transitions',
    [
      { heading: 'Grief is weather, not a staircase', body: "Some days it sits gently in the corner. Other days it floods the room and you can't see anything else. Neither version means you're doing it wrong." },
      { heading: 'The wave will pass through', body: "When it comes, you don't have to fight it. You can put a hand on your chest and breathe with it. Waves crest and fall, even big ones." },
      { heading: 'It means you loved', body: "Grief is the shape love takes when the person isn't here anymore. It's heavy because it was real." },
    ]),

  c('co-pregnancy-loss', "A loss the world doesn't always see",
    'For a grief that doesn\'t have public rituals.', '3 min read',
    ['pregnancy_loss'], 'life-transitions',
    [
      { heading: 'What you lost was real', body: "It was real, even if it was early. Even if you didn't tell anyone. Even if no one knew their name." },
      { heading: 'You also lost a future', body: "The names. The next year. The version of you that was about to become someone's parent. You don't have to explain or justify the size of it." },
      { heading: 'Be slow with yourself', body: "There is no timeline for this. There is only what today asks of you, and what you can give." },
    ]),

  c('co-diagnosis', 'After the appointment',
    'For the day a diagnosis lands.', '4 min read',
    ['a_diagnosis'], 'life-transitions',
    [
      { heading: 'Today is for landing, not deciding', body: "You don't have to make a plan today. You don't have to be brave today. You just have to get through today." },
      { heading: 'Two slow breaths, hand on chest', body: "Right where you are, two slow breaths with your hand resting on your chest. That's it. Just two. The rest of the day can wait." },
      { heading: 'Tell one safe person', body: "If you can, tell one safe person. Not for advice. Just so you're not holding this alone in your head." },
    ]),

  // ── Identity and meaning ─────────────────────────────────────────────
  c('co-who-am-i-now', 'Who am I now?',
    'For seasons of identity-shift after a big change.', '3 min read',
    ['identity_shift', 'not_feeling_like_myself'], 'self-worth',
    [
      { heading: "You're not lost. You're between selves.", body: "The old version doesn't fit anymore and the new one hasn't quite arrived. That gap is uncomfortable, but it's the only way new selves get made." },
      { heading: 'Stop interrogating yourself', body: "You don't owe yourself a finished answer about who you are right now. Living the question is enough." },
      { heading: 'Notice what you reach for', body: "What you're drawn to in this season — the music, the people, the small choices — is the new self quietly introducing itself." },
    ]),

  c('co-meaning', 'When nothing feels like it matters',
    'On rebuilding meaning, slowly.', '3 min read',
    ['meaning_loss', 'feeling_stuck_or_numb'], 'depression',
    [
      { heading: 'Meaning is built, not found', body: "Meaning isn't usually a lightning bolt. It's small things, repeated, until they start to feel like a shape." },
      { heading: 'Start with the body', body: "When everything feels grey, the mind isn't going to argue you out of it. Move first — a short walk, water, daylight — and let the mind catch up." },
      { heading: 'One small thing that mattered yesterday', body: "Even one small thing. A song. A kind text. Coffee that tasted right. That counts. That's where meaning rebuilds from." },
    ]),

  // ── Work and money ───────────────────────────────────────────────────
  c('co-work-burnout', 'A pause between meetings',
    'A short reset before the next thing.', '2 min read',
    ['burnout', 'job_stress'], 'burnout',
    [
      { heading: 'Drop the shoulders', body: "Right now: drop your shoulders an inch. Unclench your jaw. Notice your feet on the floor. That's the start of the pause." },
      { heading: 'One slow breath', body: "One slow breath in through the nose. Slower out through the mouth. The next meeting doesn't need a sprint into it." },
      { heading: 'You are a person, not a calendar', body: "The day will keep moving. So will you. But the next ten minutes don't have to be on top of you." },
    ]),

  c('co-money-tight', 'When money is tight and the body feels it',
    'Financial stress lives in the nervous system. Here\'s how to soften it.', '3 min read',
    ['money_pressure'], 'anxiety',
    [
      { heading: 'It\'s not just numbers', body: "It's a body bracing, a jaw locked, sleep that won't come. Naming that doesn't fix the numbers, but it stops you blaming yourself for the body's reaction." },
      { heading: 'One thing tonight, not everything', body: "You don't have to solve it all tonight. You can let your shoulders drop. You can drink some water. You can decide to think about it again tomorrow." },
      { heading: 'You are not the balance', body: "Your worth is not the number in the account. The stress is real. Your worth is not what's being measured." },
    ]),

  // ── Trauma and past ──────────────────────────────────────────────────
  c('co-old-stuff-coming-up', 'When old things start coming up again',
    'Often a sign you have more capacity, not that you\'re going backwards.', '3 min read',
    ['old_trauma_resurfacing'], 'trauma',
    [
      { heading: 'This is usually the next layer', body: "If something old is surfacing now, it's often because you finally have a bit more capacity to hold it. That doesn't make it pleasant. It does mean you're not going backwards." },
      { heading: 'Go slow on purpose', body: "You don't have to face it all today. Slowness is a skill, not a failure. Pace is part of the work." },
      { heading: 'You don\'t have to do this alone', body: "Bring it to your therapist if you have one. If you don't, this is a good moment to think about finding someone." },
    ]),

  // ── Parenthood ───────────────────────────────────────────────────────
  c('co-new-parent', 'A pause for a new parent',
    'For when you can\'t remember the last time you sat down.', '2 min read',
    ['new_parent'], 'life-transitions',
    [
      { heading: 'Sit, even for a minute', body: "Wherever you are, sit. Or lean. Let some weight come off. The pause doesn't have to be long to count." },
      { heading: 'Drink some water', body: "You probably haven't had enough today. This is one of the most boring, useful things you can do for yourself right now." },
      { heading: 'You are doing more than you can see', body: "Most of what you're doing today won't be remembered by them. It's still building who they get to be." },
    ]),

  c('co-parenting-hard-day', 'A hard parenting day doesn\'t mean a bad parent',
    'Repair matters more than perfection.', '3 min read',
    ['parenting_struggles'], 'relationships',
    [
      { heading: 'Children don\'t need perfect parents', body: "They need parents who come back. The repair is the relationship — not the avoidance of every hard moment." },
      { heading: 'Tomorrow you can repair', body: "If today went sideways, tomorrow you can sit beside them and say: I didn't get that right. I love you. That's huge to a child." },
      { heading: 'Be soft with you, too', body: "You're allowed to need a moment. Talking to yourself like a friend is part of being a steady parent over time." },
    ]),

  // ── Big life moments ─────────────────────────────────────────────────
  c('co-big-decision', 'A big decision you can\'t un-make',
    'How to sit with a decision without rushing it shut.', '3 min read',
    ['big_decision'], 'overthinking',
    [
      { heading: 'Thinking harder rarely makes it clearer', body: "Most big decisions get clearer by living the question for a few days at a time, not by spreadsheet." },
      { heading: 'Both lists matter', body: "Notice what each path costs you. Notice what each one frees up. The freeing-up list is usually the one we under-weight." },
      { heading: 'You are allowed to take more time', body: "If the decision doesn't have a real deadline, you don't have to invent one. You're allowed to keep sitting with it." },
    ]),

  c('co-moving', 'Settling into a new place',
    'For when nothing feels like home yet.', '3 min read',
    ['moving_relocating'], 'life-transitions',
    [
      { heading: 'New places take time to soften', body: "It's normal for a new place to feel like a stage set for a few weeks. Familiarity is grown, not given." },
      { heading: 'One ritual that travels with you', body: "Pick one small ritual — morning coffee a certain way, a song before bed, a walk on the same street. Repetition is how new places start to feel like yours." },
      { heading: 'Loneliness now isn\'t forever', body: "It's part of a move. Notice it without making it mean anything about you. It tends to ease once a few faces start to repeat." },
    ]),
];

// Each companion now has a dedicated guided track in the Tracks section.
// This map links companion id -> track id so we can deep-link from the lesson view.
export const COMPANION_TRACK_IDS: Record<string, string> = {
  'co-stress-soft-landing': '9f6d8bae-0e73-4793-98cb-6a8af3e871a0',
  'co-burnout-permission': 'b44e55ec-b3bd-429a-817d-1afa82fa78bf',
  'co-numb': '06ca9ecf-d778-45f8-9dea-dee5211af9f2',
  'co-anger-where': '508b4b8b-a9cc-4e31-b032-0e8e8bc389ae',
  'co-friendship-fade': '3ee5b5e8-3ccb-4ada-80ec-af2f144f33eb',
  'co-breakup-not-okay': 'd3b7b1d6-7284-4304-8653-91c99c487905',
  'co-partner-uncertain': '4835b791-578f-40c5-8963-ccfba3cdf21f',
  'co-family-conflict': '0c653609-565c-406a-b717-91eb58a71248',
  'co-caring': '70fce877-3cb4-43d4-b7d6-7ec13b9bac3f',
  'co-grief-waves': 'f823c0d1-2ddc-47e8-b30f-86dbb5081d66',
  'co-pregnancy-loss': '22767c94-9b23-4ab8-a7e9-13bda8a6222a',
  'co-diagnosis': 'd297be7d-e4ec-4251-a110-13aaea374e4f',
  'co-who-am-i-now': 'feae43bc-e9bc-4c49-80cf-3cc627c95723',
  'co-meaning': 'badd5083-f8c4-4589-bb62-eed8a2bbcd69',
  'co-work-burnout': '0118dc66-00f0-4bb5-8d24-5d416cb2d172',
  'co-money-tight': 'd56b1acc-8da3-4607-8ba0-dec31fcf29ad',
  'co-old-stuff-coming-up': '0ee60a56-4302-4c45-9714-a1dd64120a5e',
  'co-new-parent': '34984360-1369-4886-a104-84bf42952063',
  'co-parenting-hard-day': '266ae7a7-2072-470c-9a19-56ef1bae1d29',
  'co-big-decision': '5edaf5bd-00e8-4c1c-8a63-d02c75f13391',
  'co-moving': 'b21b4289-fd10-4f86-a05d-cc61d817a6fb',
};
