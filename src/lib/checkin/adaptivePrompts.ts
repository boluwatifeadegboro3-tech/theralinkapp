// Adaptive prompt resolver for the check in heaviness step.
// Tiny registry, easy to tune. Context-aware: time of day, time-to-session,
// days-since-last-checkin, mood trend, the user's life-experience groups,
// and specific selected experiences.

import type { LifeExperienceGroup } from '@/lib/lifeExperiences';

export interface AdaptivePromptContext {
  hour: number;
  hoursToNextSession: number | null;
  daysSinceLastCheckIn: number | null;
  moodTrend: 'worsening' | 'improving' | 'flat' | null;
  groups: LifeExperienceGroup[];
  experienceKeys?: string[];
}

export interface AdaptivePrompt {
  id: string;
  question: string;
}

// Experience-keyed prompts. First match wins; ordered by specificity.
const EXPERIENCE_PROMPTS: Record<string, string> = {
  // loss_and_change
  grief: "What's been coming up about them today?",
  pregnancy_loss: "What's it been like in your body today?",
  parent_ageing_or_dying: "How is the worry about them sitting today?",
  friend_who_passed: 'Has anything reminded you of them today?',
  a_diagnosis: "What's been hardest to hold about the diagnosis today?",
  // relationships
  friendship_ending: 'Is the friendship still on your mind today?',
  breakup_or_divorce: "Is there something from the relationship still sitting with you?",
  newly_single: 'How has being on your own felt today?',
  unsure_about_partner: "What's the question about them today?",
  family_conflict: 'Has family been heavy today?',
  caring_for_someone: 'Did you get a moment for yourself today?',
  // daily_life_and_self
  stress_wont_switch_off: "What's the stress been about today?",
  sleep_stopped_working: 'How has sleep been?',
  feeling_stuck_or_numb: 'What does the stuck feeling want you to notice?',
  burnout: 'Where did the exhaustion show up today?',
  anger: 'What set off the anger today, if anything?',
  // identity_and_meaning
  imposter_syndrome: 'When did the not-enough feeling visit today?',
  body_image: "How has being in your body felt today?",
  faith_shift: "What's the question about faith sitting with you?",
  coming_to_terms: "What part of the past has been closer today?",
  lost_about_direction: "What would feel like a small step forward?",
  // work_and_money
  toxic_workplace: 'What part of work was heaviest?',
  job_loss_or_change: 'How is the uncertainty sitting today?',
  money_stress: 'What money worry has been loudest?',
  trapped_in_work: "What part of work is feeling stuck today?",
  // trauma_and_past
  childhood_still_affects: 'Did anything bring the past closer today?',
  specific_event_unhealed: 'How close did that event feel today?',
  repeating_patterns: 'Did a pattern show up again today?',
  never_told_anyone: "What's the thing you're not saying today?",
  // parenthood
  new_baby: 'How are you, underneath the caring?',
  losing_touch_with_teenager: 'How was it between you and them today?',
  parenting_through_healing: 'What did parenting ask of you today?',
  // big_life_moments
  move_country_or_city: 'How is the new place sitting today?',
  new_chapter_unready: 'What part of the change is loudest right now?',
  annual_anniversary: 'Has the date been close today?',
};

/** Step 3 — "what's been heaviest" — chosen by priority of triggers. */
export function resolveHeavinessPrompt(ctx: AdaptivePromptContext): AdaptivePrompt {
  const { hour, hoursToNextSession, daysSinceLastCheckIn, moodTrend, groups, experienceKeys } = ctx;

  // 1. Imminent session — focus toward it
  if (hoursToNextSession !== null && hoursToNextSession >= 0 && hoursToNextSession <= 6) {
    return {
      id: 'pre_session_focus',
      question: 'What do you want to bring into your next session?',
    };
  }

  // 2. Late night — sleep / spinning thoughts
  if (hour >= 22 || hour < 5) {
    return { id: 'late_night', question: "What's keeping you up?" };
  }

  // 3. Long absence — open re-entry
  if (daysSinceLastCheckIn !== null && daysSinceLastCheckIn >= 7) {
    return { id: 'long_absence', question: "What's been going on lately?" };
  }

  // 4. Worsening trend — soft check
  if (moodTrend === 'worsening') {
    return { id: 'worsening', question: "It's been heavier lately. What's been weighing on you most?" };
  }

  // 5. Specific experience-keyed prompts (first match)
  if (experienceKeys && experienceKeys.length > 0) {
    for (const key of experienceKeys) {
      const q = EXPERIENCE_PROMPTS[key];
      if (q) return { id: `exp_${key}`, question: q };
    }
  }

  // 6. Group-level fallbacks
  if (groups.includes('loss_and_change')) {
    return { id: 'loss', question: 'Has anything reminded you of them today?' };
  }
  if (groups.includes('parenthood')) {
    return { id: 'parent', question: 'Did you get a moment for yourself today?' };
  }
  if (groups.includes('trauma_and_past')) {
    return { id: 'trauma', question: 'Did anything bring the past closer today?' };
  }
  if (groups.includes('relationships')) {
    return { id: 'relationships', question: 'Who has been on your mind?' };
  }
  if (groups.includes('work_and_money')) {
    return { id: 'work', question: 'What part of work or money has been heaviest?' };
  }
  if (groups.includes('identity_and_meaning')) {
    return { id: 'identity', question: "What's the question underneath today?" };
  }
  if (groups.includes('big_life_moments')) {
    return { id: 'big_moment', question: 'What part of this chapter is asking for attention?' };
  }

  // 7. Default morning / generic
  if (hour < 12) {
    return { id: 'morning', question: 'What might you carry into today?' };
  }
  return { id: 'default', question: "What's been heaviest today?" };
}

/** Step 4 — "what's quietly helped" — same regardless of context, kept simple. */
export const HELPED_PROMPT = "What's quietly helped?";

/** Step 1 — the open question. Identical across contexts on purpose. */
export const OPEN_PROMPT = 'How are you right now?';
