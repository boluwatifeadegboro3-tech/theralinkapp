export const COPING_PLAN_FIELDS = [
  { key: 'warning_signs', label: 'Early warning signs', hint: 'Thoughts, feelings or situations that tell you things are getting harder.' },
  { key: 'coping_steps', label: 'Things that help me', hint: 'Small steps to try on your own, in order.' },
  { key: 'calming_places', label: 'Places and activities that calm me', hint: 'Where you can go or what you can do to feel steadier.' },
  { key: 'people_to_contact', label: 'People I can reach out to', hint: 'Names and how to contact them.' },
  { key: 'reasons_to_keep_going', label: 'What matters to me', hint: 'Reasons and people that keep you going.' },
  { key: 'professional_contacts', label: 'Professional support', hint: 'Your therapist, GP or local services, and how to reach them.' },
] as const;

export type CopingPlanKey = (typeof COPING_PLAN_FIELDS)[number]['key'];
export type CopingPlanValues = Record<CopingPlanKey, string>;

export const emptyCopingPlan = (): CopingPlanValues =>
  Object.fromEntries(COPING_PLAN_FIELDS.map((f) => [f.key, ''])) as CopingPlanValues;

export const hasAnyCopingContent = (v: Partial<Record<CopingPlanKey, string | null>>) =>
  COPING_PLAN_FIELDS.some((f) => (v[f.key] ?? '').trim().length > 0);
