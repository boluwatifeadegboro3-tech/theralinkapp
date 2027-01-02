// One catalogue of the places inside Theralink an AI-generated action may
// point at. Shared by the check-in next-step personalizer and the Today's
// Focus composer so both surfaces recommend from the same set, and so every
// suggested route is validated against a real page before it is shown.

import { EXERCISES } from "./exerciseCatalogue.ts";

export type DestinationKind = "moment" | "tool" | "skill" | "track" | "read" | "core";

export interface TheralinkDestination {
  /** Stable key the AI copies back. */
  key: string;
  label: string;
  /** What it is for, in plain words — given to the model so it can match. */
  purpose: string;
  route: string;
  kind: DestinationKind;
  /** Rough minutes. Absent for open-ended destinations. */
  durationMin?: number;
}

export const THERALINK_DESTINATIONS: TheralinkDestination[] = [
  // Quick in-the-moment resets
  { key: "breathe", label: "Slow breathing", purpose: "tight chest, racing heart, high stress right now", route: "/emergency-calm?start=breathing", kind: "moment", durationMin: 2 },
  { key: "ground", label: "Grounding moment", purpose: "feeling scattered, shaky or overwhelmed", route: "/moments/ground", kind: "moment", durationMin: 2 },
  { key: "overthinking", label: "Overthinking reset", purpose: "cannot stop analysing something", route: "/moments/overthinking", kind: "moment", durationMin: 3 },
  { key: "overwhelmed", label: "Overwhelm reset", purpose: "too much at once, cannot start", route: "/moments/overwhelmed", kind: "moment", durationMin: 3 },
  { key: "anxious", label: "I can't stop worrying", purpose: "worry, thoughts looping or spiralling, what ifs", route: "/moments/anxious", kind: "moment", durationMin: 3 },
  { key: "panicky", label: "Panicky moment", purpose: "panic symptoms", route: "/moments/panicky", kind: "moment", durationMin: 3 },
  { key: "racing_heart", label: "Heart racing", purpose: "heart pounding or racing from stress (not chest pain)", route: "/moments/racing-heart", kind: "moment", durationMin: 2 },
  { key: "restless", label: "Can't sit still", purpose: "restless, agitated, fidgety energy", route: "/moments/restless", kind: "moment", durationMin: 3 },
  { key: "self_doubt", label: "Doubting myself", purpose: "self-doubt, imposter feelings, not good enough", route: "/moments/self-doubt", kind: "moment", durationMin: 4 },
  { key: "sensory_overload", label: "Too much noise or light", purpose: "sensory overload, too loud, too bright, too busy", route: "/moments/sensory-overload", kind: "moment", durationMin: 3 },
  { key: "low", label: "Low mood moment", purpose: "heavy, flat, low mood", route: "/moments/low", kind: "moment", durationMin: 3 },
  { key: "numb", label: "Numb moment", purpose: "feeling nothing, switched off", route: "/moments/numb", kind: "moment", durationMin: 3 },
  { key: "faraway", label: "Feeling far away", purpose: "disconnected, autopilot, unreal", route: "/moments/faraway", kind: "moment", durationMin: 2 },
  { key: "lonely", label: "Lonely moment", purpose: "loneliness, feeling unseen", route: "/moments/lonely", kind: "moment", durationMin: 3 },
  { key: "anger", label: "Anger moment", purpose: "anger, irritation, wanting to lash out", route: "/moments/anger", kind: "moment", durationMin: 3 },
  { key: "grief", label: "Grief moment", purpose: "loss, missing someone", route: "/moments/grief", kind: "moment", durationMin: 5 },
  { key: "cant_sleep", label: "Cannot sleep", purpose: "awake at night, mind will not settle", route: "/moments/cant-sleep", kind: "moment", durationMin: 5 },
  { key: "no_reply", label: "They haven't replied", purpose: "a message that has not been answered", route: "/moments/no-reply", kind: "moment", durationMin: 5 },
  { key: "switch_off_work", label: "Switch off from work", purpose: "work still on your mind in the evening", route: "/moments/switch-off-work", kind: "moment", durationMin: 5 },
  { key: "about_to_snap", label: "About to snap", purpose: "getting distance before shouting or sending an angry message", route: "/moments/about-to-snap", kind: "moment", durationMin: 5 },
  { key: "waiting_for_news", label: "Waiting for news", purpose: "waiting for results, a decision or a reply", route: "/moments/waiting-for-news", kind: "moment", durationMin: 5 },
  { key: "bad_dream", label: "After a bad dream", purpose: "just woken by a nightmare, frightened at night", route: "/moments/bad-dream", kind: "moment", durationMin: 4 },

  // Toolkit tools (structured exercises)
  { key: "tipp", label: "TIPP skill", purpose: "intense emotion that needs to come down fast", route: "/tools?tool=tipp", kind: "tool", durationMin: 5 },
  { key: "cold_reset", label: "Cold reset", purpose: "heat of anger or panic", route: "/tools/cold-reset", kind: "tool", durationMin: 1 },
  { key: "thought_challenge", label: "Thought challenge", purpose: "a harsh or catastrophic thought to test", route: "/tools?tool=thought-challenge", kind: "tool", durationMin: 8 },
  { key: "worry_tree", label: "Worry tree", purpose: "sorting worries into what can and cannot be acted on", route: "/tools?tool=worry-tree", kind: "tool", durationMin: 6 },
  { key: "worry_time", label: "Park the worry", purpose: "a worry that keeps coming back during the day", route: "/tools?tool=park-the-worry", kind: "tool", durationMin: 5 },
  { key: "rumination_timer", label: "From brooding to doing", purpose: "stuck replaying the same thing", route: "/tools?tool=mood-rumination-switch", kind: "tool", durationMin: 5 },
  { key: "trigger_tracker", label: "Trigger tracker", purpose: "noticing what sets a feeling off", route: "/tools?tool=trigger-tracker", kind: "tool", durationMin: 5 },
  { key: "behaviour_log", label: "Plan a few small things for this week", purpose: "low mood and withdrawal, building activity back up", route: "/tools?tool=mood-activity-plan", kind: "tool", durationMin: 5 },
  { key: "micro_goals", label: "Micro-task goals", purpose: "everything feels too big to start", route: "/tools?tool=micro-goals", kind: "tool", durationMin: 5 },
  { key: "habit_tracker", label: "Habit tracker", purpose: "keeping a small routine going", route: "/tools?tool=habit-tracker", kind: "tool", durationMin: 3 },
  { key: "boundary_builder", label: "Boundary builder", purpose: "saying no, protecting time, people pleasing", route: "/tools?tool=boundary-builder", kind: "tool", durationMin: 8 },
  { key: "communication_templates", label: "Saying the hard thing", purpose: "a difficult conversation to prepare for", route: "/tools?tool=communication-templates", kind: "tool", durationMin: 8 },
  { key: "energy_audit", label: "Energy audit", purpose: "exhaustion, drained by certain things", route: "/tools?tool=energy-audit", kind: "tool", durationMin: 8 },
  { key: "burnout_check", label: "Burnout check", purpose: "running on empty at work or caring", route: "/tools?tool=burnout-check", kind: "tool", durationMin: 6 },
  { key: "focus_block", label: "Focus block", purpose: "cannot concentrate, procrastinating", route: "/tools?tool=focus-block", kind: "tool", durationMin: 25 },
  { key: "self_soothing", label: "Self-soothing kit", purpose: "needing comfort and care", route: "/tools?tool=self-soothing", kind: "tool", durationMin: 5 },
  { key: "safe_place", label: "Safe place", purpose: "trauma memories, needing somewhere steady", route: "/tools?tool=safe-place", kind: "tool", durationMin: 6 },
  { key: "urge_surfing", label: "Urge surfing", purpose: "an urge to act on something", route: "/tools?tool=urge-surfing", kind: "tool", durationMin: 6 },
  { key: "exposure_ladder", label: "Build your fear ladder", purpose: "avoidance of a feared situation", route: "/tools?tool=fear-first-ladder", kind: "tool", durationMin: 10 },
  { key: "social_confidence", label: "Social confidence", purpose: "nerves around other people", route: "/tools?tool=social-confidence", kind: "tool", durationMin: 8 },
  { key: "change_readiness", label: "Change readiness", purpose: "a decision or change being weighed up", route: "/tools?tool=change-readiness", kind: "tool", durationMin: 8 },
  { key: "session_prep", label: "Session prep", purpose: "a therapy session coming up", route: "/tools?tool=session-prep", kind: "tool", durationMin: 8 },
  { key: "weekly_reflection", label: "Weekly reflection", purpose: "stepping back over the week", route: "/tools?tool=weekly-reflection", kind: "tool", durationMin: 8 },
  { key: "crisis_plan", label: "Coping plan", purpose: "writing down what to do on the worst days", route: "/tools?tool=crisis-plan", kind: "tool", durationMin: 10 },

  // Skills to practise repeatedly
  { key: "skills", label: "Skills to practise", purpose: "a skill worth repeating over days, not a one-off", route: "/skill-library", kind: "skill", durationMin: 10 },

  // Longer, ongoing support
  { key: "track", label: "Guided track", purpose: "something ongoing that keeps coming back, worked through over weeks", route: "/tracks", kind: "track" },
  { key: "library", label: "Read and learn", purpose: "wanting to understand what is happening to them", route: "/library", kind: "read", durationMin: 10 },

  // Core surfaces
  { key: "journal", label: "Journal", purpose: "needing to put it into words", route: "/journal/new", kind: "core", durationMin: 5 },
  { key: "thera", label: "Talk with Thera", purpose: "wanting to talk it through now", route: "/thera", kind: "core" },
];

