/**
 * Maps `user_tool_entries.tool_type` slugs to a human label and the exact
 * place in the app where that piece of work can be picked back up.
 *
 * Labels are resolved through i18n: most tool types reuse the tool's own
 * translated title from the `tools` namespace, and everything else (moment
 * names, section breadcrumbs, preview sentences) lives under
 * `dashboard.savedWork` in src/i18n/locales/<lang>/dashboard.json.
 */

import i18next, { type TFunction } from 'i18next';
import { getSavedMomentDestination } from '@/lib/momentPractice';
import { TOOL_SECTION } from '@/config/readExercises';
import { libraryExerciseForToolType } from '@/config/exerciseLibrary';
import { translationOf, wantTranslation, isEnglish } from '@/lib/readingTranslation';

/** Saved names that differ from the exercise's Toolkit id. */
const TOOL_ID_ALIAS: Record<string, string> = { leaves_on_stream: 'leaves-stream', reach_out_draft: 'reach-out' };

export type ToolCategory =
  | 'moments' | 'home' | 'toolkit'
  | 'patterns' | 'behaviourChange' | 'emotions' | 'thinking'
  | 'safetyPlanning' | 'transitions' | 'relationships' | 'social'
  | 'focus' | 'burnout';

export interface ToolRouteInfo {
  label: string;
  route: string;
  /** Breadcrumb shown as "From: <section> > <label>". */
  section: string;
  /** false for entries that aren't therapeutic tool work (e.g. focus plans). */
  isTool: boolean;
}

interface ToolRouteEntry {
  /** Key into dashboard:savedWork.items, when there's no matching tools.json entry. */
  itemKey?: string;
  /** Key into the tools.json namespace (its `.title` is used as the label). */
  toolsKey?: string;
  route: string;
  category: ToolCategory;
  isTool: boolean;
}

