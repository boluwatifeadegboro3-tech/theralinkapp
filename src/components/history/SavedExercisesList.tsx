import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ChevronRight } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { toolRouteInfo, toolEntryPreview } from '@/lib/toolRoutes';

interface Entry { id: string; tool_type: string; entry_data: unknown; created_at: string | null; updated_at: string | null }

/** Exercises saved from the Toolkit, listed under History → Saved. */
export function SavedExercisesList() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const [rows, setRows] = useState<Entry[] | null>(null);

  useEffect(() => {
    if (!user) return;
    let alive = true;
    supabase.from('user_tool_entries')
      .select('id, tool_type, entry_data, created_at, updated_at')
      .eq('user_id', user.id).is('dismissed_at', null)
      .order('updated_at', { ascending: false }).limit(50)
      .then(({ data }) => { if (alive) setRows((data as Entry[]) ?? []); });
    return () => { alive = false; };
  }, [user]);

  const items = (rows ?? []).map((r) => ({ r, info: toolRouteInfo(t, r.tool_type) })).filter((x) => x.info.isTool);
  if (!rows || items.length === 0) return null;

  return (
    <section className="mb-8" aria-labelledby="saved-exercises-heading">
      <h2 id="saved-exercises-heading" className="mb-3 text-[10px] font-bold tracking-[0.22em] text-sage uppercase">
        Saved exercises
      </h2>
      <ul className="space-y-2">
        {items.map(({ r, info }) => {
          const preview = toolEntryPreview(t, r.tool_type, r.entry_data);
          const when = r.updated_at || r.created_at;
          return (
            <li key={r.id}>
              <Link to={info.route} className="flex items-center gap-3 rounded-2xl border border-card-border bg-card px-4 py-3 transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                <span className="min-w-0 flex-1">
                  <span className="block text-[15px] font-medium text-foreground">{info.label}</span>
                  {preview && <span className="mt-0.5 block truncate text-sm text-muted-foreground">{preview}</span>}
                  {when && <span className="mt-0.5 block text-xs text-muted-foreground">{new Date(when).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })}</span>}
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
