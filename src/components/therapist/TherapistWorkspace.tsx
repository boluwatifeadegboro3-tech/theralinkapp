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
import {
  ClipboardList, Plus, CheckCircle2, Circle, Trash2,
  Target, BookOpen, Notebook
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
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
  const [activeTab, setActiveTab] = useState<'notes' | 'goals' | 'observations'>('notes');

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

  return (
    <div className="space-y-6">
      {/* Header + Client Select */}
      <div className="flex items-center gap-4 flex-wrap">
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

      {/* Sub-nav */}
      <div className="flex gap-2 border-b border-border pb-0">
        {[
          { id: 'notes', label: 'Session Notes', icon: Notebook },
          { id: 'goals', label: 'Treatment Goals', icon: Target },
          { id: 'observations', label: 'Observations', icon: BookOpen },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as typeof activeTab)}
            className={`flex items-center gap-1.5 px-3 py-2 text-sm font-medium border-b-2 transition-colors -mb-px ${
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
              {/* Add goal */}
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

              {/* Goals list */}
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

          {/* Milestones */}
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
    </div>
  );
}
