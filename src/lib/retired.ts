/**
 * Things that were removed because something else in Theralink does the same
 * job better. Old links, bookmarks and things therapists sent keep working.
 */

/** Exercise id → the one that took its place. */
export const RETIRED_TOOLS: Record<string, string> = {
  'worry-time': 'park-the-worry',
  'exposure-ladder': 'fear-first-ladder',
  'rumination-timer': 'mood-rumination-switch',
  'behaviour-log': 'mood-activity-plan',
  'pressure-overthinking-exhaustion': 'thought-loop-break',
};

export const currentToolId = (id: string): string => RETIRED_TOOLS[id] ?? id;

/** The older exercises an id stands in for, so removing a bookmark removes those too. */
export const replacedBy = (id: string): string[] => Object.keys(RETIRED_TOOLS).filter((old) => RETIRED_TOOLS[old] === id);

/** Read id → the read it was merged into. */
export const MERGED_READS: Record<string, string> = {
  rumination: 'how-to-stop-overthinking',
  'overthinking-exhaustion': 'how-to-stop-overthinking',
  'future-anxiety': 'how-to-stop-worrying',
  'worry-vs-problem-solving': 'how-to-stop-worrying',
  'wellbeing-anxiety-fear-worry-and-uncertainty': 'how-to-stop-worrying',
  'wellbeing-low-mood': 'depression',
  'wellbeing-low-mood-sadness-emptiness-and-numbness': 'why-do-i-feel-numb',
  'how-to-get-motivated-when-depressed': 'low-mood-action',
  'wellbeing-sleep-rest': 'sleep',
  'wellbeing-sleep-rest-difficulty-falling-asleep': 'sleep',
  'wellbeing-sleep-rest-night-waking-and-racing-thoughts': 'racing-mind-at-night',
  'how-to-fall-asleep-when-anxious': 'racing-mind-at-night',
  'cant-sleep-because-of-stress': 'racing-mind-at-night',
};

export const currentReadId = (id: string): string => MERGED_READS[id] ?? id;

/**
 * Daily practices (by their name in skill_library) that are no longer listed.
 * Their names still show in History, and one a therapist sent still opens.
 */
export const RETIRED_PRACTICES = new Set([
  'Worry Postponement', // Worry Time
  'Worst, Best, Most Likely', // the Moment with the same name
  'Decatastrophizing', // the same Moment
  'Five Senses Reset', // 5-4-3-2-1 Grounding
  'Savouring a Good Moment', // Savour a Moment
  'Wind-Down for Sleep', // Wind-Down Hour
]);

export const isListedPractice = (practice: { name: string }): boolean => !RETIRED_PRACTICES.has(practice.name);