const MAP: Record<string, ToolRouteEntry> = {
  library_guide_reflection: { itemKey: 'libraryGuideReflection', route: '/library', category: 'toolkit', isTool: true },
  moment_ground: { itemKey: 'momentGround', route: '/moments/ground', category: 'moments', isTool: true },
  moment_ground_complete: { itemKey: 'momentGround', route: '/moments/ground', category: 'moments', isTool: true },
  moment_overwhelmed: { itemKey: 'momentOverwhelmed', route: '/moments/overwhelmed', category: 'moments', isTool: true },
  moment_spiralling: { itemKey: 'momentSpiralling', route: '/moments/anxious', category: 'moments', isTool: true },
  moment_grief: { itemKey: 'momentGrief', route: '/moments/grief', category: 'moments', isTool: true },
  moment_far_away: { itemKey: 'momentFaraway', route: '/moments/faraway', category: 'moments', isTool: true },
  overthinking_reset: { itemKey: 'overthinkingReset', route: '/moments/overthinking', category: 'moments', isTool: true },
  anger_vent: { itemKey: 'momentAngerVent', route: '/moments/anger', category: 'moments', isTool: true },
  grief_letter: { itemKey: 'momentGriefLetter', route: '/moments/grief', category: 'moments', isTool: true },
  spiralling_check: { itemKey: 'momentSpirallingCheck', route: '/moments/anxious', category: 'moments', isTool: true },
  anxious_write: { itemKey: 'momentAnxiousWrite', route: '/moments/anxious', category: 'moments', isTool: true },
  cant_sleep_write: { itemKey: 'momentCantSleepWrite', route: '/moments/cant-sleep', category: 'moments', isTool: true },
  bad_dream_note: { itemKey: 'momentBadDreamWrite', route: '/moments/bad-dream', category: 'moments', isTool: true },
  numb_write: { itemKey: 'momentNumbWrite', route: '/moments/numb', category: 'moments', isTool: true },
  lonely_letter: { itemKey: 'momentLonelyLetter', route: '/moments/lonely', category: 'moments', isTool: true },
  restless_next_step: { itemKey: 'momentRestlessWrite', route: '/moments/restless', category: 'moments', isTool: true },
  custom_moment: { itemKey: 'momentCustomWrite', route: '/moments/custom', category: 'moments', isTool: true },
  ashamed_kind_words: { itemKey: 'momentAshamedWrite', route: '/moments/ashamed', category: 'moments', isTool: true },
  tearful_name_it: { itemKey: 'momentTearfulWrite', route: '/moments/tearful', category: 'moments', isTool: true },
  switch_off_work: { itemKey: 'momentSwitchOffWorkWrite', route: '/moments/switch-off-work', category: 'moments', isTool: true },
  about_to_snap: { itemKey: 'momentAboutToSnapWrite', route: '/moments/about-to-snap', category: 'moments', isTool: true },
  waiting_for_news: { itemKey: 'momentWaitingForNewsWrite', route: '/moments/waiting-for-news', category: 'moments', isTool: true },
  dreading_one_step: { itemKey: 'momentDreadingWrite', route: '/moments/dreading', category: 'moments', isTool: true },
  worst_best_likely: { itemKey: 'momentWorstBestLikelyWrite', route: '/moments/worst-best-likely', category: 'moments', isTool: true },
  no_reply: { itemKey: 'momentNoReplyWrite', route: '/moments/no-reply', category: 'moments', isTool: true },
  ex_unsent_message: { itemKey: 'momentMessageMyExWrite', route: '/moments/message-my-ex', category: 'moments', isTool: true },
  ex_whole_picture: { itemKey: 'momentThinkingAboutThemWrite', route: '/moments/thinking-about-them', category: 'moments', isTool: true },
  guilty_repair: { itemKey: 'momentGuiltyWrite', route: '/moments/guilty', category: 'moments', isTool: true },
  self_doubt_reframe: { itemKey: 'momentSelfDoubtWrite', route: '/moments/self-doubt', category: 'moments', isTool: true },
  behavioral_activation: { toolsKey: 'behavioralActivation', route: '/tools?tool=behaviour-log', category: 'patterns', isTool: true },
  micro_goals: { toolsKey: 'microTaskGoals', route: '/tools?tool=micro-goals', category: 'behaviourChange', isTool: true },
  urge_surfing: { toolsKey: 'urgeSurfingTimer', route: '/tools?tool=urge-surfing', category: 'emotions', isTool: true },
  thought_challenge: { toolsKey: 'thoughtChallenger', route: '/tools?tool=thought-challenge', category: 'thinking', isTool: true },
  worry_tree: { toolsKey: 'worryTree', route: '/tools?tool=worry-tree', category: 'thinking', isTool: true },
  exposure_ladder: { toolsKey: 'exposureLadder', route: '/tools?tool=exposure-ladder', category: 'thinking', isTool: true },
  rumination_timer: { toolsKey: 'ruminationTimer', route: '/tools?tool=mood-rumination-switch', category: 'patterns', isTool: true },
  trigger_tracker: { toolsKey: 'triggerTracker', route: '/tools?tool=trigger-tracker', category: 'patterns', isTool: true },
  energy_audit: { toolsKey: 'energyAudit', route: '/tools?tool=energy-audit', category: 'patterns', isTool: true },
  boundary_builder: { toolsKey: 'boundaryBuilder', route: '/tools?tool=boundary-builder', category: 'patterns', isTool: true },
  habit_tracker: { toolsKey: 'habitTracker', route: '/tools?tool=habit-tracker', category: 'behaviourChange', isTool: true },
  crisis_plan: { toolsKey: 'crisisCopingPlan', route: '/tools?tool=crisis-plan', category: 'safetyPlanning', isTool: true },
  relapse_prevention: { toolsKey: 'relapsePreventionPlan', route: '/tools?tool=relapse-prevention', category: 'safetyPlanning', isTool: true },
  session_prep: { toolsKey: 'sessionPrep', route: '/tools?tool=session-prep', category: 'safetyPlanning', isTool: true },
  weekly_reflection: { toolsKey: 'weeklyReflection', route: '/tools?tool=weekly-reflection', category: 'safetyPlanning', isTool: true },
  saved_recommendation: { itemKey: 'savedRecommendation', route: '/tools', category: 'toolkit', isTool: true },
  worry_time: { toolsKey: 'worryTimeScheduler', route: '/tools?tool=worry-time', category: 'thinking', isTool: true },
  change_readiness: { toolsKey: 'changeReadiness', route: '/tools?tool=change-readiness', category: 'transitions', isTool: true },
  communication_templates: { toolsKey: 'communicationTemplates', route: '/tools?tool=communication-templates', category: 'relationships', isTool: true },
  social_confidence: { toolsKey: 'socialConfidence', route: '/tools?tool=social-confidence', category: 'social', isTool: true },
  focus_block: { toolsKey: 'focusBlock', route: '/tools?tool=focus-block', category: 'focus', isTool: true },
  burnout_check: { toolsKey: 'burnoutDiagnostic', route: '/tools?tool=burnout-check', category: 'burnout', isTool: true },
  safe_place: { itemKey: 'safePlace', route: '/tools?tool=safe-place', category: 'emotions', isTool: true },
  self_soothing: { itemKey: 'selfSoothing', route: '/tools?tool=self-soothing', category: 'emotions', isTool: true },
  tipp: { toolsKey: 'tippSkillTool', route: '/tools?tool=tipp', category: 'emotions', isTool: true },
  boundary_examination: { itemKey: 'beliefExamination', route: '/tools?tool=belief-examination', category: 'thinking', isTool: true },
  // The keys below are aliases for tool_type strings that tool components
  // actually write, which drifted from the keys above (worry_time,
  // self_soothing, tipp, communication_templates, crisis_plan). Fixing the
  // lookup side rather than the write side avoids orphaning any rows
  // already saved under the original tool_type.
  worry_scheduler: { toolsKey: 'worryTimeScheduler', route: '/tools?tool=worry-time', category: 'thinking', isTool: true },
  self_soothing_kit: { itemKey: 'selfSoothing', route: '/tools?tool=self-soothing', category: 'emotions', isTool: true },
  tipp_skill: { toolsKey: 'tippSkillTool', route: '/tools?tool=tipp', category: 'emotions', isTool: true },
  communication_template_favorite: { toolsKey: 'communicationTemplates', route: '/tools?tool=communication-templates', category: 'relationships', isTool: true },
  crisis_coping_plan: { toolsKey: 'crisisCopingPlan', route: '/tools?tool=crisis-plan', category: 'safetyPlanning', isTool: true },
  inner_critic_translator: { toolsKey: 'innerCriticTranslator', route: '/tools?tool=belief-examination', category: 'thinking', isTool: true },
  belief_examination: { itemKey: 'beliefExamination', route: '/tools?tool=belief-examination', category: 'thinking', isTool: true },
  opposite_action: { itemKey: 'oppositeAction', route: '/tools?tool=opposite-action', category: 'emotions', isTool: true },
  values_compass: { itemKey: 'valuesCompass', route: '/tools?tool=values-compass', category: 'behaviourChange', isTool: true },
  joy_menu: { itemKey: 'joyMenu', route: '/tools?tool=joy-menu', category: 'burnout', isTool: true },
  leaves_on_stream: { itemKey: 'leavesOnStream', route: '/tools?tool=leaves-stream', category: 'thinking', isTool: true },
  butterfly_tap: { itemKey: 'exercise', route: '/tools?tool=butterfly-tap', category: 'emotions', isTool: true },
  park_the_worry: { itemKey: 'exercise', route: '/tools?tool=park-the-worry', category: 'thinking', isTool: true },
  one_small_win: { itemKey: 'exercise', route: '/tools?tool=one-small-win', category: 'behaviourChange', isTool: true },
  reach_out_draft: { itemKey: 'exercise', route: '/tools?tool=reach-out', category: 'relationships', isTool: true },
  reach_out: { itemKey: 'exercise', route: '/tools?tool=reach-out', category: 'relationships', isTool: true },
  test_a_worry: { itemKey: 'exercise', route: '/tools?tool=test-a-worry', category: 'thinking', isTool: true },
  comparison_check: { itemKey: 'exercise', route: '/tools?tool=comparison-check', category: 'thinking', isTool: true },
  kind_to_yourself: { itemKey: 'exercise', route: '/tools?tool=kind-to-yourself', category: 'emotions', isTool: true },
  under_the_anger: { itemKey: 'exercise', route: '/tools?tool=under-the-anger', category: 'emotions', isTool: true },
  solve_one_problem: { itemKey: 'exercise', route: '/tools?tool=solve-one-problem', category: 'behaviourChange', isTool: true },
  three_good_things: { itemKey: 'exercise', route: '/tools?tool=three-good-things', category: 'behaviourChange', isTool: true },
  letter_someone_you_miss: { itemKey: 'exercise', route: '/tools?tool=letter-someone-you-miss', category: 'emotions', isTool: true },
  ask_for_what_you_need: { itemKey: 'exercise', route: '/tools?tool=ask-for-what-you-need', category: 'relationships', isTool: true },
  needs_you_missed: { itemKey: 'exercise', route: '/tools?tool=needs-you-missed', category: 'emotions', isTool: true },
  ride_out_a_compulsion: { itemKey: 'exercise', route: '/tools?tool=ride-out-a-compulsion', category: 'thinking', isTool: true },
  panic_record: { itemKey: 'exercise', route: '/tools?tool=panic-record', category: 'thinking', isTool: true },
  health_worry_check: { itemKey: 'exercise', route: '/tools?tool=health-worry-check', category: 'thinking', isTool: true },
  after_social_event: { itemKey: 'exercise', route: '/tools?tool=after-social-event', category: 'thinking', isTool: true },
  performance_prep: { itemKey: 'exercise', route: '/tools?tool=performance-prep', category: 'thinking', isTool: true },
  sensory_profile: { itemKey: 'exercise', route: '/tools?tool=sensory-profile', category: 'behaviourChange', isTool: true },
  rejection_check: { itemKey: 'exercise', route: '/tools?tool=rejection-check', category: 'thinking', isTool: true },
  adjustments_plan: { itemKey: 'exercise', route: '/tools?tool=adjustments-plan', category: 'behaviourChange', isTool: true },
  looking_back: { itemKey: 'exercise', route: '/tools?tool=looking-back', category: 'thinking', isTool: true },
  adhd_day_setup: { itemKey: 'exercise', route: '/tools?tool=adhd-day-setup', category: 'behaviourChange', isTool: true },
  energy_and_masking: { itemKey: 'exercise', route: '/tools?tool=energy-and-masking', category: 'behaviourChange', isTool: true },
  drinking_check: { itemKey: 'exercise', route: '/tools?tool=drinking-check', category: 'behaviourChange', isTool: true },
  relapse_plan: { itemKey: 'exercise', route: '/tools?tool=relapse-plan', category: 'behaviourChange', isTool: true },
  gambling_barriers: { itemKey: 'exercise', route: '/tools?tool=gambling-barriers', category: 'behaviourChange', isTool: true },
  screen_reset: { itemKey: 'exercise', route: '/tools?tool=screen-reset', category: 'behaviourChange', isTool: true },
  loved_one_uses: { itemKey: 'exercise', route: '/tools?tool=loved-one-uses', category: 'relationships', isTool: true },
  ed_support_plan: { itemKey: 'exercise', route: '/tools?tool=ed-support-plan', category: 'behaviourChange', isTool: true },
  regular_eating: { itemKey: 'exercise', route: '/tools?tool=regular-eating', category: 'behaviourChange', isTool: true },
  new_food_steps: { itemKey: 'exercise', route: '/tools?tool=new-food-steps', category: 'behaviourChange', isTool: true },
  body_checking: { itemKey: 'exercise', route: '/tools?tool=body-checking', category: 'thinking', isTool: true },
  identity_reflection: { itemKey: 'exercise', route: '/tools?tool=identity-reflection', category: 'thinking', isTool: true },
  coming_out_plan: { itemKey: 'exercise', route: '/tools?tool=coming-out-plan', category: 'relationships', isTool: true },
  faith_values: { itemKey: 'exercise', route: '/tools?tool=faith-values', category: 'thinking', isTool: true },
  between_cultures: { itemKey: 'exercise', route: '/tools?tool=between-cultures', category: 'relationships', isTool: true },
  after_racism: { itemKey: 'exercise', route: '/tools?tool=after-racism', category: 'relationships', isTool: true },
  pacing_plan: { itemKey: 'exercise', route: '/tools?tool=pacing-plan', category: 'behaviourChange', isTool: true },
  living_with_illness: { itemKey: 'exercise', route: '/tools?tool=living-with-illness', category: 'thinking', isTool: true },
  cycle_mood_diary: { itemKey: 'exercise', route: '/tools?tool=cycle-mood-diary', category: 'behaviourChange', isTool: true },
  early_warning_signs: { itemKey: 'exercise', route: '/tools?tool=early-warning-signs', category: 'behaviourChange', isTool: true },
  urge_plan: { itemKey: 'exercise', route: '/tools?tool=urge-plan', category: 'behaviourChange', isTool: true },
  ask_someone: { itemKey: 'exercise', route: '/tools?tool=ask-someone', category: 'relationships', isTool: true },
  after_betrayal: { itemKey: 'exercise', route: '/tools?tool=after-betrayal', category: 'relationships', isTool: true },
  contact_decision: { itemKey: 'exercise', route: '/tools?tool=contact-decision', category: 'relationships', isTool: true },
  co_parenting_message: { itemKey: 'exercise', route: '/tools?tool=co-parenting-message', category: 'relationships', isTool: true },
  repair_with_child: { itemKey: 'exercise', route: '/tools?tool=repair-with-child', category: 'relationships', isTool: true },
  new_parent_check: { itemKey: 'exercise', route: '/tools?tool=new-parent-check', category: 'emotions', isTool: true },
  carer_load: { itemKey: 'exercise', route: '/tools?tool=carer-load', category: 'behaviourChange', isTool: true },
  know_your_window: { itemKey: 'exercise', route: '/tools?tool=know-your-window', category: 'emotions', isTool: true },
  coming_back_to_now: { itemKey: 'exercise', route: '/tools?tool=coming-back-to-now', category: 'emotions', isTool: true },
  prepare_for_appointment: { itemKey: 'exercise', route: '/tools?tool=prepare-for-appointment', category: 'behaviourChange', isTool: true },
  carrying_what_happened: { itemKey: 'exercise', route: '/tools?tool=carrying-what-happened', category: 'thinking', isTool: true },
  fertility_care_plan: { itemKey: 'exercise', route: '/tools?tool=fertility-care-plan', category: 'emotions', isTool: true },
  before_goodbye: { itemKey: 'exercise', route: '/tools?tool=before-goodbye', category: 'emotions', isTool: true },
  grief_and_life: { itemKey: 'exercise', route: '/tools?tool=grief-and-life', category: 'emotions', isTool: true },
  after_job_loss: { itemKey: 'exercise', route: '/tools?tool=after-job-loss', category: 'behaviourChange', isTool: true },
  sleep_change: { itemKey: 'exercise', route: '/tools?tool=sleep-diary', category: 'behaviourChange', isTool: false },
  practice_plan: { itemKey: 'exercise', route: '/toolkit?view=skills', category: 'toolkit', isTool: false },
  // Not therapeutic tool work.
  focus_path: { itemKey: 'focusPath', route: '/', category: 'home', isTool: false },
};

