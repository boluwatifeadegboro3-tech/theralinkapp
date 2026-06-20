// Need-based daily focus journeys. Single source of truth shared by the
// `useDailyPlan` hook (client re-derive) and the `generate-daily-plan` edge
// function. Keep shapes identical.

export type JourneyPhase = 'morning' | 'midday' | 'evening';
export type JourneyStepKind =
  | 'skill'
  | 'tool'
  | 'companion'
  | 'journal'
  | 'ritual'
  | 'check-in';

export interface JourneyStep {
  phase: JourneyPhase;
  emoji: string;
  label: string;
  minutes: number;
  why: string;
  route: string;
  kind: JourneyStepKind;
  /** Stable id within the journey+phase so we can track variant_history. */
  variant_id: string;
  // Filled at runtime:
  title?: string;
  done_at?: string | null;
}

export type JourneyKey =
  | 'slow_spiral'
  | 'self_criticism'
  | 'overthinking'
  | 'confidence'
  | 'reconnection'
  | 'frustration'
  | 'stress_recovery'
  | 'momentum'
  | 'steady_system'
  | 'sleep'
  | 'body_awareness'
  | 'sitting_with_it'
  | 'maintain';

type PhaseVariant = Omit<JourneyStep, 'phase' | 'title' | 'done_at'>;

export interface Journey {
  key: JourneyKey;
  title: string;
  themeTemplates: string[];
  variants: {
    morning: PhaseVariant[];
    midday: PhaseVariant[];
    evening: PhaseVariant[];
  };
}

// Shorthand
const v = (
  variant_id: string,
  emoji: string,
  label: string,
  minutes: number,
  why: string,
  route: string,
  kind: JourneyStepKind
): PhaseVariant => ({ variant_id, emoji, label, minutes, why, route, kind });

// Make every route launch the activity directly.
const J = (r: string) => (r.includes('?') ? `${r}&from=focus` : `${r}?from=focus`);
const C = (mode?: string) => (mode ? `/check-in?autostart=${mode}&from=focus` : `/check-in?autostart=1&from=focus`);
const W = (prompt: string) => `/journal/new?prompt=${prompt}&from=focus`;
const R = () => `/ritual/evening?from=focus`;

