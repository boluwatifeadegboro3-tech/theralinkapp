import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Skeleton } from '@/components/ui/skeleton';
import { LoadFailed } from '@/components/common/LoadFailed';
import { useLoadAttempt } from '@/hooks/useLoadAttempt';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { format, formatDistanceToNow } from '@/lib/dateFormat';
import { missingParts } from '@/lib/applicationReview';
import { notifyChangeFailed } from '@/lib/notifyChangeFailed';
import { useSay } from '@/i18n/plain';
import { AdminList, AdminRow } from './AdminList';
import { AdminTabs } from './AdminTabs';
import { ApplicationPage, applicationChecks } from './ApplicationPage';
import type { Application } from './applicationAnswers';
import type { ApplicantCredential } from './ApplicationDocuments';
import { PersonInitial } from './PeopleTab';
import { VerificationRequestsTab } from './VerificationRequestsTab';

const EXTRA_COLS = [
  'licensing_body', 'license_number', 'years_licensed', 'accreditation_body', 'accreditation_number',
  'public_qualifications', 'therapist_modalities', 'therapist_how_i_work', 'therapist_fees_note',
  'public_fee_amount', 'public_fee_currency', 'public_sliding_scale', 'public_availability',
  'availability_summary', 'typical_availability', 'evening_weekend_availability',
  'public_session_format', 'public_languages', 'therapist_bio', 'public_bio',
  'public_years_experience', 'public_focus_areas', 'public_photo_url', 'public_region',
  'public_display_name', 'public_modality', 'practice_modality', 'education_details',
  'professional_memberships', 'between_session_model', 'review_cadence',
  'current_client_count', 'between_session_challenges', 'referral_source',
  'session_length_minutes', 'lgbtq_affirming', 'faith_based', 'free_consultation',
  'discoverable_show_accreditation', 'social_links', 'public_accepting_clients',
  'cancellation_policy', 'welcome_message', 'first_session_expectations', 'treatment_philosophy',
  'cultural_expertise', 'profile_banner_url', 'practice_website', 'accessibility_info',
  'professional_title', 'avg_response_time', 'public_pronouns', 'intro_video_url',
  'insurance_accepted', 'additional_certifications', 'office_address',
].join(', ');
/** Ids travel in the address of the request, which has a length limit. */
const IDS_PER_READ = 100;

async function readApplications(adminId: string | undefined): Promise<{ apps: Application[]; asks: Record<string, string[]> }> {
  // Applications hold private details, so every look is written down.
  await supabase.from('audit_logs').insert({
    table_name: 'therapist_applications',
    operation: 'ADMIN_LIST_VIEW',
    user_id: adminId,
    details: { access_type: 'admin_applications_review', timestamp: new Date().toISOString() },
  });
  const { data, error } = await supabase.from('therapist_applications').select('*').order('submitted_at', { ascending: false });
  if (error) throw error;
  const rows = data ?? [];
  const ids = rows.map((r) => r.user_id);
  const groups = Array.from({ length: Math.ceil(ids.length / IDS_PER_READ) }, (_, i) => ids.slice(i * IDS_PER_READ, (i + 1) * IDS_PER_READ));
  const people = new Map<string, any>();
  const credentials = new Map<string, ApplicantCredential>();
  await Promise.all(groups.map(async (group) => {
    const [p, c] = await Promise.all([
      supabase.from('profiles').select(`id, email, nickname, ${EXTRA_COLS}`).in('id', group),
      supabase.from('therapist_credentials')
        .select('therapist_user_id, status, reviewed_at, submitted_at, document_urls, additional_certifications, insurance_provider')
        .in('therapist_user_id', group),
    ]);
    // Without these, things that were sent would be listed as missing.
    if (p.error || c.error) throw p.error ?? c.error;
    (p.data as any[]).forEach((row) => people.set(row.id, row));
    (c.data as any[]).forEach((row) => credentials.set(row.therapist_user_id, row));
  }));
  // Extra only: without it the page still works, it just cannot say "Asked".
  const asks: Record<string, string[]> = {};
  const { data: askRows } = await (supabase as any).from('therapist_application_asks').select('application_id, items');
  (askRows ?? []).forEach((r: { application_id: string; items: string[] }) => { asks[r.application_id] = r.items; });
  const apps = rows.map((row) => {
    const p = people.get(row.user_id);
    return { ...row, profile: p ? { email: p.email, nickname: p.nickname } : undefined, extras: p ?? null, credential: credentials.get(row.user_id) ?? null };
  });
  return { apps: apps as unknown as Application[], asks };
}

export type ApplicationsView = 'waiting' | 'licences' | 'decided';

interface TherapistApplicationsTabProps {
  view: ApplicationsView;
  onView: (view: ApplicationsView) => void;
  openId: string | null;
  onOpen: (id: string | null) => void;
  /** Something was decided, so counts elsewhere are out of date. */
  onChanged?: () => void;
}