/** The Toolkit's written exercises. Listed apart because there are over two hundred of them. */
export const EXERCISE_DESTINATIONS: TheralinkDestination[] = EXERCISES.flatMap((group) => group.items.map(([id, title, minutes]) => ({
  key: `ex_${id}`, label: title, purpose: group.label.toLowerCase(), route: `/tools?tool=${id}`, kind: "tool" as const, durationMin: minutes,
})));

/** One short line a topic, so the model can see every exercise without reading pages of them. */
export function exercisesForPrompt(): string {
  return EXERCISES.map((g) => `${g.label}: ${g.items.map(([id, title, minutes]) => `ex_${id} = ${title} (${minutes} min)`).join("; ")}`).join("\n");
}

export const DESTINATIONS_BY_KEY: Record<string, TheralinkDestination> = Object.fromEntries(
  [...THERALINK_DESTINATIONS, ...EXERCISE_DESTINATIONS].map((d) => [d.key, d]),
);

const ROUTE_SET = new Set(THERALINK_DESTINATIONS.map((d) => d.route));

/** True when the route is one of the catalogue pages (or a known moment/tool page). */
export function isKnownRoute(route: string): boolean {
  if (!route) return false;
  if (ROUTE_SET.has(route)) return true;
  return route.startsWith("/moments/") || route.startsWith("/tools") || route === "/tracks" || route === "/library" || route === "/skill-library";
}

/**
 * The catalogue offered to the model. Guided tracks are only offered when the
 * theme is recurring or long-running — never as a quick fix in a hard moment.
 */
export function destinationCatalogue(opts: { allowTrack: boolean }): TheralinkDestination[] {
  return THERALINK_DESTINATIONS.filter((d) => (d.kind === "track" ? opts.allowTrack : true));
}

export function catalogueForPrompt(opts: { allowTrack: boolean }) {
  return destinationCatalogue(opts).map((d) => ({
    key: d.key,
    label: d.label,
    for: d.purpose,
    kind: d.kind,
    minutes: d.durationMin ?? null,
  }));
}
