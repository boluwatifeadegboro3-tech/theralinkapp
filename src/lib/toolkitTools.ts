/**
 * Lets Thera (the support-chat AI companion) deep-link a suggestion chip
 * straight into a specific Toolkit exercise, instead of only naming it in
 * prose.
 *
 * `TOOLKIT_TOOL_IDS` is the exhaustive, hand-maintained list of real
 * Toolkit exercise ids Thera is allowed to reference. It must stay in sync
 * with:
 * - the leaf tool ids in SECTION_STRUCT, src/components/tools/useToolSections.tsx
 * - the matching `TOOLKIT_TOOL_IDS` list embedded in the support-chat system
 *   prompt, supabase/functions/support-chat/index.ts
 * Both are cross-checked against this file by
 * src/lib/__tests__/toolkitTools.test.ts, so drift fails CI rather than
 * shipping a chip that silently does nothing (or, worse, a model that was
 * told about an id nobody validates).
 *
 * Kept as a plain id list here — rather than importing useToolSections.tsx
 * directly — so parsing a chat chip never pulls all 49 tool exercise
 * components into this bundle's chunk.
 */

import { resolveSuggestionRoute } from '@/lib/appRoutes';
import { currentToolId } from '@/lib/retired';

export const TOOLKIT_TOOL_IDS = [
  // thinking
  'thought-challenge', 'belief-examination', 'worry-tree', 'leaves-stream', 'rejection-reframe',
  // emotions
  'breathing', 'grounding', 'tipp', 'urge-surfing', 'safe-place', 'self-soothing', 'opposite-action', 'vagus-reset', 'butterfly-tap', 'park-the-worry', 'one-small-win', 'reach-out',
  // added December 2026
  'test-a-worry', 'comparison-check', 'kind-to-yourself', 'under-the-anger', 'solve-one-problem', 'three-good-things', 'letter-someone-you-miss', 'ask-for-what-you-need', 'imposter-check', 'money-worry-plan', 'work-conversation', 'sleep-diary',
  'needs-you-missed', 'ride-out-a-compulsion', 'adhd-day-setup', 'energy-and-masking', 'drinking-check', 'after-betrayal',
  'know-your-window', 'coming-back-to-now', 'prepare-for-appointment', 'carrying-what-happened',
  'fertility-care-plan', 'before-goodbye', 'grief-and-life', 'after-job-loss',
  'panic-record', 'health-worry-check', 'after-social-event', 'performance-prep',
  'contact-decision', 'co-parenting-message', 'repair-with-child', 'new-parent-check', 'carer-load',
  'sensory-profile', 'rejection-check', 'adjustments-plan', 'looking-back',
  'relapse-plan', 'gambling-barriers', 'screen-reset', 'loved-one-uses',
  'ed-support-plan', 'regular-eating', 'new-food-steps', 'body-checking',
  'identity-reflection', 'coming-out-plan', 'faith-values', 'between-cultures', 'after-racism',
  'pacing-plan', 'living-with-illness', 'cycle-mood-diary',
  'early-warning-signs', 'urge-plan', 'ask-someone',
  // patterns
  'trigger-tracker', 'energy-audit', 'boundary-builder', 'joy-menu', 'sleep-wind-down',
  // psychoeducation
  'anxiety-cycle', 'cognitive-distortions', 'stress-response', 'attachment-styles', 'window-of-tolerance',
  // behaviour-change
  'habit-tracker', 'micro-goals', 'values-compass', 'task-deescalator',
  // safety
  'crisis-plan', 'relapse-prevention',
  // session-prep
  'session-prep', 'weekly-reflection', 'change-readiness', 'communication-templates', 'social-confidence',
  // quick
  'reset', 'focus-block', 'burnout-check',
  'panic-reset', 'racing-heart-reset', 'sensory-reset', 'anger-cool-down', 'restless-release', 'cant-sleep-settle',
  'overwhelm-reset', 'come-back-to-now', 'numb-reconnect', 'thought-loop-break', 'self-doubt-steady', 'low-mood-lift', 'lonely-ease',
  'shame-ease', 'tearful-settle', 'dread-step', 'guilt-check',
  'heartbreak-ease', 'message-ex-pause', 'ex-on-my-mind', 'jealousy-settle', 'homesick-comfort', 'exam-nerves-steady', 'after-argument-cool',
  'pressure-fear-of-failure', 'pressure-saying-no', 'pressure-rest-guilt', 'pressure-feeling-stuck', 'pressure-starting-again', 'pressure-not-enough',
  'pressure-disappointing-people', 'pressure-all-or-nothing', 'pressure-too-hard-on-yourself', 'pressure-overthinking-exhaustion', 'pressure-control-everything', 'pressure-asking-for-help', 'pressure-life-figured-out',
  // assessments
  'phq9', 'gad7', 'dass21', 'assessment-history',
  // written exercise library (src/config/exerciseLibrary)
  'grief-wave-plan', 'grief-continuing-bond', 'grief-guilt-regret', 'grief-hard-dates', 'grief-non-death-loss', 'grief-pet-loss', 'anger-early-signs', 'anger-time-out', 'anger-hot-thoughts', 'anger-say-it-calmly', 'anger-after-outburst', 'trauma-safe-now', 'trauma-trigger-map', 'trauma-window-widen', 'trauma-self-blame', 'trauma-nightmare-rescript', 'trauma-safety-people', 'trauma-tell-someone', 'mood-activity-plan', 'mood-values-steps', 'mood-rumination-switch', 'mood-evidence-hope', 'mood-morning-start', 'mood-social-step', 'worth-compassionate-letter', 'worth-core-belief', 'worth-shame-spotlight', 'worth-strengths-diary', 'worth-inner-critic-name', 'work-workload-sort', 'work-difficult-colleague', 'work-switch-off', 'work-rest-plan', 'study-exam-plan', 'work-meaning-check', 'money-face-the-numbers', 'money-priority-debts', 'money-shame', 'money-spending-urge', 'family-old-roles', 'parent-calm-plan', 'parent-connection-time', 'family-limits', 'family-teen-talk', 'body-neutral', 'food-hunger-check', 'food-rules', 'body-comparison-pause', 'health-pain-diary', 'health-boom-bust', 'health-diagnosis-feelings', 'health-appointment-notes', 'health-identity-illness', 'habit-pros-cons', 'habit-trigger-chain', 'habit-cut-down-plan', 'habit-lapse-learn', 'identity-parts', 'identity-not-fitting', 'identity-family-acceptance', 'identity-values-map', 'lonely-connection-map', 'lonely-thoughts', 'lonely-new-friends', 'lonely-friendship-repair', 'friend-left-out', 'friend-one-sided', 'dating-anxiety', 'intimacy-talk', 'intimacy-low-desire', 'intimacy-boundaries', 'change-loss-and-gain', 'change-new-place', 'change-retire-redundant', 'change-uncertainty', 'decide-options', 'decide-future-self', 'decide-stuck', 'carer-own-needs', 'carer-ask-help', 'carer-mixed-feelings', 'perinatal-worries', 'birth-reflection', 'new-parent-identity', 'later-purpose', 'later-ageing-feelings', 'later-memory-worry', 'unsafe-signs', 'unsafe-safety-plan', 'nd-energy-budget', 'nd-task-start', 'nd-sensory-plan', 'perfect-good-enough', 'procrastination-why', 'perfect-mistake-test', 'discrim-process', 'discrim-response-plan', 'bullying-record',
  'fear-first-ladder', 'fear-prediction-test', 'panic-card', 'fear-small-crutches', 'intrusive-name-it', 'ritual-delay', 'reassurance-swap', 'living-with-maybe', 'breakup-first-days', 'breakup-whole-picture', 'breakup-contact-plan', 'betrayal-stay-or-go', 'pleasing-pause', 'pleasing-cost', 'pleasing-small-no', 'pleasing-own-wants', 'mood-my-signs', 'mood-steady-rhythm', 'mood-high-brakes', 'mood-after-episode', 'hormones-pattern', 'hormones-hard-days', 'menopause-talk', 'baby-loss-remember', 'baby-news-plan', 'fertility-waiting', 'someone-start-talk', 'someone-ask-suicide', 'someone-my-part', 'culture-homesick', 'culture-expectations', 'faith-doubt', 'migration-carry', 'voices-what-helps', 'unusual-check-it-out', 'decision-two-week-try', 'decision-regret', 'caring-short-break', 'caring-slow-goodbye', 'newborn-night-plan', 'parent-ask-help', 'later-life-stories', 'later-life-stay-steady', 'neuro-after-shutdown', 'neuro-explain', 'perfect-done-list', 'procrastination-restart', 'unfair-put-it-down', 'online-abuse-plan', 'unsafe-one-person', 'dating-after-hurt', 'urge-ten-minutes', 'evening-of-your-own', 'shift-sleep-plan',
] as const;

