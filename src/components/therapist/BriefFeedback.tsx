import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { useSay } from '@/i18n/plain';
import { notifyChangeFailed } from '@/lib/notifyChangeFailed';

export function BriefFeedback({ clientId, briefKey }: { clientId: string; briefKey: string }) {
  const say = useSay();
  const { user } = useAuth();
  const qc = useQueryClient();
  const key = ['brief-feedback', user?.id, clientId, briefKey];
  const saved = useQuery({ queryKey: key, enabled: !!user, queryFn: async () => {
    const { data, error } = await (supabase as any).from('brief_feedback').select('answer').eq('therapist_id', user!.id).eq('client_id', clientId).eq('brief_key', briefKey).maybeSingle();
    if (error) throw error;
    return data?.answer ?? null;
  } });
  const change = useMutation({ mutationFn: async (answer: string) => {
    const { error } = await supabase.rpc('save_brief_feedback' as never, { p_client_id: clientId, p_brief_key: briefKey, p_answer: answer } as never);
    if (error) throw error;
  }, onSuccess: () => { void qc.invalidateQueries({ queryKey: key }); void qc.invalidateQueries({ queryKey: ['product-evidence'] }); }, onError: () => notifyChangeFailed() });
  return <section aria-labelledby="brief-feedback-title" className="rounded-[22px] border border-card-border bg-card p-5 sm:p-6">
    <h4 id="brief-feedback-title" className="text-base font-semibold">{say('Was this brief useful?')}</h4>
    <div className="mt-4 flex flex-wrap gap-2">
      <Button aria-pressed={saved.data === 'useful'} variant={saved.data === 'useful' ? 'default' : 'outline'} disabled={change.isPending || saved.isPending || saved.isError} onClick={() => change.mutate('useful')}>{say('Useful')}</Button>
      <Button aria-pressed={saved.data === 'saved_time'} variant={saved.data === 'saved_time' ? 'default' : 'outline'} disabled={change.isPending || saved.isPending || saved.isError} onClick={() => change.mutate('saved_time')}>{say('Saved time')}</Button>
      <Button aria-pressed={saved.data === 'missed_something'} variant={saved.data === 'missed_something' ? 'default' : 'outline'} disabled={change.isPending || saved.isPending || saved.isError} onClick={() => change.mutate('missed_something')}>{say('Missed something')}</Button>
    </div>
    {saved.isError && <Button variant="ghost" onClick={() => void saved.refetch()}>{say('Try again')}</Button>}
    {change.isError && <p role="alert" className="mt-3 text-sm text-destructive">{say('Your answer could not be saved. Try again.')}</p>}
  </section>;
}
