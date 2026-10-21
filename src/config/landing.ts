// Landing page configuration — tunable constants for social proof, FAQ, and footer.

export const EARLY_ACCESS_DISPLAY_COUNT = 25;

export interface TherapistQuote {
  quote: string;
  author: string;
  credential: string;
  isPlaceholder?: boolean;
}

export const therapistQuotes: TherapistQuote[] = [
  {
    quote:
      "The between sessions gap is the hardest part of my practice. Anything that helps clients self-regulate without me being on call is gold.",
    author: "Early tester",
    credential: "Integrative therapist · UK",
    isPlaceholder: true,
  },
  {
    quote:
      "I love that this isn't trying to replace therapy. it's giving clients a structured place to land between sessions.",
    author: "Early tester",
    credential: "CBT therapist · UK",
    isPlaceholder: true,
  },
  {
    quote:
      "Walking into a session with even a little context about the week makes a real difference.",
    author: "Early tester",
    credential: "Counselling psychologist · UK",
    isPlaceholder: true,
  },
];

export const socialLinks = {
  // Leave empty string to hide an icon entirely (no dead links shipped).
  linkedin: "",
  x: "",
};

export interface FAQItem {
  questionKey: string;
  answerKey: string;
}

// Keys map to src/i18n/locales/en/landing.json -> faq.q1..q6
// This set is entirely therapist-oriented (inviting clients, billing,
// cancellation) — see clientFaqItems below for the client-facing landing
// page, which used to incorrectly render these same questions.
export const faqItems: FAQItem[] = [
  { questionKey: "faq.q1.question", answerKey: "faq.q1.answer" },
  { questionKey: "faq.q2.question", answerKey: "faq.q2.answer" },
  { questionKey: "faq.q3.question", answerKey: "faq.q3.answer" },
  { questionKey: "faq.q4.question", answerKey: "faq.q4.answer" },
  { questionKey: "faq.q5.question", answerKey: "faq.q5.answer" },
  { questionKey: "faq.q6.question", answerKey: "faq.q6.answer" },
];

// Keys map to src/i18n/locales/en/landing.json -> faq.client.q1..q6
export const clientFaqItems: FAQItem[] = [
  { questionKey: "faq.client.q1.question", answerKey: "faq.client.q1.answer" },
  { questionKey: "faq.client.q2.question", answerKey: "faq.client.q2.answer" },
  { questionKey: "faq.client.q3.question", answerKey: "faq.client.q3.answer" },
  { questionKey: "faq.client.q4.question", answerKey: "faq.client.q4.answer" },
  { questionKey: "faq.client.q5.question", answerKey: "faq.client.q5.answer" },
  { questionKey: "faq.client.q6.question", answerKey: "faq.client.q6.answer" },
];
