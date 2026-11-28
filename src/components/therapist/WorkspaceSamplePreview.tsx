import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import {
  Brain, Notebook, ClipboardList, Target, MessageCircle, Plus, CheckCircle2, Circle, Trash2, UserPlus, Eye,
  ClipboardPlus, Lightbulb, CalendarPlus, Video, ChevronDown, User,
} from 'lucide-react';
import type { TherapistView } from './TherapistSidebar';

/**
 * Explorable, local-only sample of the client workspace for therapists with no
 * connected clients yet. It is folded behind "View sample workspace" and is only
 * rendered while the therapist has no active clients. Nothing here is saved or
 * sent; every value is labelled as an example so no clinical record is invented.
 */
type Tab = 'prep' | 'clinical' | 'activity' | 'plan' | 'messages';

const TABS: { id: Tab; label: string; icon: typeof Brain }[] = [
  { id: 'prep', label: 'Session prep', icon: Brain },
  { id: 'clinical', label: 'Notes', icon: Notebook },
  { id: 'activity', label: 'Between sessions', icon: ClipboardList },
  { id: 'plan', label: 'Goals', icon: Target },
  { id: 'messages', label: 'Messages', icon: MessageCircle },
];

const SOAP = [
  { key: 's', label: 'Subjective', initial: 'Reports a stressful week at work; sleep harder on Sunday.' },
  { key: 'o', label: 'Objective', initial: 'Engaged, settled by the end of the session.' },
  { key: 'a', label: 'Assessment', initial: 'Grounding appears helpful on busier days.' },
  { key: 'p', label: 'Plan', initial: 'Continue daily check-ins; review sleep next session.' },
] as const;