export const JOURNEYS: Record<JourneyKey, Journey> = {
  slow_spiral: {
    key: 'slow_spiral',
    title: 'Slowing the spiral',
    themeTemplates: [
      "Today's focus: slowing the spiral — one small thing at a time.",
      'Your last check-in landed heavy. Today is about steadying the next hour, not the whole day.',
    ],
    variants: {
      morning: [
        v('emergency_pulse', '🆘', 'Emergency check-in', 2, "A 2-minute pulse so we know what your body needs right now.", C('quick'), 'check-in'),
        v('safe_arrival',    '🫶', 'Land safely first',  2, "Hand on chest, three slow breaths, then a one-tap check-in.", C('quick'), 'check-in'),
      ],
      midday: [
        v('ground_54321',    '🌿', 'Ground yourself',     3, "Five senses, slow breath — anchor back into the room.", J('/moments/ground'), 'skill'),
        v('cold_reset',      '🧊', 'Cold-water reset',    2, "Cold splash or cold drink — fastest way to drop your stress floor.", J('/tools/cold-reset'), 'tool'),
        v('tipp_round',      '🫁', 'One round of TIPP',   3, "Temperature, intense exercise, paced breathing.", J('/tools/tipp'), 'tool'),
      ],
      evening: [
        v('name_stressor',   '📝', 'Name the biggest stressor', 4, "Putting it in words shrinks it to a size you can actually hold.", W('biggest-stressor'), 'journal'),
        v('one_smallest_thing','🌱', 'One smallest next thing', 3, "Not the right thing. Not the best thing. The smallest thing.", W('smallest-next-step'), 'journal'),
        v('soft_close',      '🕯️', 'A soft close',        3, "No fixing tonight. Just a quiet ritual to mark the end.", R(), 'ritual'),
      ],
    },
  },

  self_criticism: {
    key: 'self_criticism',
    title: 'Softening self-criticism',
    themeTemplates: [
      "Today's focus: softening the inner critic.",
      "You've been hard on yourself lately. Today is about meeting that with a little kindness.",
    ],
    variants: {
      morning: [
        v('capture_thought', '🪞', 'Capture the thought', 2, "Get the harsh thought out of your head and onto the page.", W('inner-critic'), 'journal'),
        v('critic_voice',    '🎙️', "Who's voice is it?", 3, "Whose words is the critic borrowing today?", W('critic-voice'), 'journal'),
      ],
      midday: [
        v('evidence_check',  '⚖️', 'Evidence for and against', 4, "Would you say this to someone you love? What does the evidence show?", W('evidence-check'), 'journal'),
        v('reframe_kind',    '💬', 'Kinder reframe',      3, "Take the harshest line and rewrite it the way you'd speak to a friend.", W('kinder-reframe'), 'journal'),
      ],
      evening: [
        v('self_compassion', '🫶', 'Self-compassion reflection', 3, "One sentence of warmth toward yourself before the day closes.", R(), 'ritual'),
        v('letter_to_self',  '💌', 'A short letter to you', 4, "Write to the version of you who got through today.", W('letter-to-self'), 'journal'),
      ],
    },
  },

  overthinking: {
    key: 'overthinking',
    title: 'Quieting the overthinking',
    themeTemplates: [
      "Today's focus: quieting the loop — get it out of your head and onto the page.",
      "Your mind's been working overtime. Today is about emptying the tabs.",
    ],
    variants: {
      morning: [
        v('brain_dump',      '🧠', 'Brain dump',          5, "Empty the tabs. Don't edit. Don't organise. Just out.", W('brain-dump'), 'journal'),
        v('worry_window',    '⏳', 'Set a worry window',  3, "Park it for later. Write the 3 loudest worries and a time to revisit.", W('worry-window'), 'journal'),
      ],
      midday: [
        v('thought_challenge','🧩', 'Thought challenge',  4, "One thought. What's the evidence? What's another angle?", W('thought-challenge'), 'journal'),
        v('zoom_out',        '🌍', "Zoom out: 10 years",  3, "Will this matter in 10 minutes, 10 weeks, 10 years?", W('zoom-out'), 'journal'),
      ],
      evening: [
        v('evening_release', '🌬️', 'Evening release',     3, "Write what you're putting down before sleep.", W('evening-release'), 'journal'),
        v('wind_down_ritual','🌙', 'Wind-down ritual',    4, "A short ritual so the mind knows the day is closed.", R(), 'ritual'),
      ],
    },
  },

  confidence: {
    key: 'confidence',
    title: 'Building confidence',
    themeTemplates: [
      "Today's focus: building confidence — starting from what's already true.",
      "Confidence isn't a feeling, it's a record. Today we add to it.",
    ],
    variants: {
      morning: [
        v('confidence_pulse','💪', 'Confidence check-in', 2, "Where's your confidence today, honestly?", C('quick'), 'check-in'),
        v('strength_spot',   '✨', 'Strength spotting',   3, "Name one strength you used yesterday — even quietly.", W('strength-spotting'), 'journal'),
      ],
      midday: [
        v('small_wins',      '🏅', 'Small-win inventory', 4, "List 3 wins from this week. Tiny ones count most.", W('small-wins'), 'journal'),
        v('proud_moment',    '🌟', 'One proud moment',    3, "A moment recently you handled better than you expected.", W('proud-moment'), 'journal'),
      ],
      evening: [
        v('self_belief',     '🌳', 'Self-belief reflection', 3, "What did today show you about who you are?", R(), 'ritual'),
        v('tomorrow_strength','🔥', 'One strength for tomorrow', 2, "Pick the one you'll lead with.", W('tomorrow-strength'), 'journal'),
      ],
    },
  },

  reconnection: {
    key: 'reconnection',
    title: 'Reconnection',
    themeTemplates: [
      "Today's focus: reconnection.",
      "You mentioned feeling lonely recently — today is about closing that gap a little.",
    ],
    variants: {
      morning: [
        v('connection_pulse','🌅', 'Check in with yourself', 2, "What kind of connection do you actually need today?", C('quick'), 'check-in'),
        v('safe_people',     '👥', 'Who feels safe?',     3, "Name two people whose presence (or memory) softens you.", W('safe-people'), 'journal'),
      ],
      midday: [
        v('connection_reflect','💭', 'Reflect on connection', 4, "Who do you miss? Who feels far? Write whatever comes up.", W('connection'), 'journal'),
        v('loneliness_letter','✉️', 'Letter to your loneliness', 4, "Speak to it like a tired friend, not an enemy.", W('loneliness-letter'), 'journal'),
      ],
      evening: [
        v('small_outreach',  '🤝', 'One small outreach',  3, "A text, a voice note, a like on an old photo. Tiny counts.", W('small-outreach'), 'journal'),
        v('reach_plan',      '📅', 'Plan one tiny meet-up', 3, "A walk, a coffee, a five-minute call this week.", W('reach-plan'), 'journal'),
      ],
    },
  },

  frustration: {
    key: 'frustration',
    title: 'Processing frustration',
    themeTemplates: [
      "Today's focus: processing frustration.",
      "You've been carrying anger this week. Today is about moving it through, not bottling it.",
    ],
    variants: {
      morning: [
        v('anger_pulse',     '🌡️', 'Emotional check-in',  2, "Name the colour of the anger before it speaks for you.", C('quick'), 'check-in'),
        v('body_anger',      '🔥', 'Where does it live?', 3, "Scan: jaw, shoulders, chest, gut. Where is the heat sitting?", J('/moments/ground'), 'skill'),
      ],
      midday: [
        v('vent_safely',     '💢', 'Vent safely',         5, "No rules, no edits — write it out so it stops looping.", J('/moments/anger'), 'skill'),
        v('cold_anger',      '🧊', 'Cool the system',     2, "Cold water on the face or wrists for 30 seconds.", J('/tools/cold-reset'), 'tool'),
      ],
      evening: [
        v('reframe_release', '🌊', 'Reframe or release',  3, "What's this anger protecting? Keep what serves.", W('anger-reframe'), 'journal'),
        v('boundary_note',   '🛡️', 'One boundary to hold', 3, "Anger often points at a line. Write the line clearly.", W('boundary-note'), 'journal'),
      ],
    },
  },

  stress_recovery: {
    key: 'stress_recovery',
    title: 'Recovering from stress',
    themeTemplates: [
      "Today's focus: recovery — the storm's passing, the body still catches up.",
      "You've been through a lot this week. Today is repair, not push.",
    ],
    variants: {
      morning: [
        v('recovery_ground', '🌿', 'Slow grounding',      3, "Long exhales, soft eyes. Start in the body.", J('/moments/ground'), 'skill'),
        v('body_weather',    '☁️', 'Body weather report', 2, "Just notice — tight, warm, heavy, light?", C('body'), 'check-in'),
      ],
      midday: [
        v('trigger_map',     '🗺️', 'Map your stress triggers', 5, "What set the alarm off this week? Pattern it.", W('trigger-map'), 'journal'),
        v('what_helped',     '💧', 'What helped most?',   3, "Note 2 things that actually softened the week.", W('what-helped'), 'journal'),
      ],
      evening: [
        v('nervous_reset',   '🫁', 'Nervous system reset', 4, "TIPP or paced breath — tell the body the threat is past.", J('/tools/tipp'), 'tool'),
        v('soft_close',      '🕯️', 'A soft close',        3, "Recovery is its own work. Mark the end gently.", R(), 'ritual'),
      ],
    },
  },

  momentum: {
    key: 'momentum',
    title: 'Regaining momentum',
    themeTemplates: [
      "Today's focus: regaining momentum.",
      'You said things feel stuck lately. Today is about one small move, not a sprint.',
    ],
    variants: {
      morning: [
        v('whats_blocking',  '🧱', "What's blocking you?", 3, "Name the wall before you try to walk around it.", W('whats-blocking'), 'journal'),
        v('energy_pulse',    '⚡', 'Energy check-in',     2, "Where's the battery at? Plan from there.", C('quick'), 'check-in'),
      ],
      midday: [
        v('next_step',       '🎯', 'Pick one next step',  2, "Smaller than feels worth it. That's the right size.", W('next-step'), 'journal'),
        v('two_minute',      '⏱️', 'A 2-minute version',  2, "What's the tiniest start you could do in 2 minutes?", W('two-minute'), 'journal'),
      ],
      evening: [
        v('celebrate_move',  '🎉', 'Celebrate the movement', 2, "Tiny wins count. Mark it before bed.", R(), 'ritual'),
        v('tomorrow_one',    '📌', 'One thing for tomorrow', 2, "Set the next move so you don't have to decide twice.", W('tomorrow-one'), 'journal'),
      ],
    },
  },

  steady_system: {
    key: 'steady_system',
    title: 'Steadying the system',
    themeTemplates: [
      "You mentioned feeling overwhelmed recently, so today's focus is steadying the system.",
      "Today's focus: steadying your nervous system, slowly.",
    ],
    variants: {
      morning: [
        v('ground_54321',    '🌿', 'Ground yourself',     2, "A short 5-4-3-2-1 to start in your body, not your head.", J('/moments/ground'), 'skill'),
        v('soft_arrival',    '🫧', 'Soft arrival',        2, "Three slow breaths before the day asks anything of you.", C('quick'), 'check-in'),
      ],
      midday: [
        v('tipp_breath',     '🫁', 'Slow your breathing', 3, "One round of TIPP or paced breath drops the stress floor.", J('/tools/tipp'), 'tool'),
        v('overwhelm_dump',  '📝', 'Overwhelm dump',      4, "List everything pressing. Cross off what isn't really yours.", W('overwhelm-dump'), 'journal'),
      ],
      evening: [
        v('wind_down',       '🌙', 'Wind down & reflect', 4, "A short ritual tells your body the day is safe to close.", R(), 'ritual'),
        v('one_less',        '➖', 'One less for tomorrow', 3, "What can you drop or delay from tomorrow's list?", W('one-less'), 'journal'),
      ],
    },
  },

  sleep: {
    key: 'sleep',
    title: 'Resetting your sleep',
    themeTemplates: [
      "Today's focus: resetting your sleep — small levers, not a perfect night.",
      "Sleep's been off lately. Today we work backwards from bedtime.",
    ],
    variants: {
      morning: [
        v('energy_pulse',    '🔋', 'Energy check-in',     2, "Honest read of the tank — pace from there.", C('quick'), 'check-in'),
        v('light_walk',      '☀️', 'Light in your eyes',  3, "Ten minutes of outdoor light resets the day's clock.", W('light-walk'), 'journal'),
      ],
      midday: [
        v('caffeine_audit',  '☕', 'Caffeine & screens audit', 4, "Plot the day's stimulants. Cap caffeine after 2pm.", W('caffeine-audit'), 'journal'),
        v('mid_day_pause',   '😌', 'Midday pause',        3, "A 3-minute pause beats a 20-minute scroll for energy.", J('/tools/tipp'), 'tool'),
      ],
      evening: [
        v('wind_down',       '🌙', 'Wind-down ritual',    4, "Lights low, screens away, signal sleep to your body.", R(), 'ritual'),
        v('tomorrow_dump',   '📓', 'Tomorrow dump',       3, "Write tomorrow's worries down so they don't wake you.", W('tomorrow-dump'), 'journal'),
      ],
    },
  },

  body_awareness: {
    key: 'body_awareness',
    title: 'Coming back into your body',
    themeTemplates: [
      "Today's focus: coming back into your body — slowly, no demands.",
      "You've been far from your body lately. Today's a soft return.",
    ],
    variants: {
      morning: [
        v('body_scan',       '🫀', 'Slow body scan',      3, "Top to toe, no fixing — just notice.", J('/moments/ground'), 'skill'),
        v('body_weather',    '☁️', 'Body weather report', 2, "Warm, tight, heavy, light? Where?", C('body'), 'check-in'),
      ],
      midday: [
        v('sensory_anchor',  '🌿', 'Sensory anchor (5-4-3-2-1)', 3, "Anchor back through the senses.", J('/moments/ground'), 'skill'),
        v('movement_note',   '🚶', 'Gentle movement',     5, "Stretch, walk, sway. Five minutes is enough.", W('movement-note'), 'journal'),
      ],
      evening: [
        v('warmth_ritual',   '🛁', 'Warmth & wind-down',  4, "Warm shower, soft layers, slow breath.", R(), 'ritual'),
        v('body_thanks',     '🤍', 'Thank one part',      2, "One part of you that carried you today.", W('body-thanks'), 'journal'),
      ],
    },
  },

  sitting_with_it: {
    key: 'sitting_with_it',
    title: 'Sitting with it gently',
    themeTemplates: [
      "Today's focus: sitting with it gently — no fixing required.",
      'Your last few check-ins have been heavy. Today we go slow, with room to feel.',
    ],
    variants: {
      morning: [
        v('weight_pulse',    '🌧️', 'Check in with yourself', 2, "No agenda — just notice where the weight is sitting today.", C('quick'), 'check-in'),
        v('soft_arrival',    '🫧', 'Soft arrival',        2, "Hand on heart, three breaths, no demands.", C('quick'), 'check-in'),
      ],
      midday: [
        v('grief_prompt',    '📓', 'A gentle journal prompt', 4, "Write to whoever or whatever you're missing.", J('/moments/grief'), 'skill'),
        v('letter_to_self',  '💌', 'Letter to today-you', 4, "Speak to the version of you carrying this.", W('letter-to-today'), 'journal'),
      ],
      evening: [
        v('quiet_wind_down', '🕯️', 'A quiet wind-down',   3, "A soft close. Nothing more required.", R(), 'ritual'),
        v('keep_release',    '🍃', 'Keep one, release one', 3, "One thing to hold from today, one to set down.", W('keep-release'), 'journal'),
      ],
    },
  },

  maintain: {
    key: 'maintain',
    title: 'Maintaining steadiness',
    themeTemplates: [
      "A quiet, steady day — today's about keeping the thread going.",
      "You've been on a steady run. Today's focus is maintaining that.",
    ],
    variants: {
      morning: [
        v('quick_pulse',     '☀️', 'Quick check-in',      2, "A 30-second pulse keeps your awareness sharp.", C('quick'), 'check-in'),
        v('intention',       '🌅', 'Mood pulse + intention', 2, "Set one word for the day before it sets one for you.", C('intention'), 'check-in'),
        v('body_weather',    '☁️', 'Body weather report', 2, "Notice the body before the to-do list.", C('body'), 'check-in'),
        v('morning_breath',  '🫁', '60-second box breath', 1, "Four in, four hold, four out — settle the system.", J('/tools/tipp'), 'tool'),
        v('light_walk',      '☀️', 'Ten minutes of light', 10, "Outdoor light early sets the day's clock.", J('/moments/ground'), 'skill'),
        v('gentle_stretch',  '🧘', '2-minute body unlock', 2, "Loosen jaw, neck, shoulders — wake the body gently.", J('/moments/ground'), 'skill'),
      ],
      midday: [
        v('gratitude',       '🌻', 'Three things, small', 3, "Three small things — coffee, light, a song.", W('gratitude'), 'journal'),
        v('one_win',         '🏆', 'One small win',       2, "One thing that went okay today.", W('one-win'), 'journal'),
        v('savor',           '🍃', 'Savouring moment',    3, "Recall a tiny good moment in detail.", W('savor'), 'journal'),
        v('strength_spot',   '✨', 'Strength spotting',   3, "Catch yourself doing something well.", W('strength-spotting'), 'journal'),
        v('micro_walk',      '🚶', '5-minute walk',       5, "Step outside, notice five things on the way back.", J('/moments/ground'), 'skill'),
        v('song_lift',       '🎵', 'One song that lifts you', 4, "Press play on a track that reliably shifts your state.", J('/tools/song-lift'), 'tool'),
        v('thera_check',     '💬', '2 minutes with Thera', 3, "A short check-in chat — let someone hear how today's going.", J('/thera'), 'companion'),
        v('photo_capture',   '📷', 'Snap one small good thing', 2, "Capture something small that's working — proof for later.", W('photo-capture'), 'journal'),
      ],
      evening: [
        v('evening_ritual',  '🌙', 'Evening reflection',  3, "A short wind-down to close the loop on the day.", R(), 'ritual'),
        v('takeaway',        '🪶', "What I'm taking with me", 3, "One thing from today worth keeping.", W('takeaway'), 'journal'),
        v('wins_of_day',     '🏅', 'Wins of the day',     3, "Two or three wins, however small.", W('wins-of-day'), 'journal'),
        v('body_scan',       '🫀', 'Slow body scan',      4, "Top to toe, no fixing — just notice where today landed.", J('/moments/ground'), 'skill'),
        v('shutdown_breath', '🌬️', '4-7-8 wind-down breath', 3, "Four in, seven hold, eight out — tells the body it's safe to rest.", J('/tools/tipp'), 'tool'),
        v('tomorrow_one',    '📌', 'One thing for tomorrow', 2, "Set the next move so you don't have to decide twice.", W('tomorrow-one'), 'journal'),
      ],
    },
  },
};

