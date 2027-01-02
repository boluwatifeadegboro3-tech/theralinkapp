import { Suspense, useState, useEffect, useRef, useCallback } from 'react';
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
import { SessionPrepTab } from './SessionPrepTab';
import { WhatYouSent } from './BetweenSessionActivity';
import { WorkspaceClinicalContext } from './WorkspaceClinicalContext';
import { ClientSharedEntries } from './ClientSharedEntries';
import { ClientCheckups } from './ClientCheckups';
import { ClientHelpAndSteps } from './ClientHelpAndSteps';
import { PartTabs } from './PartTabs';
import { OpenSafetyFlags } from './OpenSafetyFlags';
import { WorkspaceEmptyState } from './WorkspaceEmptyState';
import { SessionAgenda } from '@/components/session/SessionAgenda';
import { CopingPlanEditor } from '@/components/coping/CopingPlanEditor';
import { TreatmentPlanEditor } from './TreatmentPlanEditor';
import { SessionChargesCard } from './SessionChargesCard';
import { SafetyPage } from './safety/SafetyPage';
import { useSafetySteps } from '@/hooks/useSafetySteps';
import { FlagConcernDialog } from './FlagConcernDialog';
import { ClientTiles } from './ClientTiles';
import { BriefCard } from './BriefCard';
import { ClientActions, PartPhoto } from './PartPhoto';
import { SESSION_TOPICS_CHANGED } from '@/lib/sessionTopics';
import { ScheduleVideoModal } from '@/components/communication';
import { useVideoSessions } from '@/hooks/useVideoSessions';
import { nextSessionLine } from '@/lib/needsYou';
import { DiscardChangesDialog, UnsavedChangesDialog } from '@/components/common/UnsavedChangesDialog';
import { useUnsavedChangesGuard } from '@/hooks/useUnsavedChangesGuard';
import forestPhoto from '@/assets/landing-forest.webp';
import { videoJoinState } from '@/lib/videoJoinWindow';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { SmartBackButton } from '@/components/navigation/SmartBackButton';
import type { TherapistView } from './TherapistSidebar';
import { CheckCircle2, Trash2, CalendarPlus, Flag, Download, MoreHorizontal, CreditCard, ChevronDown, ChevronRight, Shield } from 'lucide-react';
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
import { isThisYear } from 'date-fns';
import { format } from '@/lib/dateFormat';
import { lazyWithRetry } from '@/lib/lazyWithRetry';
import { BrandLoader } from '@/components/BrandLoader';

/** Moving between a client's own pages is asked about here; anywhere else leaves the words behind. */
const leavesWorkspace = (search: string) => new URLSearchParams(search).get('view') !== 'workspace';

