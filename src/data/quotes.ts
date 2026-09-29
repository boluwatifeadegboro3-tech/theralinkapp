// Personalized quotes catalog organized by category
// Categories map to user's onboarding_goals

import type { TFunction } from 'i18next';

export interface Quote {
  text: string;
}

export type QuoteCategory =
  | 'anxiety'
  | 'low_mood'
  | 'burnout'
  | 'relationships'
  | 'self_worth'
  | 'clarity'
  | 'general';

// Quote text lives in dashboard:dailyQuote.quotes.<category>.<index> — see
// quoteText() below. This just tracks how many quotes exist per category.
const QUOTE_COUNTS: Record<QuoteCategory, number> = {
  anxiety: 8,
  low_mood: 8,
  burnout: 8,
  relationships: 8,
  self_worth: 8,
  clarity: 8,
  general: 8,
};

// Map user's onboarding_goals to quote categories
const GOAL_TO_CATEGORY: Record<string, QuoteCategory> = {
  // From intent reasons
  anxious: 'anxiety',
  overthinking: 'anxiety',
  low_mood: 'low_mood',
  burnout: 'burnout',
  relationships: 'relationships',
  control: 'anxiety',
  not_sure: 'general',
  // From support goals
  calmer: 'anxiety',
  clarity: 'clarity',
  emotions: 'low_mood',
  stable: 'general',
  understand: 'self_worth',
  daily: 'burnout',
};

function quoteText(t: TFunction, category: QuoteCategory, index: number): string {
  return t(`dashboard:dailyQuote.quotes.${category}.${index}`);
}

/**
 * Get a personalized quote based on user's goals
 * Uses date-based rotation for daily variety
 */
export function getPersonalizedQuote(
  t: TFunction,
  userGoals: string[] = [],
  dateOffset: number = 0
): { quote: Quote; category: QuoteCategory } {
  // Determine primary category from user goals
  let category: QuoteCategory = 'general';

  for (const goal of userGoals) {
    const mapped = GOAL_TO_CATEGORY[goal];
    if (mapped) {
      category = mapped;
      break;
    }
  }

  const count = QUOTE_COUNTS[category];

  // Date-based rotation for daily variety
  const today = new Date();
  today.setDate(today.getDate() + dateOffset);
  const dayOfYear = Math.floor(
    (today.getTime() - new Date(today.getFullYear(), 0, 0).getTime()) /
    (1000 * 60 * 60 * 24)
  );

  const index = dayOfYear % count;

  return {
    quote: { text: quoteText(t, category, index) },
    category,
  };
}
