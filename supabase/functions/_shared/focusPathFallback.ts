// Deterministic fallback "support path" so the user never reaches a dead end
// when the AI is unavailable. Keys are taxonomy item ids from
// src/lib/lifeExperiences.ts; falls back to a generic plan otherwise.

export type NeedType = "calm_body" | "make_sense" | "be_heard";

export interface PathPlan {
  acknowledgement: string;
  insight: string;
  reset: { toolId: string; route: string; title: string; why: string };
  companion: { id: string; route: string; title: string; why: string };
  journalPrompt: string;
  circleTag: string | null;
  gentleNextStep: string;
}

// Known tool/moment routes
const RESETS = {
  ground:      { toolId: "ground",      route: "/moments/ground",     title: "5-4-3-2-1 grounding" },
  spiral:      { toolId: "spiralling",  route: "/moments/spiralling", title: "2-minute spiral reset" },
  overwhelmed: { toolId: "overwhelmed", route: "/moments/overwhelmed", title: "Pause the wave" },
  anger:       { toolId: "anger",       route: "/moments/anger",       title: "Move the heat through" },
  grief:       { toolId: "grief",       route: "/moments/grief",       title: "Sit with the loss" },
  faraway:     { toolId: "faraway",     route: "/moments/faraway",     title: "Come back into the room" },
  cold:        { toolId: "cold-reset",  route: "/tools/cold-reset",    title: "Cold reset" },
  tipp:        { toolId: "tipp",        route: "/tools/tipp",          title: "TIPP skill" },
} as const;

// Known companion track slugs (matches src/data/companions.ts)
const COMPANIONS = {
  anxiety:        { id: "anxiety",              route: "/companions/anxiety",              title: "Anxiety basics" },
  burnout:        { id: "burnout",              route: "/companions/burnout",              title: "Burnout & mental fatigue" },
  overthinking:   { id: "overthinking",         route: "/companions/overthinking",         title: "Overthinking & rumination" },
  depression:     { id: "depression",           route: "/companions/depression",           title: "Low mood & depression" },
  selfWorth:      { id: "self-worth",           route: "/companions/self-worth",           title: "Self-worth & confidence" },
  relationships:  { id: "relationships",        route: "/companions/relationships",        title: "Relationship stress" },
  trauma:         { id: "trauma",               route: "/companions/trauma",               title: "Trauma & grounding" },
  loneliness:     { id: "loneliness",           route: "/companions/loneliness",           title: "Loneliness & social confidence" },
  transitions:    { id: "life-transitions",     route: "/companions/life-transitions",     title: "Life transitions & uncertainty" },
  emotionalReg:   { id: "emotional-regulation", route: "/companions/emotional-regulation", title: "Emotional regulation" },
  conflict:       { id: "conflict",             route: "/companions/conflict",             title: "Emotional control in conflict" },
  addiction:      { id: "addiction",            route: "/companions/addiction",            title: "Overcoming addiction" },
  focus:          { id: "focus",                route: "/companions/focus",                title: "Focus & mental clarity" },
} as const;

interface Mapping {
  reset: keyof typeof RESETS;
  companion: keyof typeof COMPANIONS;
  prompt: string;
  insight: string;
  circle: string | null;
}

