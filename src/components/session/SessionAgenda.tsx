import { useEffect, useId, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Check, ChevronDown, Trash2, Plus } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { BrandLoader } from '@/components/BrandLoader';
import { SESSION_TOPICS_CHANGED, buildSessionTopicText, parseSessionTopic } from '@/lib/sessionTopics';
import { format } from 'date-fns';
import { format as formatDay } from '@/lib/dateFormat';
import { Input } from '@/components/ui/input';
import { LoadFailed } from '@/components/common/LoadFailed';
import { useUnsavedChangesGuard } from '@/hooks/useUnsavedChangesGuard';
import { UnsavedChangesDialog } from '@/components/common/UnsavedChangesDialog';
import { channelId } from '@/lib/realtime';
import { useSay } from '@/i18n/plain';

const dayOf = (at: string) => formatDay(new Date(at), 'EEEE d MMMM');

/** `viewer` sets the wording: clients read it about their therapist, therapists about their client. */
export function SessionAgenda({ connectionId, viewer = 'client', otherName, asPage = false, onDirtyChange }: { connectionId: string; viewer?: 'client' | 'therapist'; otherName?: string; /** On a page of its own the list is always open. */ asPage?: boolean; onDirtyChange?: (dirty: boolean) => void }) {
  const say = useSay();
  const forTherapist = viewer === 'therapist';
  const other = otherName || (forTherapist ? say('your client') : say('your care partner'));
  const { user } = useAuth(); const qc = useQueryClient(); const { toast } = useToast(); const id = useId();
  const [text, setText] = useState(''); const [busy, setBusy] = useState(false); const [history, setHistory] = useState(false); const [open, setOpen] = useState(asPage);
  const guard = useUnsavedChangesGuard(text.trim().length > 0);
  const typed = text.trim().length > 0;
  useEffect(() => { onDirtyChange?.(typed); }, [typed, onDirtyChange]);
  const key = ['session-agenda', connectionId];
  const { data, isLoading, error, refetch } = useQuery({ queryKey: key, enabled: !!user, queryFn: async () => {
    const result = await supabase.from('session_agenda_items').select('id,text,source,discussed,author_user_id,created_at').eq('therapist_client_id', connectionId).order('created_at', { ascending: false });
    if (result.error) throw new Error('Your agenda could not be loaded.');
    return result.data ?? [];
  } });
  useEffect(() => { const refresh = () => void qc.invalidateQueries({ queryKey: ['session-agenda', connectionId] }); window.addEventListener(SESSION_TOPICS_CHANGED, refresh); return () => window.removeEventListener(SESSION_TOPICS_CHANGED, refresh); }, [connectionId, qc]);
  // Topics the other person adds or ticks off show straight away.
  useEffect(() => {
    if (!connectionId) return;
    const refresh = () => void qc.invalidateQueries({ queryKey: ['session-agenda', connectionId] });
    const channel = supabase
      .channel(`session-agenda-${connectionId}-${channelId()}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'session_agenda_items', filter: `therapist_client_id=eq.${connectionId}` }, refresh)
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [connectionId, qc]);
  const notify = (failed: boolean) => { if (failed) toast({ title: say("Couldn't save the agenda"), description: say('Please try again.'), variant: 'destructive' }); else { void qc.invalidateQueries({ queryKey: key }); window.dispatchEvent(new CustomEvent(SESSION_TOPICS_CHANGED)); } };
  const add = async () => {
    if (!user || busy || !text.trim()) return;
    setBusy(true);
    const result = await supabase.from('session_agenda_items').insert({ therapist_client_id: connectionId, author_user_id: user.id, text: buildSessionTopicText(text), source: 'manual' });
    setBusy(false); notify(!!result.error); if (!result.error) setText('');
  };
  const toggle = async (topicId: string, discussed: boolean) => { const result = await supabase.from('session_agenda_items').update({ discussed }).eq('id', topicId).eq('therapist_client_id', connectionId); notify(!!result.error); };
  const remove = async (topicId: string) => { if (!user) return; const result = await supabase.from('session_agenda_items').delete().eq('id', topicId).eq('author_user_id', user.id); notify(!!result.error); };
  const shown = (data ?? []).filter(t => t.discussed === history);

  const all = data ?? [];
  const counts = { upcoming: all.filter(t => !t.discussed).length, discussed: all.filter(t => t.discussed).length };
  const seg = (active: boolean) => `flex min-h-9 flex-1 items-center justify-center gap-1.5 rounded-full px-3 text-[13px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${active ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'}`;
  const count = (n: number, active: boolean) => <span className={`min-w-5 rounded-full px-1.5 text-[11px] leading-5 ${active ? 'bg-forest text-forest-foreground' : 'bg-background text-muted-foreground'}`}>{n}</span>;
  const leftOver = <UnsavedChangesDialog guard={guard} whatIsLost="your unsaved session topic" />;
  if (asPage) {
    return <section id="session-agenda" className="space-y-6" aria-labelledby={`${id}-title`}>
      <form onSubmit={e => { e.preventDefault(); void add(); }} className="flex items-center gap-3">
        <Input id={`${id}-text`} aria-label={say('Add a shared topic')} value={text} onChange={e => setText(e.target.value)} maxLength={200} placeholder={say('Add something to talk about')} className="h-[52px] min-w-0 flex-1 rounded-full bg-card px-5 text-[16px]" />
        <Button type="submit" disabled={busy || !text.trim() || !!error} aria-label={say('Add shared topic')} className="h-[52px] rounded-full px-6 text-[16px]">{say('Add')}</Button>
      </form>
      <div>
        <h2 id={`${id}-title`} className="px-1 font-display text-[26px] leading-tight text-foreground">{say('Topics for next session')}</h2>
        <p className="mt-1 px-1 text-[15px] leading-relaxed text-muted-foreground">{say('You and {{other}} both add to this list. What you don\'t get to stays here.', { other })}</p>
      </div>
      {isLoading ? <div className="flex justify-center p-5"><BrandLoader /></div> : error ? <LoadFailed onRetry={() => void refetch()} /> : <>
        {counts.discussed > 0 && <div role="group" aria-label={say('Show topics')} className="flex gap-1 rounded-full bg-muted p-1">
          <button type="button" aria-pressed={!history} onClick={() => setHistory(false)} className={seg(!history)}>{say('Upcoming')} {count(counts.upcoming, !history)}</button>
          <button type="button" aria-pressed={history} onClick={() => setHistory(true)} className={seg(history)}>{say('Discussed')} {count(counts.discussed, history)}</button>
        </div>}
        {shown.length > 0 ? <ul className="space-y-3">{shown.map(topic => {
          const { title, lines } = parseSessionTopic(topic.text);
          const mine = topic.author_user_id === user?.id;
          return <li key={topic.id} className="rounded-[22px] border border-card-border bg-card p-5 sm:p-6">
            <h3 className="break-words font-display text-[21px] font-normal leading-snug text-foreground">{title}</h3>
            <p className="mt-1 text-[14.5px] text-muted-foreground">{[mine ? say('Added by you') : say('Added by {{other}}', { other }), dayOf(topic.created_at)].join(', ')}</p>
            {lines.length > 0 && <dl className="mt-3 space-y-2.5">
              {lines.map((line, i) => <div key={i} className="text-[16px] leading-relaxed">
                {line.label && <dt className="text-[14px] text-muted-foreground">{line.label}</dt>}
                <dd className="break-words text-foreground">{line.value}</dd>
              </div>)}
            </dl>}
            <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2">
              <Button variant="outline" className="h-12 rounded-full px-6" aria-label={`${topic.discussed ? say('Put back') : say('Talked about it')}: ${title}`} onClick={() => void toggle(topic.id, !topic.discussed)}>{topic.discussed ? say('Put back') : say('Talked about it')}</Button>
              {mine && <Button variant="ghost" className="h-12 rounded-full px-4 text-muted-foreground" aria-label={say('Remove {{title}}', { title })} onClick={() => void remove(topic.id)}>{say('Remove')}</Button>}
            </div>
          </li>; })}</ul> : <p className="px-1 text-[16px] text-muted-foreground">{history ? say('No discussed topics yet.') : say('Nothing yet. Add something you want to talk about.')}</p>}
      </>}
      {leftOver}
    </section>;
  }
  return <section id="session-agenda" className="scroll-mt-4 space-y-3" aria-labelledby={`${id}-title`}>
    <h2 id={`${id}-title`}>
      <button type="button" aria-expanded={open} aria-controls={`${id}-panel`} onClick={() => setOpen(!open)}
        className="flex min-h-[56px] w-full items-center gap-3 rounded-2xl border border-border bg-card px-4 text-left font-sans text-[15px] font-semibold text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
        <span className="min-w-0 flex-1">{say('Topics for next session')}</span>
        {counts.upcoming > 0 && count(counts.upcoming, true)}
        <ChevronDown className={`h-4 w-4 shrink-0 text-muted-foreground transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
      </button>
    </h2>
    <div id={`${id}-panel`} hidden={!open} className="space-y-3">
    <div role="group" aria-label={say('Show topics')} className="flex gap-1 rounded-full bg-muted p-1">
      <button type="button" aria-pressed={!history} onClick={() => setHistory(false)} className={seg(!history)}>{say('Upcoming')} {count(counts.upcoming, !history)}</button>
      <button type="button" aria-pressed={history} onClick={() => setHistory(true)} className={seg(history)}>{say('Discussed')} {count(counts.discussed, history)}</button>
    </div>
    <div className="overflow-hidden rounded-2xl border border-border bg-card">
      {isLoading ? <div className="flex justify-center p-5"><BrandLoader /></div> : error ? <p role="alert" className="p-4 text-sm">{say('The agenda could not be loaded. Please refresh.')}</p> : <>
        {shown.length > 0 ? <ul className="divide-y divide-border">{shown.map(topic => {
          // A detailed note (from a Moment, exercise or check-in) shows its title, then each thing done or written on its own row.
          const { title, lines } = parseSessionTopic(topic.text);
          return <li key={topic.id} className="flex items-start gap-3 px-4 py-4">
          <button type="button" aria-label={say(topic.discussed ? 'Mark {{title}} not discussed' : 'Mark {{title}} discussed', { title })} aria-pressed={topic.discussed} onClick={() => void toggle(topic.id, !topic.discussed)}
            className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 transition-colors ${topic.discussed ? 'border-forest bg-forest text-forest-foreground' : 'border-border hover:border-forest'}`}>
            {topic.discussed && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
          </button>
          <div className="min-w-0 flex-1">
            <p className={`break-words text-[15px] font-medium leading-snug ${topic.discussed ? 'text-muted-foreground line-through' : 'text-foreground'}`}>{title}</p>
            {lines.length > 0 && <dl className="mt-2.5 space-y-2 rounded-xl bg-muted/50 px-3.5 py-3">
              {lines.map((line, i) => <div key={i} className="text-[13.5px] leading-relaxed">
                {line.label && <dt className="text-xs font-semibold uppercase tracking-[0.06em] text-muted-foreground">{line.label}</dt>}
                <dd className="break-words text-foreground">{line.value}</dd>
              </div>)}
            </dl>}
            <p className="mt-1.5 text-xs text-muted-foreground">{topic.author_user_id === user?.id ? say('Added by you') : say('Added by {{other}}', { other })} · {format(new Date(topic.created_at), 'EEE d MMM')}</p>
          </div>
          {topic.author_user_id === user?.id && <Button variant="ghost" size="icon" className="h-8 w-8 shrink-0 text-muted-foreground" aria-label={say('Remove {{title}}', { title })} onClick={() => void remove(topic.id)}><Trash2 className="h-4 w-4" /></Button>}
        </li>; })}</ul> : <p className="px-4 py-4 text-sm text-muted-foreground">{history ? say('No discussed topics yet.') : say('Nothing yet. Add something you want to talk about.')}</p>}
      </>}
      {!history && <form onSubmit={e => { e.preventDefault(); void add(); }} className="flex items-center gap-2 border-t border-border py-2 pl-4 pr-2">
        <input id={`${id}-text`} aria-label={say('Add a shared topic')} value={text} onChange={e => setText(e.target.value)} maxLength={200} placeholder={say('Add a topic')} className="min-w-0 flex-1 bg-transparent py-2 text-[15px] outline-none placeholder:text-muted-foreground" />
        <button type="submit" disabled={busy || !text.trim() || !!error} aria-label={say('Add shared topic')} className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-forest text-forest-foreground disabled:opacity-40"><Plus className="h-4 w-4" aria-hidden="true" /></button>
      </form>}
    </div>
    </div>
    {leftOver}
  </section>;
}