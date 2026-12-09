import { useEffect, useId, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Check, Trash2, Plus, RefreshCw } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { BrandLoader } from '@/components/BrandLoader';
import { SESSION_TOPICS_CHANGED, buildSessionTopicText } from '@/lib/sessionTopics';
import { useUnsavedChangesGuard } from '@/hooks/useUnsavedChangesGuard';
import { UnsavedChangesDialog } from '@/components/common/UnsavedChangesDialog';

/** `viewer` sets the wording: clients read it about their therapist, therapists about their client. */
export function SessionAgenda({ connectionId, viewer = 'client', otherName }: { connectionId: string; viewer?: 'client' | 'therapist'; otherName?: string }) {
  const forTherapist = viewer === 'therapist';
  const other = otherName || (forTherapist ? 'your client' : 'your care partner');
  const { user } = useAuth(); const qc = useQueryClient(); const { toast } = useToast(); const id = useId();
  const [text, setText] = useState(''); const [busy, setBusy] = useState(false); const [history, setHistory] = useState(false);
  const guard = useUnsavedChangesGuard(text.trim().length > 0);
  const key = ['session-agenda', connectionId];
  const { data, isLoading, error, refetch } = useQuery({ queryKey: key, enabled: !!user, queryFn: async () => {
    const result = await supabase.from('session_agenda_items').select('id,text,source,discussed,author_user_id,created_at').eq('therapist_client_id', connectionId).order('created_at', { ascending: false });
    if (result.error) throw new Error('Your agenda could not be loaded.');
    return result.data ?? [];
  } });
  useEffect(() => { const refresh = () => void qc.invalidateQueries({ queryKey: ['session-agenda', connectionId] }); window.addEventListener(SESSION_TOPICS_CHANGED, refresh); return () => window.removeEventListener(SESSION_TOPICS_CHANGED, refresh); }, [connectionId, qc]);
  const notify = (failed: boolean) => { if (failed) toast({ title: "Couldn't save the agenda", description: 'Please try again.', variant: 'destructive' }); else { void qc.invalidateQueries({ queryKey: key }); window.dispatchEvent(new CustomEvent(SESSION_TOPICS_CHANGED)); } };
  const add = async () => {
    if (!user || busy || !text.trim()) return;
    setBusy(true);
    const result = await supabase.from('session_agenda_items').insert({ therapist_client_id: connectionId, author_user_id: user.id, text: buildSessionTopicText(text), source: 'manual' });
    setBusy(false); notify(!!result.error); if (!result.error) setText('');
  };
  const toggle = async (topicId: string, discussed: boolean) => { const result = await supabase.from('session_agenda_items').update({ discussed }).eq('id', topicId).eq('therapist_client_id', connectionId); notify(!!result.error); };
  const remove = async (topicId: string) => { if (!user) return; const result = await supabase.from('session_agenda_items').delete().eq('id', topicId).eq('author_user_id', user.id); notify(!!result.error); };
  return <section className="space-y-4 border-t border-border py-5" aria-labelledby={`${id}-title`}><header className="flex items-center justify-between gap-3"><div><h2 id={`${id}-title`} className="font-display text-xl">{forTherapist ? 'Topics to talk about' : 'Our next session'}</h2><p className="mt-1 text-sm text-muted-foreground">{forTherapist ? `Added by you or ${other}. Tick one when it is covered.` : 'Topics shared between you and this therapist. Either of you can mark one discussed.'}</p></div><Button size="icon" variant="ghost" aria-label="Refresh session agenda" onClick={() => void refetch()}><RefreshCw className="h-4 w-4" /></Button></header>
    {isLoading ? <BrandLoader /> : error ? <p role="alert">The agenda could not be loaded. Please refresh.</p> : <><ul className="divide-y divide-border">{(data ?? []).filter(t => t.discussed === history).map(topic => <li key={topic.id} className="flex items-start gap-3 py-3"><Button size="icon" variant={topic.discussed ? 'default' : 'outline'} aria-label={`Mark ${topic.text} ${topic.discussed ? 'not discussed' : 'discussed'}`} aria-pressed={topic.discussed} onClick={() => void toggle(topic.id, !topic.discussed)} className="shrink-0"><Check className="h-4 w-4" /></Button><div className="min-w-0 flex-1"><p className="break-words text-sm leading-6">{topic.text}</p><p className="text-xs text-muted-foreground">{topic.author_user_id === user?.id ? 'Added by you' : `Added by ${other}`} · {new Date(topic.created_at).toLocaleDateString()}</p></div>{topic.author_user_id === user?.id && <Button variant="ghost" size="icon" aria-label={`Remove ${topic.text}`} onClick={() => void remove(topic.id)}><Trash2 className="h-4 w-4" /></Button>}</li>)}</ul>{!(data ?? []).some(t => t.discussed === history) && <p className="text-sm text-muted-foreground">{history ? 'No discussed topics yet.' : 'No topics yet. Add something you want to talk about.'}</p>}</>}
    <Button variant="ghost" size="sm" aria-pressed={history} onClick={() => setHistory(!history)}>{history ? 'Upcoming topics' : 'Discussed topics'}</Button>
    <form onSubmit={e => { e.preventDefault(); void add(); }} className="space-y-2"><label className="text-sm font-medium" htmlFor={`${id}-text`}>Add a shared topic</label><div className="flex gap-2"><Input id={`${id}-text`} value={text} onChange={e => setText(e.target.value)} maxLength={200} /><Button type="submit" disabled={busy || !text.trim() || !!error} aria-label="Add shared topic"><Plus className="h-4 w-4" /></Button></div></form>
    <UnsavedChangesDialog guard={guard} whatIsLost="your unsaved session topic" />
  </section>;
}