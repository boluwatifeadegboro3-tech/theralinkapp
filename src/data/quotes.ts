// Personalized quotes database organized by category
// Categories map to user's onboarding_goals

export interface Quote {
  text: string;
  author: string;
}

export type QuoteCategory = 
  | 'anxiety' 
  | 'low_mood' 
  | 'burnout' 
  | 'relationships' 
  | 'self_worth' 
  | 'clarity' 
  | 'general';

export const QUOTES: Record<QuoteCategory, Quote[]> = {
  anxiety: [
    { text: "Anxiety is the dizziness of freedom.", author: "Søren Kierkegaard" },
    { text: "You don't have to control your thoughts. You just have to stop letting them control you.", author: "Dan Millman" },
    { text: "Nothing diminishes anxiety faster than action.", author: "Walter Anderson" },
    { text: "Worry is like a rocking chair: it gives you something to do but never gets you anywhere.", author: "Erma Bombeck" },
    { text: "The greatest weapon against stress is our ability to choose one thought over another.", author: "William James" },
    { text: "You are not your anxiety. You are the awareness noticing the anxiety.", author: "Unknown" },
    { text: "Breathe. It's just a bad day, not a bad life.", author: "Unknown" },
    { text: "This feeling will pass. The fear is real but the danger is not.", author: "Unknown" },
  ],
  low_mood: [
    { text: "Even the darkest night will end and the sun will rise.", author: "Victor Hugo" },
    { text: "Stars can't shine without darkness.", author: "D.H. Sidebottom" },
    { text: "The only way out is through.", author: "Robert Frost" },
    { text: "You are allowed to be both a masterpiece and a work in progress.", author: "Sophia Bush" },
    { text: "There is hope, even when your brain tells you there isn't.", author: "John Green" },
    { text: "Sometimes the bravest thing you can do is just keep going.", author: "Unknown" },
    { text: "Healing is not linear. Every small step matters.", author: "Unknown" },
    { text: "You've survived 100% of your worst days. You're doing better than you think.", author: "Unknown" },
  ],
  burnout: [
    { text: "Rest is not idleness... it is sometimes necessary to keep going.", author: "John Lubbock" },
    { text: "You can't pour from an empty cup. Take care of yourself first.", author: "Unknown" },
    { text: "Almost everything will work again if you unplug it for a few minutes, including you.", author: "Anne Lamott" },
    { text: "It's okay to take a break. You are not a machine.", author: "Unknown" },
    { text: "Self-care is not selfish. You cannot serve from an empty vessel.", author: "Eleanor Brown" },
    { text: "Burnout is nature's way of telling you that you've been going through the motions.", author: "Oprah Winfrey" },
    { text: "The time to relax is when you don't have time for it.", author: "Sydney J. Harris" },
    { text: "Your worth is not measured by your productivity.", author: "Unknown" },
  ],
  relationships: [
    { text: "The greatest thing you'll ever learn is just to love and be loved in return.", author: "Eden Ahbez" },
    { text: "We are most alive when we're in love.", author: "John Updike" },
    { text: "The quality of your life is the quality of your relationships.", author: "Tony Robbins" },
    { text: "Connection is why we're here; it gives purpose and meaning to our lives.", author: "Brené Brown" },
    { text: "People don't always need advice. Sometimes they just need a hand to hold.", author: "Unknown" },
    { text: "Healthy boundaries are not walls. They are gates.", author: "Unknown" },
    { text: "The best relationships are the ones where you can be yourself.", author: "Unknown" },
    { text: "Not all storms come to disrupt your life, some come to clear your path.", author: "Unknown" },
  ],
  self_worth: [
    { text: "You are enough just as you are.", author: "Meghan Markle" },
    { text: "What lies behind us and what lies before us are tiny matters compared to what lies within us.", author: "Ralph Waldo Emerson" },
    { text: "You yourself, as much as anybody in the entire universe, deserve your love and affection.", author: "Buddha" },
    { text: "To be yourself in a world that is constantly trying to make you something else is the greatest accomplishment.", author: "Ralph Waldo Emerson" },
    { text: "You are not a drop in the ocean. You are the entire ocean in a drop.", author: "Rumi" },
    { text: "Owning our story and loving ourselves through that process is the bravest thing we'll ever do.", author: "Brené Brown" },
    { text: "Your value doesn't decrease based on someone's inability to see your worth.", author: "Unknown" },
    { text: "You don't have to be perfect to be worthy of love and belonging.", author: "Unknown" },
  ],
  clarity: [
    { text: "The mind is everything. What you think you become.", author: "Buddha" },
    { text: "Clarity comes from engagement, not thought.", author: "Marie Forleo" },
    { text: "In the middle of difficulty lies opportunity.", author: "Albert Einstein" },
    { text: "The clearer you are, the faster you'll get there.", author: "Unknown" },
    { text: "Sometimes you have to let go to see clearly.", author: "Unknown" },
    { text: "Understanding is the first step to acceptance.", author: "J.K. Rowling" },
    { text: "When you can't control what's happening, control how you respond.", author: "Unknown" },
    { text: "The answers you seek never come when the mind is busy.", author: "Unknown" },
  ],
  general: [
    { text: "Every day is a new beginning. Take a deep breath and start again.", author: "Unknown" },
    { text: "Be gentle with yourself. You're doing the best you can.", author: "Unknown" },
    { text: "Progress, not perfection.", author: "Unknown" },
    { text: "Small steps every day lead to big changes.", author: "Unknown" },
    { text: "You are braver than you believe, stronger than you seem, and smarter than you think.", author: "A.A. Milne" },
    { text: "The journey of a thousand miles begins with a single step.", author: "Lao Tzu" },
    { text: "It does not matter how slowly you go as long as you do not stop.", author: "Confucius" },
    { text: "Your present circumstances don't determine where you can go; they merely determine where you start.", author: "Nido Qubein" },
  ],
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

/**
 * Get a personalized quote based on user's goals
 * Uses date-based rotation for daily variety
 */
export function getPersonalizedQuote(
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
  
  const quotes = QUOTES[category];
  
  // Date-based rotation for daily variety
  const today = new Date();
  today.setDate(today.getDate() + dateOffset);
  const dayOfYear = Math.floor(
    (today.getTime() - new Date(today.getFullYear(), 0, 0).getTime()) / 
    (1000 * 60 * 60 * 24)
  );
  
  const index = dayOfYear % quotes.length;
  
  return {
    quote: quotes[index],
    category,
  };
}

/**
 * Get a random quote from a specific category
 */
export function getQuoteByCategory(category: QuoteCategory): Quote {
  const quotes = QUOTES[category];
  const index = Math.floor(Math.random() * quotes.length);
  return quotes[index];
}

/**
 * Get all quotes for a category
 */
export function getAllQuotesForCategory(category: QuoteCategory): Quote[] {
  return QUOTES[category];
}
