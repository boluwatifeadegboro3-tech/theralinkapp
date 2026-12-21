import { useState } from 'react';
import { ArrowLeft, CalendarPlus, ClipboardPlus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { SessionBriefView } from './SessionBriefView';
import { parseSessionBrief } from '@/lib/sessionBrief';

// Fictional teaching material, never a profile, invitation or clinical record.
const exampleBrief = parseSessionBrief(`1. Safety
- No open safety flags or alerts.
2. Their week
On Monday, Ella wrote about freezing during a meeting with her manager. By Thursday she had written down an opening sentence and used it in a follow-up conversation.
3. In their words
- "I knew what I wanted to say, but I went quiet when he asked me." | Sample check-in · Monday
- "Having the first sentence on paper helped me start." | Sample reflection · Thursday
4. What they are going through
- [2 entries] Difficulty speaking up with her manager, mentioned on Monday and Tuesday.
- [Helped] Ella said that preparing one opening sentence helped on Thursday.
5. They may not bring up
- [From last time] At the previous session, agreed to ask her manager to clarify priorities before taking on another deadline.
- [Coming up] A workload review is planned for next Tuesday, recorded in the previous session note.
6. They want to talk about
- From them: How to disagree without feeling I am letting someone down
7. Focus for this session
Focus: Revisit speaking up with her manager, using Thursday's conversation and the upcoming workload review.
- Ask: "What helped you get the first sentence out on Thursday?"
- Ask: "What would you like your manager to understand at the workload review?"
8. From your earlier notes
- Previous Friday: agreed to prepare a short request for clearer priorities; revisit the workload review next Tuesday.
9. Plan and goals
- Working on: communicating limits at work.
- Goal: try one clear request before the next session; Ella recorded trying it on Thursday.
Based on: fictional sample check-ins, one reflection, one practice and a previous session note.`)!;

const tabs = ['Next session', 'Shared work', 'Notes', 'Plan', 'Messages', 'Payments'] as const;
type Tab = typeof tabs[number];

export function ExampleClientWorkspace({ onRemove, onExit }: { onRemove: () => void; onExit: () => void }) {
  const [tab, setTab] = useState<Tab>('Next session');
  const [note, setNote] = useState('Previous Friday: Ella described going quiet when asked to give an update. Agreed to prepare one opening sentence and ask for clearer priorities. Revisit the workload review next Tuesday.');
  const [savedNote, setSavedNote] = useState(note);
  const [sharing, setSharing] = useState(false);
  const [title, setTitle] = useState('Prepare for the workload review');
  const [instructions, setInstructions] = useState('Write one request for clearer priorities and one example of what is already on your plate.');
  const [practice, setPractice] = useState('Prepare one opening sentence');
  const [message, setMessage] = useState('');
  const [sentMessage, setSentMessage] = useState('');
  const [booking, setBooking] = useState(false);
  return (
    <section className="mx-auto max-w-5xl space-y-8 px-5 py-6 sm:px-8" aria-labelledby="example-client-title">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button variant="ghost" onClick={onExit}><ArrowLeft className="mr-2 h-4 w-4" aria-hidden="true" />Back</Button>
        <Button variant="outline" onClick={onRemove}><Trash2 className="mr-2 h-4 w-4" aria-hidden="true" />Remove example client</Button>
      </div>
      <header className="space-y-5 rounded-[22px] border border-card-border bg-card p-6 sm:p-8">
        <p className="text-xs font-semibold uppercase tracking-wider text-primary">Example client · fictional</p>
        <h1 id="example-client-title" className="font-display text-3xl text-foreground">Ella Morgan</h1>
        <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">Explore how the week connects to the next session. Everything here is sample material. Your changes stay in this preview, are removed with the example and never reach a client.</p>
        <div className="flex flex-wrap gap-3">
          <Button onClick={() => setBooking(true)}><CalendarPlus className="mr-2 h-4 w-4" aria-hidden="true" />Book</Button>
          <Button variant="outline" onClick={() => { setTab('Shared work'); setSharing(true); }}><ClipboardPlus className="mr-2 h-4 w-4" aria-hidden="true" />Share</Button>
        </div>
        {booking && <div role="status" className="rounded-2xl bg-muted/40 p-4 text-sm leading-relaxed">In a real workspace, Book opens the date and time form for this person. No real session can be booked for the example client. <button type="button" onClick={() => setBooking(false)} className="ml-2 min-h-11 font-semibold text-primary">Close booking example</button></div>}
      </header>
      <div role="tablist" aria-label="Example workspace sections" className="flex gap-2 overflow-x-auto pb-2">
        {tabs.map((item) => <button type="button" role="tab" id={`example-tab-${item.replaceAll(' ', '-')}`} aria-controls="example-panel" aria-selected={tab === item} key={item} onClick={() => setTab(item)} className={`min-h-11 shrink-0 rounded-full px-5 text-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${tab === item ? 'bg-primary text-primary-foreground' : 'bg-muted text-foreground'}`}>{item}</button>)}
      </div>
      <div id="example-panel" role="tabpanel" aria-labelledby={`example-tab-${tab.replaceAll(' ', '-')}`} className="space-y-6">
        {tab === 'Next session' && <><h2 className="font-display text-2xl text-foreground">Before Ella’s next session</h2><SessionBriefView brief={exampleBrief} /></>}
        {tab === 'Shared work' && <>
          <h2 className="font-display text-2xl text-foreground">Shared work</h2>
          <article className="space-y-3 rounded-[22px] border border-card-border bg-card p-6"><h3 className="font-semibold">{practice}</h3><p className="text-sm leading-relaxed">Sample completed practice · Thursday</p><blockquote className="border-l-2 border-primary pl-4 text-sm leading-relaxed">“I wrote: Could we look at which deadline comes first? That made it easier to start.”</blockquote></article>
          {sharing ? <form className="space-y-4 rounded-[22px] border border-card-border bg-card p-6" onSubmit={(event) => { event.preventDefault(); if (title.trim()) { setPractice(title.trim()); setSharing(false); } }}>
            <h3 className="font-semibold">Preview sharing with Ella</h3><p className="text-sm text-muted-foreground">Try the workflow. Nothing is sent.</p>
            <Label htmlFor="example-share-title">Title</Label><Input id="example-share-title" value={title} onChange={(event) => setTitle(event.target.value)} />
            <Label htmlFor="example-share-instructions">Instructions</Label><Textarea id="example-share-instructions" value={instructions} onChange={(event) => setInstructions(event.target.value)} />
            <div className="rounded-2xl bg-muted/40 p-4 text-sm"><p className="font-semibold">{title}</p><p className="mt-2 whitespace-pre-wrap">{instructions}</p></div>
            <Button type="submit" disabled={!title.trim()}>Save sample share</Button>
          </form> : <Button variant="outline" onClick={() => setSharing(true)}>Try sharing something</Button>}
        </>}
        {tab === 'Notes' && <form className="space-y-4 rounded-[22px] border border-card-border bg-card p-6" onSubmit={(event) => { event.preventDefault(); setSavedNote(note); }}><h2 className="font-display text-2xl">Session notes</h2><Label htmlFor="example-note">Sample session note</Label><Textarea id="example-note" value={note} onChange={(event) => setNote(event.target.value)} rows={7} /><Button type="submit">Save sample note</Button><p className="text-xs leading-relaxed text-muted-foreground">Only this example changes. No clinical record is saved.</p><h3 className="font-semibold">Saved in this preview</h3><p className="whitespace-pre-wrap text-sm leading-relaxed" role="status">{savedNote}</p></form>}
        {tab === 'Plan' && <article className="space-y-5 rounded-[22px] border border-card-border bg-card p-6"><h2 className="font-display text-2xl">Treatment plan · sample</h2><div><h3 className="font-semibold">What we are working on</h3><p className="mt-2 text-sm leading-relaxed">Communicating limits at work without taking responsibility for every deadline.</p></div><div><h3 className="font-semibold">Between sessions</h3><p className="mt-2 text-sm leading-relaxed">Prepare one clear request, try it once and record what actually happened.</p></div><div><h3 className="font-semibold">Goal to review</h3><p className="mt-2 text-sm leading-relaxed">Ella recorded trying her opening sentence on Thursday. Discuss what helped and what was still difficult.</p></div></article>}
        {tab === 'Messages' && <form className="space-y-4 rounded-[22px] border border-card-border bg-card p-6" onSubmit={(event) => { event.preventDefault(); if (message.trim()) { setSentMessage(message.trim()); setMessage(''); } }}><h2 className="font-display text-2xl">Messages · sample</h2><blockquote className="rounded-2xl bg-muted/40 p-4 text-sm leading-relaxed">Ella: “Could we talk about next Tuesday’s review? I want to ask for clearer priorities.”</blockquote><Label htmlFor="example-message">Try a reply</Label><Textarea id="example-message" value={message} onChange={(event) => setMessage(event.target.value)} /><Button type="submit" disabled={!message.trim()}>Save sample reply</Button>{sentMessage && <p role="status" className="text-sm leading-relaxed">Sample reply (not sent): {sentMessage}</p>}</form>}
        {tab === 'Payments' && <article className="space-y-4 rounded-[22px] border border-card-border bg-card p-6"><h2 className="font-display text-2xl">Payments · sample</h2><p className="text-sm leading-relaxed">A real workspace shows this person’s session charges and payment status. When your card-payment setup is ready, clients pay before requesting a paid session.</p><p className="text-sm text-muted-foreground">The example has no charges or payment details. No money can be taken here.</p></article>}
      </div>
    </section>
  );
}