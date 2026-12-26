import { useEffect, useState } from 'react';
import { ChevronRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { supabase } from '@/integrations/supabase/client';
import { LoadFailed } from '@/components/common/LoadFailed';
import { Skeleton } from '@/components/ui/skeleton';
import { useLoadAttempt } from '@/hooks/useLoadAttempt';
import { useSay } from '@/i18n/plain';
import { format } from '@/lib/dateFormat';
import { sharedEntryGroup, type SharedEntryRow } from '@/lib/sharedEntries';
import { toolEntryPreview, toolRouteInfo } from '@/lib/toolRoutes';

const SHOWN = 3;

/** The newest things this person chose to share, since the last session when there was one. Words only, never ratings. */
export function NewFromClient({ clientId, clientName, since, onOpenShared }: {
  clientId: string; clientName: string; since: string | null; onOpenShared: () => void;
}) {
  const say = useSay();
  const { t } = useTranslation(['therapist', 'dashboard', 'tools', 'moments']);
  const [rows, setRows] = useState<SharedEntryRow[] | null>(null);
  const { failed, setFailed, attempt, retry } = useLoadAttempt();

  useEffect(() => {
    let live = true;
    supabase.rpc('get_client_shared_entries_for_therapist' as never, { p_client_id: clientId, p_before: null, p_limit: SHOWN } as never).then(({ data, error }) => {
      if (!live) return;
      if (error) setFailed(true); else setRows((data as SharedEntryRow[] | null) ?? []);
    });
    return () => { live = false; };
  }, [clientId, attempt, setFailed]);

  const fresh = (rows ?? []).filter((r) => !since || new Date(r.created_at) > new Date(since));
  const describe = (r: SharedEntryRow) => {
    const group = sharedEntryGroup(r);
    if (r.kind === 'tool') return { title: toolRouteInfo(t, r.tool_type).label, words: toolEntryPreview(t, r.tool_type, r.entry_data) };
    const words = r.reflection_text?.trim();
    return {
      title: group === 'checkins' ? t('sharedEntries.typeCheckin', 'Check-in') : t('sharedEntries.typeCapture', 'Writing'),
      words: words ? `“${words}”` : (r.feeling_tags ?? []).filter(Boolean).slice(0, 5).join(', ') || null,
    };
  };

  return (
    <section aria-labelledby="new-from-client">
      <h2 id="new-from-client" className="mb-2.5 text-[15px] text-muted-foreground">
        {since ? say('New since last session') : t('sharedEntries.title', 'Shared with you')}
      </h2>
      {failed ? <LoadFailed onRetry={retry} /> : rows === null ? <Skeleton className="h-24 w-full rounded-[22px]" /> : (
        <div className="overflow-hidden rounded-[22px] border border-card-border bg-card">
          {fresh.length === 0 && (
            <p className="px-5 py-5 text-[15px] text-muted-foreground">{since && rows.length > 0 ? say('Nothing new yet.') : say('{{name}} has not shared anything yet.', { name: clientName })}</p>
          )}
          {fresh.map((r) => {
            const { title, words } = describe(r);
            return (
              <button key={`${r.kind}-${r.id}`} type="button" onClick={onOpenShared} className="flex min-h-[72px] w-full items-center gap-4 border-b border-border/60 px-5 py-3.5 text-left last:border-0 hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring">
                <span className="min-w-0 flex-1">
                  <span className="block text-[16px] font-semibold text-foreground">{title}</span>
                  <span className="mt-0.5 line-clamp-2 block break-words text-[14px] leading-snug text-muted-foreground">{words || format(new Date(r.created_at), 'EEEE d MMMM')}</span>
                </span>
                <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
}