/** Everyone who applied to be a therapist, waiting longest first. One opens on its own page. */
export function TherapistApplicationsTab({ view, onView, openId, onOpen, onChanged }: TherapistApplicationsTabProps) {
  const { t } = useTranslation('admin');
  const say = useSay();
  const { user } = useAuth();
  const { toast } = useToast();
  const [state, setState] = useState<{ apps: Application[]; asks: Record<string, string[]> } | null>(null);
  const [reloads, setReloads] = useState(0);
  const [busy, setBusy] = useState(false);
  const { failed, setFailed, attempt, retry } = useLoadAttempt();
  const adminId = user?.id;

  useEffect(() => {
    let live = true;
    readApplications(adminId).then(
      (next) => { if (live) { setFailed(false); setState(next); } },
      () => { if (live) setFailed(true); },
    );
    return () => { live = false; };
  }, [adminId, attempt, reloads, setFailed]);

  const nameOf = (a: Application) => a.full_name || a.profile?.nickname || a.profile?.email || t('therapistApplications.noName');
  const waiting = (state?.apps ?? []).filter((a) => a.status === 'pending').sort((a, b) => a.submitted_at.localeCompare(b.submitted_at));
  const decided = (state?.apps ?? []).filter((a) => a.status !== 'pending');
  const finished = () => { setReloads((n) => n + 1); onChanged?.(); onOpen(null); };

  const tellThem = async (body: Record<string, unknown>) => {
    // The decision stands even when its email cannot be sent.
    try { await supabase.functions.invoke('send-credential-notification', { body }); } catch { /* said in the app too */ }
  };

  const approve = async (a: Application) => {
    setBusy(true);
    try {
      // Checks the required parts again on the server, then changes role, profile and application together.
      const { error } = await supabase.rpc('admin_approve_therapist_application' as any, { _application_id: a.id });
      if (error) {
        const fields = /^missing_required_fields:(.*)$/.exec(error.message)?.[1];
        toast({
          title: t('therapistApplications.error'),
          description: fields ? t('therapistApplications.toastApproveMissingFields', { fields: fields.split(',').join(', ') }) : t('therapistApplications.toastApproveFailedDescription'),
          variant: 'destructive',
        });
        return;
      }
      await tellThem({ type: 'credential_approved', therapistId: a.user_id });
      toast({ title: t('therapistApplications.toastApprovedTitle'), description: t('therapistApplications.toastApprovedDescription') });
      finished();
    } catch { notifyChangeFailed(); } finally { setBusy(false); }
  };

  const reject = async (a: Application, reason: string) => {
    setBusy(true);
    try {
      const { error } = await supabase.from('therapist_applications')
        .update({ status: 'rejected', reviewed_at: new Date().toISOString(), reviewed_by: adminId, rejection_reason: reason || null })
        .eq('id', a.id);
      if (error) { notifyChangeFailed(); return; }
      await tellThem({ type: 'credential_rejected', therapistId: a.user_id, rejectionReason: reason || undefined });
      toast({ title: t('therapistApplications.toastRejectedTitle'), description: t('therapistApplications.toastRejectedDescription') });
      finished();
    } catch { notifyChangeFailed(); } finally { setBusy(false); }
  };

  const ask = async (a: Application, keys: string[]) => {
    setBusy(true);
    try {
      const { error } = await supabase.rpc('admin_ask_applicant' as any, { _application_id: a.id, _items: keys });
      if (error) { notifyChangeFailed(); return; }
      setState((s) => s && { ...s, asks: { ...s.asks, [a.id]: keys } });
      toast({ title: say('{{name}} has been asked', { name: nameOf(a) }) });
    } catch { notifyChangeFailed(); } finally { setBusy(false); }
  };

  const loading = (
    <div className="space-y-3" role="status" aria-label={t('verificationRequestsTab.loading')}>
      {[0, 1, 2].map((i) => <Skeleton key={i} className="h-[76px] w-full rounded-[22px]" />)}
    </div>
  );

  if (openId) {
    const a = state?.apps.find((x) => x.id === openId);
    if (failed) return <LoadFailed onRetry={retry} />;
    if (!state) return loading;
    if (!a) return <LoadFailed onRetry={() => onOpen(null)} message={say('This is no longer here.')} />;
    const at = waiting.findIndex((w) => w.id === a.id);
    return (
      <ApplicationPage
        key={a.id}
        application={a}
        name={nameOf(a)}
        place={at >= 0 && waiting.length > 1 ? say('{{number}} of {{total}}', { number: at + 1, total: waiting.length }) : undefined}
        asked={state.asks[a.id] ?? []}
        busy={busy}
        onAsk={(keys) => ask(a, keys)}
        onApprove={() => approve(a)}
        onReject={(reason) => reject(a, reason)}
      />
    );
  }

  const row = (a: Application) => {
    const missing = a.status === 'pending' ? missingParts(applicationChecks(a)).length : 0;
    const asked = !!state?.asks[a.id];
    const when = a.status === 'pending'
      ? formatDistanceToNow(new Date(a.submitted_at), { addSuffix: true })
      : format(new Date(a.reviewed_at ?? a.submitted_at), 'd MMM yyyy');
    return (
      <AdminRow
        key={a.id}
        lead={<PersonInitial profile={{ nickname: nameOf(a), email: '' }} />}
        title={nameOf(a)}
        sub={[a.professional_title, when].filter(Boolean).join(' · ')}
        value={a.status !== 'pending' ? t(`therapistApplications.${a.status}`)
          : missing === 0 ? say('Ready')
          : asked ? say('Asked') : say('Missing: {{number}}', { number: missing })}
        onClick={() => onOpen(a.id)}
      />
    );
  };
  const list = (apps: Application[], empty: string) => failed ? <LoadFailed onRetry={retry} />
    : !state ? loading
    : apps.length === 0 ? <p className="py-8 text-center text-[16px] text-muted-foreground">{empty}</p>
    : <AdminList>{apps.map(row)}</AdminList>;

  return (
    <AdminTabs
      id="applications"
      label={t('adminConsole.nav.applications', 'Applications')}
      active={view}
      onChange={onView}
      tabs={[
        { key: 'waiting', label: say('Waiting') },
        { key: 'licences', label: say('Licences') },
        { key: 'decided', label: say('Decided') },
      ]}
    >
      {view === 'waiting' && list(waiting, say('Nobody is waiting.'))}
      {view === 'licences' && <VerificationRequestsTab onChanged={onChanged} />}
      {view === 'decided' && list(decided, say('No decisions yet.'))}
    </AdminTabs>
  );
}