/** Only a therapist who keeps the example client downloads it. */
const ExampleClient = lazyWithRetry(() => import('./ExampleClient'));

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
  initialTab?: 'clinical' | 'plan' | 'messages' | 'prep' | 'brief' | 'activity' | 'shared' | 'topics' | 'payments' | 'safety' | null;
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
  const [sharedPlace, setSharedPlace] = useState<'days' | 'checkups' | 'about' | 'sent'>('days');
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
  // One page for the person ('prep'), and a page of its own for each part, which Back steps out of.
  // Older links that ask for "activity" or "messages" land on the person.
  type WorkspaceTab = 'prep' | 'brief' | 'shared' | 'topics' | 'clinical' | 'plan' | 'payments' | 'safety';
  const toTab = (tab: NonNullable<TherapistWorkspaceProps['initialTab']>): WorkspaceTab => (tab === 'activity' || tab === 'messages' ? 'prep' : tab);
  const urlTab = searchParams.get('view') === 'workspace' ? searchParams.get('wtab') : null;
  const savedTab: WorkspaceTab | null = urlTab === 'prep' || urlTab === 'brief' || urlTab === 'shared' || urlTab === 'topics' || urlTab === 'clinical' || urlTab === 'plan' || urlTab === 'payments' || urlTab === 'safety' ? urlTab : null;
  const safetyOn = useSafetySteps();
  const [chosenTab, setActiveTab] = useState<WorkspaceTab>(initialTab ? toTab(initialTab) : savedTab ?? 'prep');
  // Until the safety steps are switched on, a link to them lands on Notes.
  const activeTab: WorkspaceTab = chosenTab === 'safety' && !safetyOn ? 'clinical' : chosenTab;
  // An entry they shared, when a note is started from it.
  const [noteFrom, setNoteFrom] = useState('');
  const [openPlan, setOpenPlan] = useState(false);
  const openSafety = (plan = false) => leave(() => { setDirty(false); setOpenPlan(plan); setActiveTab('safety'); });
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
  const ownPage = activeTab !== 'prep';
  // Words typed on Topics, Notes or Plan and not saved yet: leaving asks first.
  const [dirty, setDirty] = useState(false);
  const [leaving, setLeaving] = useState<{ go: () => void } | null>(null);
  const markDirty = useCallback((next: boolean) => setDirty(next), []);
  const leave = (go: () => void) => { if (dirty && ownPage) setLeaving({ go }); else go(); };
  const guard = useUnsavedChangesGuard(dirty && ownPage, { includeQuery: leavesWorkspace });
  const back = () => { setDirty(false); setNoteFrom(''); setActiveTab(activeTab === 'safety' ? 'clinical' : 'prep'); };
  // Back from one of these returns to this person, not out of them.
  useBackOverride(ownPage ? () => leave(back) : null);
  // Each page starts at its top, with the name read out first.
  const headerRef = useRef<HTMLElement>(null);
  const nameRef = useRef<HTMLHeadingElement>(null);
  const shownTab = useRef(activeTab);
  useEffect(() => {
    if (shownTab.current === activeTab) return;
    shownTab.current = activeTab;
    headerRef.current?.scrollIntoView?.({ block: 'start' });
    nameRef.current?.focus({ preventScroll: true });
  }, [activeTab]);
  const [scheduleOpen, setScheduleOpen] = useState(false);
  const [flagConcernOpen, setFlagConcernOpen] = useState(false);
  const [flagConcernDraft, setFlagConcernDraft] = useState('');
  const [exportingSummary, setExportingSummary] = useState(false);
  const saveDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  // 60s ticker so the join-link window (computed from "now") stays live.
  const [now, setNow] = useState<Date>(() => new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 60_000);
    return () => clearInterval(t);
  }, []);

  const { sessions, loading: sessionsLoading, failed: sessionsFailed, refetch: refetchSessions } = useVideoSessions({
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
    setNoteFrom('');
    setSharedPlace('days');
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
      // The link that opened this page is used up: left in the address it opened the brief again on every Back.
      next.delete('tab');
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
  // A brief prepared earlier in this visit is kept on the client (see handleGenerateSessionPrep).
  const savedBrief = (prepClientId === selectedClientId && sessionPrep)
    || (selectedClient as { settings?: { lastPrepSummary?: { content?: string } } } | undefined)?.settings?.lastPrepSummary?.content || null;
  const nextSession = sessions
    .filter((s) => s.status === 'scheduled' && new Date(s.scheduled_for).getTime() > now.getTime() - 2 * 3600_000)
    .sort((a, b) => a.scheduled_for.localeCompare(b.scheduled_for))[0] ?? null;
  const lastMet = sessions.filter((s) => ['completed', 'ended'].includes(s.status)).map((s) => s.scheduled_for).sort().pop() ?? null;
  const clientAssignments = allAssignments.filter((a) => a.client_id === selectedClientId);
  // Nothing is said about the next session while it is being read, or when it could not be.
  const isExample = !!selectedClient?.is_demo;
  const nextLine = isExample ? null : sessionsLoading || sessionsFailed ? null : nextSessionLine(nextSession?.scheduled_for ?? null, say);
  const clientName = selectedClient?.profile.nickname || say('Client');
  const photoPart = activeTab === 'shared' || activeTab === 'topics' || activeTab === 'clinical' || activeTab === 'plan' ? activeTab : null;
  const partTitle = { shared: t('workspace.tabs.sharedShort', 'Shared'), topics: say('Topics'), clinical: t('workspace.tabs.notesShort', 'Notes'), plan: t('workspace.tabs.planShort', 'Plan') };
  const addTopic = async (text: string) => {
    if (!user || !selectedTCId) return false;
    const { error } = await supabase.from('session_agenda_items').insert({ therapist_client_id: selectedTCId, author_user_id: user.id, text, source: 'manual' });
    if (error) { toast({ title: say("Couldn't save the agenda"), description: say('Please try again.'), variant: 'destructive' }); return false; }
    window.dispatchEvent(new CustomEvent(SESSION_TOPICS_CHANGED));
    return true;
  };
  // Buttons on the photo are white; on the plain pages they keep the usual colours.
  const tone = ownPage ? '' : 'text-white hover:bg-white/15 hover:text-white';
  const safetyRow = (title: string, detail: string, onClick: () => void) => (
    <button type="button" onClick={onClick} className="flex min-h-[64px] w-full items-center gap-3.5 rounded-[20px] border border-card-border bg-card px-5 py-3 text-left hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
      <Shield className="h-5 w-5 shrink-0 text-forest dark:text-foreground" aria-hidden="true" />
      <span className="min-w-0 flex-1"><span className="block text-[15px] font-semibold text-foreground">{title}</span><span className="block text-[13.5px] text-muted-foreground">{detail}</span></span>
      <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground rtl:rotate-180" aria-hidden="true" />
    </button>
  );
  const foldSummary = 'flex min-h-[44px] cursor-pointer list-none items-center justify-between gap-3 text-sm font-semibold text-foreground [&::-webkit-details-marker]:hidden';


  return (
    <div className={`mx-auto min-w-0 space-y-7 ${activeTab === 'prep' || activeTab === 'brief' ? 'max-w-4xl' : 'max-w-3xl'}`}>
      <header ref={headerRef} className={ownPage ? '' : 'on-photo relative isolate -mx-5 overflow-hidden text-white md:mx-0 md:rounded-[28px]'}>
        {!ownPage && (
          <>
            <img src={forestPhoto} alt="" className="absolute inset-0 -z-10 h-full w-full object-cover" />
            <span aria-hidden="true" className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(18,38,31,.75),rgba(18,38,31,.45)_40%,rgba(18,38,31,.92))]" />
          </>
        )}
        <div className={`flex min-h-11 items-center gap-2 ${ownPage ? '' : 'px-5 pt-3 md:px-7 md:pt-5'}`}>
          <SmartBackButton fallback="/therapist" label="" ariaLabel={t('common:actions.back')} size="icon" className={`-ml-2 h-11 w-11 shrink-0 rounded-full ${tone}`} />
          {/* On a part's own page only the name shows, so what they came for is at the top. */}
          {ownPage && !photoPart && <h1 ref={nameRef} tabIndex={-1} className="min-w-0 truncate font-sans text-[15px] font-normal text-muted-foreground outline-none">{personName}</h1>}
          <div className={activeTab === 'safety' ? 'hidden' : 'ml-auto flex shrink-0 items-center gap-1'}>
            {saving && <span className="text-[13px]">{t('workspace.saving')}</span>}
            {activeClients.length > 1 && (
              <Select value={selectedClientId} onValueChange={(id) => leave(() => { setDirty(false); handleClientChange(id); })}>
                <SelectTrigger className={`h-11 w-auto gap-1.5 rounded-full border-0 bg-transparent px-3 text-[14px] ${tone || 'text-muted-foreground'}`} aria-label={t('clients.selectClient')}>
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
            {!isExample && <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button type="button" className={`flex h-11 w-11 items-center justify-center rounded-full ${tone || 'text-foreground hover:bg-muted'} focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring`} aria-label={t('workspace.showMoreOptionsAriaLabel', 'More options')}>
                  <MoreHorizontal className="h-5 w-5" aria-hidden="true" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onSelect={() => setScheduleOpen(true)} disabled={!selectedTCId}>
                  <CalendarPlus className="mr-2 h-4 w-4" /> {nextSession ? t('workspace.bookAnother', 'Book another session') : t('workspace.book', 'Book')}
                </DropdownMenuItem>
                <DropdownMenuItem onSelect={() => leave(() => { setDirty(false); setActiveTab('payments'); })} disabled={!selectedClientId}>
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
            </DropdownMenu>}
          </div>
        </div>
        {!ownPage && (
          <div className="flex flex-wrap items-center gap-4 px-5 pb-6 pt-8 md:px-7 md:pt-14">
            <span className="flex h-[60px] w-[60px] shrink-0 items-center justify-center rounded-full bg-[#dbe7e0] font-display text-[24px] text-[#1f4636]" aria-hidden="true">{clientName.charAt(0).toUpperCase()}</span>
            <div className="min-w-0 flex-1 basis-48">
              <h1 ref={nameRef} tabIndex={-1} className="line-clamp-2 break-words font-display text-[30px] font-normal leading-tight text-white outline-none">{clientName}</h1>
              <p className="mt-0.5 min-h-6 text-[15px] text-white">
                {nextLine}
                {nextLine && !nextSession && selectedTCId && (
                  <button type="button" onClick={() => setScheduleOpen(true)} className="ml-1 inline-flex min-h-6 items-center px-2 font-semibold text-white underline underline-offset-4">{t('workspace.book', 'Book')}</button>
                )}
              </p>
              {lastMet && !isExample && <p className="text-[15px] text-white/90">{say('You last met on {{date}}.', { date: format(new Date(lastMet), isThisYear(new Date(lastMet)) ? 'd MMMM' : 'd MMMM yyyy') })}</p>}
            </div>
            {joinableSession && !isExample && (
              <button type="button" onClick={() => navigate(`/session/${joinableSession.id}`)} className="min-h-[52px] rounded-full bg-white px-6 text-[16px] font-semibold text-[#1f4636] transition-colors hover:bg-white/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#1f4636]">
                {t('workspace.joinNow', 'Join video')}
              </button>
            )}
          </div>
        )}
        {photoPart && <div className="mt-2"><PartPhoto part={photoPart} name={personName} title={partTitle[photoPart]} headingRef={nameRef}>
          {photoPart === 'clinical' && !isExample && (
            <button type="button" onClick={() => navigate(`/therapist?view=saved&kind=session&client=${selectedClientId}`, { state: { consoleView: 'saved' } })}
              className="inline-flex min-h-11 items-center gap-1 rounded-full px-1 text-[16px] font-semibold text-white underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white">
              {say('Earlier notes')} <ChevronRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
            </button>
          )}
        </PartPhoto></div>}
      </header>

      {isExample ? (
        <Suspense fallback={<div className="flex justify-center py-10"><BrandLoader /></div>}>
          <ExampleClient name={clientName.replace(/\s*[(（].*$/, '').split(' ')[0]} part={activeTab} onOpen={setActiveTab} />
        </Suspense>
      ) : (
      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={reduceMotion ? false : riseIn.initial}
          animate={riseIn.animate}
          exit={reduceMotion ? undefined : riseIn.exit}
          transition={reduceMotion ? { duration: 0 } : riseIn.transition}
          className={activeTab === 'plan' ? 'space-y-3 [&_.rounded-2xl]:rounded-none [&_.rounded-2xl]:border-x-0 [&_.rounded-2xl]:border-t-0 [&_.rounded-2xl]:bg-transparent [&_.rounded-2xl]:px-0' : 'space-y-10'}
        >
      {/* The person: the brief or the call, their four parts, then the two things a therapist does most. */}
      {activeTab === 'prep' && selectedClientId && user && (
        <div className="space-y-4">
          {!selectedClient?.is_external && <OpenSafetyFlags key={`flags-${selectedClientId}`} clientUserId={selectedClientId} />}
          <ClientActions actions={[
            { title: say('Write a note'), detail: say('Only you can see this.'), onClick: () => setActiveTab('clinical') },
            { title: say('Edit the plan'), detail: say('Goals and small steps'), onClick: () => setActiveTab('plan') },
            selectedClient?.is_external
              ? { title: say('Add a topic'), detail: say('Topics for next session'), onClick: () => setActiveTab('topics'), disabled: !selectedTCId }
              : { title: say('Share something'), detail: say('A practice, a read or a check-up'), onClick: () => onAssign?.(selectedClientId), disabled: !onAssign },
          ]} />
          <BriefCard
            name={personName}
            brief={savedBrief}
            onOpen={() => { onPrepClientSelect(selectedClientId); setActiveTab('brief'); }}
          />
          <ClientTiles key={`tiles-${selectedClientId}`} clientId={selectedClientId} connectionId={selectedTCId} therapistId={user.id} isExternal={!!selectedClient?.is_external} onOpen={setActiveTab} />
          <div>
            <Button variant="outline" className="h-auto min-h-[52px] w-full whitespace-normal rounded-full text-[16px]" onClick={() => selectedTCId && onMessage?.({ therapistClientId: selectedTCId, name: personName })} disabled={!selectedTCId || !onMessage}>{t('workspace.message', 'Message')}</Button>
          </div>
        </div>
      )}

      {activeTab === 'topics' && selectedTCId && (
        <SessionAgenda key={`agenda-${selectedTCId}`} connectionId={selectedTCId} viewer="therapist" otherName={selectedClient?.profile.nickname || undefined} asPage onDirtyChange={markDirty} />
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
            onWriteNote={() => setActiveTab('clinical')}
            when={nextLine}
            onAddTopic={selectedTCId ? () => setActiveTab('topics') : undefined}
          />
        </div>
      )}

      {/* What the client chose to share, then what the therapist sent them */}
      {activeTab === 'shared' && selectedClientId && (
        <div className="space-y-6">
          {!selectedClient?.is_external && (
            <>
              <PartTabs label={partTitle.shared} value={sharedPlace} onChange={(id) => setSharedPlace(id)} tabs={[
                { id: 'days', label: say('Day by day') },
                { id: 'checkups', label: say('Check-ups') },
                { id: 'about', label: say('About {{name}}', { name: personName }) },
                { id: 'sent', label: say('You sent') },
              ]} />
              {/* All four stay in place, so what is new is still marked after looking at another. */}
              <div hidden={sharedPlace !== 'days'}>
                <ClientSharedEntries
                  key={`shared-${selectedClientId}`}
                  clientId={selectedClientId}
                  clientName={selectedClient?.profile.nickname || undefined}
                  onAddTopic={selectedTCId ? addTopic : undefined}
                  onWriteNote={(text) => { setNoteFrom(text); setActiveTab('clinical'); }}
                />
              </div>
              <div hidden={sharedPlace !== 'checkups'}><ClientCheckups key={`checkups-${selectedClientId}`} clientId={selectedClientId} /></div>
              <div hidden={sharedPlace !== 'about'}><ClientHelpAndSteps key={`help-${selectedClientId}`} clientId={selectedClientId} /></div>
            </>
          )}
          <div hidden={!selectedClient?.is_external && sharedPlace !== 'sent'} className="space-y-6">
            <WhatYouSent assignments={clientAssignments} />
            {!selectedClient?.is_external && onAssign && <Button className="h-[52px] rounded-full px-7 text-[16px]" onClick={() => onAssign(selectedClientId)}>{say('Share something')}</Button>}
          </div>
        </div>
      )}

      {/* Session Notes */}
      {activeTab === 'clinical' && selectedClientId && user && (
        <div className="space-y-10">
          <SessionNotesEditor
            key={selectedClientId}
            therapistId={user.id}
            clientId={selectedClientId}
            clientName={selectedClient?.profile.nickname || undefined}
            startWith={noteFrom}
            onSave={() => { setNoteFrom(''); }}
            onDirtyChange={markDirty}
            canSendPractices={!selectedClient?.is_external}
            onRequestFlagConcern={(draftNote) => {
              setFlagConcernDraft(draftNote);
              setFlagConcernOpen(true);
            }}
          />
          {safetyOn && selectedTCId && safetyRow(say('Safety'), [say('Safety conversation'), say('Safety plan'), say('Safeguarding')].join(', '), () => openSafety())}
        </div>
      )}

      {/* Treatment Goals */}
      {activeTab === 'plan' && user && selectedClientId && (
        <TreatmentPlanEditor key={selectedClientId} therapistId={user.id} clientId={selectedClientId} clientName={selectedClient?.profile.nickname || 'your client'} onDirtyChange={markDirty} />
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
      )}

      <UnsavedChangesDialog guard={guard} />
      <DiscardChangesDialog
        open={!!leaving}
        onKeepEditing={() => setLeaving(null)}
        onDiscard={() => { const go = leaving?.go; setLeaving(null); go?.(); }}
      />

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
