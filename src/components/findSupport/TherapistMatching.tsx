import { useId, useState } from 'react';
import { Button } from '@/components/ui/button';
import { matchTherapists, type MatchingPreferences } from '@/lib/therapistMatching';
import type { DiscoverableTherapist } from './TherapistDiscoveryPanel';
import { ArrowRight, ArrowLeft, RefreshCw } from 'lucide-react';
export function TherapistMatching({ therapists, onOpen }: { therapists: DiscoverableTherapist[]; onOpen: (id: string) => void }) {
  const [step, setStep] = useState(0);
  const [prefs, setPrefs] = useState<MatchingPreferences>({ concern: '', style: '', language: '' });
  const id = useId();
  const questions = [
    { key: 'concern' as const, label: 'What would you like support with?', options: [...new Set(therapists.flatMap(t => [...(t.public_focus_areas ?? []), ...(t.therapist_specialties ?? [])]))].filter(Boolean).sort() },
    { key: 'style' as const, label: 'What approach would you prefer?', options: [...new Set(therapists.flatMap(t => [...(t.public_style_descriptors ?? []), ...(t.therapist_modalities ?? []), ...(t.public_modality ? [t.public_modality] : [])]))].filter(Boolean).sort() },
    { key: 'language' as const, label: 'Which language would you prefer?', options: [...new Set(therapists.flatMap(t => t.public_languages ?? []))].filter(Boolean).sort() },
  ];
  const question = questions[step];
  const matches = matchTherapists(therapists, prefs).slice(0, 3);
  return <section className="mb-8 space-y-4 border-y border-border py-6" aria-labelledby={`${id}-title`}><h2 id={`${id}-title`} className="font-display text-2xl">Find support that fits you</h2>
    {question ? <><p className="text-xs text-muted-foreground">Question {step + 1} of 3 · Optional</p><label className="block font-medium" htmlFor={`${id}-question`}>{question.label}</label><select id={`${id}-question`} className="w-full max-w-lg rounded-md border border-border bg-card px-3 py-3 text-foreground" value={prefs[question.key]} onChange={e => setPrefs({ ...prefs, [question.key]: e.target.value })}><option value="">No preference</option>{question.options.map(o => <option key={o}>{o}</option>)}</select><div className="flex gap-2">{step > 0 && <Button variant="ghost" onClick={() => setStep(step - 1)}><ArrowLeft className="mr-2 h-4 w-4" />Back</Button>}<Button onClick={() => setStep(step + 1)}>{step === 2 ? 'See possible fits' : 'Next'}<ArrowRight className="ml-2 h-4 w-4" /></Button></div></> : <><p className="text-sm leading-6 text-muted-foreground">Possible fits based only on their published profile and your preferences, not a clinical recommendation. Confirm suitability, location and fees with the therapist.</p>{matches.length ? <ul className="divide-y divide-border">{matches.map(({ therapist, reasons }) => <li key={therapist.id} className="space-y-2 py-4"><p className="font-medium">{therapist.public_display_name || therapist.nickname || 'Therapist'}</p><ul className="space-y-1 text-sm text-muted-foreground">{reasons.map(reason => <li key={reason}>{reason}</li>)}</ul><Button variant="outline" onClick={() => onOpen(therapist.id)}>View profile<ArrowRight className="ml-2 h-4 w-4" /></Button></li>)}</ul> : <p className="text-sm">No specific matches for these preferences. You can still browse all therapists below.</p>}<Button variant="ghost" onClick={() => { setPrefs({ concern: '', style: '', language: '' }); setStep(0); }}><RefreshCw className="mr-2 h-4 w-4" />Change preferences</Button></>}
  </section>;
}