// ─── Signal taxonomy ────────────────────────────────────────────────────────

const SELF_CRITICISM_TAGS = ['self-critical', 'self_critical', 'self critical', 'worthless', 'ashamed', 'shame', 'guilty', 'guilt', 'not enough', 'failure'];
const OVERTHINK_TAGS = ['overthinking', 'ruminating', 'rumination', 'looping', 'racing thoughts', 'cant stop thinking', "can't stop thinking", 'spinning'];
const CONFIDENCE_TAGS = ['imposter', 'self-doubt', 'self doubt', 'insecure', 'small', 'unsure'];
const LONELY_TAGS = ['lonely', 'isolated', 'disconnected', 'alone', 'unseen'];
const ANGRY_TAGS = ['angry', 'anger', 'frustrated', 'frustration', 'resentful', 'resentment', 'irritated', 'rage'];
const STUCK_TAGS = ['stuck', 'unmotivated', 'blocked', 'flat', 'procrastinating'];
const OVERWHELM_TAGS = ['anxious', 'anxiety', 'overwhelm', 'overwhelmed', 'racing', 'panicked', 'panic', 'stressed', 'stress'];
const SLEEP_TAGS = ['tired', 'exhausted', 'insomnia', "couldn't sleep", 'cant sleep', "can't sleep", 'sleepy'];
const BODY_DISCONNECT_TAGS = ['disconnected', 'numb', 'dissociated', 'foggy', 'detached'];
const HEAVY_TAGS = ['sad', 'sadness', 'grief', 'grieving', 'heavy', 'hopeless', 'down', 'low', 'depressed'];

