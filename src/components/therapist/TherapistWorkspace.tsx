import { useState, useEffect } from 'react';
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
import { VideoSessionCard, ScheduleVideoModal } from '@/components/communication';
import { useVideoSessions } from '@/hooks/useVideoSessions';
import {
  ClipboardList, Plus, CheckCircle2, Circle, Trash2,
  Target, BookOpen, Notebook, Video, Download, CalendarPlus, Loader2, Pencil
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
}

export function TherapistWorkspace({ activeClients }: TherapistWorkspaceProps) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [selectedClientId, setSelectedClientId] = useState<string>(activeClients[0]?.client_user_id || '');
  const [selectedTCId, setSelectedTCId] = useState<string>(activeClients[0]?.therapistClientId || '');
  const [workspace, setWorkspace] = useState<WorkspaceData>({ goals: [], milestones: [], observations: '' });
  const [newGoal, setNewGoal] = useState('');
  const [newMilestone, setNewMilestone] = useState('');
  const [saving, setSaving] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [activeTab, setActiveTab] = useState<'notes' | 'goals' | 'observations' | 'sessions'>('notes');
  const [scheduleOpen, setScheduleOpen] = useState(false);
  const [postSessionClientId, setPostSessionClientId] = useState<string | null>(null);

  // Video sessions for the selected client
  const { sessions, loading: sessionsLoading, cancelSession, updateSessionStatus, getJitsiUrl, refetch: refetchSessions } = useVideoSessions({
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

  const addGoal = () => {
    if (!newGoal.trim()) return;
    const updated: WorkspaceData = {
      ...workspace,
      goals: [...workspace.goals, { id: Date.now().toString(), text: newGoal.trim(), done: false, addedAt: new Date().toISOString() }],
    };
    setWorkspace(updated);
    saveWorkspace(updated);
    setNewGoal('');
  };

  const toggleGoal = (id: string) => {
    const updated: WorkspaceData = {
      ...workspace,
      goals: workspace.goals.map(g => g.id === id ? { ...g, done: !g.done } : g),
    };
    setWorkspace(updated);
    saveWorkspace(updated);
  };

  const deleteGoal = (id: string) => {
    const updated: WorkspaceData = {
      ...workspace,
      goals: workspace.goals.filter(g => g.id !== id),
    };
    setWorkspace(updated);
    saveWorkspace(updated);
  };

  const addMilestone = () => {
    if (!newMilestone.trim()) return;
    const updated: WorkspaceData = {
      ...workspace,
      milestones: [...workspace.milestones, newMilestone.trim()],
    };
    setWorkspace(updated);
    saveWorkspace(updated);
    setNewMilestone('');
  };

  const saveObservations = async () => {
    await saveWorkspace(workspace);
    toast({ title: 'Saved', description: 'Observations saved.' });
  };

  const handleExportPDF = async () => {
    if (!selectedClientId || !user) return;
    setExporting(true);
    try {
      // Fetch session notes (cast to any — table not yet in generated types)
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { data: notesData } = await (supabase as any)
        .from('therapist_session_notes')
        .select('id, session_date, created_at, note_type, content')
        .eq('therapist_id', user.id)
        .eq('client_id', selectedClientId)
        .order('session_date', { ascending: false });

      const selectedClient = activeClients.find(c => c.client_user_id === selectedClientId);
      const clientName = selectedClient?.profile.nickname || 'Client';

      // Find connection date
      const { data: connData } = await supabase
        .from('therapist_clients')
        .select('connected_at')
        .eq('id', selectedTCId)
        .single();

      exportWorkspacePDF({
        clientName,
        connectionDate: connData?.connected_at || null,
        goals: workspace.goals,
        milestones: workspace.milestones,
        observations: workspace.observations,
        sessionNotes: ((notesData as unknown) as SessionNote[]) || [],
      });

      toast({ title: 'PDF exported', description: `Summary for ${clientName} downloaded.` });
    } catch {
      toast({ title: 'Export failed', description: 'Could not generate PDF.', variant: 'destructive' });
    } finally {
      setExporting(false);
    }
  };

  const handleMarkComplete = async (sessionId: string) => {
    await updateSessionStatus(sessionId, 'completed');
    toast({ title: 'Session completed', description: 'Marked as complete. Add session notes below.' });
    setActiveTab('notes');
  };

  const selectedClient = activeClients.find(c => c.client_user_id === selectedClientId);

  if (activeClients.length === 0) {
    return (
      <Card>
        <CardContent className="p-12 text-center">
          <ClipboardList className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-semibold mb-2">No active clients</h3>
          <p className="text-muted-foreground">Your private workspace will appear here once you have active clients.</p>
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

  return (
    <div className="space-y-6">
      {/* Header + Client Select + Export */}
      <div className="flex items-center gap-3 flex-wrap justify-between">
        <div className="flex items-center gap-3 flex-wrap">
          <div className="flex items-center gap-2">
            <ClipboardList className="h-5 w-5 text-primary" />
            <h3 className="font-semibold text-foreground">Private Workspace</h3>
          </div>
          <Select value={selectedClientId} onValueChange={handleClientChange}>
            <SelectTrigger className="w-52">
              <SelectValue placeholder="Select client" />
            </SelectTrigger>
            <SelectContent>
              {activeClients.map((c) => (
                <SelectItem key={c.client_user_id} value={c.client_user_id}>
                  {c.profile.nickname || 'Client'}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {saving && <span className="text-xs text-muted-foreground">Saving…</span>}
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={handleExportPDF}
          disabled={exporting}
          className="gap-2 shrink-0"
        >
          {exporting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
          Export PDF
        </Button>
      </div>

      {/* Sub-nav */}
      <div className="flex gap-2 border-b border-border overflow-x-auto scrollbar-hide">
        {[
          { id: 'notes', label: 'Session Notes', icon: Notebook },
          { id: 'goals', label: 'Treatment Goals', icon: Target },
          { id: 'observations', label: 'Observations', icon: BookOpen },
          { id: 'sessions', label: 'Video Sessions', icon: Video },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as typeof activeTab)}
            className={`flex items-center gap-1.5 px-3 py-2 text-sm font-medium border-b-2 transition-colors -mb-px whitespace-nowrap ${
              activeTab === tab.id
                ? 'border-primary text-primary'
                : 'border-transparent text-muted-foreground hover:text-foreground'
            }`}
          >
            <tab.icon className="h-3.5 w-3.5" />
            {tab.label}
          </button>
        ))}
      </div>

      {/* Session Notes */}
      {activeTab === 'notes' && selectedClientId && user && (
        <div className="space-y-4">
          <SessionNotesEditor therapistId={user.id} clientId={selectedClientId} />
          <SessionNotesHistory therapistId={user.id} clientId={selectedClientId} />
        </div>
      )}

      {/* Treatment Goals */}
      {activeTab === 'goals' && (
        <div className="space-y-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center gap-2">
                <Target className="h-4 w-4 text-primary" />
                Treatment Goals
              </CardTitle>
              <CardDescription className="text-xs">
                Track therapeutic goals for {selectedClient?.profile.nickname || 'this client'}.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex gap-2">
                <Input
                  value={newGoal}
                  onChange={(e) => setNewGoal(e.target.value)}
                  placeholder="Add a treatment goal..."
                  onKeyDown={(e) => e.key === 'Enter' && addGoal()}
                  className="text-sm"
                />
                <Button size="sm" onClick={addGoal} className="shrink-0">
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
              {workspace.goals.length === 0 ? (
                <p className="text-sm text-muted-foreground py-4 text-center">No goals added yet.</p>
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
                      {goal.done && <Badge variant="secondary" className="text-[10px]">Done</Badge>}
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
                Therapy Milestones
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex gap-2">
                <Input
                  value={newMilestone}
                  onChange={(e) => setNewMilestone(e.target.value)}
                  placeholder="Record a milestone achieved..."
                  onKeyDown={(e) => e.key === 'Enter' && addMilestone()}
                  className="text-sm"
                />
                <Button size="sm" onClick={addMilestone} variant="outline" className="shrink-0">
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
              {workspace.milestones.length === 0 ? (
                <p className="text-sm text-muted-foreground py-2 text-center">No milestones recorded yet.</p>
              ) : (
                <div className="space-y-1.5">
                  {workspace.milestones.map((m, i) => (
                    <div key={i} className="flex items-start gap-2 text-sm text-foreground">
                      <CheckCircle2 className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                      {m}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {/* Observations */}
      {activeTab === 'observations' && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-primary" />
              Clinical Observations
            </CardTitle>
            <CardDescription className="text-xs">
              Private notes on patterns, behaviours, and progress observations. Not shared with the client.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <Textarea
              value={workspace.observations}
              onChange={(e) => setWorkspace({ ...workspace, observations: e.target.value })}
              placeholder="Record your private clinical observations here..."
              rows={8}
              className="text-sm resize-none"
            />
            <Button onClick={saveObservations} disabled={saving} size="sm">
              {saving ? 'Saving…' : 'Save Observations'}
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Video Sessions */}
      {activeTab === 'sessions' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="font-medium text-foreground text-sm">
              Sessions for {selectedClient?.profile.nickname || 'this client'}
            </h4>
            <Button
              size="sm"
              variant="outline"
              className="gap-2"
              onClick={() => setScheduleOpen(true)}
              disabled={!selectedTCId}
            >
              <CalendarPlus className="h-4 w-4" />
              Schedule Session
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
                <p className="text-sm text-muted-foreground">No sessions scheduled with this client yet.</p>
                <Button size="sm" className="mt-4 gap-2" onClick={() => setScheduleOpen(true)}>
                  <CalendarPlus className="h-4 w-4" />
                  Schedule First Session
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {upcomingSessions.length > 0 && (
                <div>
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">Upcoming</p>
                  <div className="space-y-2">
                    {upcomingSessions.map(session => (
                      <VideoSessionCard
                        key={session.id}
                        session={session}
                        onJoin={(roomName) => window.open(getJitsiUrl(roomName), '_blank')}
                        onCancel={cancelSession}
                      />
                    ))}
                  </div>
                </div>
              )}

              {pastSessions.length > 0 && (
                <div>
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">Past Sessions</p>
                  <div className="space-y-2">
                    {pastSessions.map(session => (
                      <div key={session.id} className="space-y-2">
                        <VideoSessionCard
                          key={session.id}
                          session={session}
                          onJoin={(roomName) => window.open(getJitsiUrl(roomName), '_blank')}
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
                              Mark Complete
                            </Button>
                            <Button
                              size="sm"
                              className="gap-2 text-xs"
                              onClick={() => { handleMarkComplete(session.id); setActiveTab('notes'); }}
                            >
                              <Pencil className="h-3.5 w-3.5" />
                              Complete & Add Notes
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
