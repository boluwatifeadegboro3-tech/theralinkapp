import { BrandLoader } from '@/components/BrandLoader';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Check, X } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { format } from '@/lib/dateFormat';
import { focusAreaLabel, isKnownExperienceId } from '@/lib/lifeExperiences';
import { humanizeValue } from '@/lib/humanLabels';

interface Preview {
  request_id: string;
  status: string;
  created_at: string;
  expires_at: string | null;
  message: string | null;
  display_name: string | null;
  pronouns: string | null;
  support_goals: string[] | null;
  custom_goals: string[] | null;
  onboarding_goals: string[] | null;
  session_format: string | null;
  typical_availability: string | null;
  support_preference: string | null;
  age_range?: string | null;
  country?: string | null;
  intake_presenting_concerns?: string | null;
  intake_client_age?: number | null;
  intake_relevant_history?: string | null;
  intake_current_medications?: string | null;
  intake_safety_considerations?: string | null;
  intake_goals_for_therapy?: string | null;
  intake_submitted_at?: string | null;
}

interface Props {
  requestId: string | null;
  onOpenChange: (open: boolean) => void;
  onAccept: () => void;
  onDecline: () => void;
  busy?: boolean;
}

function Field({ label, value }: { label: string; value: string | null | undefined }) {
  return (
    <div className="space-y-0.5">
      <p className="text-[11px] uppercase tracking-wider text-muted-foreground">{label}</p>
      <p className={`text-sm whitespace-pre-wrap break-words [overflow-wrap:anywhere] ${value ? 'text-foreground' : 'text-muted-foreground italic'}`}>{value || 'Not answered'}</p>
    </div>
  );
}

/**
 * Read-only preview of what a person chose to share when asking to connect.
 * Includes sensitive intake answers; visible only to the reviewing therapist.
 */