function titleise(slug: string) {
  return slug.replace(/[_-]+/g, ' ').replace(/^\w/, (c) => c.toUpperCase());
}

function sectionLabel(t: TFunction, category: ToolCategory): string {
  if (category === 'moments') return t('dashboard:savedWork.sections.moments');
  if (category === 'home') return t('dashboard:savedWork.sections.home');
  if (category === 'toolkit') return t('dashboard:savedWork.sections.toolkit');
  return `${t('dashboard:savedWork.categoryPrefix')} › ${t(`dashboard:savedWork.categories.${category}`)}`;
}

export function toolRouteInfo(t: TFunction, toolType: string | null | undefined): ToolRouteInfo {
  const key = (toolType || '').toLowerCase();
  const entry = MAP[key];
  if (!entry) {
    const moment = getSavedMomentDestination(key);
    if (moment) return { label: t(`moments:labels.${moment.id}`, { defaultValue: titleise(moment.id) }), route: moment.route, section: sectionLabel(t, 'moments'), isTool: true };
    // An exercise from the written library: its title, translated like the Library.
    const lib = libraryExerciseForToolType(key);
    if (lib) {
      const language = i18next.language ?? 'en';
      if (!isEnglish(language)) wantTranslation(language, lib.title);
      return { label: isEnglish(language) ? lib.title : translationOf(language, lib.title) ?? lib.title, route: `/tools?tool=${lib.id}`, section: sectionLabel(t, 'emotions'), isTool: true };
    }
    // A Toolkit exercise saved under its own name: show its translated title.
    const toolId = TOOL_ID_ALIAS[key] ?? key.replace(/_/g, '-');
    const section = TOOL_SECTION[toolId];
    return {
      label: !key ? t('dashboard:savedWork.items.exercise') : section ? t(`tools:allToolsHub.sections.${section}.tools.${toolId}.title`, { defaultValue: titleise(key) }) : titleise(key),
      route: key ? `/tools?tool=${key.replace(/_/g, '-')}` : '/tools',
      section: sectionLabel(t, 'patterns'),
      isTool: true,
    };
  }
  // Plain "Exercise" entries show the exercise's own translated name.
  const toolId = entry.itemKey === 'exercise' ? /[?&]tool=([a-z0-9-]+)/.exec(entry.route)?.[1] : undefined;
  const label = entry.toolsKey
    ? t(`tools:${entry.toolsKey}.title`)
    : toolId && TOOL_SECTION[toolId]
      ? t(`tools:allToolsHub.sections.${TOOL_SECTION[toolId]}.tools.${toolId}.title`, { defaultValue: titleise(toolId) })
      : t(`dashboard:savedWork.items.${entry.itemKey}`);
  return { label, route: entry.route, section: sectionLabel(t, entry.category), isTool: entry.isTool };
}

