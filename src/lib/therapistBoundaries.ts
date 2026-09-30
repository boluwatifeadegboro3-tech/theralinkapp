// Shared enums and copy helpers for therapist boundaries & between-session model.
// Kept intentionally UI-agnostic so it can be reused in settings, onboarding,
// public profile, and client-facing panels. Labels/descriptions live under
// therapist:boundariesCard.betweenSession / .reviewCadence in every locale —
// call resolveBetweenSessionOptions(t) / resolveReviewCadenceOptions(t) to
// get the fully-translated option list.

import type { TFunction } from 'i18next';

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

const BETWEEN_SESSION_KEYS: { value: BetweenSessionModel; key: string }[] = [
  { value: 'pre_session_only', key: 'reflectionOnly' },
  { value: 'reviews_summaries', key: 'reviewsSummaries' },
  { value: 'occasional', key: 'occasional' },
  { value: 'per_client', key: 'perClient' },
];

const REVIEW_CADENCE_KEYS: { value: ReviewCadence; key: string }[] = [
  { value: 'before_appointments', key: 'beforeAppointments' },
  { value: 'weekly', key: 'weekly' },
  { value: 'on_demand', key: 'onDemand' },
  { value: 'never', key: 'never' },
];

export function resolveBetweenSessionOptions(t: TFunction): { value: BetweenSessionModel; label: string; description: string }[] {
  return BETWEEN_SESSION_KEYS.map(({ value, key }) => ({
    value,
    label: t(`therapist:boundariesCard.betweenSession.${key}.label`),
    description: t(`therapist:boundariesCard.betweenSession.${key}.description`),
  }));
}

export function resolveReviewCadenceOptions(t: TFunction): { value: ReviewCadence; label: string; clientCopy: string }[] {
  return REVIEW_CADENCE_KEYS.map(({ value, key }) => ({
    value,
    label: t(`therapist:boundariesCard.reviewCadence.${key}.label`),
    clientCopy: t(`therapist:boundariesCard.reviewCadence.${key}.clientCopy`),
  }));
}

export interface TherapistBoundaries {
  between_session_model?: BetweenSessionModel | null;
  review_cadence?: ReviewCadence | null;
  boundaries_public_note?: string | null;
  boundaries_configured_at?: string | null;
}
