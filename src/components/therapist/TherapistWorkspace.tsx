import { useState, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { riseIn } from '@/lib/motion';
import { rememberWorkspaceClient } from '@/lib/lastWorkspaceClient';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { Select, SelectContent, SelectItem, SelectTrigger } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { SessionNotesEditor } from './SessionNotesEditor';
import { SessionNotesHistory } from './SessionNotesHistory';
import { SessionPrepTab } from './SessionPrepTab';
import { BetweenSessionActivity } from './BetweenSessionActivity';
import { WorkspaceClinicalContext } from './WorkspaceClinicalContext';
import { ClientSharedEntries } from './ClientSharedEntries';
import { WorkspaceEmptyState } from './WorkspaceEmptyState';
import { SessionAgenda } from '@/components/session/SessionAgenda';
import { CopingPlanEditor } from '@/components/coping/CopingPlanEditor';
import { format } from '@/lib/dateFormat';
import { TreatmentPlanEditor } from './TreatmentPlanEditor';
import { SessionChargesCard } from './SessionChargesCard';
import { SafetyPage } from './safety/SafetyPage';
import { useSafetySteps } from '@/hooks/useSafetySteps';
import { FlagConcernDialog } from './FlagConcernDialog';
import { NewFromClient } from './NewFromClient';
import { BriefCard } from './BriefCard';
import { ScheduleVideoModal } from '@/components/communication';
import { useVideoSessions } from '@/hooks/useVideoSessions';
import { videoJoinState } from '@/lib/videoJoinWindow';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { SmartBackButton } from '@/components/navigation/SmartBackButton';
import type { TherapistView } from './TherapistSidebar';
import { CheckCircle2, Trash2, Video, CalendarPlus, Flag, Download, MoreHorizontal, CreditCard, ChevronDown, ChevronRight, Shield } from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { useToast } from '@/hooks/use-toast';
import { exportWorkspacePDF } from '@/lib/exportPDF';
import type { Client, Assignment } from './types';
import { useBackOverride } from '@/lib/backOverride';
import { PerClientMessagingToggle } from './PerClientMessagingToggle';
import { LoadFailed } from '@/components/common/LoadFailed';
import { useLoadAttempt } from '@/hooks/useLoadAttempt';
import { loadClientPrivateDetails, saveClientPrivateDetails } from '@/lib/clientPrivateDetails';
import { useSay } from '@/i18n/plain';

interface Goal {
  id: string;
  text: string;
  done: boolean;
  addedAt: string;
}

interface WorkspaceData {
  goals: Goal[];
  milestones: string[];
  observations: string;
}

interface TherapistWorkspaceProps {
  activeClients: Client[];
  onNavigate?: (view: TherapistView) => void;
  /** Pre-select this client (e.g. arriving via a "?tab=workspace&client=" deep link) instead of defaulting to the first active client. */
  initialClientId?: string | null;
  /** Open directly on a given tab (e.g. 'prep' when arriving to generate session prep for a specific client). */
  initialTab?: 'clinical' | 'plan' | 'messages' | 'prep' | 'brief' | 'activity' | 'shared' | 'payments' | 'safety' | null;
  allAssignments: Assignment[];
  prepClientId: string | null;
  sessionPrep: string | null;
  prepLoading: boolean;
  prepGeneratedAt: Date | null;
  onPrepClientSelect: (clientId: string) => void;
  onGenerateSessionPrep: (clientId: string) => void;
  /** Called once right after an initialTab is applied, so the caller can clear it and stop forcing this tab on future visits. */
  onInitialTabConsumed?: () => void;
  /** Opens the shared Assign sheet pre-filled with this client. */
  onAssign?: (clientUserId: string) => void;
  /** Opens the conversation with this person. */
  onMessage?: (info: { therapistClientId: string; name: string }) => void;
}

export function TherapistWorkspace({
  activeClients, onNavigate, initialClientId, initialTab,
  allAssignments, prepClientId, sessionPrep, prepLoading, prepGeneratedAt,
  onPrepClientSelect, onGenerateSessionPrep, onInitialTabConsumed, onAssign, onMessage,
}: TherapistWorkspaceProps) {
  const say = useSay();
  const { user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  // The address remembers the open client and section, so a reload, a return
  // from a preview tab or Back lands exactly where the clinician was.
  const urlClient = searchParams.get('view') === 'workspace'
    ? activeClients.find((c) => c.client_user_id === searchParams.get('client')) : undefined;
  const startClient = urlClient ?? activeClients[0];
  const { t } = useTranslation('therapist');
  const reduceMotion = useReducedMotion();
  const [selectedClientId, setSelectedClientId] = useState<string>(startClient?.client_user_id || '');
  const [notesRefreshTrigger, setNotesRefreshTrigger] = useState(0);
  const [selectedTCId, setSelectedTCId] = useState<string>(startClient?.therapistClientId || '');

  useEffect(() => {
    if (!initialClientId) return;
    const match = activeClients.find((c) => c.client_user_id === initialClientId);
    if (match) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- selectedClientId/selectedTCId are independently settable via handleClientChange, so this is a real state-correction sync, not derivable purely from props during render
      setSelectedClientId(match.client_user_id);
      setSelectedTCId(match.therapistClientId || '');
    }
  }, [initialClientId, activeClients]);
  const [workspace, setWorkspace] = useState<WorkspaceData>({ goals: [], milestones: [], observations: '' });
  const { failed: workspaceFailed, setFailed: setWorkspaceFailed, attempt: workspaceAttempt, retry: retryWorkspace } = useLoadAttempt();
  // Private notes used to live on the Plan; the box stays only for clients where some were already written.
  const [hadObservations, setHadObservations] = useState(false);
  const [saving, setSaving] = useState(false);
  // Four sections, plus pages of their own: the brief (opened from Session), Payments (from More
  // options) and Safety (from Notes). Older links that ask for "activity" or "messages" land on Session.
  type WorkspaceTab = 'prep' | 'brief' | 'shared' | 'clinical' | 'plan' | 'payments' | 'safety';
  const toTab = (tab: NonNullable<TherapistWorkspaceProps['initialTab']>): WorkspaceTab => (tab === 'activity' || tab === 'messages' ? 'prep' : tab);
  const urlTab = searchParams.get('view') === 'workspace' ? searchParams.get('wtab') : null;
  const savedTab: WorkspaceTab | null = urlTab === 'prep' || urlTab === 'brief' || urlTab === 'shared' || urlTab === 'clinical' || urlTab === 'plan' || urlTab === 'payments' || urlTab === 'safety' ? urlTab : null;
  const safetyOn = useSafetySteps();
  const [chosenTab, setActiveTab] = useState<WorkspaceTab>(initialTab ? toTab(initialTab) : savedTab ?? 'prep');
  // Until the safety steps are switched on, a link to them lands on Notes.
  const activeTab: WorkspaceTab = chosenTab === 'safety' && !safetyOn ? 'clinical' : chosenTab;
  const [openPlan, setOpenPlan] = useState(false);
  const openSafety = (plan = false) => { setOpenPlan(plan); setActiveTab('safety'); };
  useEffect(() => {
    if (initialTab) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- activeTab is independently settable by the tab UI, so this is a real state-correction sync (apply a caller-requested initial tab once), not derivable purely from props during render
      setActiveTab(toTab(initialTab));
      onInitialTabConsumed?.();
    }
    // Only react to a new initialTab value; onInitialTabConsumed is expected
    // to be a stable setter and must not re-trigger this on every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialTab]);
  const ownPage = activeTab === 'brief' || activeTab === 'payments' || activeTab === 'safety';
  // Back from one of these returns to this person, not out of them.
  useBackOverride(ownPage ? () => setActiveTab(activeTab === 'safety' ? 'clinical' : 'prep') : null);
  const [scheduleOpen, setScheduleOpen] = useState(false);
  const [flagConcernOpen, setFlagConcernOpen] = useState(false);
  const [flagConcernDraft, setFlagConcernDraft] = useState('');
  const [exportingSummary, setExportingSummary] = useState(false);
  const saveDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  // How many entries this person shared since you last opened their Shared tab.
  const [newShared, setNewShared] = useState(0);
  useEffect(() => {
    if (!selectedClientId) return;
    let active = true;
    supabase.rpc('count_new_shared_entries_for_therapist' as never, { p_client_id: selectedClientId } as never).then(({ data, error }) => {
      if (active) setNewShared(error ? 0 : Number(data) || 0);
    });
    return () => { active = false; };
  }, [selectedClientId]);

  // 60s ticker so the join-link window (computed from "now") stays live.
  const [now, setNow] = useState<Date>(() => new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 60_000);
    return () => clearInterval(t);
  }, []);

  const { sessions, refetch: refetchSessions } = useVideoSessions({
    therapistClientId: selectedTCId || undefined,
  });

  useEffect(() => {
    const validIds = activeClients.map(c => c.client_user_id);
    if (activeClients.length > 0 && !validIds.includes(selectedClientId)) {
      const target = activeClients.find((c) => c.client_user_id === new URLSearchParams(window.location.search).get('client')) ?? activeClients[0];
      // eslint-disable-next-line react-hooks/set-state-in-effect -- real state correction: adopt the address's client once the roster arrives, else fall back to the first active client
      setSelectedClientId(target.client_user_id);
      setSelectedTCId(target.therapistClientId || '');
    }
  }, [activeClients, selectedClientId]);

  const handleClientChange = (clientUserId: string) => {
    setSelectedClientId(clientUserId);
    const client = activeClients.find(c => c.client_user_id === clientUserId);
    setSelectedTCId(client?.therapistClientId || '');
  };

  // A resource preview opens a separate tab. Keep this tab's client/section
  // in its address so browser restoration cannot send it back to Home.
  // Written only when the client or section changes, never when the address
  // itself changes: otherwise Back to Home was undone by this effect.
  const writeParams = useRef(setSearchParams);
  useEffect(() => { writeParams.current = setSearchParams; }, [setSearchParams]);
  useEffect(() => {
    if (!selectedClientId || initialTab) return;
    if (new URLSearchParams(window.location.search).get('view') !== 'workspace') return;
    writeParams.current((previous) => {
      if (previous.get('view') === 'workspace' && previous.get('client') === selectedClientId && previous.get('wtab') === activeTab) return previous;
      const next = new URLSearchParams(previous);
      next.set('view', 'workspace');
      next.set('client', selectedClientId);
      next.set('wtab', activeTab);
      return next;
    }, { replace: true });
  }, [selectedClientId, activeTab, initialTab]);

  useEffect(() => {
    if (!selectedTCId || !user) return;
    let cancelled = false;
    const load = async () => {
      const { details, error } = await loadClientPrivateDetails(selectedTCId);
      if (cancelled) return;
      setWorkspaceFailed(!!error);
      if (error) return;
      setWorkspace({
        goals: (details.goals as Goal[]) || [],
        milestones: (details.milestones as string[]) || [],
        observations: (details.observations as string) || '',
      });
      setHadObservations(typeof details.observations === 'string' && details.observations.trim().length > 0);
    };
    // One client's private notes must never stay on screen under another's name.
    // eslint-disable-next-line react-hooks/set-state-in-effect -- clears the previous client's notes the moment the client changes, before theirs are fetched
    setWorkspace({ goals: [], milestones: [], observations: '' });
    setHadObservations(false);
    setWorkspaceFailed(false);
    load();
    return () => { cancelled = true; };
  }, [selectedTCId, user, workspaceAttempt, setWorkspaceFailed]);

  const saveWorkspace = async (updated: WorkspaceData): Promise<boolean> => {
    if (!selectedTCId || !user || workspaceFailed) {
      toast({ title: t('common.error'), description: t('common.couldNotSaveWorkspace'), variant: 'destructive' });
      return false;
    }
    setSaving(true);
    const { error } = await saveClientPrivateDetails(selectedTCId, { ...updated });
    setSaving(false);
    if (error) {
      toast({ title: t('common.error'), description: t('common.couldNotSaveWorkspace'), variant: 'destructive' });
      return false;
    }
    return true;
  };

  const debouncedSaveWorkspace = (updated: WorkspaceData) => {
    if (saveDebounceRef.current) clearTimeout(saveDebounceRef.current);
    saveDebounceRef.current = setTimeout(() => saveWorkspace(updated), 500);
  };

  const deleteMilestone = (index: number) => {
    const updated: WorkspaceData = {
      ...workspace,
      milestones: workspace.milestones.filter((_, i) => i !== index),
    };
    setWorkspace(updated);
    debouncedSaveWorkspace(updated);
  };

  const saveObservations = async () => {
    const ok = await saveWorkspace(workspace);
    if (ok) {
      toast({ title: t('workspace.observations.saved') });
    }
  };

  const handleExportSummary = async () => {
    const client = activeClients.find(c => c.client_user_id === selectedClientId);
    if (!client || !user) return;
    setExportingSummary(true);
    try {
      const { data, error } = await supabase
        .from('therapist_session_notes')
        .select('id, session_date, session_type, note_content, created_at')
        .eq('therapist_id', user.id)
        .eq('client_id', selectedClientId)
        .order('session_date', { ascending: false });
      if (error) throw error;

      await exportWorkspacePDF({
        say,
        clientName: client.profile.nickname || say('Client'),
        connectionDate: client.connected_at,
        goals: workspace.goals,
        milestones: workspace.milestones,
        observations: workspace.observations,
        sessionNotes: ((data as any[]) || []).map((n) => ({
          id: n.id,
          session_date: n.session_date,
          created_at: n.created_at,
          note_type: n.session_type,
          content: n.note_content || '',
        })),
      });
    } catch {
      toast({ title: t('common.error'), description: t('workspace.exportFailed'), variant: 'destructive' });
    } finally {
      setExportingSummary(false);
    }
  };

  const selectedClient = activeClients.find(c => c.client_user_id === selectedClientId);
  useEffect(() => { rememberWorkspaceClient(user?.id, selectedClient?.client_user_id); }, [user?.id, selectedClient?.client_user_id]);

  if (activeClients.length === 0) {
    return <WorkspaceEmptyState onNavigate={onNavigate} />;
  }

  // Join link opens 10 minutes before the start and stays open for 2 hours.
  const joinableSession = sessions.find((s) => videoJoinState(s.scheduled_for, s.duration_minutes, now, s.status).canJoin) || null;


  const personName = selectedClient?.profile.nickname || t('workspace.thisPerson', 'this person');
  const tabs = [
    { id: 'prep', label: say('Session') },
    { id: 'shared', label: t('workspace.tabs.sharedShort', 'Shared') },
    { id: 'clinical', label: t('workspace.tabs.notesShort', 'Notes') },
    { id: 'plan', label: t('workspace.tabs.planShort', 'Plan') },
  ] as const;
  const moveTab = (e: React.KeyboardEvent) => {
    const step = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const next = tabs[(tabs.findIndex((tab) => tab.id === activeTab) + step + tabs.length) % tabs.length];
    setActiveTab(next.id);
    document.getElementById(`client-tab-${next.id}`)?.focus();
  };
  // The latest session that has already started: what counts as new is measured from it.
  const lastSessionAt = sessions
    .filter((s) => s.status !== 'cancelled' && new Date(s.scheduled_for).getTime() < now.getTime())
    .map((s) => s.scheduled_for).sort().pop() ?? null;
  // A brief prepared earlier in this visit is kept on the client (see handleGenerateSessionPrep).
  const savedBrief = (prepClientId === selectedClientId && sessionPrep)
    || (selectedClient as { settings?: { lastPrepSummary?: { content?: string } } } | undefined)?.settings?.lastPrepSummary?.content || null;
  const nextSession = sessions
    .filter((s) => s.status === 'scheduled' && new Date(s.scheduled_for).getTime() > now.getTime() - 2 * 3600_000)
    .sort((a, b) => a.scheduled_for.localeCompare(b.scheduled_for))[0] ?? null;
  const clientAssignments = allAssignments.filter((a) => a.client_id === selectedClientId);
  const nextSessionWhen = nextSession ? format(new Date(nextSession.scheduled_for), "EEEE d MMM, HH:mm") : null;
  const safetyRow = (title: string, detail: string, onClick: () => void) => (
    <button type="button" onClick={onClick} className="flex min-h-[64px] w-full items-center gap-3.5 rounded-[20px] border border-card-border bg-card px-5 py-3 text-left hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
      <Shield className="h-5 w-5 shrink-0 text-forest dark:text-foreground" aria-hidden="true" />
      <span className="min-w-0 flex-1"><span className="block text-[15px] font-semibold text-foreground">{title}</span><span className="block text-[13.5px] text-muted-foreground">{detail}</span></span>
      <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground rtl:rotate-180" aria-hidden="true" />
    </button>
  );
  const foldSummary = 'flex min-h-[44px] cursor-pointer list-none items-center justify-between gap-3 text-sm font-semibold text-foreground [&::-webkit-details-marker]:hidden';


  return (
    <div className="mx-auto min-w-0 max-w-3xl space-y-7">
      <header>
        <div className="flex min-h-11 items-center justify-between gap-2">
          <SmartBackButton fallback="/therapist" label="" ariaLabel={t('common:actions.back')} size="icon" className="-ml-2 h-11 w-11 rounded-full" />
          {/* On the safety pages only the name shows, so the first thing to do is at the top. */}
          {activeTab === 'safety' && <p className="mr-auto min-w-0 truncate text-[15px] text-muted-foreground">{personName}</p>}
          <div className={activeTab === 'safety' ? 'hidden' : 'flex items-center gap-1'}>
            {saving && <span className="text-[13px] text-muted-foreground">{t('workspace.saving')}</span>}
            {activeClients.length > 1 && (
              <Select value={selectedClientId} onValueChange={handleClientChange}>
                <SelectTrigger className="h-11 w-auto gap-1.5 rounded-full border-0 bg-transparent px-3 text-[14px] text-muted-foreground" aria-label={t('clients.selectClient')}>
                  {say('Change client')}
                </SelectTrigger>
                <SelectContent>
                  {activeClients.map((c) => (
                    <SelectItem key={c.client_user_id} value={c.client_user_id}>
                      {c.profile.nickname || say('Client')}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button type="button" className="flex h-11 w-11 items-center justify-center rounded-full text-foreground hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" aria-label={t('workspace.showMoreOptionsAriaLabel', 'More options')}>
                  <MoreHorizontal className="h-5 w-5" aria-hidden="true" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onSelect={() => setScheduleOpen(true)} disabled={!selectedTCId}>
                  <CalendarPlus className="mr-2 h-4 w-4" /> {nextSession ? t('workspace.bookAnother', 'Book another session') : t('workspace.book', 'Book')}
                </DropdownMenuItem>
                <DropdownMenuItem onSelect={() => setActiveTab('payments')} disabled={!selectedClientId}>
                  <CreditCard className="mr-2 h-4 w-4" /> {t('workspace.tabs.payments', 'Payments')}
                </DropdownMenuItem>
                {safetyOn && (
                  <DropdownMenuItem onSelect={() => openSafety()} disabled={!selectedTCId}>
                    <Shield className="mr-2 h-4 w-4" /> {say('Safety')}
                  </DropdownMenuItem>
                )}
                <DropdownMenuItem onSelect={handleExportSummary} disabled={!selectedClientId || exportingSummary}>
                  <Download className="mr-2 h-4 w-4" /> {exportingSummary ? t('workspace.exporting') : t('workspace.exportSummary')}
                </DropdownMenuItem>
                <DropdownMenuItem className="text-destructive focus:text-destructive" disabled={!selectedClientId} onSelect={() => { setFlagConcernDraft(''); setFlagConcernOpen(true); }}>
                  <Flag className="mr-2 h-4 w-4" /> {t('workspace.flagConcern')}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
        {activeTab !== 'safety' && <div className="mt-3 flex items-center gap-4">
          <span className="flex h-[60px] w-[60px] shrink-0 items-center justify-center rounded-full bg-sage-pale font-display text-[24px] text-forest dark:text-foreground" aria-hidden="true">{(selectedClient?.profile.nickname || say('Client')).charAt(0).toUpperCase()}</span>
          <div className="min-w-0">
            <h1 className="truncate font-display text-[30px] font-normal leading-tight text-foreground">{selectedClient?.profile.nickname || say('Client')}</h1>
            <p className="mt-0.5 text-[15px] text-muted-foreground">
              {nextSessionWhen
                ? t('workspace.nextSessionLine', { when: nextSessionWhen, defaultValue: 'Next session {{when}}' })
                : t('workspace.noSessionLine', 'No session booked')}
              {!nextSession && selectedTCId && (
                <button type="button" onClick={() => setScheduleOpen(true)} className="ml-1 inline-flex min-h-6 items-center px-2 font-semibold text-forest underline-offset-4 hover:underline">{t('workspace.book', 'Book')}</button>
              )}
            </p>
          </div>
        </div>}
      </header>

      {!ownPage && (
        <div role="tablist" aria-label={t('workspace.sectionsAria', 'Workspace sections')} className="flex gap-6 border-b border-border" onKeyDown={moveTab}>
          {tabs.map((tab) => {
            const on = activeTab === tab.id;
            const fresh = tab.id === 'shared' && newShared > 0 && !on;
            return (
              <button
                key={tab.id}
                id={`client-tab-${tab.id}`}
                type="button"
                role="tab"
                aria-selected={on}
                aria-controls="client-panel"
                tabIndex={on ? 0 : -1}
                aria-label={fresh ? `${tab.label}, ${t('workspace.newCount', { count: newShared, defaultValue: '{{count}} new' })}` : undefined}
                onClick={() => setActiveTab(tab.id)}
                className={`relative -mb-px flex min-h-12 items-center gap-1.5 whitespace-nowrap border-b-2 text-[16px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                  on ? 'border-forest font-semibold text-forest dark:text-foreground' : 'border-transparent text-muted-foreground hover:text-foreground'
                }`}
              >
                {tab.label}
                {fresh && <span aria-hidden="true" className="h-2 w-2 rounded-full bg-secondary" />}
              </button>
            );
          })}
        </div>
      )}

      {/* Tab content swap. Kept as the same conditional blocks each tab already
          used (not switched to a mount-preserving pattern — see TherapistWorkspace
          notes) — this just wraps the swap in the shared fade/rise transition. */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          {...(ownPage ? {} : { id: 'client-panel', role: 'tabpanel', 'aria-labelledby': `client-tab-${activeTab}` })}
          initial={reduceMotion ? false : riseIn.initial}
          animate={riseIn.animate}
          exit={reduceMotion ? undefined : riseIn.exit}
          transition={reduceMotion ? { duration: 0 } : riseIn.transition}
          className={activeTab === 'plan' ? 'space-y-10 [&_.rounded-2xl]:rounded-none [&_.rounded-2xl]:border-x-0 [&_.rounded-2xl]:border-t-0 [&_.rounded-2xl]:bg-transparent [&_.rounded-2xl]:px-0' : 'space-y-10'}
        >
      {/* Session: join or prepare, what is new, then the two things a therapist does most. */}
      {activeTab === 'prep' && selectedClientId && (
        <div className="space-y-8">
          {joinableSession && (
            <Button className="h-14 w-full rounded-full text-[16px]" onClick={() => navigate(`/session/${joinableSession.id}`)}>
              <Video className="mr-2 h-5 w-5" aria-hidden="true" />{t('workspace.joinNow', 'Join video')}
            </Button>
          )}
          <BriefCard brief={savedBrief} onOpen={() => { onPrepClientSelect(selectedClientId); setActiveTab('brief'); }} />
          {!selectedClient?.is_external && (
            <NewFromClient key={`new-${selectedClientId}`} clientId={selectedClientId} clientName={personName} since={lastSessionAt} onOpenShared={() => setActiveTab('shared')} />
          )}
          <div className="grid grid-cols-2 gap-3">
            <Button variant="outline" className="h-auto min-h-[52px] whitespace-normal rounded-full" onClick={() => selectedTCId && onMessage?.({ therapistClientId: selectedTCId, name: personName })} disabled={!selectedTCId || !onMessage}>{t('workspace.message', 'Message')}</Button>
            <Button variant="outline" className="h-auto min-h-[52px] whitespace-normal rounded-full" onClick={() => onAssign?.(selectedClientId)} disabled={!onAssign}>{say('Send a practice')}</Button>
          </div>
          <div className="space-y-3">
            {selectedTCId && (
              <SessionAgenda key={`agenda-${selectedTCId}`} connectionId={selectedTCId} viewer="therapist" otherName={selectedClient?.profile.nickname || undefined} />
            )}
            <details className="group rounded-2xl border border-border bg-card">
              <summary className="flex min-h-[56px] cursor-pointer list-none items-center gap-3 px-4 text-[15px] font-semibold text-foreground [&::-webkit-details-marker]:hidden">
                <span className="min-w-0 flex-1">{t('workspace.sections.youShared', 'You shared')}</span>
                {clientAssignments.length > 0 && <span className="min-w-5 rounded-full bg-muted px-1.5 text-center text-[11px] leading-5 text-muted-foreground">{clientAssignments.length}</span>}
                <ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180" aria-hidden="true" />
              </summary>
              <div className="px-3 pb-3"><BetweenSessionActivity assignments={clientAssignments} compact /></div>
            </details>
          </div>
        </div>
      )}

      {/* Before the session: Thera's hand-over, on its own. */}
      {activeTab === 'brief' && selectedClientId && (
        <div>
          <SessionPrepTab
            activeClients={selectedClient ? [selectedClient] : []}
            selectedClientId={selectedClientId}
            onClientSelect={onPrepClientSelect}
            onGenerate={() => onGenerateSessionPrep(selectedClientId)}
            sessionPrep={savedBrief}
            isLoading={prepClientId === selectedClientId ? prepLoading : false}
            generatedAt={prepClientId === selectedClientId ? prepGeneratedAt : null}
          />
        </div>
      )}

      {/* What the client chose to share */}
      {activeTab === 'shared' && selectedClientId && (
        <ClientSharedEntries
          key={`shared-${selectedClientId}`}
          clientId={selectedClientId}
          clientName={selectedClient?.profile.nickname || undefined}
          onSeen={() => setNewShared(0)}
        />
      )}

      {/* Session Notes */}
      {activeTab === 'clinical' && selectedClientId && user && (
        <div className="space-y-10">
          <SessionNotesEditor
            key={selectedClientId}
            therapistId={user.id}
            clientId={selectedClientId}
            clientName={selectedClient?.profile.nickname || undefined}
            onSave={() => setNotesRefreshTrigger((n) => n + 1)}
            canSendPractices={!selectedClient?.is_external}
            onRequestFlagConcern={(draftNote) => {
              setFlagConcernDraft(draftNote);
              setFlagConcernOpen(true);
            }}
          />
          {safetyOn && selectedTCId && safetyRow(say('Safety'), [say('Safety conversation'), say('Safety plan'), say('Safeguarding')].join(', '), () => openSafety())}
          <SessionNotesHistory
            therapistId={user.id}
            clientId={selectedClientId}
            refreshTrigger={notesRefreshTrigger}
          />
        </div>
      )}

      {/* Treatment Goals */}
      {activeTab === 'plan' && user && selectedClientId && (
        <TreatmentPlanEditor key={selectedClientId} therapistId={user.id} clientId={selectedClientId} clientName={selectedClient?.profile.nickname || 'your client'} />
      )}
      {/* Safety: one page for a safety conversation, the shared safety plan and safeguarding. */}
      {activeTab === 'safety' && user && selectedTCId && (
        <SafetyPage key={`safety-${selectedTCId}`} connectionId={selectedTCId} clientUserId={selectedClient?.is_external ? null : selectedClientId} therapistId={user.id} name={personName} openPlan={openPlan} />
      )}
      {/* With the safety steps on, the coping plan is the safety plan and lives there. */}
      {activeTab === 'plan' && safetyOn && selectedTCId && !selectedClient?.is_external && safetyRow(say('Safety plan'), say('What to do when it gets hard, made together'), () => openSafety(true))}
      {activeTab === 'plan' && !safetyOn && selectedClientId && (
        <details className="group min-w-0 rounded-[20px] border border-card-border bg-card">
          <summary className="flex min-h-[60px] cursor-pointer list-none items-center justify-between gap-3 px-5 [&::-webkit-details-marker]:hidden">
            <span className="min-w-0">
              <span className="block text-[15px] font-semibold text-foreground">{t('workspace.sections.copingPlan', 'Coping plan')}</span>
              <span className="block text-[12.5px] text-muted-foreground">{t('workspace.sections.copingPlanHint', 'For harder moments')}</span>
            </span>
            <ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180" aria-hidden="true" />
          </summary>
          <div className="px-5 pb-5">
            <CopingPlanEditor key={`coping-${selectedClientId}`} clientUserId={selectedClientId} />
          </div>
        </details>
      )}
      {/* Earlier milestones and private notes stay readable where a therapist already wrote some; new plans keep to the plan above. */}
      {activeTab === 'plan' && workspaceFailed && <LoadFailed onRetry={retryWorkspace} />}
      {activeTab === 'plan' && workspace.milestones.length > 0 && (
        <details className="group min-w-0 border-t border-border pt-6">
          <summary className={foldSummary}>
            <span id="earlier-milestones-title">{t('workspace.milestones.title')}</span>
            <ChevronDown className="h-4 w-4 text-muted-foreground transition-transform group-open:rotate-180" aria-hidden="true" />
          </summary>
          <ul className="mt-2 space-y-2" aria-labelledby="earlier-milestones-title">
            {workspace.milestones.map((m, i) => (
              <li key={i} className="flex items-start gap-3 text-sm text-foreground">
                <CheckCircle2 className="mt-2.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                <span className="flex-1 py-2">{m}</span>
                <Button variant="ghost" size="icon" onClick={() => deleteMilestone(i)} className="h-11 w-11 shrink-0 text-muted-foreground hover:text-destructive" aria-label={`${t('workspace.milestones.delete')}: ${m}`}>
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </Button>
              </li>
            ))}
          </ul>
        </details>
      )}
      {activeTab === 'plan' && hadObservations && (
        <details className="group min-w-0 border-t border-border pt-6">
          <summary className={foldSummary}>
            <span id="private-notes-title">{t('workspace.observations.titlePrivate', 'Private notes')}</span>
            <ChevronDown className="h-4 w-4 text-muted-foreground transition-transform group-open:rotate-180" aria-hidden="true" />
          </summary>
          <p className="mt-1 text-xs text-muted-foreground">{t('workspace.observations.descriptionShort', 'Only you can see these.')}</p>
          <div className="mt-4 space-y-4">
            <Textarea
              aria-labelledby="private-notes-title"
              value={workspace.observations}
              onChange={(e) => setWorkspace({ ...workspace, observations: e.target.value })}
              rows={5}
              className="text-sm resize-none"
            />
            <Button onClick={saveObservations} disabled={saving} size="sm">
              {saving ? t('workspace.saving') : t('workspace.observations.saveShort', 'Save notes')}
            </Button>
          </div>
        </details>
      )}

      {/* About this person: safety flags and the intake form they filled in when you connected. */}
      {activeTab === 'plan' && selectedClientId && (
        <WorkspaceClinicalContext
          key={`context-${selectedClientId}`}
          clientUserId={selectedClientId}
          clientName={selectedClient?.profile.nickname || undefined}
        />
      )}
      {activeTab === 'plan' && selectedTCId && (
        <PerClientMessagingToggle therapistClientId={selectedTCId} />
      )}

      {/* Payments for this person */}
      {activeTab === 'payments' && user && selectedClientId && (
        <SessionChargesCard key={selectedClientId} therapistId={user.id} clientId={selectedClientId} />
      )}


        </motion.div>
      </AnimatePresence>

      {/* Schedule modal */}
      {selectedTCId && selectedClient && (
        <ScheduleVideoModal
          open={scheduleOpen}
          onOpenChange={(open) => { setScheduleOpen(open); if (!open) refetchSessions(); }}
          therapistClientId={selectedTCId}
          clientName={selectedClient.profile.nickname || 'Client'}
        />
      )}

      {/* Flag a concern — reachable from the pills row above and from the
          crisis session-note confirmation (SessionNotesEditor), both of
          which only ever set flagConcernOpen/flagConcernDraft, never write
          risk_flags directly themselves. */}
      {selectedClientId && (
        <FlagConcernDialog
          open={flagConcernOpen}
          onOpenChange={setFlagConcernOpen}
          clientUserId={selectedClientId}
          clientName={selectedClient?.profile.nickname || 'Client'}
          initialNote={flagConcernDraft}
        />
      )}
    </div>
  );
}
