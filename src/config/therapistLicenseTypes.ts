// Comprehensive list of mental-health professional credentials.
// Region headers are non-selectable section labels (prefixed with ".").
// Stored values in DB are the display strings themselves (license_type is free text).

export interface LicenseOption {
  value: string;
  isHeader?: boolean;
}

export const LICENSE_OPTIONS: LicenseOption[] = [
  { value: '. United States.', isHeader: true },
  { value: 'LMFT - Licensed Marriage and Family Therapist' },
  { value: 'LCSW - Licensed Clinical Social Worker' },
  { value: 'LPC - Licensed Professional Counselor' },
  { value: 'LPCC - Licensed Professional Clinical Counselor' },
  { value: 'LMHC - Licensed Mental Health Counselor' },
  { value: 'LCPC - Licensed Clinical Professional Counselor' },
  { value: 'LMSW - Licensed Master Social Worker' },
  { value: 'LCAT - Licensed Creative Arts Therapist' },
  { value: 'LCDC - Licensed Chemical Dependency Counselor' },
  { value: 'PhD - Doctor of Philosophy in Psychology' },
  { value: 'PsyD - Doctor of Psychology' },
  { value: 'EdD - Doctor of Education (Counseling Psychology)' },
  { value: 'MD - Psychiatrist (Medical Doctor)' },
  { value: 'DO - Psychiatrist (Doctor of Osteopathic Medicine)' },
  { value: 'PMHNP - Psychiatric Mental Health Nurse Practitioner' },
  { value: 'BCBA - Board Certified Behavior Analyst' },

  { value: '. United Kingdom & Ireland.', isHeader: true },
  { value: 'BACP Registered / Accredited Counsellor or Psychotherapist' },
  { value: 'UKCP Registered Psychotherapist' },
  { value: 'BABCP Accredited CBT Therapist' },
  { value: 'HCPC Registered Practitioner Psychologist' },
  { value: 'BPS Chartered Psychologist' },
  { value: 'NCPS Accredited Counsellor' },
  { value: 'ACP Registered Child Psychotherapist' },
  { value: 'IACP Accredited Counsellor / Psychotherapist (Ireland)' },

  { value: '. Canada.', isHeader: true },
  { value: 'RP - Registered Psychotherapist (Canada)' },
  { value: 'RSW - Registered Social Worker (Canada)' },
  { value: 'RCC - Registered Clinical Counsellor (Canada)' },
  { value: 'CCC - Canadian Certified Counsellor' },
  { value: 'R.Psych - Registered Psychologist (Canada)' },

  { value: '. Australia & New Zealand.', isHeader: true },
  { value: 'AHPRA Registered Psychologist' },
  { value: 'PACFA Registered Counsellor / Psychotherapist' },
  { value: 'ACA Registered Counsellor' },
  { value: 'NZAC Member Counsellor (New Zealand)' },

  { value: '. Europe & International.', isHeader: true },
  { value: 'EuroPsy Registered Psychologist' },
  { value: 'Registered Psychotherapist (EU national body)' },
  { value: 'Registered Clinical Psychologist (other)' },

  { value: '. Allied & Adjacent.', isHeader: true },
  { value: 'Art Therapist (registered)' },
  { value: 'Music Therapist (registered)' },
  { value: 'Drama Therapist (registered)' },
  { value: 'Occupational Therapist - Mental Health (registered)' },
  { value: 'Pastoral Counselor (certified)' },
  { value: 'ICF Accredited Coach (PCC / MCC) - non-clinical' },
  { value: 'Registered / licensed outside the listed regions (specify regulator)' },
  { value: 'Other (please specify in bio)' },
];

// Convenience: just the selectable values (no headers).
export const LICENSE_TYPES: string[] = LICENSE_OPTIONS
  .filter((o) => !o.isHeader)
  .map((o) => o.value);