export interface JourneySignals {
  mood?: number | null;
  stress?: number | null;
  recentTags?: string[];
  recentSpiral?: boolean;
  focusAreas?: string[];
  /** Stress avg over last 3 days, used by stress_recovery. */
  stressAvg3d?: number | null;
}

export interface JourneySelection {
  key: JourneyKey;
  signalTag: string | null;
}

function hasAny(haystack: string[], needles: string[]): string | null {
  for (const tag of haystack) if (needles.includes(tag)) return tag;
  return null;
}

export function pickJourney(signals: JourneySignals): JourneySelection {
  const mood = typeof signals.mood === 'number' ? signals.mood : null;
  const stress = typeof signals.stress === 'number' ? signals.stress : null;
  const tags = (signals.recentTags || []).map((t) => String(t).toLowerCase().trim()).filter(Boolean);
  const focus = (signals.focusAreas || []).map((t) => String(t).toLowerCase().trim());
  const stressAvg = typeof signals.stressAvg3d === 'number' ? signals.stressAvg3d : null;

  // 1. Crisis
  if ((mood !== null && mood <= 3) || (stress !== null && stress >= 8) || signals.recentSpiral) {
    return { key: 'slow_spiral', signalTag: 'overwhelmed' };
  }

  // 2. Self-criticism
  const selfCrit = hasAny(tags, SELF_CRITICISM_TAGS);
  if (selfCrit) return { key: 'self_criticism', signalTag: selfCrit };

  // 3. Overthinking
  const overthink = hasAny(tags, OVERTHINK_TAGS);
  if (overthink) return { key: 'overthinking', signalTag: overthink };

  // 4. Confidence
  const conf = hasAny(tags, CONFIDENCE_TAGS) || (focus.includes('confidence') ? 'self-doubt' : null);
  if (conf) return { key: 'confidence', signalTag: conf };

  // 5. Lonely
  const lonely = hasAny(tags, LONELY_TAGS);
  if (lonely) return { key: 'reconnection', signalTag: lonely };

  // 6. Angry
  const angry = hasAny(tags, ANGRY_TAGS);
  if (angry) return { key: 'frustration', signalTag: angry };

  // 7. Stress recovery (post-crisis): elevated avg stress but mood ok
  if (stressAvg !== null && stressAvg >= 6 && (mood === null || mood >= 5)) {
    return { key: 'stress_recovery', signalTag: 'recovering' };
  }

  // 8. Stuck / motivation
  const stuck = hasAny(tags, STUCK_TAGS) || (focus.includes('motivation') ? 'stuck' : null);
  if (stuck) return { key: 'momentum', signalTag: stuck };

  // 9. Overwhelm
  const overwhelm = hasAny(tags, OVERWHELM_TAGS);
  if (overwhelm) return { key: 'steady_system', signalTag: overwhelm };

  // 10. Sleep
  const sleep = hasAny(tags, SLEEP_TAGS) || (focus.includes('sleep') ? 'tired' : null);
  if (sleep) return { key: 'sleep', signalTag: sleep };

  // 11. Body disconnect
  const dis = hasAny(tags, BODY_DISCONNECT_TAGS);
  if (dis) return { key: 'body_awareness', signalTag: dis };

  // 12. Heavy
  const heavy = hasAny(tags, HEAVY_TAGS);
  if (heavy) return { key: 'sitting_with_it', signalTag: heavy };

  // 13. Default
  return { key: 'maintain', signalTag: null };
}