// Item -> default plan. Anything not listed falls back to GENERIC.
const ITEM_MAP: Record<string, Mapping> = {
  // Daily life
  cant_switch_mind_off:    { reset: "ground",  companion: "overthinking", prompt: "What thought keeps coming back?", insight: "An overactive mind is often the body asking to be put down.", circle: "anxiety" },
  overthinking_everything: { reset: "ground",  companion: "overthinking", prompt: "If you trusted yourself for the next hour, what would you do?", insight: "Overthinking is rehearsing safety. It rarely produces it.", circle: "anxiety" },
  mind_wont_switch_off:    { reset: "ground",  companion: "overthinking", prompt: "Name one thought to set down for the next ten minutes.", insight: "Naming the thought is the first crack in its grip.", circle: "anxiety" },
  feel_overwhelmed:        { reset: "overwhelmed", companion: "burnout",  prompt: "What's one thing that can wait until tomorrow?", insight: "Overwhelm usually means the nervous system is full, not that you're failing.", circle: "stress" },
  everything_too_much:     { reset: "overwhelmed", companion: "burnout",  prompt: "If you removed one thing right now, what would it be?", insight: "Too much is information, not a verdict on you.", circle: "stress" },
  feel_stuck:              { reset: "ground",     companion: "emotionalReg", prompt: "What's the smallest move that's still honest?", insight: "Stuck often means the next step feels unsafe, not that there isn't one.", circle: null },
  emotionally_exhausted:   { reset: "overwhelmed", companion: "burnout",  prompt: "What have you been carrying that isn't yours?", insight: "Exhaustion is a request for rest, not for more effort.", circle: "burnout" },
  burnt_out:               { reset: "overwhelmed", companion: "burnout",  prompt: "What would a slower week look like?", insight: "Burnout is the body refusing to keep paying interest on a debt that isn't yours.", circle: "burnout" },
  feel_numb:               { reset: "faraway",  companion: "trauma",       prompt: "Where in your body do you notice the most space right now?", insight: "Numbness is protection. It's the system saying: not yet.", circle: null },
  dont_know_what_feeling:  { reset: "ground",   companion: "emotionalReg", prompt: "If this feeling had a colour or shape, what would it be?", insight: "Not knowing is also data. You don't have to name it to honour it.", circle: null },
  struggling_to_cope:      { reset: "spiral",   companion: "burnout",      prompt: "Who or what has helped before, even slightly?", insight: "Reaching for support is coping. You're already doing it.", circle: "anxiety" },
  not_feeling_like_myself: { reset: "ground",   companion: "selfWorth",    prompt: "When did you last feel like yourself? What were you doing?", insight: "Drifting from yourself is rarely sudden. Coming back rarely is either.", circle: null },
  sleep_stopped_working:   { reset: "ground",   companion: "anxiety",      prompt: "What does your mind reach for at 3am?", insight: "Sleep often goes first when the body doesn't feel safe to switch off.", circle: "anxiety" },
  anger_dont_know:         { reset: "anger",    companion: "emotionalReg", prompt: "What boundary has been crossed that you haven't named?", insight: "Anger is usually a signal, not a flaw.", circle: null },
  everything_heavier:      { reset: "overwhelmed", companion: "depression", prompt: "What's been heavier than it should this week?", insight: "Weight that won't lift is worth naming out loud.", circle: "low-mood" },

  // Relationships
  feel_lonely:                 { reset: "ground", companion: "loneliness", prompt: "Who used to fill this space? Who could now?", insight: "Loneliness is information, not identity.", circle: "loneliness" },
  dont_feel_understood:        { reset: "ground", companion: "relationships", prompt: "What is the part you wish someone would just see?", insight: "Being misunderstood often means you're still translating yourself for the wrong room.", circle: "relationships" },
  someone_let_me_down:         { reset: "ground", companion: "relationships", prompt: "What did you need that didn't come?", insight: "Disappointment names a standard you didn't even know you held.", circle: "relationships" },
  struggling_to_trust:         { reset: "ground", companion: "trauma",      prompt: "When did trust last feel safe?", insight: "Distrust is a learned safety mechanism, not a character flaw.", circle: null },
  keep_people_at_distance:     { reset: "ground", companion: "relationships", prompt: "What would closeness cost you right now?", insight: "Distance is often a boundary the body set without asking.", circle: null },
  disconnected_from_people:    { reset: "faraway", companion: "loneliness", prompt: "Who could you send one sentence to today?", insight: "Connection rarely returns in one move. It returns in small ones.", circle: "loneliness" },
  worried_about_relationship:  { reset: "ground", companion: "relationships", prompt: "What conversation are you avoiding?", insight: "Worry is often a question that hasn't been asked yet.", circle: "relationships" },
  miss_someone:                { reset: "grief", companion: "relationships", prompt: "What would you say to them if you could?", insight: "Missing someone is love that hasn't found its new shape yet.", circle: null },
  conflict_with_family:        { reset: "anger", companion: "conflict",     prompt: "What outcome would you actually want here?", insight: "Family is the oldest nervous-system loop you have. Old patterns make sense.", circle: "relationships" },
  breakup_or_divorce:          { reset: "grief", companion: "relationships", prompt: "What part of who you were with them are you grieving?", insight: "Endings reshape identity, not just routine.", circle: null },
  friendship_ending:           { reset: "grief", companion: "loneliness",   prompt: "What did this friendship hold that you'll need to put somewhere else?", insight: "Friendships ending is real loss, even when no one names it.", circle: null },
  unsure_about_partner:        { reset: "ground", companion: "relationships", prompt: "What do you know but haven't let yourself say?", insight: "Uncertainty often hides a knowing the body already has.", circle: null },
  caring_for_someone:          { reset: "overwhelmed", companion: "burnout", prompt: "When did you last receive care, not give it?", insight: "Caring for others without refill is a slow leak.", circle: "burnout" },

  // Identity & self-worth
  not_good_enough:    { reset: "ground", companion: "selfWorth", prompt: "Whose voice is that, really?", insight: "Not enough is usually inherited language, not truth.", circle: "self-worth" },
  low_confidence:     { reset: "ground", companion: "selfWorth", prompt: "What's one thing you handled this week you'd usually overlook?", insight: "Confidence is built from evidence, not feeling.", circle: "self-worth" },
  comparing_myself:   { reset: "ground", companion: "selfWorth", prompt: "What would your life feel like if no one was watching?", insight: "Comparison borrows other people's measuring sticks.", circle: null },
  too_hard_on_myself: { reset: "ground", companion: "selfWorth", prompt: "What would you say to a friend in this same spot?", insight: "The voice in your head is rarely fair to you.", circle: null },
  feel_like_failure:  { reset: "ground", companion: "selfWorth", prompt: "What standard are you measuring yourself against?", insight: "Failure is often a story we tell before the chapter is done.", circle: null },
  dont_know_who_i_am: { reset: "ground", companion: "transitions", prompt: "What feels true about you no matter the season?", insight: "Identity drift often precedes identity growth.", circle: null },
  feel_lost:          { reset: "ground", companion: "transitions", prompt: "What direction would you walk if no one had an opinion?", insight: "Lost is the start of a different map.", circle: null },

  // Work & money
  work_stressing_me:    { reset: "overwhelmed", companion: "burnout", prompt: "What part of work has stopped feeling like a choice?", insight: "Work stress often grows where boundaries quietly shrank.", circle: "burnout" },
  hate_my_job:          { reset: "ground", companion: "transitions", prompt: "What would have to be true for you to leave?", insight: "Hating a job is often grief for a version of yourself.", circle: null },
  worried_about_money:  { reset: "ground", companion: "anxiety",     prompt: "What's one decision money is making for you right now?", insight: "Money stress lives in the body, not just the spreadsheet.", circle: "anxiety" },
  struggling_motivation:{ reset: "ground", companion: "burnout",     prompt: "What used to light you up? What got in its way?", insight: "Low motivation is often depleted capacity, not laziness.", circle: "burnout" },
  pressure_to_succeed:  { reset: "ground", companion: "selfWorth",   prompt: "Whose definition of success are you running on?", insight: "Pressure that never ends is a system you didn't agree to.", circle: null },
  unsure_about_future:  { reset: "ground", companion: "transitions", prompt: "What's one small certainty you can return to?", insight: "Future-uncertainty asks the body to brace for nothing it can see.", circle: null },

  // Loss & change
  struggling_to_move_on:    { reset: "grief", companion: "transitions", prompt: "What are you afraid you'll lose by letting go?", insight: "Holding on is often loyalty to who you were when it happened.", circle: null },
  major_change_affected_me: { reset: "grief", companion: "transitions", prompt: "What about your old life are you actually grieving?", insight: "Change asks the nervous system to rebuild without a map.", circle: null },
  finding_change_difficult: { reset: "ground", companion: "transitions", prompt: "What part of the old version do you want to keep?", insight: "Resistance to change is often grief in disguise.", circle: null },
  miss_how_things_were:     { reset: "grief", companion: "transitions", prompt: "What did the old version give you that you need to recreate?", insight: "Missing the past is real. It's also data about now.", circle: null },

  // Trauma & past
  past_still_affects_me:    { reset: "ground", companion: "trauma", prompt: "What does the younger you still need to hear?", insight: "The past doesn't replay because you're broken. It replays because it wasn't finished.", circle: null },
  replaying_things:         { reset: "ground", companion: "overthinking", prompt: "What would you tell yourself if you could go back?", insight: "Replaying is the mind trying to write a different ending.", circle: null },
  cant_let_something_go:    { reset: "ground", companion: "trauma", prompt: "What would letting go cost you?", insight: "Holding on is usually a job your body took on to keep you safe.", circle: null },
  dont_feel_emotionally_safe:{ reset: "faraway", companion: "trauma", prompt: "Where in your life do you feel even slightly safe?", insight: "Safety is built in small repeatable moments, not declarations.", circle: null },

  // Big life moments
  difficult_decision:       { reset: "ground", companion: "transitions", prompt: "What does each option cost you?", insight: "Hard decisions are usually two valid lives, not one right answer.", circle: null },
  uncertain_about_future:   { reset: "ground", companion: "transitions", prompt: "What's one thing you can know about tomorrow?", insight: "Uncertainty isn't a problem to solve. It's a state to inhabit.", circle: null },
  life_not_where_thought:   { reset: "ground", companion: "selfWorth",   prompt: "What expectation are you ready to put down?", insight: "Off-track usually means off someone else's track.", circle: null },
  everything_changing_at_once:{ reset: "overwhelmed", companion: "transitions", prompt: "What is one thing that hasn't changed?", insight: "Too much change at once asks the body for impossible math.", circle: null },

  // Hidden struggles
  keeping_to_myself:        { reset: "ground", companion: "selfWorth", prompt: "What would it feel like to say it out loud, even here?", insight: "Some things only get lighter when they leave your mouth.", circle: null },
  havent_told_anyone:       { reset: "ground", companion: "selfWorth", prompt: "What stops you from telling one person?", insight: "Silence often costs more than telling.", circle: null },
  carrying_a_secret:        { reset: "ground", companion: "selfWorth", prompt: "What would you need to feel safe enough to say it?", insight: "Carrying alone is heavy. You don't have to. Even writing it here counts.", circle: null },
  ashamed_of_something:     { reset: "ground", companion: "selfWorth", prompt: "If shame had less of a grip, what would you do next?", insight: "Shame thrives in silence and shrinks in being witnessed.", circle: null },
  dont_know_who_to_talk_to: { reset: "ground", companion: "loneliness", prompt: "Who is the closest person to safe, even imperfectly?", insight: "You don't have to find the right person. Just one safe enough person.", circle: "loneliness" },
  alone_in_this:            { reset: "ground", companion: "loneliness", prompt: "What would you say if you trusted no one was judging?", insight: "You are not the only one. You're just the one writing it down today.", circle: "loneliness" },
};

