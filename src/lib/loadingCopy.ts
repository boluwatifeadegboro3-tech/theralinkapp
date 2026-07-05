/**
 * Human loading strings — never show "Loading…".
 * Each key names a surface. Pick one that fits the moment.
 */
export const LOADING_COPY = {
  dashboard: "Preparing today's focus…",
  checkIn: 'Building your check-in…',
  journal: 'Opening your journal…',
  therapist: 'Finding your therapist…',
  session: 'Preparing your session…',
  progress: 'Reading your week…',
  thera: 'Thinking with you…',
  insights: "Understanding what you're carrying…",
  summary: 'Building your session summary…',
  generic: 'One moment…',
} as const;

export type LoadingKey = keyof typeof LOADING_COPY;

export function loadingCopy(key: LoadingKey = 'generic'): string {
  return LOADING_COPY[key];
}
