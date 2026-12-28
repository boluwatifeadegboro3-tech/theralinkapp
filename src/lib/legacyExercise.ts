/** Labels already translated by the original exercises. Never translate saved words. */
const LABELS: Record<string, Record<string, string>> = {
  relapse_prevention: {
    triggers: 'tools:relapsePreventionPlan.sections.triggers.title',
    earlyWarningSignals: 'tools:relapsePreventionPlan.sections.earlyWarningSignals.title',
    copingStrategies: 'tools:relapsePreventionPlan.sections.copingStrategies.title',
    supportContacts: 'tools:relapsePreventionPlan.sections.supportContacts.title',
    commitments: 'tools:relapsePreventionPlan.commitmentsLabel',
  },
  session_prep: {
    week_events: 'tools:sessionPrep.weekEventsLabel', how_felt: 'tools:sessionPrep.howFeltLabel',
    bring_to_session: 'tools:sessionPrep.bringToSessionLabel', questions_for_therapist: 'tools:sessionPrep.questionsForTherapistLabel',
  },
  trigger_tracker: { situation: 'tools:triggerTracker.situationLabel', emotion: 'tools:triggerTracker.feelingLabel', intensity: 'tools:triggerTracker.intensity', response: 'tools:triggerTracker.responseLabel' },
  weekly_reflection: { went_well: 'tools:weeklyReflection.wentWellLabel', challenged: 'tools:weeklyReflection.challengedLabel', do_over: 'tools:weeklyReflection.doOverLabel' },
  self_soothing: Object.fromEntries(['sight', 'sound', 'smell', 'taste', 'touch'].map((s) => [s, `dashboard:tools.selfSoothing.${s}`])),
  safe_place: { name: 'dashboard:tools.safePlace.yourPlace', ...Object.fromEntries(['see', 'hear', 'feel', 'smell'].map((s) => [s, `dashboard:tools.safePlace.${s}`])) },
};

/** Read earlier formats without converting them into the new exercise's answers/state. */
export function legacyExerciseRows(data: unknown, toolType: string, label: (key: string) => string, fallback: string): { label: string; text: string }[] {
  if (!data || typeof data !== 'object' || Array.isArray(data)) return [];
  const labels = LABELS[toolType] ?? {};
  const rows: { label: string; text: string }[] = [];
  const visit = (value: unknown, key: string) => {
    if (Array.isArray(value) && value.every((v) => typeof v === 'string')) {
      if (value.some((v) => v.trim())) rows.push({ label: labels[key] ? label(labels[key]) : fallback, text: value.join('\n') });
    } else if (value && typeof value === 'object') {
      Object.entries(value).forEach(([k, v]) => visit(v, k));
    } else if ((typeof value === 'string' && value.trim()) || typeof value === 'number') {
      rows.push({ label: labels[key] ? label(labels[key]) : fallback, text: String(value) });
    }
  };
  Object.entries(data).forEach(([key, value]) => visit(value, key));
  return rows;
}