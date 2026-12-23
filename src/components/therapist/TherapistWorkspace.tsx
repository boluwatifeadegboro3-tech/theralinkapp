import { useState, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { riseIn } from '@/lib/motion';
import { rememberWorkspaceClient } from '@/lib/lastWorkspaceClient';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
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
import { FlagConcernDialog } from './FlagConcernDialog';
import { SuggestResourceDialog } from './SuggestResourceDialog';
import { ScheduleVideoModal } from '@/components/communication';
import { useVideoSessions } from '@/hooks/useVideoSessions';
import { videoJoinState } from '@/lib/videoJoinWindow';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { SmartBackButton } from '@/components/navigation/SmartBackButton';
import type { TherapistView } from './TherapistSidebar';
import { CheckCircle2, Trash2, Target, Notebook, Video, CalendarPlus, MessageCircle, Flag, Download, MoreHorizontal, ClipboardPlus, Lightbulb, Lock, CreditCard, ClipboardList, ChevronDown, Inbox } from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { useToast } from '@/hooks/use-toast';
import { exportWorkspacePDF } from '@/lib/exportPDF';
import type { Client, Assignment } from './types';
import workspacePhoto from '@/assets/therapist-workspace-hero.webp';
import { PerClientMessagingToggle } from './PerClientMessagingToggle';
import { LoadFailed } from '@/components/common/LoadFailed';
import { useLoadAttempt } from '@/hooks/useLoadAttempt';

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
  initialTab?: 'clinical' | 'plan' | 'messages' | 'prep' | 'activity' | 'shared' | 'payments' | null;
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
  // Five sections. Older links that ask for "activity" or "messages" land on Next session
  // (messages open from the Message button instead).
  type WorkspaceTab = 'prep' | 'shared' | 'clinical' | 'plan' | 'payments';
  const toTab = (tab: NonNullable<TherapistWorkspaceProps['initialTab']>): WorkspaceTab => (tab === 'activity' || tab === 'messages' ? 'prep' : tab);
  const urlTab = searchParams.get('view') === 'workspace' ? searchParams.get('wtab') : null;
  const savedTab: WorkspaceTab | null = urlTab === 'prep' || urlTab === 'shared' || urlTab === 'clinical' || urlTab === 'plan' || urlTab === 'payments' ? urlTab : null;
  const [activeTab, setActiveTab] = useState<WorkspaceTab>(initialTab ? toTab(initialTab) : savedTab ?? 'prep');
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
  const [scheduleOpen, setScheduleOpen] = useState(false);
  const [flagConcernOpen, setFlagConcernOpen] = useState(false);
  const [suggestOpen, setSuggestOpen] = useState(false);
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
      const { data, error } = await supabase
        .from('therapist_clients')
        .select('settings')
        .eq('id', selectedTCId)
        .eq('therapist_user_id', user.id)
        .single();
      if (cancelled) return;
      setWorkspaceFailed(!!error);
      if (data?.settings && typeof data.settings === 'object' && !Array.isArray(data.settings)) {
        const s = data.settings as Record<string, unknown>;
        setWorkspace({
          goals: (s.goals as Goal[]) || [],
          milestones: (s.milestones as string[]) || [],
          observations: (s.observations as string) || '',
        });
        setHadObservations(typeof s.observations === 'string' && s.observations.trim().length > 0);
      } else {
        setWorkspace({ goals: [], milestones: [], observations: '' });
        setHadObservations(false);
      }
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
    // The same column also holds the name this therapist gave the client, so
    // only the workspace's own parts are replaced.
    const { data: current, error: readError } = await supabase
      .from('therapist_clients')
      .select('settings')
      .eq('id', selectedTCId)
      .eq('therapist_user_id', user.id)
      .single();
    if (readError) {
      setSaving(false);
      toast({ title: t('common.error'), description: t('common.couldNotSaveWorkspace'), variant: 'destructive' });
      return false;
    }
    const kept = current?.settings && typeof current.settings === 'object' && !Array.isArray(current.settings) ? current.settings : {};
    const { error } = await supabase
      .from('therapist_clients')
      .update({ settings: { ...kept, ...updated } as unknown as import('@/integrations/supabase/types').Json })
      .eq('id', selectedTCId)
      .eq('therapist_user_id', user.id);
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
        clientName: client.profile.nickname || 'Client',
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
    { id: 'prep', label: t('workspace.tabs.nextSession', 'Next session'), short: t('workspace.tabs.nextShort', 'Next'), icon: ClipboardList },
    { id: 'shared', label: t('workspace.tabs.sharedShort', 'Shared'), short: t('workspace.tabs.sharedShort', 'Shared'), icon: Inbox },
    { id: 'clinical', label: t('workspace.tabs.notesShort', 'Notes'), short: t('workspace.tabs.notesShort', 'Notes'), icon: Notebook },
    { id: 'plan', label: t('workspace.tabs.planShort', 'Plan'), short: t('workspace.tabs.planShort', 'Plan'), icon: Target },
    { id: 'payments', label: t('workspace.tabs.payments', 'Payments'), short: t('workspace.tabs.payShort', 'Pay'), icon: CreditCard },
  ];
  const nextSession = sessions
    .filter((s) => s.status === 'scheduled' && new Date(s.scheduled_for).getTime() > now.getTime() - 2 * 3600_000)
    .sort((a, b) => a.scheduled_for.localeCompare(b.scheduled_for))[0] ?? null;
  const clientAssignments = allAssignments.filter((a) => a.client_id === selectedClientId);
  const nextSessionWhen = nextSession ? format(new Date(nextSession.scheduled_for), "EEEE d MMM, HH:mm") : null;
  const glass = 'relative flex min-h-[60px] flex-col items-center justify-center gap-1.5 rounded-2xl px-2 text-center text-[13px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white disabled:opacity-60';
  const sectionHeading = 'text-xs font-semibold uppercase tracking-wider text-muted-foreground';
  const foldSummary = 'flex min-h-[44px] cursor-pointer list-none items-center justify-between gap-3 text-sm font-semibold text-foreground [&::-webkit-details-marker]:hidden';


  return (
    <div className="space-y-6 min-w-0">
      {/* Where you are: one person's page inside Clients. */}
      <nav aria-label={t('workspace.breadcrumbAria', 'Breadcrumb')} className="hidden text-[13.5px] text-muted-foreground md:block">
        <button type="button" onClick={() => onNavigate?.('clients')} className="hover:text-foreground hover:underline">{t('therapistSidebar.items.clients', 'Clients')}</button>
        <span aria-hidden="true" className="mx-1.5 opacity-60">/</span>
        <span aria-current="page" className="font-semibold text-foreground">{selectedClient?.profile.nickname || personName}</span>
      </nav>
      {/* Photo header: the person, private to you, and the three things a therapist does most. */}
      <section aria-labelledby="workspace-client-name" className="relative isolate -mx-5 overflow-hidden text-white md:mx-0 md:rounded-[28px]">
        <img src={workspacePhoto} alt="" width={1600} height={1000} className="absolute inset-0 -z-10 h-full w-full object-cover" />
        <span aria-hidden="true" className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(0,0,0,.45),rgba(0,0,0,.2)_35%,rgba(10,30,22,.9))]" />
        <div className="flex min-h-[290px] flex-col px-5 pb-4 pt-4 md:min-h-[300px] md:px-7 md:pb-6">
          <div className="flex items-center justify-between gap-2">
            <SmartBackButton fallback="/therapist" className="text-white hover:bg-white/15 hover:text-white" />
            <p className="inline-flex items-center gap-1.5 rounded-full border border-white/40 bg-white/15 px-3 py-1.5 text-[12.5px] font-semibold backdrop-blur-sm">
              <Lock className="h-3.5 w-3.5" aria-hidden="true" />{t('workspace.privateLine', 'Private to you')}{saving && <span> · {t('workspace.saving')}</span>}
            </p>
            <div className="flex items-center gap-2">
              {activeClients.length > 1 && (
                <Select value={selectedClientId} onValueChange={handleClientChange}>
                  <SelectTrigger className="h-9 w-auto min-w-[7rem] max-w-[11rem] gap-1.5 rounded-full border-0 bg-white px-3 text-[13px] font-semibold text-forest" aria-label={t('clients.selectClient')}>
                    <SelectValue placeholder={t('clients.selectClient')} />
                  </SelectTrigger>
                  <SelectContent>
                    {activeClients.map((c) => (
                      <SelectItem key={c.client_user_id} value={c.client_user_id}>
                        {c.profile.nickname || 'Client'}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button type="button" className="flex h-9 w-9 items-center justify-center rounded-full border border-white/40 bg-white/15 backdrop-blur-sm hover:bg-white/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white" aria-label={t('workspace.showMoreOptionsAriaLabel', 'More options')}>
                    <MoreHorizontal className="h-4 w-4" aria-hidden="true" />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onSelect={() => setSuggestOpen(true)} disabled={!selectedClientId}>
                    <Lightbulb className="mr-2 h-3.5 w-3.5" /> {t('workspace.suggestResource', 'Suggest a resource')}
                  </DropdownMenuItem>
                  <DropdownMenuItem onSelect={handleExportSummary} disabled={!selectedClientId || exportingSummary}>
                    <Download className="mr-2 h-3.5 w-3.5" /> {exportingSummary ? t('workspace.exporting') : t('workspace.exportSummary')}
                  </DropdownMenuItem>
                  <DropdownMenuItem className="text-destructive focus:text-destructive" disabled={!selectedClientId} onSelect={() => { setFlagConcernDraft(''); setFlagConcernOpen(true); }}>
                    <Flag className="mr-2 h-3.5 w-3.5" /> {t('workspace.flagConcern')}
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
          <div className="mt-auto">
            <div className="flex items-center gap-3">
              <span className="flex h-12 w-12 md:h-[54px] md:w-[54px] shrink-0 items-center justify-center rounded-full border-2 border-white/60 bg-sage font-display text-[22px]" aria-hidden="true">{(selectedClient?.profile.nickname || 'Client').charAt(0).toUpperCase()}</span>
              <div className="min-w-0">
                <h2 id="workspace-client-name" className="truncate font-display text-[30px] leading-[1.08] tracking-tight md:text-[38px]">{selectedClient?.profile.nickname || 'Client'}</h2>
                {selectedClient && (
                  <p className="mt-0.5 truncate text-[13.5px] text-white/90 md:text-[14px]">
                    {selectedClient.connected_at && <>{t('workspace.sinceLine', { month: format(new Date(selectedClient.connected_at), 'MMM yyyy'), defaultValue: 'Since {{month}}' })}{' · '}</>}
                    {nextSessionWhen
                      ? t('workspace.nextSessionLine', { when: nextSessionWhen, defaultValue: 'Next session {{when}}' })
                      : t('workspace.noSessionLine', 'No session booked')}
                  </p>
                )}
              </div>
            </div>
            <div className="mt-4 grid max-w-xl grid-cols-3 gap-2">
              {joinableSession ? (
                <button type="button" onClick={() => navigate(`/session/${joinableSession.id}`)} className={`${glass} bg-white text-forest hover:bg-white/90`}>
                  <Video className="h-[18px] w-[18px]" aria-hidden="true" />{t('workspace.joinNow', 'Join video')}
                </button>
              ) : (
                <button type="button" onClick={() => setScheduleOpen(true)} disabled={!selectedTCId} className={`${glass} bg-white text-forest hover:bg-white/90`}>
                  <CalendarPlus className="h-[18px] w-[18px]" aria-hidden="true" />{t('workspace.book', 'Book')}
                </button>
              )}
              <button type="button" onClick={() => selectedClientId && onAssign?.(selectedClientId)} disabled={!selectedClientId || !onAssign} className={`${glass} border border-white/40 bg-white/15 text-white backdrop-blur-sm hover:bg-white/25`}>
                <ClipboardPlus className="h-[18px] w-[18px]" aria-hidden="true" />{t('workspace.share', 'Share')}
              </button>
              <button type="button" onClick={() => selectedTCId && onMessage?.({ therapistClientId: selectedTCId, name: selectedClient?.profile.nickname || personName })} disabled={!selectedTCId || !onMessage} className={`${glass} border border-white/40 bg-white/15 text-white backdrop-blur-sm hover:bg-white/25`}>
                <MessageCircle className="h-[18px] w-[18px]" aria-hidden="true" />{t('workspace.message', 'Message')}
              </button>
            </div>
            {joinableSession && (
              <button type="button" onClick={() => setScheduleOpen(true)} disabled={!selectedTCId} className="mt-2 text-[13px] font-semibold text-white/90 underline-offset-4 hover:underline">
                {t('workspace.bookAnother', 'Book another session')}
              </button>
            )}
          </div>
        </div>
      </section>

      {selectedClientId && (
        <SuggestResourceDialog
          open={suggestOpen}
          onOpenChange={setSuggestOpen}
          clientId={selectedClientId}
          clientName={selectedClient?.profile.nickname || 'Client'}
        />
      )}

      <div role="tablist" aria-label={t('workspace.sectionsAria', 'Workspace sections')} className="grid grid-cols-5 gap-1 rounded-full bg-muted p-1">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={activeTab === tab.id}
            aria-label={tab.id === 'shared' && newShared > 0 && activeTab !== 'shared' ? `${tab.label}, ${t('workspace.newCount', { count: newShared, defaultValue: '{{count}} new' })}` : tab.label}
            onClick={() => setActiveTab(tab.id as typeof activeTab)}
            className={`relative flex h-10 min-w-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-full px-1 text-[13px] md:text-[13.5px] font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
              activeTab === tab.id ? 'bg-card text-forest shadow-sm' : 'text-muted-foreground hover:bg-card/60 hover:text-foreground'
            }`}
          >
            <tab.icon className="hidden h-4 w-4 shrink-0 lg:block" aria-hidden="true" />
            <span aria-hidden="true" className="md:hidden">{tab.short}</span>
            <span aria-hidden="true" className="hidden md:inline">{tab.label}</span>
            {tab.id === 'shared' && newShared > 0 && activeTab !== 'shared' && (
              <>
                <span aria-hidden="true" className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-secondary md:hidden" />
                <span aria-hidden="true" className="hidden md:inline md:rounded-full md:bg-sage-pale md:px-1.5 md:py-0.5 md:text-[11px] md:font-semibold md:text-forest">
                  {t('workspace.newCount', { count: newShared, defaultValue: '{{count}} new' })}
                </span>
              </>
            )}
          </button>
        ))}
      </div>

      {/* Tab content swap. Kept as the same conditional blocks each tab already
          used (not switched to a mount-preserving pattern — see TherapistWorkspace
          notes) — this just wraps the swap in the shared fade/rise transition. */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={reduceMotion ? false : riseIn.initial}
          animate={riseIn.animate}
          exit={reduceMotion ? undefined : riseIn.exit}
          transition={reduceMotion ? { duration: 0 } : riseIn.transition}
          className={activeTab === 'prep' || activeTab === 'shared' || activeTab === 'clinical' ? 'space-y-10 pt-2' : 'space-y-10 pt-2 [&_.rounded-2xl]:rounded-none [&_.rounded-2xl]:border-x-0 [&_.rounded-2xl]:border-t-0 [&_.rounded-2xl]:bg-transparent [&_.rounded-2xl]:px-0'}
        >
      {/* Next session: the brief and topics on one side, what you shared on the other. */}
      {activeTab === 'prep' && selectedClientId && (
        <div className="grid gap-10 lg:grid-cols-[1.25fr_1fr] lg:gap-8">
          <div className="min-w-0 space-y-10">
            <SessionPrepTab
              activeClients={selectedClient ? [selectedClient] : []}
              selectedClientId={selectedClientId}
              onClientSelect={onPrepClientSelect}
              onGenerate={() => onGenerateSessionPrep(selectedClientId)}
              sessionPrep={prepClientId === selectedClientId ? sessionPrep : null}
              isLoading={prepClientId === selectedClientId ? prepLoading : false}
              generatedAt={prepClientId === selectedClientId ? prepGeneratedAt : null}
            />
            {selectedTCId && (
              <SessionAgenda key={`agenda-${selectedTCId}`} connectionId={selectedTCId} viewer="therapist" otherName={selectedClient?.profile.nickname || undefined} />
            )}
          </div>
          <section className="min-w-0 space-y-2.5" aria-labelledby="practices-sent-title">
            <div className="flex items-baseline justify-between gap-3 px-1">
              <h2 id="practices-sent-title" className="font-display text-[23px] leading-tight text-foreground">{t('workspace.sections.youShared', 'You shared')}</h2>
              {onAssign && (
                <button type="button" onClick={() => onAssign(selectedClientId)} className="text-[13.5px] font-semibold text-forest hover:underline">+ {t('workspace.shareSomething', 'Share something')}</button>
              )}
            </div>
            <BetweenSessionActivity assignments={clientAssignments} compact />
          </section>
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
      {activeTab === 'plan' && selectedClientId && (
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
        <section className="space-y-3">
          <h4 className={sectionHeading}>{t('workspace.sections.paymentsFrom', { name: personName, defaultValue: 'Payments from {{name}}' })}</h4>
          <SessionChargesCard key={selectedClientId} therapistId={user.id} clientId={selectedClientId} />
        </section>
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
