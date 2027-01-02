import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { format, formatDistanceToNow } from '@/lib/dateFormat';
import { useNavigate } from 'react-router-dom';
import {
  Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription,
} from '@/components/ui/sheet';
import { Skeleton } from '@/components/ui/skeleton';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { AlertTriangle, Calendar, CalendarPlus, ChevronRight, ClipboardCheck, ClipboardList, ClipboardPlus, Flag, MessageCircle, MoreHorizontal, ShieldCheck, Shield } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { ProposeSessionDialog } from './ProposeSessionDialog';
import { SuggestResourceDialog } from './SuggestResourceDialog';
import { FlagConcernDialog } from './FlagConcernDialog';
import { useToast } from '@/hooks/use-toast';
import type { Client } from './types';
import { useSafetySteps } from '@/hooks/useSafetySteps';
import { useSay } from '@/i18n/plain';
import { LoadFailed } from '@/components/common/LoadFailed';

interface AssignmentRow { id: string; status: string; due_date: string | null }
interface RiskFlag { id: string; reason: string; resolved: boolean; created_at: string }

interface ClientDetailSheetProps {
  client: Client;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onChat?: (info: { therapistClientId: string; name: string }) => void;
}

/**
 * A quick look at one client: who they are, four actions and three short
 * rows. Intake, notes, check-ins and billing live in the private workspace,
 * one tap away, so this panel never gets crowded.
 */
