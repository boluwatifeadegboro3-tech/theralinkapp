import { useState, useEffect, useRef, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { riseIn } from '@/lib/motion';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { SessionNotesEditor } from './SessionNotesEditor';
import { SessionNotesHistory } from './SessionNotesHistory';
import { SessionPrepTab } from './SessionPrepTab';
import { BetweenSessionActivity } from './BetweenSessionActivity';
import { WorkspaceClinicalContext } from './WorkspaceClinicalContext';
import { WorkspaceEmptyState } from './WorkspaceEmptyState';
import { TreatmentPlanEditor } from './TreatmentPlanEditor';
import { SessionChargesCard } from './SessionChargesCard';
import { FlagConcernDialog } from './FlagConcernDialog';
import { SuggestResourceDialog } from './SuggestResourceDialog';
import { ScheduleVideoModal, ChatWindow } from '@/components/communication';
import { useVideoSessions, VideoSession } from '@/hooks/useVideoSessions';
import { videoJoinState } from '@/lib/videoJoinWindow';
import { useNavigate } from 'react-router-dom';
import type { TherapistView } from './TherapistSidebar';
import {
  ClipboardList, Plus, CheckCircle2, Circle, Trash2,
  Target, BookOpen, Notebook, Video, CalendarPlus,
   MessageCircle, ChevronRight, ChevronLeft, Brain, Flag, Download, MoreHorizontal, ClipboardPlus, Lightbulb, Search
} from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { useToast } from '@/hooks/use-toast';
import { exportWorkspacePDF } from '@/lib/exportPDF';
import type { Client, Assignment } from './types';
import { format as formatDate } from '@/lib/dateFormat';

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
  const [newGoal, setNewGoal] = useState('');
  const [newMilestone, setNewMilestone] = useState('');
  const [saving, setSaving] = useState(false);
  // Four sections. Older links that ask for "activity" land on Before the session.
  type WorkspaceTab = 'prep' | 'clinical' | 'plan' | 'messages';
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
  const railRef = useRef<HTMLDivElement | null>(null);
  const [canScrollRight, setCanScrollRight] = useState(false);
  const [listQuery, setListQuery] = useState('');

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
      } else {
        setWorkspace({ goals: [], milestones: [], observations: '' });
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

  const addGoal = () => {
    if (!newGoal.trim()) return;
    const updated: WorkspaceData = {
      ...workspace,
      // eslint-disable-next-line react-hooks/purity -- addGoal is only ever invoked from onClick/onKeyDown handlers (never during render)
      goals: [...workspace.goals, { id: Date.now().toString(), text: newGoal.trim(), done: false, addedAt: new Date().toISOString() }],
    };
    setWorkspace(updated);
    debouncedSaveWorkspace(updated);
    setNewGoal('');
  };

  const toggleGoal = (id: string) => {
    const updated: WorkspaceData = {
      ...workspace,
      goals: workspace.goals.map(g => g.id === id ? { ...g, done: !g.done } : g),
    };
    setWorkspace(updated);
    debouncedSaveWorkspace(updated);
  };

  const deleteGoal = (id: string) => {
    const updated: WorkspaceData = {
      ...workspace,
      goals: workspace.goals.filter(g => g.id !== id),
    };
    setWorkspace(updated);
    debouncedSaveWorkspace(updated);
  };

  const addMilestone = () => {
    if (!newMilestone.trim()) return;
    const updated: WorkspaceData = {
      ...workspace,
      milestones: [...workspace.milestones, newMilestone.trim()],
    };
    setWorkspace(updated);
    debouncedSaveWorkspace(updated);
    setNewMilestone('');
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

  const updateRailOverflow = useCallback(() => {
    const rail = railRef.current;
    if (!rail) return;
    setCanScrollRight(rail.scrollLeft + rail.clientWidth < rail.scrollWidth - 4);
  }, []);

  useEffect(() => {
    const rail = railRef.current;
    updateRailOverflow();
    const frame = window.requestAnimationFrame(updateRailOverflow);
    const observer = rail ? new ResizeObserver(updateRailOverflow) : null;
    if (rail && observer) observer.observe(rail);
    window.addEventListener('resize', updateRailOverflow);
    return () => {
      window.cancelAnimationFrame(frame);
      observer?.disconnect();
      window.removeEventListener('resize', updateRailOverflow);
    };
  }, [updateRailOverflow, selectedClientId]);

  const selectedClient = activeClients.find(c => c.client_user_id === selectedClientId);

  if (activeClients.length === 0) {
    return <WorkspaceEmptyState onNavigate={onNavigate} />;
  }

  // Join link opens 10 minutes before the start and stays open for 2 hours.
  const joinableSession = sessions.find((s) => videoJoinState(s.scheduled_for, s.duration_minutes, now, s.status).canJoin) || null;


  const tabs = [
    { id: 'prep', label: t('workspace.tabs.beforeSessionShort', 'Before session'), icon: Brain },
    { id: 'clinical', label: t('workspace.tabs.notesShort', 'Notes'), icon: Notebook },
    { id: 'plan', label: t('workspace.tabs.planAndPayments', 'Plan and payments'), icon: Target },
    { id: 'messages', label: t('workspace.tabs.messages', 'Messages'), icon: MessageCircle },
  ];
  const sectionHeading = 'text-xs font-semibold uppercase tracking-wider text-muted-foreground';


  const clientName = selectedClient?.profile.nickname || t('workspace.clientFallback', 'Client');
  const upcoming = sessions
    .filter((s) => s.status === 'scheduled' && !videoJoinState(s.scheduled_for, s.duration_minutes, now, s.status).ended)
    .sort((x, y) => x.scheduled_for.localeCompare(y.scheduled_for))[0];
  const subline = [
    selectedClient?.connected_at
      ? t('workspace.clientSince', { date: formatDate(new Date(selectedClient.connected_at), 'MMMM yyyy'), defaultValue: 'Client since {{date}}' })
      : null,
    upcoming
      ? t('workspace.nextSessionOn', { when: formatDate(new Date(upcoming.scheduled_for), 'EEE d MMM, h:mm a'), defaultValue: 'next session {{when}}' })
      : t('workspace.noSessionBooked', 'no session booked'),
  ].filter(Boolean).join(' · ');
  const q = listQuery.trim().toLowerCase();
  const listed = activeClients.filter((c) => !q || (c.profile.nickname || '').toLowerCase().includes(q));
  const statusLine = (c: Client) => {
    if (c.hasRiskFlag) return { text: t('workspace.list.flag', 'Safety flag'), tone: 'bg-secondary' };
    if (c.moodTrend === 'down') return { text: t('workspace.list.moodDown', 'Mood dipped'), tone: 'bg-secondary' };
    if ((c.unreadMessages ?? 0) > 0) return { text: t('workspace.list.message', 'New message'), tone: 'bg-primary' };
    if (c.lastCheckIn) return { text: t('workspace.list.lastMood', { mood: c.lastCheckIn.mood_int, defaultValue: 'Mood {{mood}} out of 10' }), tone: 'bg-primary' };
    return { text: c.is_external ? t('workspace.list.external', 'Not on Theralink') : t('workspace.list.noCheckIns', 'No check-ins yet'), tone: 'bg-muted-foreground/50' };
  };

  return (
    <div className="min-w-0 xl:grid xl:grid-cols-[280px_minmax(0,1fr)] xl:gap-8">
      {/* Client list beside the open client, on computers. Smaller screens go back to Clients instead. */}
      <aside aria-label={t('workspace.list.aria', 'Your clients')} className="hidden xl:block">
        <div className="sticky top-4 space-y-3">
          <label className="flex h-11 items-center gap-2 rounded-xl border border-border bg-card px-3 text-[14px] text-muted-foreground focus-within:border-primary">
            <Search className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="sr-only">{t('workspace.list.search', 'Search clients')}</span>
            <input
              value={listQuery}
              onChange={(e) => setListQuery(e.target.value)}
              placeholder={t('workspace.list.searchPlaceholder', 'Search')}
              className="min-w-0 flex-1 bg-transparent text-foreground outline-none placeholder:text-muted-foreground"
            />
          </label>
          <ul className="space-y-1">
            {listed.map((c) => {
              const st = statusLine(c);
              const active = c.client_user_id === selectedClientId;
              const name = c.profile.nickname || t('workspace.clientFallback', 'Client');
              return (
                <li key={c.client_user_id}>
                  <button
                    type="button"
                    onClick={() => handleClientChange(c.client_user_id)}
                    aria-current={active ? 'true' : undefined}
                    className={`flex w-full items-center gap-3 rounded-2xl border px-3 py-2.5 text-left transition-colors ${active ? 'border-border bg-card shadow-sm' : 'border-transparent hover:bg-card/70'}`}
                  >
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sage-pale text-[15px] font-semibold text-forest" aria-hidden="true">{(name[0] || 'C').toUpperCase()}</span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[15px] font-semibold text-foreground">{name}</span>
                      <span className="block truncate text-[13px] text-muted-foreground">{st.text}</span>
                    </span>
                    <span className={`h-2 w-2 shrink-0 rounded-full ${st.tone}`} aria-hidden="true" />
                  </button>
                </li>
              );
            })}
            {listed.length === 0 && (
              <li className="px-3 py-2 text-[14px] text-muted-foreground">{t('workspace.list.none', 'No clients match.')}</li>
            )}
          </ul>
          {onNavigate && (
            <button type="button" onClick={() => onNavigate('clients')} className="px-3 text-[14px] font-semibold text-primary hover:underline">
              {t('workspace.list.manage', 'Invite or manage clients')}
            </button>
          )}
        </div>
      </aside>

    <div className="space-y-6 min-w-0">
      {onNavigate && (
        <button type="button" onClick={() => onNavigate('clients')} className="-ml-1 inline-flex h-10 items-center gap-1 rounded-lg px-1 text-[15px] font-medium text-muted-foreground hover:text-foreground xl:hidden">
          <ChevronLeft className="h-5 w-5" aria-hidden="true" />
          {t('workspace.allClients', 'All clients')}
        </button>
      )}
      {/* Who this is, then everything you can do for them. */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center">
        <div className="flex min-w-0 flex-1 items-center gap-4">
          <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-primary text-[22px] font-semibold text-primary-foreground" aria-hidden="true">{(clientName[0] || 'C').toUpperCase()}</span>
          <div className="min-w-0">
            <h2 className="font-display text-[30px] leading-tight text-foreground sm:text-[34px]">{clientName}</h2>
            <p className="text-[14px] text-muted-foreground">
              {subline}
              {saving && <span className="ml-2">· {t('workspace.saving')}</span>}
            </p>
          </div>
        </div>
        <div className="grid grid-cols-[repeat(3,minmax(0,1fr))_44px] gap-2 sm:flex sm:flex-wrap sm:items-center">
          {joinableSession && (
            <Button type="button" className="col-span-4 h-11 gap-2 rounded-xl px-4 text-[14px] font-semibold sm:col-span-1" onClick={() => navigate(`/session/${joinableSession.id}`)}>
              <Video className="h-4 w-4" aria-hidden="true" /> {t('workspace.joinVideo', 'Join video')}
            </Button>
          )}
          <Button type="button" variant="outline" className="h-11 gap-2 rounded-xl px-2 text-[14px] font-semibold sm:px-4" onClick={() => setActiveTab('messages')} disabled={!selectedTCId}>
            <MessageCircle className="h-4 w-4 hidden sm:block" aria-hidden="true" /> {t('workspace.message', 'Message')}
          </Button>
          <Button type="button" variant="outline" className="h-11 gap-2 rounded-xl px-2 text-[14px] font-semibold sm:px-4" onClick={() => setScheduleOpen(true)} disabled={!selectedTCId}>
            <CalendarPlus className="h-4 w-4 hidden sm:block" aria-hidden="true" /> {t('workspace.book', 'Book')}
          </Button>
          <Button type="button" className="h-11 gap-2 rounded-xl px-2 text-[14px] font-semibold sm:px-4" onClick={() => selectedClientId && onAssign?.(selectedClientId)} disabled={!selectedClientId || !onAssign}>
            <ClipboardPlus className="h-4 w-4 hidden sm:block" aria-hidden="true" /> {t('workspace.setPractice', 'Set a practice')}
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button type="button" variant="ghost" size="icon" className="h-11 w-11 rounded-xl text-muted-foreground" aria-label={t('workspace.showMoreOptionsAriaLabel')}>
                <MoreHorizontal className="h-5 w-5" aria-hidden="true" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onSelect={() => setSuggestOpen(true)} disabled={!selectedClientId}>
                <Lightbulb className="mr-2 h-3.5 w-3.5" /> {t('workspace.suggest', 'Suggest a resource')}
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

      {selectedClientId && (
        <SuggestResourceDialog
          open={suggestOpen}
          onOpenChange={setSuggestOpen}
          clientId={selectedClientId}
          clientName={selectedClient?.profile.nickname || 'Client'}
        />
      )}

      <div className="relative -mx-1">
        <div ref={railRef} onScroll={updateRailOverflow} role="tablist" aria-label={clientName} className="flex gap-1 overflow-x-auto scrollbar-hide border-b border-border px-1 pr-10 scroll-smooth">
          {tabs.map((tab) => {
            const selected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setActiveTab(tab.id as typeof activeTab)}
                className={`-mb-px h-12 shrink-0 whitespace-nowrap border-b-2 px-4 text-[15px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest/40 ${
                  selected ? 'border-forest font-semibold text-forest' : 'border-transparent font-medium text-muted-foreground hover:text-foreground'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
        {canScrollRight && (
          <Button type="button" variant="outline" size="icon" aria-label={t('workspace.moreSectionsAriaLabel', 'More sections')} onClick={() => railRef.current?.scrollBy({ left: 180, behavior: 'smooth' })} className="absolute right-1 top-2 h-8 w-8 rounded-full bg-background shadow-sm">
            <ChevronRight className="h-4 w-4" />
          </Button>
        )}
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
          className="space-y-6 [&_.rounded-2xl]:rounded-none [&_.rounded-2xl]:border-x-0 [&_.rounded-2xl]:border-t-0 [&_.rounded-2xl]:bg-transparent [&_.rounded-2xl]:px-0"
        >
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

      {/* Session Notes */}
      {activeTab === 'clinical' && selectedClientId && user && (
        <div className="space-y-4">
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
        <section className="space-y-3">
          <h4 className={sectionHeading}>{t('workspace.sections.sinceLastSession', 'Since the last session')}</h4>
          <BetweenSessionActivity assignments={allAssignments.filter((a) => a.client_id === selectedClientId)} />
        </section>
      )}

      {/* Treatment Goals */}
      {activeTab === 'plan' && user && selectedClientId && (
        <TreatmentPlanEditor key={selectedClientId} therapistId={user.id} clientId={selectedClientId} clientName={selectedClient?.profile.nickname || 'your client'} />
      )}
      {activeTab === 'plan' && (
        <div className="flex flex-col gap-6">
          <section className="min-w-0 border-b border-border pb-6">
            <div className="mb-4 flex items-start gap-3">
              <span className="h-9 w-9 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                <Target className="h-4 w-4 text-primary" strokeWidth={1.6} />
              </span>
              <div className="space-y-0.5 pt-0.5">
                <CardTitle className="text-sm">{t('workspace.goals.title')}</CardTitle>
                <CardDescription className="text-xs">
                  {t('workspace.goals.description', { name: selectedClient?.profile.nickname || 'this client' })}
                </CardDescription>
              </div>
            </div>
            <div className="space-y-4">
              <div className="flex gap-2">
                <Input
                  value={newGoal}
                  onChange={(e) => setNewGoal(e.target.value)}
                  placeholder={t('workspace.goals.placeholder')}
                  onKeyDown={(e) => e.key === 'Enter' && addGoal()}
                  className="text-sm min-w-0"
                />
                <Button size="sm" onClick={addGoal} className="shrink-0" aria-label={t('workspace.goals.addAria')}>
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
              {workspace.goals.length === 0 ? (
                <p className="text-sm text-muted-foreground py-4 text-center border border-dashed border-border rounded-xl">{t('workspace.goals.noGoals')}</p>
              ) : (
                <div className="space-y-2">
                  {workspace.goals.map((goal) => (
                    <div key={goal.id} className="flex items-center gap-2 group p-2 rounded-lg hover:bg-muted/50 tactile">
                      <Button variant="ghost" size="icon" aria-label={goal.text} aria-pressed={goal.done} onClick={() => toggleGoal(goal.id)} className="h-9 w-9 shrink-0 text-muted-foreground hover:text-primary transition-colors">
                        {goal.done
                          ? <CheckCircle2 className="h-4 w-4 text-primary" />
                          : <Circle className="h-4 w-4" />}
                      </Button>
                      <span className={`text-sm flex-1 ${goal.done ? 'line-through text-muted-foreground' : 'text-foreground'}`}>
                        {goal.text}
                      </span>
                      {goal.done && <Badge variant="secondary" className="text-[10px]">{t('workspace.goals.done')}</Badge>}
                      <Button variant="ghost" size="icon"
                        aria-label={t("workspace.milestones.delete")}
                        onClick={() => deleteGoal(goal.id)}
                        className="h-9 w-9 text-muted-foreground hover:text-destructive transition-all"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>

          <section className="min-w-0 border-b border-border pb-6">
            <div className="mb-4 flex items-start gap-3">
              <span className="h-9 w-9 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                <CheckCircle2 className="h-4 w-4 text-primary" strokeWidth={1.6} />
              </span>
              <div className="pt-0.5">
                <CardTitle className="text-sm">{t('workspace.milestones.title')}</CardTitle>
              </div>
            </div>
            <div className="space-y-4">
              <div className="flex gap-2">
                <Input
                  value={newMilestone}
                  onChange={(e) => setNewMilestone(e.target.value)}
                  placeholder={t('workspace.milestones.placeholder')}
                  onKeyDown={(e) => e.key === 'Enter' && addMilestone()}
                  className="text-sm min-w-0"
                />
                <Button size="sm" onClick={addMilestone} variant="outline" className="shrink-0" aria-label={t('workspace.milestones.addAria')}>
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
              {workspace.milestones.length === 0 ? (
                <p className="text-sm text-muted-foreground py-4 text-center border border-dashed border-border rounded-xl">{t('workspace.milestones.noMilestones')}</p>
              ) : (
                <div className="space-y-1.5">
                  {workspace.milestones.map((m, i) => (
                    <div key={i} className="group flex items-start gap-2 text-sm text-foreground p-2 rounded-lg hover:bg-muted/50 tactile">
                      <CheckCircle2 className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                      <span className="flex-1">{m}</span>
                      <Button variant="ghost" size="icon"
                        onClick={() => deleteMilestone(i)}
                        className="h-9 w-9 text-muted-foreground hover:text-destructive transition-all shrink-0"
                        title={t('workspace.milestones.delete')}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>
        </div>
      )}

      {/* Observations */}
      {activeTab === 'plan' && (
        <section className="min-w-0 border-b border-border pb-6">
          <div className="mb-4 flex items-start gap-3">
            <span className="h-9 w-9 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
              <BookOpen className="h-4 w-4 text-primary" strokeWidth={1.6} />
            </span>
            <div className="space-y-0.5 pt-0.5">
              <CardTitle className="text-sm">{t('workspace.observations.title')}</CardTitle>
              <CardDescription className="text-xs">
                {t('workspace.observations.description')}
              </CardDescription>
            </div>
          </div>
          <div className="space-y-4">
            <Textarea
              value={workspace.observations}
              onChange={(e) => setWorkspace({ ...workspace, observations: e.target.value })}
              placeholder={t('workspace.observations.placeholder')}
              rows={5}
              className="text-sm resize-none"
            />
            <Button onClick={saveObservations} disabled={saving} size="sm">
              {saving ? t('workspace.saving') : t('workspace.observations.save')}
            </Button>
          </div>
        </section>
      )}

      {/* Payments for this client */}
      {activeTab === 'plan' && user && selectedClientId && (
        <section className="space-y-3">
          <h4 className={sectionHeading}>{t('workspace.sections.sessionPayments', 'Session payments')}</h4>
          <SessionChargesCard key={selectedClientId} therapistId={user.id} clientId={selectedClientId} />
        </section>
      )}


      {/* Messages */}
      {activeTab === 'messages' && (
        selectedTCId && selectedClient ? (
          <Card className="overflow-hidden">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center gap-2">
                <MessageCircle className="h-4 w-4 text-primary" />
                Chat with {selectedClient.profile.nickname || 'this client'}
              </CardTitle>
              <CardDescription className="text-xs">
                Secure messaging. Clients see these in their Theralink inbox.
              </CardDescription>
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
    </div>
  );
}
