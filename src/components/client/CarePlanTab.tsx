import { LoadFailed } from '@/components/common/LoadFailed';
import { useEffect, useState, type ReactNode } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ChevronDown, ChevronRight, FileText, Lock, Receipt, ShieldCheck, Star, Check } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { format } from '@/lib/dateFormat';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { COPING_PLAN_FIELDS } from '@/components/coping/copingPlanFields';
import { SharedTreatmentPlanCard } from './SharedTreatmentPlanCard';
import { CopingPlanCard } from '@/components/coping/CopingPlanCard';
import { SafetyPlan } from '@/components/coping/SafetyPlan';
import { hasPlan, toPlanValues } from '@/components/coping/safetyPlan';
import { DiscardChangesDialog } from '@/components/common/UnsavedChangesDialog';
import { useSafetySteps } from '@/hooks/useSafetySteps';
import { useSay } from '@/i18n/plain';
import { ShareEarlierEntriesCard } from './ShareEarlierEntriesCard';
import { BillingReceiptsCard } from './BillingReceiptsCard';
import { RateTherapistCard } from './RateTherapistCard';

type Panel = 'treatment' | 'coping' | 'privacy' | 'receipts' | 'rate' | null;

interface CarePlanTabProps {
  connectionId: string;
  therapistUserId: string;
  therapistName: string;
  connectedAt: string | null;
  /** Shown between the plan and the More fold (e.g. finished work). */
  afterPlan?: ReactNode;
  /** Shown at the end of the More fold (e.g. Disconnect). */
  moreFooter?: ReactNode;
}

function Row({ icon, title, detail, onClick, disabled }: { icon: ReactNode; title: string; detail: string; onClick?: () => void; disabled?: boolean }) {
  return (
    <li>
      <button
        type="button"
        onClick={onClick}
        disabled={disabled}
        className="flex min-h-[60px] w-full items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-muted/50 disabled:cursor-default disabled:hover:bg-transparent"
      >
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary" aria-hidden="true">{icon}</span>
        <span className="min-w-0 flex-1">
          <span className="block text-[15px] font-semibold text-foreground">{title}</span>
          <span className="block truncate text-[13px] text-muted-foreground">{detail}</span>
        </span>
        {!disabled && <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />}
      </button>
    </li>
  );
}

function Group({ id, label, children }: { id: string; label: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className="space-y-2">
      <h2 id={id} className="px-1 font-sans text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">{label}</h2>
      <ul className="divide-y divide-border overflow-hidden rounded-2xl border border-border/70 bg-card">{children}</ul>
    </section>
  );
}