export function ClientDetailSheet({ client, open, onOpenChange, onChat }: ClientDetailSheetProps) {
  const { user } = useAuth();
  const { t } = useTranslation('therapist');
  const say = useSay();
  const safetyOn = useSafetySteps();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [assignments, setAssignments] = useState<AssignmentRow[]>([]);
  const [nextSession, setNextSession] = useState<{ id: string; scheduled_for: string } | null>(null);
  const [riskFlags, setRiskFlags] = useState<RiskFlag[]>([]);
  const [hasCopingPlan, setHasCopingPlan] = useState(false);
  const [loading, setLoading] = useState(true);
  const [proposeOpen, setProposeOpen] = useState(false);
  const [suggestOpen, setSuggestOpen] = useState(false);
  const [flagConcernOpen, setFlagConcernOpen] = useState(false);
  const [markingFlagId, setMarkingFlagId] = useState<string | null>(null);

  const clientName = client.profile.nickname || t('clientDetail.clientFallback', 'Client');

  const [flagsFailed, setFlagsFailed] = useState(false);
  useEffect(() => {
    if (!open || !user) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- must show the loading state the instant the sheet opens, before the async fetch below starts
    setLoading(true);
    let cancelled = false;
    (async () => {
      try {
        const [assignmentsRes, sessionsRes, flagsRes, copingRes] = await Promise.all([
          supabase
            .from('therapist_assignments' as any)
            .select('id, status, due_date')
            .eq('therapist_id', user.id)
            .eq('client_id', client.client_user_id),
          (supabase as any)
            .from('therapist_client_video_sessions')
            .select('id, scheduled_for, status')
            .eq('therapist_client_id', client.therapistClientId)
            .eq('status', 'scheduled')
            .gte('scheduled_for', new Date().toISOString())
            .order('scheduled_for', { ascending: true })
            .limit(1),
          // Someone without an account has no flags to read, and asking about them is refused.
          client.is_external ? { data: [], error: null } : supabase.rpc('get_client_risk_flags_for_therapist', {
            p_therapist_id: user.id,
            p_client_id: client.client_user_id,
          }),
          supabase
            .from('therapist_coping_plans')
            .select('client_user_id')
            .eq('therapist_user_id', user.id)
            .eq('client_user_id', client.client_user_id)
            .maybeSingle(),
        ]);
        if (cancelled) return;
        setAssignments((assignmentsRes.data as unknown as AssignmentRow[]) || []);
        setNextSession(sessionsRes.data?.[0] || null);
        setFlagsFailed(!!flagsRes.error);
        setRiskFlags(((flagsRes.data as RiskFlag[]) || []).filter((f) => !f.resolved));
        setHasCopingPlan(!!copingRes.data);
      } catch (err) {
        console.error('ClientDetailSheet load failed', err);
        toast({ title: t('clientDetail.errorTitle'), description: t('clientDetail.loadAllFailedDesc'), variant: 'destructive' });
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [open, user, client, t, toast]);

  const handleMarkReviewed = async (flagId: string) => {
    setMarkingFlagId(flagId);
    try {
      const { error } = await supabase.rpc('therapist_resolve_risk_flag' as never, { p_flag_id: flagId } as never);
      if (error) throw error;
      setRiskFlags((prev) => prev.filter((f) => f.id !== flagId));
      toast({ title: t('insights.markReviewed') });
    } catch {
      toast({ title: t('common.error', 'Error'), description: t('insights.markReviewedError', 'Could not mark as reviewed.'), variant: 'destructive' });
    } finally {
      setMarkingFlagId(null);
    }
  };

  const refetchRiskFlags = async () => {
    if (!user || client.is_external) return;
    const { data, error } = await supabase.rpc('get_client_risk_flags_for_therapist', { p_therapist_id: user.id, p_client_id: client.client_user_id });
    setFlagsFailed(!!error);
    if (error) return;
    setRiskFlags(((data as RiskFlag[]) || []).filter((f) => !f.resolved));
  };

  const goTo = (url: string) => { onOpenChange(false); navigate(url); };
  const workspaceUrl = (tab?: string) => `/therapist?tab=workspace&client=${client.client_user_id}${tab ? `&wtab=${tab}` : ''}`;

  const done = assignments.filter((a) => a.status === 'completed').length;
  const nextDue = assignments
    .filter((a) => a.status !== 'completed' && a.due_date)
    .sort((a, b) => (a.due_date as string).localeCompare(b.due_date as string))[0];
  const exercisesLine = assignments.length === 0
    ? t('clientDetail.panel.noExercises', 'None sent yet')
    : nextDue
      ? t('clientDetail.panel.exercisesDue', '{{done}} of {{total}} done · next due {{day}}', { done, total: assignments.length, day: format(new Date(nextDue.due_date as string), 'EEE') })
      : t('clientDetail.panel.exercisesDone', '{{done}} of {{total}} done', { done, total: assignments.length });

  const action = 'flex min-h-[64px] flex-col items-center justify-center gap-1.5 rounded-2xl border px-1 text-[13px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring';
  const rows = [
    {
      key: 'session', icon: Calendar,
      title: t('clientDetail.panel.nextSession', 'Next session'),
      line: nextSession ? format(new Date(nextSession.scheduled_for), 'EEE d MMM · HH:mm') : t('clientDetail.panel.noSession', 'Nothing booked'),
      onClick: () => (nextSession ? goTo(`/therapist?tab=sessionPrep&client=${client.client_user_id}`) : setProposeOpen(true)),
    },
    { key: 'exercises', icon: ClipboardCheck, title: t('clientDetail.panel.exercises', 'Exercises'), line: exercisesLine, onClick: () => goTo(workspaceUrl('prep')) },
    {
      key: 'coping', icon: Shield,
      title: safetyOn ? say('Safety plan') : t('clientDetail.panel.copingPlan', 'Coping plan'),
      line: hasCopingPlan ? t('clientDetail.panel.copingWritten', 'Written') : t('clientDetail.panel.copingNotYet', 'Not written yet'),
      onClick: () => goTo(workspaceUrl('plan')),
    },
  ];

  return (
    <>
      <Sheet open={open} onOpenChange={onOpenChange}>
        <SheetContent className="flex w-full flex-col overflow-y-auto bg-background p-0 sm:max-w-md" side="right">
          <SheetHeader className="space-y-0 px-6 pb-2 pt-7 text-left">
            <div className="flex items-center gap-4 pr-8">
              <span aria-hidden="true" className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-sage-pale font-display text-[24px] text-forest">
                {clientName[0].toUpperCase()}
              </span>
              <div className="min-w-0">
                <SheetTitle className="truncate font-display text-[26px] font-normal leading-tight">{clientName}</SheetTitle>
                <SheetDescription className="mt-0.5 text-[13.5px]">
                  {client.lastCheckIn
                    ? t('clientDetail.panel.lastCheckIn', 'Last check-in {{ago}}', { ago: formatDistanceToNow(new Date(client.lastCheckIn.created_at), { addSuffix: true }) })
                    : t('insights.noCheckInData')}
                </SheetDescription>
              </div>
            </div>
          </SheetHeader>

          <div className="space-y-5 px-6 pb-8 pt-4">
            <div className="grid grid-cols-[1fr_1fr_1fr_auto] gap-2">
              <button
                type="button"
                className={`${action} border-forest bg-forest text-forest-foreground hover:bg-forest/90`}
                onClick={() => {
                  if (onChat) onChat({ therapistClientId: client.therapistClientId || client.id, name: clientName });
                  else goTo(`/therapist?tab=clients&chat=${client.therapistClientId}`);
                }}
              >
                <MessageCircle className="h-[18px] w-[18px]" aria-hidden="true" />{t('workspace.message', 'Message')}
              </button>
              <button type="button" className={`${action} border-card-border bg-card text-foreground hover:border-forest/40`} onClick={() => goTo(`/therapist?tab=sessionPrep&client=${client.client_user_id}`)}>
                <ClipboardList className="h-[18px] w-[18px]" aria-hidden="true" />{t('clients.prep')}
              </button>
              <button type="button" className={`${action} border-card-border bg-card text-foreground hover:border-forest/40`} onClick={() => setProposeOpen(true)}>
                <CalendarPlus className="h-[18px] w-[18px]" aria-hidden="true" />{t('workspace.book', 'Book')}
              </button>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button type="button" className={`${action} w-16 border-card-border bg-card text-foreground hover:border-forest/40`}>
                    <MoreHorizontal className="h-[18px] w-[18px]" aria-hidden="true" />{t('clientDetail.panel.more', 'More')}
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <DropdownMenuItem onSelect={() => setSuggestOpen(true)} className="min-h-[44px]">
                    <ClipboardPlus className="mr-2 h-4 w-4" aria-hidden="true" />{t('clientDetail.panel.assignExercise', 'Assign exercise')}
                  </DropdownMenuItem>
                  <DropdownMenuItem onSelect={() => setFlagConcernOpen(true)} className="min-h-[44px] text-destructive focus:text-destructive">
                    <Flag className="mr-2 h-4 w-4" aria-hidden="true" />{t('clientDetail.flagConcern')}
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>

            {flagsFailed && <LoadFailed onRetry={() => { void refetchRiskFlags(); }} className="border-destructive/30" message={t('clientDetail.flagsMissing', 'Safety flags could not load. Do not read this as all clear.')} />}
            {riskFlags.length > 0 && (
              <section aria-labelledby="panel-flags-title" className="rounded-[20px] border border-destructive/30 bg-destructive/5 p-4">
                <h3 id="panel-flags-title" className="flex items-center gap-2 text-[14px] font-semibold text-destructive">
                  <AlertTriangle className="h-4 w-4" aria-hidden="true" />{t('insights.riskDetails')}
                </h3>
                <ul className="mt-3 space-y-3">
                  {riskFlags.map((flag) => (
                    <li key={flag.id} className="flex items-start justify-between gap-3">
                      <span className="min-w-0 text-[14px] text-foreground">
                        {flag.reason}
                        <span className="block text-[12px] text-muted-foreground">{formatDistanceToNow(new Date(flag.created_at), { addSuffix: true })}</span>
                      </span>
                      <button
                        type="button"
                        disabled={markingFlagId === flag.id}
                        onClick={() => handleMarkReviewed(flag.id)}
                        className="inline-flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-full border border-destructive/30 bg-card px-3 text-[12.5px] font-semibold text-destructive disabled:opacity-60"
                      >
                        <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />{t('insights.markReviewed')}
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {loading ? (
              <Skeleton className="h-[204px] w-full rounded-[20px]" />
            ) : (
              <ul className="overflow-hidden rounded-[20px] border border-card-border bg-card">
                {rows.map((r, i) => (
                  <li key={r.key} className={i > 0 ? 'border-t border-border' : ''}>
                    <button type="button" onClick={r.onClick} className="flex min-h-[68px] w-full items-center gap-3 px-4 text-left hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring">
                      <span aria-hidden="true" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-sage-pale text-forest"><r.icon className="h-[18px] w-[18px]" /></span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-[15px] font-semibold text-foreground">{r.title}</span>
                        <span className="block truncate text-[13px] text-muted-foreground">{r.line}</span>
                      </span>
                      <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                    </button>
                  </li>
                ))}
              </ul>
            )}

            <div>
              <button
                type="button"
                onClick={() => goTo(workspaceUrl())}
                className="flex min-h-[48px] w-full items-center justify-center rounded-full border border-card-border bg-card text-[14.5px] font-semibold text-forest hover:border-forest/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {t('clientDetail.panel.openWorkspace', 'Open full workspace')}
              </button>
              <p className="mt-2.5 text-center text-[12.5px] text-muted-foreground">{t('clientDetail.panel.workspaceHint', 'Intake, notes, check-ins and payments are in the workspace.')}</p>
            </div>
          </div>
        </SheetContent>
      </Sheet>

      <ProposeSessionDialog open={proposeOpen} onOpenChange={setProposeOpen} therapistClientId={client.therapistClientId} clientName={clientName} />
      <SuggestResourceDialog open={suggestOpen} onOpenChange={setSuggestOpen} clientId={client.client_user_id} clientName={clientName} />
      <FlagConcernDialog open={flagConcernOpen} onOpenChange={setFlagConcernOpen} clientUserId={client.client_user_id} clientName={clientName} onFlagged={refetchRiskFlags} />
    </>
  );
}
