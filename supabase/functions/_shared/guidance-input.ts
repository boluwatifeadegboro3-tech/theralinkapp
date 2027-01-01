import { z } from 'npm:zod@^4.6.7';
const language = z.string().max(40).optional();
export const checkInInput = z.object({
  turns: z.array(z.object({ question: z.string().max(1000), answer: z.string().max(10000) })).max(40).optional(),
  finish: z.boolean().optional(), stream: z.boolean().optional(), language, timezone: z.string().max(100).optional(),
  time_band: z.enum(['morning', 'afternoon', 'evening', 'late_night']).optional(),
}).passthrough();
export const focusInput = z.object({
  timezone: z.string().max(100).optional(),
  custom_text: z.string().max(20000).optional(), force: z.boolean().optional(), language,
  local_hour: z.number().min(0).max(23).optional(), not_safe_now: z.boolean().optional(),
  life_experiences: z.array(z.string().max(300)).max(40).optional(),
  custom_focus_areas: z.array(z.string().max(300)).max(40).optional(),
}).passthrough();
export const nextStepsInput = z.object({
  steps: z.array(z.object({ id: z.string().max(100) }).passthrough()).max(100),
  signals: z.object({ openingText: z.string().max(400000).optional(), oneSentence: z.string().max(400000).optional() }).passthrough().optional(),
  concerns: z.array(z.object({ label: z.string().max(300) }).passthrough()).max(40).optional(),
  language,
}).passthrough();
