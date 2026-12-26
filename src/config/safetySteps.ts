/**
 * The words of the therapist's safety steps. A clinician approves these before
 * they are switched on, so any change here needs their approval again. There is
 * no score and no low, medium or high, on purpose: they do not predict who is
 * safe (NICE NG225, NHS England "Staying safe from suicide").
 */
export interface SafetyChoice { id: string; label: string }

export const TOLD_CHOICES: SafetyChoice[] = [
  { id: 'thoughts', label: 'Thoughts of ending their life' },
  { id: 'plan', label: 'A plan' },
  { id: 'hurting', label: 'Hurting themselves' },
  { id: 'recent', label: 'Having hurt themselves recently' },
  { id: 'none', label: 'None of these' },
];

export const HARDER_CHOICES: SafetyChoice[] = [
  { id: 'alone', label: 'Being alone' },
  { id: 'sleep', label: 'Poor sleep' },
  { id: 'loss', label: 'A loss or an anniversary' },
  { id: 'relationship', label: 'Trouble in a relationship' },
  { id: 'money', label: 'Money, work or housing' },
  { id: 'pain', label: 'Pain or illness' },
  { id: 'substances', label: 'Alcohol or drugs' },
  { id: 'before', label: 'Having hurt themselves before' },
];

export const HELPS_CHOICES: SafetyChoice[] = [
  { id: 'person', label: 'Someone they trust' },
  { id: 'family', label: 'Children, family or pets' },
  { id: 'faith', label: 'Faith or beliefs' },
  { id: 'activity', label: 'Something that settles them' },
  { id: 'home', label: 'A safer home' },
  { id: 'coming', label: 'Coming to sessions' },
];

export const DANGER_STEPS = [
  { id: 'stay', label: 'Stay with them, or on the call', hint: 'Do not leave them alone if you can help it.' },
  { id: 'place', label: 'Find out where they are', hint: 'Ask for the address early in case the call ends.' },
  { id: 'person', label: 'Contact their emergency person', hint: 'Tell them only what they need to keep {{name}} safe.' },
  { id: 'supervisor', label: 'Tell your supervisor', hint: 'As soon as {{name}} is safe.' },
] as const;

export const SAFEGUARDING_STEPS = [
  { id: 'supervisor', label: 'Tell your supervisor', hint: 'Today, if you can.' },
  { id: 'tell', label: 'Decide whether to tell {{name}} first', hint: 'Usually yes, unless it could put someone at more risk.' },
  { id: 'service', label: 'Contact the protection service', hint: 'Child protection for a child, adult social care for an adult.' },
] as const;

export type SafeguardingWho = 'child' | 'client' | 'adult';

/** Services checked on 26 December 2026; every other country opens the directory. */
export const CHILD_PROTECTION: Record<string, { name: string; phone: string; url: string }> = {
  GB: { name: 'NSPCC', phone: '0808 800 5000', url: 'https://www.nspcc.org.uk/keeping-children-safe/reporting-abuse/' },
  US: { name: 'Childhelp', phone: '1-800-422-4453', url: 'https://www.childhelphotline.org/' },
};
export const CHILD_HELPLINE_DIRECTORY = 'https://childhelplineinternational.org/helplines/';