/** True for writing done inside a Moment; everything else is a practice. */
export function toolEntryIsMoment(toolType: string | null | undefined): boolean {
  const entry = MAP[(toolType || '').toLowerCase()];
  return entry ? entry.category === 'moments' : (toolType || '').toLowerCase().startsWith('moment_');
}

/** A short, human sentence about a saved entry. Never shows ids or raw keys. */
export function toolEntryPreview(t: TFunction, toolType: string | null | undefined, data: any): string {
  const d = (data ?? {}) as Record<string, any>;
  const type = (toolType || '').toLowerCase();

  if (d.mood_after === 'better') return t('dashboard:savedWork.preview.moodBetter');
  if (d.mood_after === 'same') return t('dashboard:savedWork.preview.moodSame');
  if (d.mood_after === 'worse') return t('dashboard:savedWork.preview.moodWorse');

  switch (type) {
    case 'saved_recommendation':
      return typeof d.purpose === 'string' && d.purpose.trim()
        ? d.purpose.trim()
        : typeof d.need === 'string' && d.need.trim()
          ? t('dashboard:savedWork.preview.chosenFor', { need: d.need.trim() })
          : t('dashboard:savedWork.preview.savedToTryLater');
    case 'moment_ground_complete':
      return typeof d.next_action === 'string' && d.next_action.trim()
        ? d.next_action.trim()
        : t('dashboard:savedWork.preview.completedGrounding');
    case 'behavioral_activation':
      return d.activity ? `${d.activity}${d.completed ? ' · done' : ''}` : t('dashboard:savedWork.preview.activityLogged');
    case 'micro_goals': {
      if (d.answers) return t('dashboard:savedWork.preview.savedEntry');
      const goals = Array.isArray(d.goals) ? d.goals : [];
      if (!goals.length) return t('dashboard:savedWork.preview.noGoalsYet');
      const titles = goals.map((g: any) => g?.title).filter(Boolean);
      return titles.length
        ? titles.slice(0, 3).join(', ')
        : t(goals.length === 1 ? 'dashboard:savedWork.preview.goalCountOne' : 'dashboard:savedWork.preview.goalCountOther', { count: goals.length });
    }
    case 'burnout_check':
      return typeof d.primary_type === 'string' && d.primary_type.trim()
        ? t('dashboard:savedWork.preview.burnoutType', { type: d.primary_type.trim() })
        : t('dashboard:savedWork.preview.savedEntry');
    default:
      break;
  }

  const text = [d.thought, d.worry, d.topic, d.situation, d.fear_description, d.automatic_thought, d.title, d.note, d.notes, d.reflection, d.answer, d.reply, d.step, d.permission, d.learned, d.done, d.decision, d.middle, d.kindness, d.parked, d.control, d.ask, d.where, d.sensation, d.truth, d.feeling, d.doubt, d.kinder_view, d.next_step, d.kind_words, d.about, d.one_step, d.choice]
    .find((v) => typeof v === 'string' && v.trim());
  if (text) return String(text).trim();

  return t('dashboard:savedWork.preview.savedEntry');
}

/** The exact screen a saved entry reopens: specific guide/tool plus the entry itself. */
export function toolEntryRoute(baseRoute: string, toolType: string | null | undefined, data: any, entryId: string): string {
  const d = (data ?? {}) as Record<string, any>;
  let route = baseRoute;
  if ((toolType || '').toLowerCase() === 'library_guide_reflection' && typeof d.guide_id === 'string' && /^[a-z0-9-]+$/i.test(d.guide_id)) {
    route = `/library?guide=${encodeURIComponent(d.guide_id)}`;
  }
  // The timer was replaced, and its entries do not fit the exercise that took its place.
  if ((toolType || '').toLowerCase() === 'rumination_timer') return route;
  return `${route}${route.includes('?') ? '&' : '?'}entryId=${encodeURIComponent(entryId)}`;
}
