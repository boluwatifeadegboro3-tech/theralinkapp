import { useState, useEffect, useRef, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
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
import { VideoSessionCard, ScheduleVideoModal, ChatWindow } from '@/components/communication';
import { useVideoSessions, VideoSession } from '@/hooks/useVideoSessions';
import { TherapistFeatureGate } from './TherapistFeatureGate';
import type { TherapistView } from './TherapistSidebar';
import {
  ClipboardList, Plus, CheckCircle2, Circle, Trash2,
  Target, BookOpen, Notebook, Video, Download, CalendarPlus, Loader2, Pencil, CalendarClock,
   MessageCircle, ChevronRight
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { exportWorkspacePDF } from '@/lib/exportPDF';
import type { Client } from './types';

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

interface SessionNote {
  id: string;
  session_date?: string;
  created_at?: string;
  note_type?: string;
  content: string;
}

interface TherapistWorkspaceProps {
  activeClients: Client[];
  onNavigate?: (view: TherapistView) => void;
  /** Pre-select this client (e.g. arriving via a "?tab=workspace&client=" deep link) instead of defaulting to the first active client. */
  initialClientId?: string | null;
  /** Jump to the real AI session-prep view (Clients tab → this client → Prep) for the given client. */
  onOpenSessionPrep?: (clientId: string) => void;
}

export function TherapistWorkspace({ activeClients, onNavigate, initialClientId, onOpenSessionPrep }: TherapistWorkspaceProps) {
  const { user } = useAuth();
  const { toast } = useToast();
  const { t } = useTranslation('therapist');
  const [selectedClientId, setSelectedClientId] = useState<string>(activeClients[0]?.client_user_id || '');
  const [notesRefreshTrigger, setNotesRefreshTrigger] = useState(0);
  const [selectedTCId, setSelectedTCId] = useState<string>(activeClients[0]?.therapistClientId || '');

  useEffect(() => {
    if (!initialClientId) return;
    const match = activeClients.find((c) => c.client_user_id === initialClientId);
    if (match) {
      setSelectedClientId(match.client_user_id);
      setSelectedTCId(match.therapistClientId || '');
    }
  }, [initialClientId, activeClients]);
  const [workspace, setWorkspace] = useState<WorkspaceData>({ goals: [], milestones: [], observations: '' });
  const [newGoal, setNewGoal] = useState('');
  const [newMilestone, setNewMilestone] = useState('');
  const [saving, setSaving] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [activeTab, setActiveTab] = useState<'clinical' | 'plan' | 'sessions' | 'messages'>('clinical');
  const [scheduleOpen, setScheduleOpen] = useState(false);
  const saveDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const railRef = useRef<HTMLDivElement | null>(null);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const { sessions, loading: sessionsLoading, cancelSession, updateSessionStatus, getJoinUrl, refetch: refetchSessions } = useVideoSessions({
    therapistClientId: selectedTCId || undefined,
  });

  useEffect(() => {
    const validIds = activeClients.map(c => c.client_user_id);
    if (activeClients.length > 0 && !validIds.includes(selectedClientId)) {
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

  const saveWorkspace = async (updated: WorkspaceData) => {
    if (!selectedTCId || !user) return;
    setSaving(true);
    const { error } = await supabase
      .from('therapist_clients')
      .update({ settings: updated as unknown as import('@/integrations/supabase/types').Json })
      .eq('id', selectedTCId)
      .eq('therapist_user_id', user.id);
    if (error) {
      toast({ title: 'Error', description: 'Failed to save workspace.', variant: 'destructive' });
    }
    setSaving(false);
  };

  const debouncedSaveWorkspace = (updated: WorkspaceData) => {
    if (saveDebounceRef.current) clearTimeout(saveDebounceRef.current);
    saveDebounceRef.current = setTimeout(() => saveWorkspace(updated), 500);
  };

  const addGoal = () => {
    if (!newGoal.trim()) return;
    const updated: WorkspaceData = {
      ...workspace,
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
    await saveWorkspace(workspace);
    toast({ title: t('workspace.observations.saved') });
  };

  const handleExportPDF = async () => {
    if (!selectedClientId || !user) return;
    setExporting(true);
    try {
      const { data: notesData } = await supabase
        .from('therapist_session_notes')
        .select('id, session_date, created_at, note_type, content')
        .eq('therapist_id', user.id)
        .eq('client_id', selectedClientId)
        .order('session_date', { ascending: false });

      const selectedClient = activeClients.find(c => c.client_user_id === selectedClientId);
      const clientName = selectedClient?.profile.nickname || 'Client';

      const { data: connData } = await supabase
        .from('therapist_clients')
        .select('connected_at')
        .eq('id', selectedTCId)
        .single();

      await exportWorkspacePDF({
        clientName,
        connectionDate: connData?.connected_at || null,
        goals: workspace.goals,
        milestones: workspace.milestones,
        observations: workspace.observations,
        sessionNotes: ((notesData as unknown) as SessionNote[]) || [],
      });

      toast({ title: t('workspace.pdfExported'), description: t('workspace.pdfExportedDesc', { name: clientName }) });
    } catch {
      toast({ title: t('workspace.exportFailed'), description: t('workspace.exportFailedDesc'), variant: 'destructive' });
    } finally {
      setExporting(false);
    }
  };

  const handleMarkComplete = async (sessionId: string) => {
    try {
      await updateSessionStatus(sessionId, 'completed');
      toast({ title: t('workspace.sessions.markComplete'), description: 'Add session notes below.' });
      setActiveTab('clinical');
    } catch (error) {
      console.error('Failed to mark session complete:', error);
      toast({ title: 'Error', description: 'Could not update the session. Please try again.', variant: 'destructive' });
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
    return (
      <Card>
        <CardContent className="p-12 text-center">
          <ClipboardList className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-semibold mb-2">{t('workspace.noActiveClients')}</h3>
          <p className="text-muted-foreground">{t('workspace.noActiveClientsDesc')}</p>
        </CardContent>
      </Card>
    );
  }

  const now = new Date();
  const pastSessions = sessions.filter(s =>
    s.status !== 'cancelled' &&
    new Date(s.scheduled_for) < now
  );
  const upcomingSessions = sessions.filter(s =>
    s.status === 'scheduled' &&
    new Date(s.scheduled_for) >= now
  );
  // Join link opens 10 minutes before the start and stays open for 2 hours.
  const joinableSession = sessions.find((s) => {
    if (s.status === 'cancelled') return false;
    const start = new Date(s.scheduled_for).getTime();
    return Date.now() >= start - 10 * 60 * 1000 && Date.now() <= start + 2 * 60 * 60 * 1000;
  }) || null;


  const tabs = [
    { id: 'clinical', label: t('workspace.tabs.notes'), icon: Notebook },
    { id: 'plan', label: t('workspace.tabs.goals'), icon: Target },
    { id: 'messages', label: 'Messages', icon: MessageCircle },
  ];


  return (
    <div className="space-y-6">
      {/* Header + Client Select + Export */}
      <div className="flex items-center gap-3 flex-wrap justify-between">
        <div className="flex items-center gap-3 flex-wrap">
          <div className="flex items-center gap-2">
            <ClipboardList className="h-5 w-5 text-primary" />
            <h3 className="font-semibold text-foreground">{t('workspace.title')}</h3>
          </div>
          <Select value={selectedClientId} onValueChange={handleClientChange}>
            <SelectTrigger className="w-52">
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
          {saving && <span className="text-xs text-muted-foreground">{t('workspace.saving')}</span>}
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={handleExportPDF}
          disabled={exporting}
          className="gap-2 shrink-0"
        >
          {exporting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
          {exporting ? t('workspace.exporting') : t('workspace.exportPDF')}
        </Button>
      </div>

      {/* One stable navigation and action rail for the selected client. */}
      <div className="relative -mx-1">
        <div ref={railRef} onScroll={updateRailOverflow} className="flex gap-1 border-b border-border overflow-x-auto scrollbar-hide px-1 pr-9 scroll-smooth">
          {tabs.map((tab) => (
            <Button
              key={tab.id}
              type="button"
              variant="ghost"
              onClick={() => setActiveTab(tab.id as typeof activeTab)}
              className={`h-10 min-w-[132px] rounded-none flex items-center gap-1.5 px-3 py-2 text-sm font-medium border-b-2 transition-colors -mb-px whitespace-nowrap shrink-0 ${
                activeTab === tab.id
                  ? 'border-primary text-primary'
                  : 'border-transparent text-muted-foreground hover:text-foreground'
              }`}
            >
              <tab.icon className="h-3.5 w-3.5 shrink-0" />
              {tab.label}
            </Button>
          ))}
          <Button type="button" variant="ghost" className="h-10 min-w-[148px] rounded-none shrink-0 gap-1.5 text-muted-foreground" onClick={() => setScheduleOpen(true)} disabled={!selectedTCId}>
            <CalendarPlus className="h-3.5 w-3.5" /> Schedule session
          </Button>
          <Button type="button" variant="ghost" className="h-10 min-w-[132px] rounded-none shrink-0 gap-1.5 text-muted-foreground" onClick={() => onOpenSessionPrep?.(selectedClientId)} disabled={!selectedClientId || !onOpenSessionPrep}>
            <Notebook className="h-3.5 w-3.5" /> Session prep
          </Button>
          <Button type="button" variant="ghost" className="h-10 min-w-[120px] rounded-none shrink-0 gap-1.5 text-muted-foreground" onClick={() => {
            if (!joinableSession) return;
            const url = getJoinUrl(joinableSession);
            if (url) window.open(url, '_blank', 'noopener,noreferrer');
          }} disabled={!joinableSession} title={joinableSession ? 'Join the video room' : 'Available 10 minutes before a scheduled session'}>
            <Video className="h-3.5 w-3.5" /> Video call
          </Button>
        </div>
        {canScrollRight && (
          <Button type="button" variant="outline" size="icon" aria-label="Show more workspace options" onClick={() => railRef.current?.scrollBy({ left: 180, behavior: 'smooth' })} className="absolute right-1 top-1 h-8 w-8 rounded-full border-primary/30 bg-background shadow-sm">
            <ChevronRight className="h-4 w-4" />
          </Button>
        )}
      </div>


      {/* Session Notes */}
      {activeTab === 'clinical' && selectedClientId && user && (
        <div className="space-y-4">
          <SessionNotesEditor
            therapistId={user.id}
            clientId={selectedClientId}
            onSave={() => setNotesRefreshTrigger((n) => n + 1)}
          />
          <SessionNotesHistory
            therapistId={user.id}
            clientId={selectedClientId}
            refreshTrigger={notesRefreshTrigger}
          />
        </div>
      )}

      {/* Treatment Goals */}
      {activeTab === 'plan' && (
        <div className="space-y-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center gap-2">
                <Target className="h-4 w-4 text-primary" />
                {t('workspace.goals.title')}
              </CardTitle>
              <CardDescription className="text-xs">
                {t('workspace.goals.description', { name: selectedClient?.profile.nickname || 'this client' })}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex gap-2">
                <Input
                  value={newGoal}
                  onChange={(e) => setNewGoal(e.target.value)}
                  placeholder={t('workspace.goals.placeholder')}
                  onKeyDown={(e) => e.key === 'Enter' && addGoal()}
                  className="text-sm"
                />
                <Button size="sm" onClick={addGoal} className="shrink-0">
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
              {workspace.goals.length === 0 ? (
                <p className="text-sm text-muted-foreground py-4 text-center">{t('workspace.goals.noGoals')}</p>
              ) : (
                <div className="space-y-2">
                  {workspace.goals.map((goal) => (
                    <div key={goal.id} className="flex items-center gap-2 group p-2 rounded-lg hover:bg-muted/50 transition-colors">
                      <button onClick={() => toggleGoal(goal.id)} className="shrink-0 text-muted-foreground hover:text-primary transition-colors">
                        {goal.done
                          ? <CheckCircle2 className="h-4 w-4 text-primary" />
                          : <Circle className="h-4 w-4" />}
                      </button>
                      <span className={`text-sm flex-1 ${goal.done ? 'line-through text-muted-foreground' : 'text-foreground'}`}>
                        {goal.text}
                      </span>
                      {goal.done && <Badge variant="secondary" className="text-[10px]">{t('workspace.goals.done')}</Badge>}
                      <button
                        onClick={() => deleteGoal(goal.id)}
                        className="opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-destructive transition-all"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-primary" />
                {t('workspace.milestones.title')}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex gap-2">
                <Input
                  value={newMilestone}
                  onChange={(e) => setNewMilestone(e.target.value)}
                  placeholder={t('workspace.milestones.placeholder')}
                  onKeyDown={(e) => e.key === 'Enter' && addMilestone()}
                  className="text-sm"
                />
                <Button size="sm" onClick={addMilestone} variant="outline" className="shrink-0">
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
              {workspace.milestones.length === 0 ? (
                <p className="text-sm text-muted-foreground py-2 text-center">{t('workspace.milestones.noMilestones')}</p>
              ) : (
                <div className="space-y-1.5">
                  {workspace.milestones.map((m, i) => (
                    <div key={i} className="group flex items-start gap-2 text-sm text-foreground p-2 rounded-lg hover:bg-muted/50 transition-colors">
                      <CheckCircle2 className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                      <span className="flex-1">{m}</span>
                      <button
                        onClick={() => deleteMilestone(i)}
                        className="opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-destructive transition-all shrink-0"
                        title={t('workspace.milestones.delete')}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {/* Observations */}
      {activeTab === 'plan' && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-primary" />
              {t('workspace.observations.title')}
            </CardTitle>
            <CardDescription className="text-xs">
              {t('workspace.observations.description')}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <Textarea
              value={workspace.observations}
              onChange={(e) => setWorkspace({ ...workspace, observations: e.target.value })}
              placeholder={t('workspace.observations.placeholder')}
              rows={8}
              className="text-sm resize-none"
            />
            <Button onClick={saveObservations} disabled={saving} size="sm">
              {saving ? t('workspace.saving') : t('workspace.observations.save')}
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Video Sessions */}
      {activeTab === 'sessions' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="font-medium text-foreground text-sm">
              {t('workspace.sessions.title', { name: selectedClient?.profile.nickname || 'this client' })}
            </h4>
            <Button
              size="sm"
              variant="outline"
              className="gap-2"
              onClick={() => setScheduleOpen(true)}
              disabled={!selectedTCId}
            >
              <CalendarPlus className="h-4 w-4" />
              {t('workspace.sessions.scheduleBtn')}
            </Button>
          </div>

          {sessionsLoading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
          ) : sessions.length === 0 ? (
            <Card className="border-dashed">
              <CardContent className="p-8 text-center">
                <Video className="h-8 w-8 text-muted-foreground mx-auto mb-3" />
                <p className="text-sm text-muted-foreground">{t('workspace.sessions.noSessions')}</p>
                <Button size="sm" className="mt-4 gap-2" onClick={() => setScheduleOpen(true)}>
                  <CalendarPlus className="h-4 w-4" />
                  {t('workspace.sessions.scheduleFirst')}
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {upcomingSessions.length > 0 && (
                <div>
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">{t('workspace.sessions.upcoming')}</p>
                  <div className="space-y-2">
                    {upcomingSessions.map(session => (
                      <VideoSessionCard
                        key={session.id}
                        session={session}
                        onJoin={(session) => window.open(getJoinUrl(session), '_blank')}
                        onCancel={cancelSession}
                      />
                    ))}
                  </div>
                </div>
              )}

              {pastSessions.length > 0 && (
                <div>
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">{t('workspace.sessions.past')}</p>
                  <div className="space-y-2">
                    {pastSessions.map(session => (
                      <div key={session.id} className="space-y-2">
                        <VideoSessionCard
                          session={session}
                          onJoin={(session) => window.open(getJoinUrl(session), '_blank')}
                          showCancelButton={false}
                        />
                        {session.status === 'scheduled' && (
                          <div className="flex gap-2 ml-1">
                            <Button
                              size="sm"
                              variant="outline"
                              className="gap-2 text-xs"
                              onClick={() => handleMarkComplete(session.id)}
                            >
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              {t('workspace.sessions.markComplete')}
                            </Button>
                            <Button
                              size="sm"
                              className="gap-2 text-xs"
                              onClick={() => { handleMarkComplete(session.id); setActiveTab('clinical'); }}
                            >
                              <Pencil className="h-3.5 w-3.5" />
                              {t('workspace.sessions.completeAndNotes')}
                            </Button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Availability — links out to Profile (the canonical place to manage it)
          instead of duplicating the full editor for every client selected here. */}
      {activeTab === 'sessions' && (
        <div className="pt-2">
          <Button size="sm" variant="outline" className="gap-1.5" onClick={() => onNavigate?.('profile')} disabled={!onNavigate}>
            <CalendarClock className="h-3.5 w-3.5" />
            Manage weekly availability in Profile
          </Button>
        </div>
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
                Secure messaging. Clients see these in their TheraLink inbox.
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
                Messaging is available for connected TheraLink clients.
              </p>
            </CardContent>
          </Card>
        )
      )}


      {/* Schedule modal */}
      {selectedTCId && selectedClient && (
        <ScheduleVideoModal
          open={scheduleOpen}
          onOpenChange={(open) => { setScheduleOpen(open); if (!open) refetchSessions(); }}
          therapistClientId={selectedTCId}
          clientName={selectedClient.profile.nickname || 'Client'}
        />
      )}
    </div>
  );
}
