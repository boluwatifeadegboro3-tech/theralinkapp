import { useEffect, useState } from 'react';
import { isThisYear, parseISO } from 'date-fns';
import { useTranslation } from 'react-i18next';
import { supabase } from '@/integrations/supabase/client';
import { useSay } from '@/i18n/plain';
import type { SharedEntryRow } from '@/lib/sharedEntries';
import { format } from '@/lib/dateFormat';
import sharedPhoto from '@/assets/auth-misty-river.webp';
import topicsPhoto from '@/assets/focus-stones.webp';
import notesPhoto from '@/assets/auth-forest-lake.webp';
import planPhoto from '@/assets/home-valley.webp';

export type ClientSection = 'shared' | 'topics' | 'clinical' | 'plan';

/** What each tile knows. 'failed' is said on the tile: a read that failed must never look like nothing new. */
interface Facts {
  shared?: number | 'failed';
  topics?: { count: number; newest: string | null } | 'failed';
  note?: { at: string; next: string | null; agreed: string | null } | null | 'failed';
  plan?: { at: string; working: string | null } | null | 'failed';
  /** The newest thing they wrote and shared. Extra: without it the tile still says how much is new. */
  words?: string | null;
  /** The goal being worked on now. Extra, like the line above. */
  goal?: string | null;
}

/** The four parts of one client's page, each with a line on what is inside. Read afresh every time the page is shown. */
export function ClientTiles({ clientId, connectionId, therapistId, isExternal = false, onOpen }: {
  clientId: string; connectionId: string; therapistId: string; /** Not on Theralink, so nothing can be shared. */ isExternal?: boolean; onOpen: (section: ClientSection) => void;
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
      void supabase.from('session_agenda_items').select('text', { count: 'exact' })
        .eq('therapist_client_id', connectionId).eq('discussed', false)
        .order('created_at', { ascending: false }).limit(1)
        .then(({ data, count, error }) => put({ topics: error ? 'failed' : { count: count ?? 0, newest: data?.[0]?.text?.trim().split('\n')[0].replace(/^“|”$/g, '') || null } }));
    }
    void supabase.from('therapist_session_notes').select('session_date, next_session_focus, action_items')
      .eq('therapist_id', therapistId).eq('client_id', clientId)
      .order('session_date', { ascending: false }).limit(1).maybeSingle()
      .then(({ data, error }) => put({ note: error ? 'failed' : data ? { at: data.session_date, next: data.next_session_focus?.trim() || null, agreed: (Array.isArray(data.action_items) ? data.action_items : []).filter((x): x is string => typeof x === 'string' && !!x.trim()).join('; ') || null } : null }));
    void supabase.from('therapist_treatment_plans').select('updated_at, presenting_concerns')
      .eq('therapist_user_id', therapistId).eq('client_user_id', clientId).maybeSingle()
      .then(({ data, error }) => put({ plan: error ? 'failed' : data ? { at: data.updated_at, working: data.presenting_concerns?.trim() || null } : null }));
    void supabase.from('therapist_plan_goals').select('title').eq('therapist_user_id', therapistId).eq('client_user_id', clientId).eq('status', 'working')
      .order('created_at').limit(1)
      .then(({ data }) => put({ goal: Array.isArray(data) ? data[0]?.title?.trim() || null : null }));
    if (!isExternal) {
      void supabase.rpc('get_client_shared_entries_for_therapist' as never, { p_client_id: clientId, p_before: null, p_limit: 5 } as never)
        .then(({ data, error }) => put({ words: error ? null : ((data ?? []) as SharedEntryRow[]).find((r) => r.reflection_text?.trim())?.reflection_text?.trim() ?? null }));
    }
    return () => { live = false; };
  }, [clientId, connectionId, therapistId, isExternal]);

  const day = (iso: string) => { const d = parseISO(iso); return format(d, isThisYear(d) ? 'd MMM' : 'd MMM yyyy'); };
  const line = <T,>(fact: T | 'failed' | undefined, words: (known: T) => string) =>
    fact === undefined ? '' : fact === 'failed' ? say('Could not be checked') : words(fact);

  const tiles: Tile[] = [
    { id: 'shared', label: t('workspace.tabs.sharedShort', 'Shared'), detail: line(facts.shared, (n) => (n > 0 ? t('workspace.newCount', { count: n, defaultValue: '{{count}} new' }) : say('Nothing new yet.'))), words: facts.shared === 'failed' ? null : facts.words },
    { id: 'topics', label: say('Topics'), detail: line(facts.topics, (x) => (x.count > 0 ? say('Waiting: {{number}}', { number: x.count }) : say('Nothing yet'))), words: facts.topics && facts.topics !== 'failed' ? facts.topics.newest : null },
    { id: 'clinical', label: t('workspace.tabs.notesShort', 'Notes'), detail: line(facts.note, (x) => (x ? say('Last: {{date}}', { date: day(x.at) }) : say('Nothing yet'))), own: facts.note && facts.note !== 'failed' && facts.note.agreed ? say('You agreed: {{steps}}', { steps: facts.note.agreed }) : facts.note && facts.note !== 'failed' && facts.note.next ? `${t('sessionNotes.focusNextTime', 'Focus next time')}: ${facts.note.next}` : null },
    { id: 'plan', label: t('workspace.tabs.planShort', 'Plan'), detail: line(facts.plan, (x) => (x ? say('Updated: {{date}}', { date: day(x.at) }) : say('Nothing yet'))), own: facts.goal ? say('Goal: {{goal}}', { goal: facts.goal }) : facts.plan && facts.plan !== 'failed' ? facts.plan.working : null },
  ];

  return <TileGrid tiles={tiles} onOpen={onOpen} />;
}

export interface Tile { id: ClientSection; label: string; detail: string; /** Their own words, shown in quotation marks. */ words?: string | null; /** The therapist's own words. */ own?: string | null }
export const PART_PHOTO: Record<ClientSection, string> = { shared: sharedPhoto, topics: topicsPhoto, clinical: notesPhoto, plan: planPhoto };

/** The four parts as photos, each with what is inside. The example client uses the same ones. */
export function TileGrid({ tiles, onOpen }: { tiles: Tile[]; onOpen: (section: ClientSection) => void }) {
  const { t } = useTranslation('therapist');
  return (
    <nav aria-label={t('workspace.sectionsAria', 'Workspace sections')}>
      <ul className="grid grid-cols-2 gap-3">
        {tiles.map((tile) => (
          <li key={tile.id}>
            <button
              type="button"
              onClick={() => onOpen(tile.id)}
              className="on-photo group relative isolate flex h-full min-h-[176px] w-full flex-col justify-end overflow-hidden rounded-[22px] bg-[#16281f] px-4 pb-4 pt-12 text-left text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background md:px-5"
            >
              <img src={PART_PHOTO[tile.id]} alt="" width={600} height={400} loading="lazy" decoding="async" className="absolute inset-0 -z-10 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105 motion-reduce:transition-none" />
              <span aria-hidden="true" className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(18,38,31,.1),rgba(18,38,31,.72)_45%,rgba(18,38,31,.94))]" />
              <span className="font-display text-[22px] leading-tight text-white">{tile.label}</span>{' '}
              <span className="mt-0.5 min-h-5 text-[15px] leading-snug text-white">{tile.detail}</span>
              {(tile.words || tile.own) && <>{' '}<span className="mt-1.5 line-clamp-3 break-words text-[15px] leading-snug text-white/90">{tile.words ? `“${tile.words}”` : tile.own}</span></>}
            </button>
          </li>
        ))}
      </ul>
    </nav>
  );
}