export function ClientRequestPreviewDialog({ requestId, onOpenChange, onAccept, onDecline, busy }: Props) {
  const { t } = useTranslation('therapist');
  const [data, setData] = useState<Preview | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!requestId) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- clears stale preview data when requestId becomes null (external prop signal), not render-computable
      setData(null);
      return;
    }
    let cancelled = false;
    setLoading(true);
    (async () => {
      try {
        const { data: rows } = await supabase.rpc('get_client_request_preview' as never, { _request_id: requestId } as never);
        if (cancelled) return;
        setData(((rows as any[]) || [])[0] ?? null);
      } catch (e) {
        if (!cancelled) console.error('Failed to load client request preview:', e);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [requestId]);

  const goals = [
    ...(data?.support_goals || []),
    ...(data?.custom_goals || []),
    ...(data?.onboarding_goals || []),
  ].filter(Boolean).filter((goal, index, list) => list.indexOf(goal) === index);

  return (
    <Dialog open={!!requestId} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md max-h-[90dvh] flex flex-col gap-0 overflow-hidden p-0 sm:p-0" aria-describedby={!loading && data ? 'request-preview-privacy' : undefined}>
        <DialogHeader className="shrink-0 p-4 pr-12 sm:p-6 sm:pr-12 border-b border-border">
          <DialogTitle>{data?.display_name || t('clientRequestPreviewDialog.defaultTitle')}</DialogTitle>
        </DialogHeader>

        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-4 sm:p-6">
        {loading ? (
          <div className="py-10 flex justify-center">
            <BrandLoader className="h-5 w-5 text-muted-foreground" />
          </div>
        ) : !data ? (
          <p className="text-sm text-muted-foreground py-4">{t('clientRequestPreviewDialog.unavailable')}</p>
        ) : (
          <div className="space-y-4">
            <p id="request-preview-privacy" className="text-xs text-muted-foreground">
              {t('clientRequestPreviewDialog.onlySharedNote')}
            </p>
            <section aria-labelledby="request-about-heading" className="space-y-4">
            <h3 id="request-about-heading" className="text-base font-semibold">About them</h3>
            <Field label={t('clientRequestPreviewDialog.nameLabel', 'Name')} value={data.display_name} />
            <Field label={t('clientRequestPreviewDialog.ageRangeLabel', 'Age range')} value={data.age_range} />
            <Field label={t('clientRequestPreviewDialog.countryLabel', 'Country')} value={data.country} />
            <Field label={t('clientRequestPreviewDialog.pronounsLabel')} value={data.pronouns} />
            {goals.length > 0 && (
              <div className="space-y-1">
                <p className="text-[11px] uppercase tracking-wider text-muted-foreground">{t('clientRequestPreviewDialog.lookingForSupport')}</p>
                <div className="flex flex-wrap gap-1.5">
                  {goals.map((g) => (
                    <span key={g} className="text-xs px-2 py-0.5 rounded-full bg-primary/10 text-primary">{isKnownExperienceId(g) ? focusAreaLabel(t, g) : humanizeValue(g)}</span>
                  ))}
                </div>
              </div>
            )}
            <Field label={t('clientRequestPreviewDialog.sessionFormatLabel')} value={humanizeValue(data.session_format)} />
            <Field label={t('clientRequestPreviewDialog.typicalAvailabilityLabel')} value={humanizeValue(data.typical_availability)} />
            <Field label={t('clientRequestPreviewDialog.supportPreferenceLabel')} value={humanizeValue(data.support_preference)} />
            {data.message && (
              <div className="space-y-0.5">
                <p className="text-[11px] uppercase tracking-wider text-muted-foreground">{t('clientRequestPreviewDialog.theirNote')}</p>
                <blockquote className="text-sm italic text-foreground/80 whitespace-pre-wrap break-words [overflow-wrap:anywhere]">“{data.message}”</blockquote>
              </div>
            )}

            </section>
            <section aria-labelledby="request-intake-heading" className="border-t border-border pt-4 space-y-4">
              <h3 id="request-intake-heading" className="text-base font-semibold">Intake form</h3>
              {!data.intake_submitted_at ? (
                <p className="text-sm text-muted-foreground">{t('clientDetail.intakeForm.notSubmitted')}</p>
              ) : (
                <>
                  <p className="text-[11px] text-muted-foreground">
                    {t('clientDetail.intakeForm.submittedOn', { date: format(new Date(data.intake_submitted_at), 'MMM d, yyyy') })}
                  </p>
                  {([
                    ['age', data.intake_client_age != null ? String(data.intake_client_age) : null],
                    ['presentingConcerns', data.intake_presenting_concerns],
                    ['relevantHistory', data.intake_relevant_history],
                    ['medications', data.intake_current_medications],
                    ['safety', data.intake_safety_considerations],
                    ['goals', data.intake_goals_for_therapy],
                  ] as const).map(([key, value]) =>
                      <div key={key} className={key === 'safety' ? 'border-l-4 border-warning bg-warning/5 pl-3 py-2' : undefined}>
                        <p className="text-[11px] uppercase tracking-wider text-muted-foreground">{t(`clientDetail.intakeForm.fields.${key}`, key === 'age' ? 'Age' : undefined)}</p>
                        {value ? <p className="text-sm text-foreground whitespace-pre-wrap break-words [overflow-wrap:anywhere]">{value}</p>
                          : <p className="text-sm italic text-muted-foreground">{t('clientDetail.intakeForm.notAnswered', 'Not answered')}</p>}
                      </div>
                  )}
                </>
              )}
            </section>
          </div>
        )}
        </div>
        {!loading && data && (
          <footer className="sticky bottom-0 shrink-0 border-t border-border bg-card px-4 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))] sm:px-6">
            {data.status === 'pending' && !data.intake_submitted_at && <p id="request-intake-required" className="mb-2 text-xs text-muted-foreground">Accept is unavailable until an intake form is attached.</p>}
            {data.status === 'pending' ? (
              <div className="flex gap-2 justify-end pt-2">
                <Button variant="outline" size="sm" onClick={onDecline} disabled={busy}>
                  <X className="h-4 w-4 mr-1" /> {t('clientRequestPreviewDialog.decline')}
                </Button>
                <Button size="sm" onClick={onAccept} disabled={busy || !data.intake_submitted_at} aria-describedby={!data.intake_submitted_at ? 'request-intake-required' : undefined}>
                  <Check className="h-4 w-4 mr-1" /> {t('clientRequestPreviewDialog.accept')}
                </Button>
              </div>
            ) : (
              <p className="text-sm text-muted-foreground capitalize">{t('clientRequestPreviewDialog.statusLabel', { status: data.status })}</p>
            )}
          </footer>
        )}
      </DialogContent>
    </Dialog>
  );
}
