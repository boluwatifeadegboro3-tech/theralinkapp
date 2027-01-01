import { useEffect, useState } from 'react';
import { isThisYear, parseISO } from 'date-fns';
import { useTranslation } from 'react-i18next';
import { supabase } from '@/integrations/supabase/client';
import { useSay } from '@/i18n/plain';
import { format } from '@/lib/dateFormat';

export type ClientSection = 'shared' | 'topics' | 'clinical' | 'plan';

/** What each tile knows. 'failed' is said on the tile: a read that failed must never look like nothing new. */
interface Facts {
  shared?: number | 'failed';
  topics?: number | 'failed';
  note?: string | null | 'failed';
  plan?: string | null | 'failed';
}

/** The four parts of one client's page, each with a line on what is inside. Read afresh every time the page is shown. */
export function ClientTiles({ clientId, connectionId, therapistId, onOpen }: {
  clientId: string; connectionId: string; therapistId: string; onOpen: (section: ClientSection) => void;
}) {
  const say = useSay();
  const { t } = useTranslation('therapist');
  const [facts, setFacts] = useState<Facts>({});

  useEffect(() => {
    let live = true;
    const put = (next: Facts) => { if (live) setFacts((f) => ({ ...f, ...next })); };
    void supabase.rpc('count_new_shared_entries_for_therapist' as never, { p_client_id: clientId } as never)
      .then(({ data, error }) => put({ shared: error ? 'failed' : Number(data) || 0 }));
    if (connectionId) {
      void supabase.from('session_agenda_items').select('id', { count: 'exact', head: true })
        .eq('therapist_client_id', connectionId).eq('discussed', false)
        .then(({ count, error }) => put({ topics: error ? 'failed' : count ?? 0 }));
    }
    void supabase.from('therapist_session_notes').select('session_date')
      .eq('therapist_id', therapistId).eq('client_id', clientId)
      .order('session_date', { ascending: false }).limit(1).maybeSingle()
      .then(({ data, error }) => put({ note: error ? 'failed' : data?.session_date ?? null }));
    void supabase.from('therapist_treatment_plans').select('updated_at')
      .eq('therapist_user_id', therapistId).eq('client_user_id', clientId).maybeSingle()
      .then(({ data, error }) => put({ plan: error ? 'failed' : data?.updated_at ?? null }));
    return () => { live = false; };
  }, [clientId, connectionId, therapistId]);

  const day = (iso: string) => { const d = parseISO(iso); return format(d, isThisYear(d) ? 'd MMM' : 'd MMM yyyy'); };
  const line = <T,>(fact: T | 'failed' | undefined, words: (known: T) => string) =>
    fact === undefined ? '' : fact === 'failed' ? say('Could not be checked') : words(fact);

  const tiles: { id: ClientSection; label: string; detail: string }[] = [
    { id: 'shared', label: t('workspace.tabs.sharedShort', 'Shared'), detail: line(facts.shared, (n) => (n > 0 ? t('workspace.newCount', { count: n, defaultValue: '{{count}} new' }) : say('Nothing new yet.'))) },
    { id: 'topics', label: say('Topics'), detail: line(facts.topics, (n) => (n > 0 ? say('Waiting: {{number}}', { number: n }) : say('Nothing yet'))) },
    { id: 'clinical', label: t('workspace.tabs.notesShort', 'Notes'), detail: line(facts.note, (at) => (at ? say('Last: {{date}}', { date: day(at) }) : say('Nothing yet'))) },
    { id: 'plan', label: t('workspace.tabs.planShort', 'Plan'), detail: line(facts.plan, (at) => (at ? say('Updated: {{date}}', { date: day(at) }) : say('Nothing yet'))) },
  ];

  return <TileGrid tiles={tiles} onOpen={onOpen} />;
}

/** The four parts as tiles. The example client uses the same ones. */
export function TileGrid({ tiles, onOpen }: { tiles: { id: ClientSection; label: string; detail: string }[]; onOpen: (section: ClientSection) => void }) {
  const { t } = useTranslation('therapist');
  return (
    <nav aria-label={t('workspace.sectionsAria', 'Workspace sections')}>
      <ul className="grid grid-cols-2 gap-3">
        {tiles.map((tile) => (
          <li key={tile.id}>
            <button
              type="button"
              onClick={() => onOpen(tile.id)}
              className="flex h-full min-h-[92px] w-full flex-col rounded-[22px] border border-card-border bg-card px-4 py-4 text-left transition-colors hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <span className="text-[16.5px] font-semibold text-foreground">{tile.label}</span>{' '}
              <span className="mt-1 min-h-5 text-[15px] leading-snug text-muted-foreground">{tile.detail}</span>
            </button>
          </li>
        ))}
      </ul>
    </nav>
  );
}