export type ToolkitToolId = (typeof TOOLKIT_TOOL_IDS)[number];

/**
 * A handful of ids resolve outside the generic `/tools?tool=<id>` deep
 * link — this mirrors the `externalPath` entries already in
 * useToolSections.tsx's SECTION_STRUCT (and the `/tools/<id>` REWRITES
 * already in appRoutes.ts for the two that have one).
 */
const TOOLKIT_TOOL_EXTERNAL_PATHS: Partial<Record<ToolkitToolId, string>> = {
  breathing: '/emergency-calm?start=breathing',
  grounding: '/emergency-calm?start=grounding',
  reset: '/emergency-calm',
  'panic-reset': '/moments/panicky',
  'racing-heart-reset': '/moments/racing-heart',
  'sensory-reset': '/moments/sensory-overload',
  'anger-cool-down': '/moments/anger',
  'restless-release': '/moments/restless',
  'cant-sleep-settle': '/moments/cant-sleep',
  'overwhelm-reset': '/moments/overwhelmed',
  'come-back-to-now': '/moments/faraway',
  'numb-reconnect': '/moments/numb',
  'thought-loop-break': '/moments/overthinking',
  'self-doubt-steady': '/moments/self-doubt',
  'low-mood-lift': '/moments/low',
  'lonely-ease': '/moments/lonely',
  'shame-ease': '/moments/ashamed',
  'tearful-settle': '/moments/tearful',
  'heartbreak-ease': '/moments/heartbreak',
  'message-ex-pause': '/moments/message-my-ex',
  'ex-on-my-mind': '/moments/thinking-about-them',
  'jealousy-settle': '/moments/jealous',
  'homesick-comfort': '/moments/homesick',
  'exam-nerves-steady': '/moments/exam-nerves',
  'after-argument-cool': '/moments/after-argument',

  'dread-step': '/moments/dreading',
  'guilt-check': '/moments/guilty',
  'pressure-fear-of-failure': '/moments/fear-of-failure',
  'pressure-saying-no': '/moments/saying-no',
  'pressure-rest-guilt': '/moments/rest-guilt',
  'pressure-feeling-stuck': '/moments/feeling-stuck',
  'pressure-starting-again': '/moments/starting-again',
  'pressure-not-enough': '/moments/not-enough',
  'pressure-disappointing-people': '/moments/disappointing-people',
  'pressure-all-or-nothing': '/moments/all-or-nothing',
  'pressure-too-hard-on-yourself': '/moments/too-hard-on-yourself',
  'pressure-overthinking-exhaustion': '/moments/overthinking-exhaustion',
  'pressure-control-everything': '/moments/control-everything',
  'pressure-asking-for-help': '/moments/asking-for-help',
  'pressure-life-figured-out': '/moments/life-figured-out',
  phq9: '/assessment/phq9',
  gad7: '/assessment/gad7',
  dass21: '/assessment/dass21',
  'assessment-history': '/assessment/history',
};

