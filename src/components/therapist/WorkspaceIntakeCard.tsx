import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ChevronDown } from 'lucide-react';
import { format } from '@/lib/dateFormat';
import { supabase } from '@/integrations/supabase/client';
import { LoadFailed } from '@/components/common/LoadFailed';
import { useLoadAttempt } from '@/hooks/useLoadAttempt';

interface IntakeForm {
  presenting_concerns: string | null;
  client_age?: number | null;
  relevant_history: string | null;
  current_medications: string | null;
  safety_considerations: string | null;
  goals_for_therapy: string | null;
  submitted_at: string;
}

/**
 * The client's intake answers, folded by default. Therapists read it once
 * at the start and come back to it now and then, so it stays out of the way.
 */
export function WorkspaceIntakeCard({ clientUserId, clientName }: { clientUserId: string; clientName?: string }) {
  const { t } = useTranslation('therapist');
  const [intake, setIntake] = useState<IntakeForm | null>(null);
  const [loaded, setLoaded] = useState(false);
  const { failed, setFailed, attempt, retry } = useLoadAttempt();

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const { data, error } = await (supabase as any)
        .from('client_intake_forms')
        .select('presenting_concerns, relevant_history, current_medications, safety_considerations, goals_for_therapy, submitted_at, client_age')
        .eq('client_user_id', clientUserId)
        .order('submitted_at', { ascending: false })
        .limit(1)
        .maybeSingle();
      if (cancelled) return;
      setFailed(!!error);
      setIntake((data as IntakeForm | null) ?? null);
      setLoaded(true);
    })();
    return () => { cancelled = true; };
  }, [clientUserId, attempt, setFailed]);

  if (!loaded) return null;
  // A failed read must not say they never filled it in.
  if (failed) return <LoadFailed onRetry={retry} />;
  const fields: { label: string; value: string | null | undefined }[] = intake ? [
    { label: t('clientDetail.intakeForm.age', 'Age'), value: intake.client_age != null ? String(intake.client_age) : null },
    { label: t('clientDetail.intakeForm.fields.presentingConcerns'), value: intake.presenting_concerns },
    { label: t('clientDetail.intakeForm.fields.goals'), value: intake.goals_for_therapy },
    { label: t('clientDetail.intakeForm.fields.relevantHistory'), value: intake.relevant_history },
    { label: t('clientDetail.intakeForm.fields.medications'), value: intake.current_medications },
    { label: t('clientDetail.intakeForm.fields.safety'), value: intake.safety_considerations },
  ] : [];

  return (
    <details className="group rounded-[20px] border border-card-border bg-card">
      <summary className="flex min-h-[56px] cursor-pointer list-none items-center justify-between gap-3 px-5 [&::-webkit-details-marker]:hidden">
        <span className="min-w-0">
          <span className="block text-[14.5px] font-semibold text-foreground">{t('workspace.intake.title', 'About {{name}}', { name: clientName || t('clientDetail.clientFallback') })}</span>
          <span className="block text-[12.5px] text-muted-foreground">
            {intake ? t('clientDetail.intakeForm.submittedOn', { date: format(new Date(intake.submitted_at), 'd MMM yyyy') }) : t('workspace.intake.none', 'No intake form yet')}
          </span>
        </span>
        <ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180" aria-hidden="true" />
      </summary>
      <div className="px-5 pb-5">
        {!intake ? (
          <p className="text-[14px] text-muted-foreground">{t('clientDetail.intakeForm.notSubmitted')}</p>
        ) : (
          <dl className="space-y-4">
            {fields.map((f) => (
              <div key={f.label}>
                <dt className="text-[11.5px] font-semibold uppercase tracking-[0.1em] text-muted-foreground">{f.label}</dt>
                <dd className={`mt-1 text-[14.5px] leading-relaxed ${f.value?.trim() ? 'text-foreground' : 'italic text-muted-foreground'}`}>
                  {f.value?.trim() || t('workspace.intake.notAnswered', 'Not answered')}
                </dd>
              </div>
            ))}
          </dl>
        )}
      </div>
    </details>
  );
}