/** Care plan tab: plan, privacy and payments as tappable rows. The intake form is filled in once, when asking to connect. */
export function CarePlanTab({ connectionId, therapistUserId, therapistName, connectedAt, afterPlan, moreFooter }: CarePlanTabProps) {
  const { t } = useTranslation('common');
  const navigate = useNavigate();
  const { user } = useAuth();
  const say = useSay();
  const safetyOn = useSafetySteps();
  const [searchParams] = useSearchParams();
  // Get help opens the plan directly.
  const [panel, setPanel] = useState<Panel>(searchParams.get('plan') === 'safety' ? 'coping' : null);
  const [typing, setTyping] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const closePanel = () => { setPanel(null); setTyping(false); setLeaving(false); setAttempt((n) => n + 1); };
  const [intakeAt, setIntakeAt] = useState<string | null | undefined>(undefined);
  const [treatmentAt, setTreatmentAt] = useState<string | null>(null);
  const [copingAt, setCopingAt] = useState<string | null>(null);
  const [receipts, setReceipts] = useState(0);
  const [plans, setPlans] = useState<'loading' | 'ready' | 'failed'>('loading');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!user) return;
    let active = true;
    (async () => {
      const [intake, treatment, coping, charges] = await Promise.all([
        (supabase as any).from('client_intake_forms').select('submitted_at').eq('client_user_id', user.id).eq('therapist_user_id', therapistUserId).order('submitted_at', { ascending: false }).limit(1).maybeSingle(),
        supabase.from('therapist_treatment_plans').select('updated_at').eq('therapist_user_id', therapistUserId).eq('client_user_id', user.id).eq('shared_with_client', true).maybeSingle(),
        supabase.from('therapist_coping_plans').select('*').eq('client_user_id', user.id).eq('therapist_user_id', therapistUserId).maybeSingle(),
        (supabase as any).from('session_charges').select('id', { count: 'exact', head: true }).eq('client_id', user.id).eq('therapist_id', therapistUserId).or('slot_proposal_id.is.null,paid_status.neq.unpaid'),
      ]);
      if (!active) return;
      setIntakeAt(intake?.data?.submitted_at ?? null);
      setTreatmentAt(treatment?.data?.updated_at ?? null);
      const cp = coping?.data as Record<string, string | null> | null;
      setCopingAt(cp && (COPING_PLAN_FIELDS.some((f) => (cp[f.key] ?? '').trim()) || (safetyOn && hasPlan(toPlanValues(cp)))) ? (cp.updated_at as string) : null);
      setReceipts(charges?.count ?? 0);
      setPlans(treatment?.error || coping?.error ? 'failed' : 'ready');
    })().catch((e) => { console.error(e); if (active) setPlans('failed'); });
    return () => { active = false; };
  }, [user, connectionId, therapistUserId, attempt, safetyOn]);

  const updated = (d: string) => t('myTherapist.care.updated', 'Updated {{date}}', { date: format(new Date(d), 'd MMM') });
  const sinceDate = connectedAt ? format(new Date(connectedAt), 'd MMM yyyy') : '';
  const titles: Record<Exclude<Panel, null>, string> = {
    treatment: t('myTherapist.care.treatment', 'Treatment plan'),
    coping: safetyOn ? say('My safety plan') : t('myTherapist.care.coping', 'Coping plan'),
    privacy: t('myTherapist.care.privacy', 'What {{name}} can see', { name: therapistName }),
    receipts: t('myTherapist.care.receipts', 'Receipts'),
    rate: t('myTherapist.care.rate', 'Rate {{name}}', { name: therapistName }),
  };

  return (
    <div className="space-y-6">
      {plans === 'failed' && <LoadFailed onRetry={() => { setPlans('loading'); setAttempt((n) => n + 1); }} />}
      {/* A plan shows only once the therapist has shared it. */}
      {(treatmentAt || copingAt || intakeAt) && <Group id="care-plan" label={t('myTherapist.care.planGroup', 'Your plan')}>
        {treatmentAt && <Row icon={<FileText className="h-4 w-4" />} title={titles.treatment} detail={updated(treatmentAt)} onClick={() => setPanel('treatment')} />}
        {copingAt && <Row icon={<ShieldCheck className="h-4 w-4" />} title={titles.coping} detail={updated(copingAt)} onClick={() => setPanel('coping')} />}
        {intakeAt && (
          <Row icon={<Check className="h-4 w-4" />} title={t('myTherapist.care.intakeTitle', 'Your intake form')} detail={t('myTherapist.care.intakeSent', 'Sent {{date}} · Edit', { date: format(new Date(intakeAt), 'd MMM') })} onClick={() => navigate(`/intake/${connectionId}`)} />
        )}
      </Group>}

      {afterPlan}

      {/* Rarely needed: privacy, receipts, rating and ending the connection, folded together. */}
      <details className="group rounded-2xl border border-border bg-card">
        <summary className="flex min-h-[56px] cursor-pointer list-none items-center gap-3 px-4 [&::-webkit-details-marker]:hidden">
          <span className="text-[15px] font-semibold text-foreground">{t('myTherapist.care.more', 'More')}</span>
          <span className="min-w-0 flex-1 truncate text-[13px] text-muted-foreground">{t('myTherapist.care.moreHint', 'Privacy, receipts, rating, disconnect')}</span>
          <ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180" aria-hidden="true" />
        </summary>
        <div className="space-y-5 px-3 pb-4">
          <Group id="care-privacy" label={t('myTherapist.care.privacyGroup', 'Privacy')}>
            <Row icon={<Lock className="h-4 w-4" />} title={titles.privacy} detail={sinceDate ? t('myTherapist.care.privacyDetail', 'Entries from {{date}} onwards', { date: sinceDate }) : t('myTherapist.care.privacyDetailNew', 'Entries from when you connected')} onClick={() => setPanel('privacy')} />
          </Group>
          <Group id="care-pay" label={t('myTherapist.care.payGroup', 'Payments and feedback')}>
            <Row icon={<Receipt className="h-4 w-4" />} title={titles.receipts} detail={receipts ? t('myTherapist.care.receiptCount', '{{count}} receipts', { count: receipts }) : t('myTherapist.care.noReceipts', 'None yet')} disabled={!receipts} onClick={() => setPanel('receipts')} />
            <Row icon={<Star className="h-4 w-4" />} title={titles.rate} detail={t('myTherapist.care.rateDetail', 'Your name is never shown')} onClick={() => setPanel('rate')} />
          </Group>
          {moreFooter}
        </div>
      </details>

      <Sheet open={panel !== null} onOpenChange={(o) => { if (o) return; if (typing) setLeaving(true); else closePanel(); }}>
        <SheetContent side="bottom" className={panel === 'coping' && safetyOn ? 'max-h-[92dvh] overflow-y-auto rounded-t-3xl' : 'rounded-t-3xl'}>
          {panel && (
            <>
              <SheetHeader className="mb-3 text-left"><SheetTitle>{titles[panel]}</SheetTitle></SheetHeader>
              {panel === 'treatment' && user && <SharedTreatmentPlanCard therapistUserId={therapistUserId} clientUserId={user.id} />}
              {panel === 'coping' && (safetyOn && user
                ? <SafetyPlan viewer="client" therapistId={therapistUserId} clientId={user.id} otherName={therapistName} onTyping={setTyping} />
                : <CopingPlanCard therapistUserId={therapistUserId} />)}
              {panel === 'privacy' && <ShareEarlierEntriesCard therapistName={therapistName} connectedAt={connectedAt} />}
              {panel === 'receipts' && <BillingReceiptsCard therapistUserId={therapistUserId} therapistName={therapistName} />}
              {panel === 'rate' && <RateTherapistCard therapistUserId={therapistUserId} therapistName={therapistName} />}
            </>
          )}
        </SheetContent>
      </Sheet>
      <DiscardChangesDialog open={leaving} onKeepEditing={() => setLeaving(false)} onDiscard={closePanel} />
    </div>
  );
}
