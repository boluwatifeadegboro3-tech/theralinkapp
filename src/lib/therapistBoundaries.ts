// Shared enums, labels and copy helpers for therapist boundaries & between-session model.
// Kept intentionally UI-agnostic so it can be reused in settings, onboarding,
// public profile, and client-facing panels.

export type BetweenSessionModel =
  | 'pre_session_only'
  | 'reviews_summaries'
  | 'occasional'
  | 'per_client';

export type ReviewCadence =
  | 'before_appointments'
  | 'weekly'
  | 'on_demand'
  | 'never';

export const BETWEEN_SESSION_OPTIONS: {
  value: BetweenSessionModel;
  label: string;
  description: string;
}[] = [
  {
    value: 'pre_session_only',
    label: 'Reflection tool before sessions only',
    description: 'Clients use Theralink for their own reflection. I review only what surfaces in our sessions.',
  },
  {
    value: 'reviews_summaries',
    label: 'I review summaries before appointments',
    description: 'I read the session summary before each appointment. I do not read individual entries.',
  },
  {
    value: 'occasional',
    label: 'I occasionally review entries between sessions',
    description: 'I may check shared entries between sessions, but not in real time.',
  },
  {
    value: 'per_client',
    label: "I'll decide individually for each client",
    description: 'I set a different arrangement with each client based on our work together.',
  },
];

export const REVIEW_CADENCE_OPTIONS: {
  value: ReviewCadence;
  label: string;
  clientCopy: string;
}[] = [
  {
    value: 'before_appointments',
    label: 'Before appointments only',
    clientCopy: 'Your therapist reviews Theralink before your scheduled appointments.',
  },
  {
    value: 'weekly',
    label: 'Weekly',
    clientCopy: 'Your therapist reviews Theralink about once a week.',
  },
  {
    value: 'on_demand',
    label: 'Only when I choose',
    clientCopy: 'Your therapist reviews Theralink at their own discretion, not on a set schedule.',
  },
  {
    value: 'never',
    label: 'Never (clients use it independently)',
    clientCopy: 'Your therapist does not review your Theralink entries. This space is for your own reflection.',
  },
];

export function betweenSessionLabel(model?: BetweenSessionModel | null): string {
  return BETWEEN_SESSION_OPTIONS.find((o) => o.value === model)?.label ?? 'Not set';
}

export function reviewCadenceLabel(cadence?: ReviewCadence | null): string {
  return REVIEW_CADENCE_OPTIONS.find((o) => o.value === cadence)?.label ?? 'Not set';
}

export function reviewCadenceClientCopy(cadence?: ReviewCadence | null): string {
  return (
    REVIEW_CADENCE_OPTIONS.find((o) => o.value === cadence)?.clientCopy ??
    'Your therapist has not yet set how often they review Theralink.'
  );
}

export interface TherapistBoundaries {
  between_session_model?: BetweenSessionModel | null;
  review_cadence?: ReviewCadence | null;
  boundaries_public_note?: string | null;
  boundaries_configured_at?: string | null;
}

export function isBoundariesConfigured(b: TherapistBoundaries | null | undefined): boolean {
  return !!(b?.between_session_model && b?.review_cadence);
}

export const EMERGENCY_COPY =
  'If you need urgent help, please contact your local emergency services or a crisis line right away — do not wait for a response through Theralink.';

export const NOT_REALTIME_COPY =
  'Your therapist does not see entries in real time. Journal entries are reviewed according to their preferences.';
