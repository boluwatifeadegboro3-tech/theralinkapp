import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useSay } from '@/i18n/plain';
import { format } from '@/lib/dateFormat';
import { BrandLoader } from '@/components/BrandLoader';
import { LoadFailed } from '@/components/common/LoadFailed';
import type { SharedEntryRow } from '@/lib/sharedEntries';

/** Paginate the existing audited, words-only sharing reader; never query private records. */
export async function loadBriefWeek(clientId: string, now = Date.now()): Promise<SharedEntryRow[]> {
  const since = now - 7 * 86_400_000;
  const rows: SharedEntryRow[] = [];
  let before: string | null = null;
  for (;;) {
    const { data, error } = await supabase.rpc('get_client_shared_entries_for_therapist' as never, { p_client_id: clientId, p_before: before, p_limit: 50 } as never);
    if (error) throw error;
    const page = (data ?? []) as SharedEntryRow[];
    rows.push(...page.filter(r => Date.parse(r.created_at) >= since));
    if (!page.length || page.some(r => Date.parse(r.created_at) < since)) break;
    const next = page[page.length - 1].created_at;
    if (next === before) break;
    before = next;
  }
  return rows;
}

export function BriefWeek({ clientId }: { clientId: string }) {
  const say = useSay();
  const query = useQuery({ queryKey: ['brief-week', clientId], queryFn: () => loadBriefWeek(clientId) });
  return <section aria-labelledby="brief-week-shared" className="rounded-[22px] border border-card-border bg-card p-5 sm:p-6">
    <h4 id="brief-week-shared" className="font-display text-[21px] text-foreground">{say('How their week went')}</h4>
    <p className="mt-2 text-sm text-muted-foreground">{say('The last seven days, from what they chose to share. Nothing shared does not mean nothing happened.')}</p>
    {query.isPending ? <BrandLoader className="mt-4" /> : query.isError ? <LoadFailed onRetry={() => void query.refetch()} /> : !query.data.length ? <p className="mt-4 text-sm">{say('Nothing shared in the last seven days.')}</p> :
      <ol className="mt-4 divide-y divide-border">
        {query.data.map(r => <li key={`${r.kind}:${r.id}`} className="py-3">
          <p className="text-sm font-semibold">{format(new Date(r.created_at), 'EEE d MMM')}</p>
          {r.reflection_text && <p className="mt-1 whitespace-pre-wrap text-sm leading-relaxed">{r.reflection_text}</p>}
          {!!r.feeling_tags?.length && <p className="mt-1 text-sm text-muted-foreground">{r.feeling_tags.join(', ')}</p>}
          {!r.reflection_text && !r.feeling_tags?.length && <p className="mt-1 text-sm text-muted-foreground">{say('Shared practice completed')}</p>}
        </li>)}
      </ol>}
  </section>;
}
