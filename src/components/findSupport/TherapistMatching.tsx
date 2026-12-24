import { useSay } from '@/i18n/plain';
import { useId, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, ArrowRight, ChevronDown, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { matchTherapists, type MatchingPreferences } from '@/lib/therapistMatching';
import type { DiscoverableTherapist } from './TherapistDiscoveryPanel';

const FALLBACK: Record<keyof MatchingPreferences, string[]> = {
  concern: ['Anxiety', 'Low mood', 'Relationships', 'Trauma', 'Stress', 'Grief'],
  style: ['CBT', 'Person-centred', 'Psychodynamic', 'Mindfulness-based'],
  language: ['English'],
};

/**
 * "Help me choose": folded to one line until opened, then three optional
 * questions answered with tap tiles, then up to three possible fits.
 */
export function TherapistMatching({ therapists, onOpen }: { therapists: DiscoverableTherapist[]; onOpen: (id: string) => void }) {
  const { t } = useTranslation('therapist');
  const say = useSay();
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(0);
  const [prefs, setPrefs] = useState<MatchingPreferences>({ concern: '', style: '', language: '' });
  const id = useId();
  const uniq = (xs: (string | null | undefined)[]) => [...new Set(xs.filter((x): x is string => !!x))].sort().slice(0, 8);
  const questions = [
    { key: 'concern' as const, label: t('matching.concern', 'What would you like support with?'), options: uniq(therapists.flatMap((x) => [...(x.public_focus_areas ?? []), ...(x.therapist_specialties ?? [])])) },
    { key: 'style' as const, label: t('matching.style', 'What approach would you prefer?'), options: uniq(therapists.flatMap((x) => [...(x.public_style_descriptors ?? []), ...(x.therapist_modalities ?? []), x.public_modality])) },
    { key: 'language' as const, label: t('matching.language', 'Which language would you prefer?'), options: uniq(therapists.flatMap((x) => x.public_languages ?? [])) },
  ].map((q) => ({ ...q, options: q.options.length ? q.options : FALLBACK[q.key] }));
  const question = questions[step];
  const matches = matchTherapists(therapists, prefs, say).slice(0, 3);
  const reset = () => { setPrefs({ concern: '', style: '', language: '' }); setStep(0); };

  return (
    <section aria-labelledby={`${id}-title`} className="mt-4 rounded-3xl border border-card-border bg-card p-4">
      <h2 id={`${id}-title`}>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={`${id}-body`}
          onClick={() => setOpen((v) => !v)}
          className="flex w-full items-center gap-3 rounded-2xl text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <span className="min-w-0 flex-1">
            <span className="block font-display text-xl text-foreground">{t('matching.title', 'Help me choose')}</span>
            {!open && <span className="mt-1 block font-sans text-[14px] font-normal leading-5 text-muted-foreground">{t('matching.foldedHint', 'Three quick questions to find a good fit.')}</span>}
          </span>
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-sage-pale text-forest" aria-hidden="true">
            <ChevronDown className={cn('h-5 w-5 transition-transform motion-reduce:transition-none', open && 'rotate-180')} />
          </span>
        </button>
      </h2>
      <div id={`${id}-body`} hidden={!open}>
      {question ? (
        <>
          <div className="mb-4 mt-3 flex gap-1.5" aria-hidden="true">
            {questions.map((_, i) => <span key={i} className={cn('h-1 flex-1 rounded-full', i <= step ? 'bg-forest' : 'bg-muted')} />)}
          </div>
          <p className="sr-only">{t('matching.stepOf', { current: step + 1, total: 3, defaultValue: 'Question {{current}} of {{total}}' })}</p>
          <fieldset>
            <legend className="mb-3 text-[15px] font-medium text-foreground">{question.label}</legend>
            <div className="grid grid-cols-2 gap-2">
              {question.options.map((o) => {
                const on = prefs[question.key] === o;
                return (
                  <button
                    key={o}
                    type="button"
                    aria-pressed={on}
                    onClick={() => setPrefs({ ...prefs, [question.key]: on ? '' : o })}
                    className={cn(
                      'min-h-[48px] rounded-2xl border px-3 py-3 text-left text-[14px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest',
                      on ? 'border-forest bg-forest text-background' : 'border-card-border bg-background text-foreground hover:border-forest/40',
                    )}
                  >{o}</button>
                );
              })}
            </div>
          </fieldset>
          <div className="mt-4 flex items-center justify-between">
            {step > 0
              ? <Button variant="ghost" onClick={() => setStep(step - 1)} className="gap-1.5 px-2 text-muted-foreground"><ArrowLeft className="h-4 w-4" aria-hidden="true" />{t('matching.back', 'Back')}</Button>
              : <Button variant="ghost" onClick={() => setStep(step + 1)} className="px-2 font-semibold text-muted-foreground">{t('matching.skip', 'Skip')}</Button>}
            <Button onClick={() => setStep(step + 1)} className="gap-1.5 rounded-full px-5">
              {step === 2 ? t('matching.see', 'See possible fits') : t('matching.next', 'Next')}<ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </div>
        </>
      ) : (
        <>
          <p className="mt-2 text-[13px] leading-5 text-muted-foreground">{t('matching.note', 'Based only on their public profile. Not a clinical recommendation.')}</p>
          {matches.length ? (
            <ul className="mt-3 divide-y divide-card-border">
              {matches.map(({ therapist, reasons }) => (
                <li key={therapist.id} className="flex items-center justify-between gap-3 py-3">
                  <span className="min-w-0">
                    <span className="block text-[15px] font-medium text-foreground">{therapist.public_display_name || therapist.nickname || t('matching.therapist', 'Therapist')}</span>
                    {reasons[0] && <span className="block truncate text-[13px] text-muted-foreground">{reasons[0]}</span>}
                  </span>
                  <Button variant="outline" size="sm" className="shrink-0 rounded-full" onClick={() => onOpen(therapist.id)}>{t('matching.view', 'View')}</Button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-3 text-[14px] text-foreground">{t('matching.none', 'No close fits yet. Browse everyone below.')}</p>
          )}
          <Button variant="ghost" onClick={reset} className="mt-2 gap-1.5 px-2 text-forest"><RefreshCw className="h-4 w-4" aria-hidden="true" />{t('matching.again', 'Start again')}</Button>
        </>
      )}
      </div>
    </section>
  );
}
