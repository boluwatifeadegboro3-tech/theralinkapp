import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ChevronRight } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { toolRouteInfo, toolEntryPreview, toolEntryRoute } from '@/lib/toolRoutes';
import { BrandLoader } from '@/components/BrandLoader';
import { Button } from '@/components/ui/button';
import { dateLanguage } from '@/lib/dateFormat';
import { useSay } from '@/i18n/plain';

interface Entry { id: string; tool_type: string; entry_data: unknown; created_at: string | null; updated_at: string | null }

/**
 * Exercises saved from the Toolkit, listed under History → Saved. `excludeIds`
 * leaves out entries already shown above as unfinished; `quietWhenEmpty` shows
 * nothing rather than a second "nothing here" under that list.
 */
export function SavedExercisesList({ excludeIds, quietWhenEmpty = false }: { excludeIds?: Set<string>; quietWhenEmpty?: boolean } = {}) {
  const say = useSay();
  const { t } = useTranslation();
  const { user } = useAuth();
  const [rows, setRows] = useState<Entry[] | null>(null);
  const [error, setError] = useState(false);
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    if (!user) return;
    let alive = true;
    supabase.from('user_tool_entries')
      .select('id, tool_type, entry_data, created_at, updated_at')
      .eq('user_id', user.id).is('dismissed_at', null)
      .order('updated_at', { ascending: false }).limit(50)
      .then(({ data, error: fetchError }) => { if (alive) { setError(Boolean(fetchError)); setRows((data as Entry[]) ?? []); } });
    return () => { alive = false; };
  }, [user, retry]);

  const items = (rows ?? []).map((r) => ({ r, info: toolRouteInfo(t, r.tool_type) })).filter((x) => x.info.isTool && !excludeIds?.has(x.r.id));
  if (!rows) return <BrandLoader className="h-6 w-6" />;
  if (error) return <div role="alert" className="space-y-3 py-5"><p className="text-sm text-muted-foreground">{say('Unable to load your saved exercises.')}</p><Button variant="outline" onClick={() => { setRows(null); setRetry((v) => v + 1); }}>{say('Try again')}</Button></div>;
  if (items.length === 0) return quietWhenEmpty ? null : <p className="py-6 text-sm text-muted-foreground">{say('No saved exercises yet.')}</p>;

  return (
    <section className="mb-8" aria-labelledby="saved-exercises-heading">
      <h2 id="saved-exercises-heading" className="mb-4 font-display text-xl text-foreground">
        {say('Saved exercises')}
      </h2>
      <ul className="space-y-2.5">
        {items.map(({ r, info }) => {
          const preview = toolEntryPreview(t, r.tool_type, r.entry_data);
          const when = r.updated_at || r.created_at;
          return (
            <li key={r.id}>
              <Link to={toolEntryRoute(info.route, r.tool_type, (r as any).entry_data, r.id)} className="flex items-center gap-3 rounded-2xl border border-card-border bg-card px-4 py-3.5 transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                <span className="min-w-0 flex-1">
                  <span className="block text-[15px] font-medium text-foreground">{info.label}</span>
                  {preview && <span className="mt-0.5 block truncate text-sm text-muted-foreground">{preview}</span>}
                  {when && <span className="mt-0.5 block text-xs text-muted-foreground">{new Date(when).toLocaleDateString(dateLanguage(), { day: 'numeric', month: 'short', year: 'numeric' })}</span>}
                </span>
                <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
