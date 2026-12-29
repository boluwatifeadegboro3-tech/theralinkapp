import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useSay } from '@/i18n/plain';
import { BrandLoader } from '@/components/BrandLoader';
import { LoadFailed } from '@/components/common/LoadFailed';
export interface HelpfulnessRow { feature: string; answers: number; people: number; helped: number; partly: number; not_helped: number; rate: number }
export function evidenceStrength(row: HelpfulnessRow): 'early' | 'needs-work' | 'keep-watching' {
  return row.people < 10 ? 'early' : row.rate < 60 ? 'needs-work' : 'keep-watching';
}
export function HelpfulnessRanking({ refreshKey = 0 }: { refreshKey?: number }) {
  const say = useSay();
  const q = useQuery({ queryKey: ['helpfulness-ranking', refreshKey], queryFn: async () => {
    const { data, error } = await supabase.rpc('admin_helpfulness_ranking' as never);
    if (error) throw error;
    if (!Array.isArray(data)) throw new Error('Invalid ranking');
    return data as unknown as HelpfulnessRow[];
  } });
  return <section aria-labelledby="helps-ranking" className="rounded-[22px] border border-card-border bg-card p-5 sm:p-6">
    <h2 id="helps-ranking" className="font-display text-2xl">{say('What actually helps')}</h2>
    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{say('Explicit answers from the last 30 days, highest helpfulness first. Better or yes counts as helped; same or somewhat stays separate. No answer is not a failure.')}</p>
    {q.isPending ? <BrandLoader className="mt-4" /> : q.isError ? <LoadFailed onRetry={() => void q.refetch()} /> : !q.data.length ? <p className="mt-5 text-sm">{say('No helpfulness answers in this period yet.')}</p> : <ol className="mt-5 divide-y divide-border">
      {q.data.map(r => <li key={r.feature} className="py-4">
        <div className="flex flex-wrap justify-between gap-3"><h3 className="font-semibold">{r.feature}</h3><span className="font-semibold text-forest">{r.rate}%</span></div>
        <p className="mt-2 text-sm text-muted-foreground">{say('Answers: {{answers}}. People: {{people}}. Helped: {{helped}}. Partly: {{partly}}. Did not help: {{no}}.', { answers: r.answers, people: r.people, helped: r.helped, partly: r.partly, no: r.not_helped })}</p>
        <p className="mt-2 text-sm font-medium">{evidenceStrength(r) === 'early' ? say('Too early: fewer than 10 people answered.') : evidenceStrength(r) === 'needs-work' ? say('Needs work: review the feedback before promoting it.') : say('Keep watching: promising, but not yet proven in clinical studies.')}</p>
      </li>)}
    </ol>}
    <p className="mt-4 text-sm leading-relaxed text-muted-foreground">{say('Use the improvement notes below to decide what to strengthen. Do not remove an exercise or claim it works from a small sample.')}</p>
  </section>;
}