export function buildThemeLine(selection: JourneySelection, dateSeed: string): string {
  const journey = JOURNEYS[selection.key];
  const templates = journey.themeTemplates;
  let h = 0;
  for (const ch of dateSeed) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return templates[h % templates.length];
}

function hash(seed: string): number {
  let h = 2166136261 >>> 0;
  for (const ch of seed) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619) >>> 0; }
  return h;
}

/**
 * Deterministic variant pick that avoids any variant_id in `recentlyUsed`.
 * Falls back to seeded choice across all when all variants were recently used.
 */
export function pickVariant(
  variants: PhaseVariant[],
  seed: string,
  recentlyUsed: string[] = []
): PhaseVariant {
  if (variants.length === 0) throw new Error('No variants for phase');
  const fresh = variants.filter((x) => !recentlyUsed.includes(x.variant_id));
  const pool = fresh.length > 0 ? fresh : variants;
  return pool[hash(seed) % pool.length];
}

export interface VariantHistory {
  // journey_key -> phase -> array of recent variant_ids, newest first, capped to N
  [journeyKey: string]: {
    morning?: string[];
    midday?: string[];
    evening?: string[];
  };
}

const HISTORY_CAP = 4;

export function rememberVariant(
  history: VariantHistory,
  journeyKey: JourneyKey,
  phase: JourneyPhase,
  variantId: string
): VariantHistory {
  const next: VariantHistory = { ...history };
  const j = { ...(next[journeyKey] ?? {}) };
  const list = [variantId, ...((j[phase] ?? []).filter((id) => id !== variantId))].slice(0, HISTORY_CAP);
  j[phase] = list;
  next[journeyKey] = j;
  return next;
}

