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
   MessageCircle, ChevronRight, Brain, Flag, Download, MoreHorizontal, ClipboardPlus, Lightbulb
} from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { useToast } from '@/hooks/use-toast';
import { exportWorkspacePDF } from '@/lib/exportPDF';
import type { Client, Assignment } from './types';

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
    { id: 'prep', label: t('workspace.tabs.beforeSession', 'Before the session'), icon: Brain },
    { id: 'clinical', label: t('workspace.tabs.notesShort', 'Notes'), icon: Notebook },
    { id: 'plan', label: t('workspace.tabs.planPayments', 'Plan & payments'), icon: Target },
    { id: 'messages', label: t('workspace.tabs.messages', 'Messages'), icon: MessageCircle },
  ];
  const sectionHeading = 'text-xs font-semibold uppercase tracking-wider text-muted-foreground';


  return (
    <div className="space-y-6 min-w-0">
      {/* Header card: who you're working with, then every action for them in one tidy row */}
      <div className="rounded-2xl border border-primary/15 bg-gradient-to-br from-primary/10 via-card to-card p-5 shadow-sm sm:p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-primary-foreground"><ClipboardList className="h-5 w-5" aria-hidden="true" /></span>
            <h3 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">{t('workspace.title')}</h3>
            {saving && <span className="text-xs text-muted-foreground">{t('workspace.saving')}</span>}
          </div>
          <Select value={selectedClientId} onValueChange={handleClientChange}>
            <SelectTrigger className="w-full sm:w-64 h-10 rounded-xl border-primary/25 bg-background font-medium shadow-sm" aria-label={t('clients.selectClient')}>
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
        </div>
        <div className="mt-4 flex items-center gap-3">
          <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-primary text-primary-foreground text-lg font-bold shadow-sm" aria-hidden="true">{(selectedClient?.profile.nickname || 'Client').slice(0, 2).toUpperCase()}</span>
          <div><p className="text-xl font-bold tracking-tight text-foreground">{selectedClient?.profile.nickname || 'Client'}</p><p className="mt-0.5 inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary"><span className="h-1.5 w-1.5 rounded-full bg-primary" aria-hidden="true" />Connected client</p></div>
        </div>
        <div className="mt-5 border-t border-primary/15 pt-4 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center">
          <Button type="button" size="sm" className="h-9 gap-1.5 rounded-md px-4 text-sm" onClick={() => selectedClientId && onAssign?.(selectedClientId)} disabled={!selectedClientId || !onAssign}>
            <ClipboardPlus className="h-3.5 w-3.5" /> {t('workspace.assign', 'Assign')}
          </Button>
          <Button type="button" size="sm" variant="outline" className="h-9 gap-1.5 rounded-md px-4 text-sm" onClick={() => setSuggestOpen(true)} disabled={!selectedClientId}>
            <Lightbulb className="h-3.5 w-3.5" /> {t('workspace.suggest', 'Suggest')}
          </Button>
          <Button type="button" size="sm" variant="outline" className="h-9 gap-1.5 rounded-md px-4 text-sm" onClick={() => setScheduleOpen(true)} disabled={!selectedTCId}>
            <CalendarPlus className="h-3.5 w-3.5" /> {t('workspace.schedule', 'Schedule')}
          </Button>
          <Button type="button" size="sm" variant="outline" className="h-9 gap-1.5 rounded-md px-4 text-sm" onClick={() => {
            if (!joinableSession) return;
            navigate(`/session/${joinableSession.id}`);
          }} disabled={!joinableSession} title={joinableSession ? t('workspace.joinVideoRoom') : t('workspace.availableTenMinBefore')}>
            <Video className="h-3.5 w-3.5" /> {t('workspace.videoCall')}
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button type="button" size="sm" variant="ghost" className="col-span-2 h-9 gap-1.5 rounded-md px-3 text-sm text-muted-foreground sm:col-span-1 sm:ml-auto" aria-label={t('workspace.showMoreOptionsAriaLabel')}>
                <MoreHorizontal className="h-4 w-4" /> <span className="sm:hidden">{t('workspace.more', 'More')}</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onSelect={handleExportSummary} disabled={!selectedClientId || exportingSummary}>
                <Download className="mr-2 h-3.5 w-3.5" /> {exportingSummary ? t('workspace.exporting') : t('workspace.exportSummary')}
              </DropdownMenuItem>
              <DropdownMenuItem className="text-destructive focus:text-destructive" disabled={!selectedClientId} onSelect={() => { setFlagConcernDraft(''); setFlagConcernOpen(true); }}>
                <Flag className="mr-2 h-3.5 w-3.5" /> {t('workspace.flagConcern')}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
        {!joinableSession && (
          <p className="mt-2 text-[11px] text-muted-foreground">{t('workspace.availableTenMinBefore')}</p>
        )}
      </div>

      {selectedClientId && (
        <SuggestResourceDialog
          open={suggestOpen}
          onOpenChange={setSuggestOpen}
          clientId={selectedClientId}
          clientName={selectedClient?.profile.nickname || 'Client'}
        />
      )}

      <div className="relative">
        <div ref={railRef} onScroll={updateRailOverflow} className="flex gap-1 rounded-2xl border border-border bg-muted/60 p-1 overflow-x-auto scrollbar-hide pr-10 scroll-smooth">
          {tabs.map((tab) => (
            <Button
              key={tab.id}
              type="button"
              variant="ghost"
              onClick={() => setActiveTab(tab.id as typeof activeTab)}
              className={`h-10 min-w-[100px] flex-1 justify-center rounded-xl flex items-center gap-1.5 px-3 text-sm font-semibold tactile whitespace-nowrap shrink-0 ${
                activeTab === tab.id
                  ? 'bg-card text-primary shadow-sm hover:bg-card'
                  : 'text-muted-foreground hover:bg-card/60 hover:text-foreground'
              }`}
            >
              <tab.icon className="h-3.5 w-3.5 shrink-0" />
              {tab.label}
            </Button>
          ))}

        </div>
        {canScrollRight && (
          <Button type="button" variant="outline" size="icon" aria-label={t('workspace.showMoreOptionsAriaLabel')} onClick={() => railRef.current?.scrollBy({ left: 180, behavior: 'smooth' })} className="absolute right-1 top-1 h-8 w-8 rounded-full border-primary/30 bg-background shadow-sm">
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
  );
}
