import { LIBRARY_GUIDES } from '@/config/libraryGuides';

// Everything outside tracks/skills a therapist can prescribe. The slug is
// stored in therapist_assignments.suggestion_target so assignmentRoute can
// open the exact screen.
export const ASSIGNABLE_MOMENTS = [
  { id: 'anxious', label: 'Feeling anxious' },
  { id: 'panicky', label: 'Panic reset' },
  { id: 'racing-heart', label: 'Racing heart' },
  { id: 'overwhelmed', label: 'Overwhelmed' },
  { id: 'overthinking', label: 'Overthinking' },
  { id: 'spiralling', label: 'Spiralling' },
  { id: 'ground', label: 'Grounding' },
  { id: 'faraway', label: 'Feeling far away' },
  { id: 'anger', label: 'Anger cool-down' },
  { id: 'grief', label: 'Grief' },
  { id: 'cant-sleep', label: "Can't sleep" },
  { id: 'numb', label: 'Feeling numb' },
  { id: 'low', label: 'Feeling low' },
  { id: 'lonely', label: 'Feeling lonely' },
  { id: 'restless', label: 'Restless' },
  { id: 'self-doubt', label: 'Self-doubt' },
  { id: 'sensory-overload', label: 'Sensory overload' },
] as const;

export const ASSIGNABLE_ASSESSMENTS = [
  { id: 'phq9', label: 'PHQ-9 (low mood)' },
  { id: 'gad7', label: 'GAD-7 (anxiety)' },
  { id: 'who5', label: 'WHO-5 (wellbeing)' },
  { id: 'dass21', label: 'DASS-21 (depression, anxiety, stress)' },
  { id: 'core10', label: 'CORE-10 (distress)' },
  { id: 'ors', label: 'ORS (outcome rating)' },
  { id: 'srs', label: 'SRS (session rating)' },
] as const;

export const ASSIGNABLE_GUIDES = LIBRARY_GUIDES.map((g) => ({ id: g.id, label: g.title }));

export function assignableOptions(type: string): { id: string; label: string }[] {
  if (type === 'moment') return [...ASSIGNABLE_MOMENTS];
  if (type === 'assessment') return [...ASSIGNABLE_ASSESSMENTS];
  if (type === 'library_guide') return ASSIGNABLE_GUIDES;
  return [];
}