export function buildJourneySteps(
  key: JourneyKey,
  seed: string,
  history: VariantHistory = {}
): JourneyStep[] {
  const journey = JOURNEYS[key];
  const phases: JourneyPhase[] = ['morning', 'midday', 'evening'];
  const usedKinds = new Set<JourneyStepKind>();
  const out: JourneyStep[] = [];
  for (const phase of phases) {
    const used = history[key]?.[phase] ?? [];
    const pool = journey.variants[phase];
    const phaseSeed = `${seed}-${key}-${phase}`;
    // Prefer variants whose kind hasn't been used yet today AND aren't recently used.
    const freshKindAndHistory = pool.filter(
      (x) => !usedKinds.has(x.kind) && !used.includes(x.variant_id)
    );
    const freshKind = pool.filter((x) => !usedKinds.has(x.kind));
    const freshHistory = pool.filter((x) => !used.includes(x.variant_id));
    const candidates =
      freshKindAndHistory.length > 0
        ? freshKindAndHistory
        : freshKind.length > 0
          ? freshKind
          : freshHistory.length > 0
            ? freshHistory
            : pool;
    const chosen = candidates[hash(phaseSeed) % candidates.length];
    usedKinds.add(chosen.kind);
    out.push({
      ...chosen,
      phase,
      title: chosen.label,
      done_at: null,
    } as JourneyStep);
  }
  return out;
}
