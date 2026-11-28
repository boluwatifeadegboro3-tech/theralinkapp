import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Brain, Notebook, ClipboardList, Target, MessageCircle, Plus, CheckCircle2, Circle, Trash2, UserPlus, Eye } from 'lucide-react';
import type { TherapistView } from './TherapistSidebar';

/**
 * Explorable, local-only sample of the client workspace for therapists with no
 * connected clients yet. Nothing here is saved or sent; every value is clearly
 * labelled as an example so no clinical record is ever invented.
 */
type Tab = 'prep' | 'clinical' | 'activity' | 'plan' | 'messages';

const TABS: { id: Tab; label: string; icon: typeof Brain }[] = [
  { id: 'prep', label: 'Session prep', icon: Brain },
  { id: 'clinical', label: 'Notes', icon: Notebook },
  { id: 'activity', label: 'Between sessions', icon: ClipboardList },
  { id: 'plan', label: 'Goals', icon: Target },
  { id: 'messages', label: 'Messages', icon: MessageCircle },
];

export function WorkspaceSamplePreview({ onNavigate }: { onNavigate?: (view: TherapistView) => void }) {
  const [tab, setTab] = useState<Tab>('prep');
  const [goals, setGoals] = useState([
    { id: 1, text: 'Notice early signs of overwhelm', done: true },
    { id: 2, text: 'Practise one grounding skill on busy days', done: false },
  ]);
  const [newGoal, setNewGoal] = useState('');
  const [note, setNote] = useState('S: Reports a stressful week at work.\nO: Engaged, calmer by end of session.\nA: Responding well to grounding.\nP: Continue daily check-ins; review sleep next time.');
  const [messages, setMessages] = useState([{ from: 'client', text: 'I tried the breathing exercise before my meeting.' }]);
  const [draft, setDraft] = useState('');

  return (
    <div className="space-y-5 min-w-0">
      <div className="rounded-2xl border border-primary/30 bg-primary/5 p-4 sm:p-5">
        <div className="flex items-start gap-3">
          <Eye className="h-5 w-5 text-primary shrink-0 mt-0.5" aria-hidden="true" />
          <div className="space-y-2">
            <p className="font-semibold text-foreground">Sample workspace — explore freely</p>
            <p className="text-sm text-muted-foreground">
              This is an example client so you can see how the workspace works. Nothing here is real or saved. When a client connects, their own details appear here.
            </p>
            <Button size="sm" className="gap-1.5" onClick={() => onNavigate?.('clients')}>
              <UserPlus className="h-3.5 w-3.5" /> Invite your first client
            </Button>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <h3 className="text-lg font-semibold text-foreground">Alex (example client)</h3>
        <Badge variant="secondary">Sample</Badge>
      </div>

      <div className="flex gap-1 bg-muted/60 border border-border rounded-xl p-1 overflow-x-auto scrollbar-hide" role="tablist" aria-label="Workspace sections">
        {TABS.map((t) => (
          <Button key={t.id} type="button" variant="ghost" role="tab" aria-selected={tab === t.id} onClick={() => setTab(t.id)}
            className={`h-9 shrink-0 rounded-lg gap-1.5 px-3 text-sm ${tab === t.id ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground'}`}>
            <t.icon className="h-3.5 w-3.5" /> {t.label}
          </Button>
        ))}
      </div>

      {tab === 'prep' && (
        <Card><CardHeader><CardTitle className="text-sm">Session prep (example)</CardTitle>
          <CardDescription>Before each session, Theralink summarises only what the client chose to share since you last met.</CardDescription></CardHeader>
          <CardContent className="space-y-2 text-sm text-foreground">
            <p>• 4 check-ins this week; stress mentioned around work deadlines.</p>
            <p>• Completed the assigned grounding exercise twice and said it "somewhat" helped.</p>
            <p>• Wrote that sleep was harder on Sunday night.</p>
            <p className="text-muted-foreground">Possible starting point: what made the grounding exercise easier to use on some days?</p>
          </CardContent></Card>
      )}

      {tab === 'clinical' && (
        <Card><CardHeader><CardTitle className="text-sm">Session notes (example)</CardTitle>
          <CardDescription>Write SOAP or free notes. In the sample, edits stay on this screen only.</CardDescription></CardHeader>
          <CardContent><Textarea aria-label="Sample session note" value={note} onChange={(e) => setNote(e.target.value)} className="min-h-[160px]" /></CardContent></Card>
      )}

      {tab === 'activity' && (
        <Card><CardHeader><CardTitle className="text-sm">Between-session activity (example)</CardTitle>
          <CardDescription>Homework, check-ins and tools the client completed and shared with you.</CardDescription></CardHeader>
          <CardContent className="space-y-2 text-sm">
            {[['Mon', 'Check-in: mood 6/10'], ['Tue', 'Homework done: 5-4-3-2-1 grounding'], ['Thu', 'Check-in: mood 5/10, note about work'], ['Sat', 'Read: How to stop overthinking']].map(([d, x]) => (
              <div key={d} className="flex gap-3 rounded-lg border border-border p-2"><span className="w-10 text-muted-foreground">{d}</span><span className="text-foreground">{x}</span></div>
            ))}
          </CardContent></Card>
      )}

      {tab === 'plan' && (
        <Card><CardHeader><CardTitle className="text-sm">Treatment goals (example)</CardTitle>
          <CardDescription>Add, tick off and remove goals — try it.</CardDescription></CardHeader>
          <CardContent className="space-y-3">
            <div className="flex gap-2">
              <Input aria-label="New sample goal" placeholder="Add a goal" value={newGoal} onChange={(e) => setNewGoal(e.target.value)} />
              <Button size="sm" aria-label="Add sample goal" onClick={() => { if (newGoal.trim()) { setGoals([...goals, { id: Date.now(), text: newGoal.trim(), done: false }]); setNewGoal(''); } }}><Plus className="h-4 w-4" /></Button>
            </div>
            {goals.map((g) => (
              <div key={g.id} className="flex items-center gap-2 rounded-lg border border-border p-2">
                <button type="button" aria-label={g.done ? 'Mark not done' : 'Mark done'} onClick={() => setGoals(goals.map((x) => x.id === g.id ? { ...x, done: !x.done } : x))}>
                  {g.done ? <CheckCircle2 className="h-4 w-4 text-primary" /> : <Circle className="h-4 w-4 text-muted-foreground" />}
                </button>
                <span className={`flex-1 text-sm ${g.done ? 'line-through text-muted-foreground' : 'text-foreground'}`}>{g.text}</span>
                <button type="button" aria-label="Remove goal" onClick={() => setGoals(goals.filter((x) => x.id !== g.id))}><Trash2 className="h-4 w-4 text-muted-foreground" /></button>
              </div>
            ))}
          </CardContent></Card>
      )}

      {tab === 'messages' && (
        <Card><CardHeader><CardTitle className="text-sm">Messages (example)</CardTitle>
          <CardDescription>Secure messaging with your client. Sample messages are not sent.</CardDescription></CardHeader>
          <CardContent className="space-y-3">
            {messages.map((m, i) => (
              <div key={i} className={`max-w-[80%] rounded-xl px-3 py-2 text-sm ${m.from === 'you' ? 'ml-auto bg-primary text-primary-foreground' : 'bg-muted text-foreground'}`}>{m.text}</div>
            ))}
            <div className="flex gap-2">
              <Input aria-label="Sample message" placeholder="Write a reply" value={draft} onChange={(e) => setDraft(e.target.value)} />
              <Button size="sm" onClick={() => { if (draft.trim()) { setMessages([...messages, { from: 'you', text: draft.trim() }]); setDraft(''); } }}>Send</Button>
            </div>
          </CardContent></Card>
      )}
    </div>
  );
}