function SampleWorkspace({ onNavigate }: { onNavigate?: (view: TherapistView) => void }) {
  const [tab, setTab] = useState<Tab>('prep');
  const [notice, setNotice] = useState('');
  const [goals, setGoals] = useState([
    { id: 1, text: 'Notice early signs of overwhelm', done: true },
    { id: 2, text: 'Practise one grounding skill on busy days', done: false },
  ]);
  const [newGoal, setNewGoal] = useState('');
  const [privateNote, setPrivateNote] = useState('Ask about the new manager next time.');
  const [soap, setSoap] = useState<Record<string, string>>(Object.fromEntries(SOAP.map((s) => [s.key, s.initial])));
  const [savedNotes, setSavedNotes] = useState<string[]>(['Last week — introduced 5-4-3-2-1 grounding.']);
  const [messages, setMessages] = useState([{ from: 'client', text: 'I tried the breathing exercise before my meeting.' }]);
  const [draft, setDraft] = useState('');
  const [prepReady, setPrepReady] = useState(true);

  const sample = (what: string) => setNotice(`${what} works the same way for a real client. In the sample nothing is sent or saved.`);
  const addGoal = () => { if (newGoal.trim()) { setGoals([...goals, { id: Date.now(), text: newGoal.trim(), done: false }]); setNewGoal(''); } };

  return (
    <div className="space-y-6 min-w-0">
      <div className="border-b border-border pb-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2">
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-primary/10 font-semibold text-primary" aria-hidden="true">A</span>
            <div><h3 className="text-xl font-semibold text-foreground">Alex</h3><p className="text-xs text-muted-foreground">Example client · Age 29 · Work stress, sleep</p></div>
            <Badge variant="secondary">Sample</Badge>
          </div>
          <div className="flex h-10 w-full items-center gap-2 rounded-md border border-input bg-background px-3 text-sm sm:w-60">
            <User className="h-4 w-4 text-muted-foreground" aria-hidden="true" /> Alex (example client)
          </div>
        </div>
        <div className="mt-4 border-t border-border/70 pt-4 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center">
          <Button size="sm" className="h-9 gap-1.5 rounded-md px-4 text-sm" onClick={() => sample('Assigning homework')}><ClipboardPlus className="h-3.5 w-3.5" /> Assign</Button>
          <Button size="sm" variant="outline" className="h-9 gap-1.5 rounded-md px-4 text-sm" onClick={() => sample('Suggesting a resource')}><Lightbulb className="h-3.5 w-3.5" /> Suggest</Button>
          <Button size="sm" variant="outline" className="h-9 gap-1.5 rounded-md px-4 text-sm" onClick={() => sample('Scheduling a session')}><CalendarPlus className="h-3.5 w-3.5" /> Schedule</Button>
          <Button size="sm" variant="outline" className="h-9 gap-1.5 rounded-md px-4 text-sm" onClick={() => sample('The video room')}><Video className="h-3.5 w-3.5" /> Video call</Button>
        </div>
        {notice && <p role="status" className="mt-3 rounded-lg bg-muted px-3 py-2 text-xs text-muted-foreground">{notice}</p>}
      </div>

      <div className="flex gap-3 border-b border-border overflow-x-auto scrollbar-hide" role="tablist" aria-label="Workspace sections">
        {TABS.map((t) => (
          <Button key={t.id} type="button" variant="ghost" role="tab" aria-selected={tab === t.id} onClick={() => setTab(t.id)}
            className={`h-12 shrink-0 rounded-none border-b-2 gap-1.5 px-2 text-sm ${tab === t.id ? 'border-primary text-primary bg-transparent' : 'border-transparent text-muted-foreground'}`}>
            <t.icon className="h-3.5 w-3.5" /> {t.label}
          </Button>
        ))}
      </div>

      {tab === 'prep' && (
        <Card className="rounded-none border-x-0 border-t-0 bg-transparent shadow-none"><CardHeader className="px-0"><CardTitle className="text-sm">Session prep</CardTitle>
          <CardDescription>Before each session, Theralink summarises only what the client chose to share since you last met.</CardDescription></CardHeader>
          <CardContent className="px-0 space-y-3 text-sm text-foreground">
            {prepReady ? (<>
              <p>• 4 check-ins this week; stress mentioned around work deadlines.</p>
              <p>• Completed the assigned grounding exercise twice and said it "somewhat" helped.</p>
              <p>• Wrote that sleep was harder on Sunday night.</p>
              <p className="text-muted-foreground">Possible starting point: what made the grounding exercise easier to use on some days?</p>
            </>) : <p className="text-muted-foreground">No summary yet.</p>}
            <Button size="sm" variant="outline" onClick={() => setPrepReady(true)}>{prepReady ? 'Refresh summary' : 'Prepare summary'}</Button>
          </CardContent></Card>
      )}

      {tab === 'clinical' && (
        <div className="space-y-4">
          <Card className="rounded-none border-x-0 border-t-0 bg-transparent shadow-none"><CardHeader className="px-0"><CardTitle className="text-sm">Client context</CardTitle></CardHeader>
            <CardContent className="flex flex-col gap-3 px-0 text-sm">
              <p><span className="text-muted-foreground">Age:</span> 29</p>
              <p><span className="text-muted-foreground">Focus areas:</span> Work stress, sleep</p>
              <p className="break-words"><span className="text-muted-foreground">Intake:</span> "I want to stop feeling on edge before work."</p>
            </CardContent></Card>
          <Card className="rounded-none border-x-0 border-t-0 bg-transparent shadow-none"><CardHeader className="px-0"><CardTitle className="text-sm">Session note (SOAP)</CardTitle>
            <CardDescription>Fill in any field and save — in the sample, notes stay on this screen only.</CardDescription></CardHeader>
            <CardContent className="px-0 space-y-3">
              {SOAP.map((s) => (
                <div key={s.key} className="space-y-1">
                  <Label htmlFor={`sample-soap-${s.key}`}>{s.label}</Label>
                  <Textarea id={`sample-soap-${s.key}`} value={soap[s.key]} onChange={(e) => setSoap({ ...soap, [s.key]: e.target.value })} className="min-h-[70px]" />
                </div>
              ))}
              <Button size="sm" onClick={() => { setSavedNotes([`Today — ${soap.s || 'Note'}`, ...savedNotes]); setNotice('Note added to the history below (sample only).'); }}>Save note</Button>
            </CardContent></Card>
          <Card className="rounded-none border-x-0 border-t-0 bg-transparent shadow-none"><CardHeader className="px-0"><CardTitle className="text-sm">Note history</CardTitle></CardHeader>
            <CardContent className="px-0 space-y-2 text-sm">
              {savedNotes.map((n, i) => <p key={i} className="rounded-lg border border-border p-2">{n}</p>)}
            </CardContent></Card>
        </div>
      )}

      {tab === 'activity' && (
        <Card className="rounded-none border-x-0 border-t-0 bg-transparent shadow-none"><CardHeader className="px-0"><CardTitle className="text-sm">Between-session activity</CardTitle>
          <CardDescription>Homework, check-ins and tools the client completed and shared with you.</CardDescription></CardHeader>
          <CardContent className="px-0 space-y-2 text-sm">
            {[['Mon', 'Check-in: mood 6/10'], ['Tue', 'Homework done: 5-4-3-2-1 grounding — "somewhat helped"'], ['Thu', 'Check-in: mood 5/10, note about work'], ['Sat', 'Read: How to stop overthinking']].map(([d, x]) => (
              <div key={d} className="flex gap-3 rounded-lg border border-border p-2"><span className="w-10 text-muted-foreground">{d}</span><span className="text-foreground">{x}</span></div>
            ))}
          </CardContent></Card>
      )}

      {tab === 'plan' && (
        <div className="flex flex-col gap-6">
          <Card className="rounded-none border-x-0 border-t-0 bg-transparent shadow-none"><CardHeader className="px-0"><CardTitle className="text-sm">Treatment goals</CardTitle>
            <CardDescription>Add, tick off and remove goals — try it.</CardDescription></CardHeader>
            <CardContent className="px-0 space-y-3">
              <div className="flex gap-2">
                <Input aria-label="New sample goal" placeholder="Add a goal" value={newGoal} onChange={(e) => setNewGoal(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && addGoal()} />
                <Button size="sm" aria-label="Add sample goal" onClick={addGoal}><Plus className="h-4 w-4" /></Button>
              </div>
              {goals.map((g) => (
                <div key={g.id} className="flex items-center gap-2 rounded-lg border border-border p-2">
                  <button type="button" aria-label={g.done ? `Mark "${g.text}" not done` : `Mark "${g.text}" done`} onClick={() => setGoals(goals.map((x) => x.id === g.id ? { ...x, done: !x.done } : x))}>
                    {g.done ? <CheckCircle2 className="h-4 w-4 text-primary" /> : <Circle className="h-4 w-4 text-muted-foreground" />}
                  </button>
                  <span className={`flex-1 text-sm ${g.done ? 'line-through text-muted-foreground' : 'text-foreground'}`}>{g.text}</span>
                  <button type="button" aria-label={`Remove "${g.text}"`} onClick={() => setGoals(goals.filter((x) => x.id !== g.id))}><Trash2 className="h-4 w-4 text-muted-foreground" /></button>
                </div>
              ))}
            </CardContent></Card>
          <Card className="rounded-none border-x-0 border-t-0 bg-transparent shadow-none"><CardHeader className="px-0"><CardTitle className="text-sm">Private notes</CardTitle>
            <CardDescription>Only you see these.</CardDescription></CardHeader>
            <CardContent className="px-0"><Textarea aria-label="Sample private notes" value={privateNote} onChange={(e) => setPrivateNote(e.target.value)} className="min-h-[120px]" /></CardContent></Card>
        </div>
      )}

      {tab === 'messages' && (
        <Card className="rounded-none border-x-0 border-t-0 bg-transparent shadow-none"><CardHeader className="px-0"><CardTitle className="text-sm">Messages</CardTitle>
          <CardDescription>Secure messaging with your client. Sample messages are not sent.</CardDescription></CardHeader>
          <CardContent className="px-0 space-y-3">
            {messages.map((m, i) => (
              <div key={i} className={`max-w-[80%] rounded-xl px-3 py-2 text-sm ${m.from === 'you' ? 'ml-auto bg-primary text-primary-foreground' : 'bg-muted text-foreground'}`}>{m.text}</div>
            ))}
            <div className="flex gap-2">
              <Input aria-label="Sample message" placeholder="Write a reply" value={draft} onChange={(e) => setDraft(e.target.value)} />
              <Button size="sm" onClick={() => { if (draft.trim()) { setMessages([...messages, { from: 'you', text: draft.trim() }]); setDraft(''); } }}>Send</Button>
            </div>
          </CardContent></Card>
      )}

      <Button variant="outline" className="gap-1.5" onClick={() => onNavigate?.('clients')}><UserPlus className="h-4 w-4" /> Invite your first client</Button>
    </div>
  );
}

export function WorkspaceSamplePreview({ onNavigate, defaultOpen = false }: { onNavigate?: (view: TherapistView) => void; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="space-y-6 min-w-0">
      <div className="border-b border-border pb-5 space-y-3">
        <div className="flex items-center gap-2">
          <ClipboardList className="h-5 w-5 text-primary" aria-hidden="true" />
          <h3 className="text-lg font-semibold text-foreground">{open ? 'Explore the sample' : 'Client workspace'}</h3>
        </div>
        <p className="text-sm text-muted-foreground">When a client connects, their session prep, notes, activity, goals and messages appear here.</p>
        <div className="flex flex-wrap gap-2">
          <Button size="sm" className="gap-1.5" onClick={() => onNavigate?.('clients')}><UserPlus className="h-3.5 w-3.5" /> Invite your first client</Button>
          <Button size="sm" variant="outline" className="gap-1.5" aria-expanded={open} aria-controls="sample-workspace" onClick={() => setOpen(!open)}>
            <Eye className="h-3.5 w-3.5" /> {open ? 'Hide sample workspace' : 'View sample workspace'}
            <ChevronDown className={`h-3.5 w-3.5 transition-transform ${open ? 'rotate-180' : ''}`} />
          </Button>
        </div>
      </div>
      {open && <div id="sample-workspace"><SampleWorkspace onNavigate={onNavigate} /></div>}
    </div>
  );
}