const GENERIC: Mapping = {
  reset: "ground",
  companion: "emotionalReg",
  prompt: "What feels loudest right now, and what does it want you to know?",
  insight: "Naming what you're carrying is the first thing that lightens it.",
  circle: null,
};

export function buildFallbackPlan(opts: {
  topItem: string;
  topItemLabel: string;
  intensity: number;
  needType: NeedType;
}): PathPlan {
  const m = ITEM_MAP[opts.topItem] ?? GENERIC;

  // High intensity → upgrade reset to the spiral 2-min if not already a faster moment
  let resetKey = m.reset;
  if (opts.intensity >= 8 && resetKey === "ground") resetKey = "spiral";

  // need_type tweaks the prompt voice
  let prompt = m.prompt;
  if (opts.needType === "be_heard") {
    prompt = "Write it as if you were telling someone who could just listen. Start with: \"What I'm carrying right now is...\"";
  } else if (opts.needType === "calm_body") {
    prompt = "Notice where this lives in your body. What would help it soften, even 5%?";
  }

  const reset = RESETS[resetKey];
  const companion = COMPANIONS[m.companion];

  return {
    acknowledgement: pickAcknowledgement(opts.intensity),
    insight: m.insight,
    reset: { ...reset, why: "A short, body-first reset matched to what you named." },
    companion: { ...companion, why: "A guided read for what you're sitting with." },
    journalPrompt: prompt,
    circleTag: m.circle,
    gentleNextStep: opts.intensity >= 7
      ? "Tomorrow, even checking in for 30 seconds counts."
      : "Come back tomorrow with one sentence about how this shifted.",
  };
}

function pickAcknowledgement(intensity: number): string {
  if (intensity >= 8) return "This is heavy. You don't have to carry it alone.";
  if (intensity >= 5) return "Naming this took something. That counts.";
  return "Thank you for naming this.";
}

export const KNOWN_RESET_IDS = Object.keys(RESETS);
export const KNOWN_COMPANION_IDS = Object.values(COMPANIONS).map((c) => c.id);
export const RESET_LOOKUP = RESETS;
export const COMPANION_LOOKUP = COMPANIONS;
