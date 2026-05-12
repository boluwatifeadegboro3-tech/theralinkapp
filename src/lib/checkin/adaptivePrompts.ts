// Adaptive prompt resolver for the check-in heaviness step.
// Tiny registry, easy to tune. Context-aware: time of day, time-to-session,
// days-since-last-checkin, mood trend, and the user's life-experience groups.

import type { LifeExperienceGroup } from '@/lib/lifeExperiences';

export interface AdaptivePromptContext {
  hour: number;
  hoursToNextSession: number | null;
  daysSinceLastCheckIn: number | null;
  moodTrend: 'worsening' | 'improving' | 'flat' | null;
  groups: LifeExperienceGroup[];
}

export interface AdaptivePrompt {
  id: string;
  question: string;
}

/** Step 3 — "what's been heaviest" — chosen by priority of triggers. */
export function resolveHeavinessPrompt(ctx: AdaptivePromptContext): AdaptivePrompt {
  const { hour, hoursToNextSession, daysSinceLastCheckIn, moodTrend, groups } = ctx;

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

  // 5. Category-led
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

  // 6. Default morning / generic
  if (hour < 12) {
    return { id: 'morning', question: 'What might you carry into today?' };
  }
  return { id: 'default', question: "What's been heaviest today?" };
}

/** Step 4 — "what's quietly helped" — same regardless of context, kept simple. */
export const HELPED_PROMPT = "What's quietly helped?";

/** Step 1 — the open question. Identical across contexts on purpose. */
export const OPEN_PROMPT = 'How are you right now?';
