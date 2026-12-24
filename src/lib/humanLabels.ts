import { inEnglish, type Say } from '@/i18n/plain';
const SPECIFIC_LABELS: Record<string, string> = {
  calm_my_body: 'Reduce physical symptoms of stress and feel calmer',
  calm_body: 'Calm the body and reduce stress symptoms',
  make_sense: 'Make sense of thoughts and emotions',
  be_heard: 'Feel heard and understood',
  self_worth: 'Build self-worth and self-compassion',
  evening_ritual: 'Evening reflection routine',
  in_person: 'In person',
  online: 'Online',
  both: 'Online and in person',
  not_started: 'Not started',
  in_progress: 'In progress',
  minimal: 'Minimal',
  mild: 'Mild',
  moderate: 'Moderate',
  moderately_severe: 'Moderately severe',
  severe: 'Severe',
};

export function humanizeValue(value: unknown, say: Say = inEnglish): string {
  if (value == null) return '';
  const raw = String(value).trim();
  if (!raw) return '';
  const key = raw.toLowerCase();
  if (SPECIFIC_LABELS[key]) return say(SPECIFIC_LABELS[key]);
  const spaced = raw
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return say(spaced.replace(/\b\w/g, (c) => c.toUpperCase()));
}

export function humanizeList(values: unknown): string[] {
  if (!Array.isArray(values)) return [];
  return values.map((value) => humanizeValue(value)).filter(Boolean);
}

export function humanizeInline(values: unknown, fallback = 'Not recorded'): string {
  const list = humanizeList(values);
  return list.length ? list.join(', ') : fallback;
}