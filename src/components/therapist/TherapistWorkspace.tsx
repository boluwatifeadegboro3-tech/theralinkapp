import { useState, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { riseIn } from '@/lib/motion';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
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
import { ScheduleVideoModal, ChatWindow } from '@/components/communication';
import { useVideoSessions, VideoSession } from '@/hooks/useVideoSessions';
import { videoJoinState } from '@/lib/videoJoinWindow';
import { useNavigate } from 'react-router-dom';
import type { TherapistView } from './TherapistSidebar';
import { CheckCircle2, Trash2, Target, Notebook, Video, CalendarPlus, MessageCircle, Flag, Download, MoreHorizontal, ClipboardPlus, Lightbulb, Lock, CreditCard, ClipboardList, ChevronDown, Inbox } from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { useToast } from '@/hooks/use-toast';
import { exportWorkspacePDF } from '@/lib/exportPDF';
import type { Client, Assignment } from './types';
import workspacePhoto from '@/assets/therapist-workspace-hero.webp';
import { PerClientMessagingToggle } from './PerClientMessagingToggle';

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
  initialTab?: 'clinical' | 'plan' | 'messages' | 'prep' | 'activity' | null;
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
}

export function TherapistWorkspace({
  activeClients, onNavigate, initialClientId, initialTab,
  allAssignments, prepClientId, sessionPrep, prepLoading, prepGeneratedAt,
  onPrepClientSelect, onGenerateSessionPrep, onInitialTabConsumed, onAssign,
}: TherapistWorkspaceProps) {
  const { user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const { t } = useTranslation('therapist');
  const reduceMotion = useReducedMotion();
  const [selectedClientId, setSelectedClientId] = useState<string>(activeClients[0]?.client_user_id || '');
  const [notesRefreshTrigger, setNotesRefreshTrigger] = useState(0);
  const [selectedTCId, setSelectedTCId] = useState<string>(activeClients[0]?.therapistClientId || '');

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
  // Private notes used to live on the Plan; the box stays only for clients where some were already written.
  const [hadObservations, setHadObservations] = useState(false);
  const [saving, setSaving] = useState(false);
  // Four sections. Older links that ask for "activity" land on Before the session.
  type WorkspaceTab = 'prep' | 'shared' | 'clinical' | 'plan' | 'messages' | 'payments';
  const toTab = (tab: NonNullable<TherapistWorkspaceProps['initialTab']>): WorkspaceTab => (tab === 'activity' ? 'prep' : tab);
  const [activeTab, setActiveTab] = useState<WorkspaceTab>(initialTab ? toTab(initialTab) : 'prep');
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
      // eslint-disable-next-line react-hooks/set-state-in-effect -- selectedClientId/selectedTCId are independently settable via handleClientChange, so this is a real state-correction sync (fall back to the first active client when the current selection becomes invalid), not derivable purely from props during render
      setSelectedClientId(activeClients[0].client_user_id);
      setSelectedTCId(activeClients[0].therapistClientId || '');
    }
  }, [activeClients, selectedClientId]);

  const handleClientChange = (clientUserId: string) => {
    setSelectedClientId(clientUserId);
    const client = activeClients.find(c => c.client_user_id === clientUserId);
    setSelectedTCId(client?.therapistClientId || '');
  };

  useEffect(() => {
    if (!selectedTCId || !user) return;
    const load = async () => {
      const { data } = await supabase
        .from('therapist_clients')
        .select('settings')
        .eq('id', selectedTCId)
        .eq('therapist_user_id', user.id)
        .single();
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
    load();
  }, [selectedTCId, user]);

  const saveWorkspace = async (updated: WorkspaceData): Promise<boolean> => {
    if (!selectedTCId || !user) {
      toast({ title: t('common.error'), description: t('common.couldNotSaveWorkspace'), variant: 'destructive' });
      return false;
    }
    setSaving(true);
    const { error } = await supabase
      .from('therapist_clients')
      .update({ settings: updated as unknown as import('@/integrations/supabase/types').Json })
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

  if (activeClients.length === 0) {
    return <WorkspaceEmptyState onNavigate={onNavigate} />;
  }

  // Join link opens 10 minutes before the start and stays open for 2 hours.
  const joinableSession = sessions.find((s) => videoJoinState(s.scheduled_for, s.duration_minutes, now, s.status).canJoin) || null;


  const tabs = [
    { id: 'prep', label: t('workspace.tabs.prepShort', 'Prep'), icon: ClipboardList },
    { id: 'shared', label: t('workspace.tabs.sharedShort', 'Shared'), icon: Inbox },
    { id: 'clinical', label: t('workspace.tabs.notesShort', 'Notes'), icon: Notebook },
    { id: 'plan', label: t('workspace.tabs.planShort', 'Plan'), icon: Target },
    { id: 'messages', label: t('workspace.tabs.chatShort', 'Chat'), icon: MessageCircle },
    { id: 'payments', label: t('workspace.tabs.paymentsShort', 'Pay'), icon: CreditCard },
  ];
  const nextSession = sessions
    .filter((s) => s.status === 'scheduled' && new Date(s.scheduled_for).getTime() > now.getTime() - 2 * 3600_000)
    .sort((a, b) => a.scheduled_for.localeCompare(b.scheduled_for))[0] ?? null;
  const lastSession = sessions
    .filter((s) => s.status === 'completed' || (s.status !== 'cancelled' && new Date(s.scheduled_for).getTime() < now.getTime() - 2 * 3600_000))
    .sort((a, b) => b.scheduled_for.localeCompare(a.scheduled_for))[0] ?? null;
  const clientAssignments = allAssignments.filter((a) => a.client_id === selectedClientId);
  const practicesDone = clientAssignments.filter((a) => a.status === 'completed' || !!(a as { completed_at?: string | null }).completed_at).length;
  const lastCheckInAt = selectedClient?.lastCheckIn?.created_at ?? null;
  const facts: { label: string; value: string; warm?: boolean }[] = [
    { label: t('workspace.facts.next', 'Next session'), value: nextSession ? format(new Date(nextSession.scheduled_for), 'EEE HH:mm') : t('workspace.facts.noneShort', 'None') },
    { label: t('workspace.facts.last', 'Last session'), value: lastSession ? format(new Date(lastSession.scheduled_for), 'd MMM') : t('workspace.facts.noneShort', 'None') },
    { label: t('workspace.facts.practicesShort', 'Practices'), value: clientAssignments.length ? `${practicesDone} of ${clientAssignments.length}` : '0' },
    { label: t('workspace.facts.lastCheckIn', 'Last check-in'), value: lastCheckInAt ? format(new Date(lastCheckInAt), 'd MMM') : t('workspace.facts.noneShort', 'None') },
  ];
  const glass = 'relative flex min-h-[60px] flex-col items-center justify-center gap-1.5 rounded-2xl px-2 text-center text-[13px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white disabled:opacity-60';
  const sectionHeading = 'text-xs font-semibold uppercase tracking-wider text-muted-foreground';
  const foldSummary = 'flex min-h-[44px] cursor-pointer list-none items-center justify-between gap-3 text-sm font-semibold text-foreground [&::-webkit-details-marker]:hidden';


  return (
    <div className="space-y-6 min-w-0">
      {/* Photo header: the client, private to you, and the three things a therapist does most. */}
      <section aria-labelledby="workspace-client-name" className="relative isolate -mx-5 overflow-hidden text-white md:mx-0 md:rounded-[28px]">
        <img src={workspacePhoto} alt="" width={1600} height={1000} className="absolute inset-0 -z-10 h-full w-full object-cover" />
        <span aria-hidden="true" className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(0,0,0,.45),rgba(0,0,0,.2)_35%,rgba(10,30,22,.9))]" />
        <div className="flex min-h-[290px] flex-col px-5 pb-4 pt-4 md:min-h-[300px] md:px-7 md:pb-6">
          <div className="flex items-center justify-between gap-2">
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
              <span className="flex h-[54px] w-[54px] shrink-0 items-center justify-center rounded-full border-2 border-white/60 bg-sage font-display text-[22px]" aria-hidden="true">{(selectedClient?.profile.nickname || 'Client').charAt(0).toUpperCase()}</span>
              <div className="min-w-0">
                <h2 id="workspace-client-name" className="truncate font-display text-[30px] leading-[1.08] tracking-tight md:text-[38px]">{selectedClient?.profile.nickname || 'Client'}</h2>
                {selectedClient?.connected_at && (
                  <p className="mt-0.5 text-[14px] text-white/90">{t('workspace.clientSinceLine', { month: format(new Date(selectedClient.connected_at), 'MMMM yyyy'), defaultValue: 'Client since {{month}}' })}</p>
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
                <ClipboardPlus className="h-[18px] w-[18px]" aria-hidden="true" />{t('workspace.assign', 'Assign')}
              </button>
              <button type="button" onClick={() => setActiveTab('messages')} className={`${glass} border border-white/40 bg-white/15 text-white backdrop-blur-sm hover:bg-white/25`}>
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

      {/* Four facts at a glance in one slim row. */}
      <dl className="grid grid-cols-4 rounded-[18px] border border-card-border bg-card px-1 py-3">
        {facts.map((f, i) => (
          <div key={f.label} className={`min-w-0 px-1.5 text-center ${i > 0 ? 'border-l border-border' : ''}`}>
            <dd className={`truncate text-[14px] font-semibold ${f.warm ? 'text-secondary' : 'text-foreground'}`}>{f.value}</dd>
            <dt className="mt-0.5 text-[11px] leading-tight text-muted-foreground">{f.label}</dt>
          </div>
        ))}
      </dl>

      {selectedClientId && (
        <SuggestResourceDialog
          open={suggestOpen}
          onOpenChange={setSuggestOpen}
          clientId={selectedClientId}
          clientName={selectedClient?.profile.nickname || 'Client'}
        />
      )}

      <div role="tablist" aria-label={t('workspace.sectionsAria', 'Workspace sections')} className="grid grid-cols-6 gap-1 rounded-full bg-muted p-1">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={activeTab === tab.id}
            onClick={() => setActiveTab(tab.id as typeof activeTab)}
            className={`flex h-10 min-w-0 items-center justify-center gap-1.5 rounded-full px-1 text-[13.5px] font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
              activeTab === tab.id ? 'bg-card text-forest shadow-sm' : 'text-muted-foreground hover:bg-card/60 hover:text-foreground'
            }`}
          >
            <tab.icon className="hidden h-4 w-4 shrink-0 lg:block" aria-hidden="true" />
            {tab.label}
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
      {/* Topics to talk about: both of you can add them */}
      {activeTab === 'prep' && selectedTCId && (
        <SessionAgenda key={`agenda-${selectedTCId}`} connectionId={selectedTCId} viewer="therapist" otherName={selectedClient?.profile.nickname || undefined} />
      )}

      {/* Session Prep */}
      {activeTab === 'prep' && selectedClientId && (
        <SessionPrepTab
          activeClients={selectedClient ? [selectedClient] : []}
          selectedClientId={selectedClientId}
          onClientSelect={onPrepClientSelect}
          onGenerate={() => onGenerateSessionPrep(selectedClientId)}
          sessionPrep={prepClientId === selectedClientId ? sessionPrep : null}
          isLoading={prepClientId === selectedClientId ? prepLoading : false}
          generatedAt={prepClientId === selectedClientId ? prepGeneratedAt : null}
        />
      )}

      {/* What the client chose to share */}
      {activeTab === 'shared' && selectedClientId && (
        <ClientSharedEntries
          key={`shared-${selectedClientId}`}
          clientId={selectedClientId}
          clientName={selectedClient?.profile.nickname || undefined}
        />
      )}

      {/* Session Notes */}
      {activeTab === 'clinical' && selectedClientId && user && (
        <div className="space-y-10">
          <WorkspaceClinicalContext
            key={`context-${selectedClientId}`}
            clientUserId={selectedClientId}
            clientName={selectedClient?.profile.nickname || undefined}
          />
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

      {/* Between-session activity sits with the brief: both are read before a session */}
      {activeTab === 'prep' && selectedClientId && (
        <section className="space-y-2.5" aria-labelledby="practices-sent-title">
          <div className="flex items-baseline justify-between gap-3 px-1">
            <h2 id="practices-sent-title" className="font-display text-[23px] leading-tight text-foreground">{t('workspace.sections.practicesLead', 'Practices')} <span className="italic font-light text-sage">{t('workspace.sections.practicesTail', 'you sent')}</span></h2>
            {onAssign && (
              <button type="button" onClick={() => onAssign(selectedClientId)} className="text-[13.5px] font-semibold text-forest hover:underline">+ {t('workspace.assign', 'Assign')}</button>
            )}
          </div>
          <BetweenSessionActivity assignments={clientAssignments} compact />
        </section>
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

      {/* Payments for this client */}
      {activeTab === 'payments' && user && selectedClientId && (
        <section className="space-y-3">
          <h4 className={sectionHeading}>{t('workspace.sections.sessionPayments', 'Session payments')}</h4>
          <SessionChargesCard key={selectedClientId} therapistId={user.id} clientId={selectedClientId} />
        </section>
      )}


      {/* Messages */}
      {activeTab === 'messages' && (
        selectedTCId && selectedClient ? (
          <div className="space-y-4">
          <PerClientMessagingToggle therapistClientId={selectedTCId} />
          <Card className="overflow-hidden">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center gap-2">
                <MessageCircle className="h-4 w-4 text-primary" />
                {t('clientDetail.chatWith', { name: selectedClient.profile.nickname || t('clientDetail.clientFallback') })}
              </CardTitle>

            </CardHeader>
            <CardContent className="p-0">
              <div className="h-[480px]">
                <ChatWindow
                  therapistClientId={selectedTCId}
                  otherPartyName={selectedClient.profile.nickname || 'Client'}
                  viewerRole="therapist"
                />
              </div>
            </CardContent>
          </Card>
          </div>
        ) : (
          <Card className="border-dashed">
            <CardContent className="p-8 text-center">
              <MessageCircle className="h-8 w-8 text-muted-foreground mx-auto mb-3" />
              <p className="text-sm text-muted-foreground">
                Messaging is available for connected Theralink clients.
              </p>
            </CardContent>
          </Card>
        )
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
