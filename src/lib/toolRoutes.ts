/**
 * Maps `user_tool_entries.tool_type` slugs to a human label and the exact
 * place in the app where that piece of work can be picked back up.
 */

export interface ToolRouteInfo {
  label: string;
  route: string;
  /** Breadcrumb shown as "From: <section> > <label>". */
  section: string;
  /** false for entries that aren't therapeutic tool work (e.g. focus plans). */
  isTool: boolean;
}

const MAP: Record<string, ToolRouteInfo> = {
  moment_ground: { label: 'Grounding exercise', route: '/moments/ground', section: 'Moments', isTool: true },
  moment_ground_complete: { label: 'Grounding exercise', route: '/moments/ground', section: 'Moments', isTool: true },
  moment_overwhelmed: { label: 'Overwhelm reset', route: '/moments/overwhelmed', section: 'Moments', isTool: true },
  moment_spiralling: { label: 'Spiral reset', route: '/moments/spiralling', section: 'Moments', isTool: true },
  moment_grief: { label: 'Grief moment', route: '/moments/grief', section: 'Moments', isTool: true },
  moment_far_away: { label: 'Feeling far away', route: '/moments/faraway', section: 'Moments', isTool: true },
  behavioral_activation: { label: 'Behaviour log', route: '/tools?tool=behaviour-log', section: 'Therapeutic tools › Patterns', isTool: true },
  micro_goals: { label: 'Micro-task goals', route: '/tools?tool=micro-goals', section: 'Therapeutic tools › Behaviour change', isTool: true },
  urge_surfing: { label: 'Urge surfing', route: '/tools?tool=urge-surfing', section: 'Therapeutic tools › Emotions', isTool: true },
  thought_challenge: { label: 'Thought challenge', route: '/tools?tool=thought-challenge', section: 'Therapeutic tools › Thinking', isTool: true },
  worry_tree: { label: 'Worry tree', route: '/tools?tool=worry-tree', section: 'Therapeutic tools › Thinking', isTool: true },
  exposure_ladder: { label: 'Exposure ladder', route: '/tools?tool=exposure-ladder', section: 'Therapeutic tools › Thinking', isTool: true },
  rumination_timer: { label: 'Rumination timer', route: '/tools?tool=rumination-timer', section: 'Therapeutic tools › Patterns', isTool: true },
  trigger_tracker: { label: 'Trigger tracker', route: '/tools?tool=trigger-tracker', section: 'Therapeutic tools › Patterns', isTool: true },
  energy_audit: { label: 'Energy audit', route: '/tools?tool=energy-audit', section: 'Therapeutic tools › Patterns', isTool: true },
  boundary_builder: { label: 'Boundary builder', route: '/tools?tool=boundary-builder', section: 'Therapeutic tools › Patterns', isTool: true },
  habit_tracker: { label: 'Habit tracker', route: '/tools?tool=habit-tracker', section: 'Therapeutic tools › Behaviour change', isTool: true },
  crisis_plan: { label: 'Crisis coping plan', route: '/tools?tool=crisis-plan', section: 'Therapeutic tools › Safety planning', isTool: true },
  relapse_prevention: { label: 'Relapse prevention plan', route: '/tools?tool=relapse-prevention', section: 'Therapeutic tools › Safety planning', isTool: true },
  session_prep: { label: 'Session prep', route: '/tools?tool=session-prep', section: 'Therapeutic tools › Safety planning', isTool: true },
  weekly_reflection: { label: 'Weekly reflection', route: '/tools?tool=weekly-reflection', section: 'Therapeutic tools › Safety planning', isTool: true },
  saved_recommendation: { label: 'Saved recommendation', route: '/tools', section: 'Your toolkit', isTool: true },
  worry_time: { label: 'Worry time', route: '/tools?tool=worry-time', section: 'Therapeutic tools › Thinking', isTool: true },
  change_readiness: { label: 'Change readiness', route: '/tools?tool=change-readiness', section: 'Therapeutic tools › Transitions', isTool: true },
  communication_templates: { label: 'Saying the hard thing', route: '/tools?tool=communication-templates', section: 'Therapeutic tools › Relationships', isTool: true },
  social_confidence: { label: 'Social confidence', route: '/tools?tool=social-confidence', section: 'Therapeutic tools › Social', isTool: true },
  focus_block: { label: 'Focus block', route: '/tools?tool=focus-block', section: 'Therapeutic tools › Focus', isTool: true },
  burnout_check: { label: 'Burnout check', route: '/tools?tool=burnout-check', section: 'Therapeutic tools › Burnout', isTool: true },
  safe_place: { label: 'Safe place', route: '/tools?tool=safe-place', section: 'Therapeutic tools › Emotions', isTool: true },
  self_soothing: { label: 'Self-soothing kit', route: '/tools?tool=self-soothing', section: 'Therapeutic tools › Emotions', isTool: true },
  tipp: { label: 'TIPP skill', route: '/tools?tool=tipp', section: 'Therapeutic tools › Emotions', isTool: true },
  boundary_examination: { label: 'Belief examination', route: '/tools?tool=belief-examination', section: 'Therapeutic tools › Thinking', isTool: true },
  // Not therapeutic tool work.
  focus_path: { label: "Today's focus", route: '/', section: 'Home', isTool: false },
};

function titleise(slug: string) {
  return slug.replace(/[_-]+/g, ' ').replace(/^\w/, (c) => c.toUpperCase());
}

export function toolRouteInfo(toolType: string | null | undefined): ToolRouteInfo {
  const key = (toolType || '').toLowerCase();
  return MAP[key] ?? { label: titleise(key || 'Exercise'), route: '/tools', section: 'Therapeutic tools', isTool: true };
}

const MOOD_LABELS: Record<string, string> = {
  better: 'Felt a bit better afterwards',
  same: 'Felt about the same afterwards',
  worse: 'Still felt heavy afterwards',
};

/** A short, human sentence about a saved entry. Never shows ids or raw keys. */
export function toolEntryPreview(toolType: string | null | undefined, data: any): string {
  const d = (data ?? {}) as Record<string, any>;
  const type = (toolType || '').toLowerCase();

  if (typeof d.mood_after === 'string' && MOOD_LABELS[d.mood_after]) return MOOD_LABELS[d.mood_after];

  switch (type) {
    case 'saved_recommendation':
      return typeof d.purpose === 'string' && d.purpose.trim()
        ? d.purpose.trim()
        : typeof d.need === 'string' && d.need.trim()
          ? `Chosen for: ${d.need.trim()}`
          : 'Saved to try later';
    case 'moment_ground_complete':
      return 'Completed the grounding sequence';
    case 'behavioral_activation':
      return d.activity ? `${d.activity}${d.completed ? ' · done' : ''}` : 'Activity logged';
    case 'micro_goals': {
      const goals = Array.isArray(d.goals) ? d.goals : [];
      if (!goals.length) return 'No goals yet';
      const titles = goals.map((g: any) => g?.title).filter(Boolean);
      return titles.length ? titles.slice(0, 3).join(', ') : `${goals.length} goal${goals.length > 1 ? 's' : ''}`;
    }
    default:
      break;
  }

  const text = [d.thought, d.situation, d.title, d.note, d.notes, d.reflection, d.answer]
    .find((v) => typeof v === 'string' && v.trim());
  if (text) return String(text).trim();

  return 'Saved entry';
}