export function isToolkitToolId(id: string): id is ToolkitToolId {
  return (TOOLKIT_TOOL_IDS as readonly string[]).includes(id);
}

/**
 * Resolve a Thera-recommended tool id to a real, navigable route.
 *
 * Reuses appRoutes.ts's "does this destination actually exist?" check
 * (`resolveSuggestionRoute`) as the final gate rather than building a
 * second one. Returns null for any id that isn't on `TOOLKIT_TOOL_IDS` —
 * including anything hallucinated — so the caller can fall back to its
 * default chip behaviour instead of risking a dead or wrong link.
 */
export function resolveToolkitToolRoute(wanted: string): string | null {
  // Older chats may still offer an exercise that has been replaced.
  const id = currentToolId(wanted);
  if (!isToolkitToolId(id)) return null;
  const path = TOOLKIT_TOOL_EXTERNAL_PATHS[id] ?? `/tools?tool=${encodeURIComponent(id)}`;
  return resolveSuggestionRoute(path);
}

const TOOL_CHIP_MARKER_RE = /::tool:([a-z0-9-]+)\s*$/i;

/**
 * Split a support-chat suggestion chip into its visible label and, when
 * present, the Toolkit tool id Thera encoded after a `::tool:<id>` marker
 * (e.g. `"Try the Worry Tree::tool:worry-tree"`).
 *
 * A chip from before this feature existed, or any chip that simply doesn't
 * carry the marker, comes back with `toolId: null` and `label` equal to the
 * original text — unchanged, for full backward compatibility with chips
 * already sitting in conversation history.
 */
export function parseToolChip(chip: string): { label: string; toolId: string | null } {
  const match = chip.match(TOOL_CHIP_MARKER_RE);
  if (!match) return { label: chip, toolId: null };
  return { label: chip.slice(0, match.index).trim(), toolId: match[1].toLowerCase() };
}
