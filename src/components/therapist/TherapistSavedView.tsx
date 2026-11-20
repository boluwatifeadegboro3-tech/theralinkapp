import { useCallback, useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { format } from 'date-fns';
import { ClipboardList, NotebookPen, Search, StickyNote } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { BrandLoader } from '@/components/BrandLoader';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { cn } from '@/lib/utils';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { useToast } from '@/hooks/use-toast';
import { Copy, ExternalLink } from 'lucide-react';
import type { Client } from './types';

export type SavedKind = 'quick' | 'session' | 'homework';
export type SavedFilter = 'all' | SavedKind;

export interface SavedItem {
  id: string;
  kind: SavedKind;
  clientId: string;
  title: string;
  preview: string;
  date: string;
  status?: string | null;
  /** Full saved text, shown when the item is opened. */
  body?: string;
  /** Extra labelled details (session type, due date, link…). */
  details?: { label: string; value: string; href?: string }[];
}

/** Pure helpers so the filtering rules can be tested without the network. */
export function filterSavedItems(items: SavedItem[], filter: SavedFilter, query: string, nameFor: (id: string) => string): SavedItem[] {
  const q = query.trim().toLowerCase();
  return items
    .filter((i) => filter === 'all' || i.kind === filter)
    .filter((i) => !q || `${i.title} ${i.preview} ${nameFor(i.clientId)}`.toLowerCase().includes(q))
    .sort((a, b) => Date.parse(b.date) - Date.parse(a.date));
}

const KIND_ICON: Record<SavedKind, typeof StickyNote> = {
  quick: StickyNote,
  session: NotebookPen,
  homework: ClipboardList,
};

/**
 * One place for everything a therapist has saved: quick notes, session
 * notes, and homework or suggestions they've sent. Read-only list; each
 * item opens that client's workspace for editing.
 */
export function TherapistSavedView({
  activeClients,
  onOpenClient,
}: {
  activeClients: Client[];
  onOpenClient: (clientId: string) => void;
}) {
  const { t } = useTranslation('therapist');
  const { user } = useAuth();
  const [items, setItems] = useState<SavedItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [filter, setFilter] = useState<SavedFilter>('all');
  const [query, setQuery] = useState('');
  const [openItem, setOpenItem] = useState<SavedItem | null>(null);
  const { toast } = useToast();

  const names = useMemo(() => {
    const m = new Map<string, string>();
    for (const c of activeClients) {
      const name = c.profile?.nickname || '';
      if (c.client_user_id) m.set(c.client_user_id, name);
      if (c.external_client_id) m.set(c.external_client_id, name);
    }
    return m;
  }, [activeClients]);
  const nameFor = useCallback((id: string) => names.get(id) || t('therapistSaved.unknownClient', 'Client'), [names, t]);

  const load = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setFailed(false);
    try {
      const [quick, session, homework] = await Promise.all([
        supabase.from('therapist_quick_notes').select('id, client_id, note_content, note_type, created_at').eq('therapist_id', user.id).order('created_at', { ascending: false }).limit(200),
        supabase.from('therapist_session_notes').select('id, client_id, note_content, content, session_type, session_date, created_at').eq('therapist_id', user.id).order('created_at', { ascending: false }).limit(200),
        supabase.from('therapist_assignments').select('id, client_id, title, instructions, personal_note, status, created_at, due_date, resource_url, assignment_type, completed_at, client_notes').eq('therapist_id', user.id).order('created_at', { ascending: false }).limit(200),
      ]);
      if (quick.error || session.error || homework.error) throw quick.error || session.error || homework.error;
      const next: SavedItem[] = [
        ...(quick.data ?? []).map((r) => ({
          id: `q-${r.id}`, kind: 'quick' as const, clientId: r.client_id,
          title: t('therapistSaved.kinds.quick', 'Quick note'), preview: r.note_content ?? '', body: r.note_content ?? '', date: r.created_at,
          details: r.note_type ? [{ label: t('therapistSaved.detail.type', 'Type'), value: String(r.note_type) }] : [],
        })),
        ...(session.data ?? []).map((r) => ({
          id: `s-${r.id}`, kind: 'session' as const, clientId: r.client_id,
          title: t('therapistSaved.kinds.session', 'Session note'), preview: (r.note_content || r.content || '').slice(0, 400), body: r.note_content || r.content || '',
          details: [
            ...(r.session_type ? [{ label: t('therapistSaved.detail.sessionType', 'Session type'), value: String(r.session_type) }] : []),
            ...(r.session_date ? [{ label: t('therapistSaved.detail.sessionDate', 'Session date'), value: format(new Date(r.session_date), 'd MMM yyyy') }] : []),
          ],
          date: r.created_at || r.session_date,
        })),
        ...(homework.data ?? []).map((r: any) => ({
          id: `h-${r.id}`, kind: 'homework' as const, clientId: r.client_id,
          title: r.title, preview: r.personal_note || r.instructions || '', date: r.created_at || '', status: r.status,
          body: [r.instructions, r.personal_note].filter(Boolean).join('\n\n'),
          details: [
            ...(r.due_date ? [{ label: t('therapistSaved.detail.due', 'Due'), value: format(new Date(r.due_date), 'd MMM yyyy') }] : []),
            ...(r.completed_at ? [{ label: t('therapistSaved.detail.completed', 'Completed'), value: format(new Date(r.completed_at), 'd MMM yyyy') }] : []),
            ...(r.resource_url ? [{ label: t('therapistSaved.detail.link', 'Link'), value: r.resource_url, href: r.resource_url }] : []),
            ...(r.client_notes ? [{ label: t('therapistSaved.detail.clientNotes', 'Client\'s reflection'), value: r.client_notes }] : []),
          ],
        })),
      ];
      setItems(next);
    } catch {
      setFailed(true);
    } finally {
      setLoading(false);
    }
  }, [user, t]);

  // eslint-disable-next-line react-hooks/set-state-in-effect -- async fetch-on-mount; the data setState calls run after the awaited Supabase queries resolve
  useEffect(() => { void load(); }, [load]);

  const visible = useMemo(() => filterSavedItems(items, filter, query, nameFor), [items, filter, query, nameFor]);
  const tabs: { key: SavedFilter; label: string }[] = [
    { key: 'all', label: t('therapistSaved.tabs.all', 'All') },
    { key: 'quick', label: t('therapistSaved.tabs.quick', 'Quick notes') },
    { key: 'session', label: t('therapistSaved.tabs.session', 'Session notes') },
    { key: 'homework', label: t('therapistSaved.tabs.homework', 'Homework') },
  ];

  return (
    <div className="p-4 sm:p-6 max-w-3xl mx-auto w-full">
      <h2 className="sr-only">{t('therapistSaved.title', 'Saved')}</h2>
      <p className="mb-4 text-sm text-muted-foreground">
        {t('therapistSaved.subtitle', 'Everything you have saved: quick notes, session notes and homework you have sent.')}
      </p>

      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-1.5" role="group" aria-label={t('therapistSaved.filterLabel', 'Show')}>
          {tabs.map((tab) => (
            <button
              key={tab.key}
              type="button"
              aria-pressed={filter === tab.key}
              onClick={() => setFilter(tab.key)}
              className={cn(
                'h-9 rounded-full border px-3.5 text-[13px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                filter === tab.key ? 'border-forest bg-forest text-forest-foreground' : 'border-border bg-card text-muted-foreground hover:text-foreground',
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>
        <div className="relative sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('therapistSaved.searchPlaceholder', 'Search by client or text')}
            aria-label={t('therapistSaved.searchPlaceholder', 'Search by client or text')}
            className="h-9 rounded-full pl-9"
          />
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-16"><BrandLoader size="lg" /></div>
      ) : failed ? (
        <div className="rounded-2xl border border-border bg-card p-6 text-center">
          <p className="text-sm text-foreground">{t('therapistSaved.loadError', "We couldn't load your saved items.")}</p>
          <Button variant="outline" size="sm" className="mt-3 rounded-full" onClick={() => void load()}>
            {t('therapistSaved.retry', 'Try again')}
          </Button>
        </div>
      ) : visible.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-card/60 p-8 text-center">
          <p className="text-sm text-muted-foreground">
            {items.length === 0 || !query.trim()
              ? t('therapistSaved.empty', 'Nothing saved yet. Notes and homework you save will appear here.')
              : t('therapistSaved.noResults', 'Nothing matches your search.')}
          </p>
        </div>
      ) : (
        <ul className="space-y-2.5">
          {visible.map((item) => {
            const Icon = KIND_ICON[item.kind];
            const when = Number.isFinite(Date.parse(item.date)) ? format(new Date(item.date), 'd MMM yyyy') : '';
            return (
              <li key={item.id} className="rounded-2xl border border-border bg-card p-4 transition-colors hover:border-forest/40">
                <div className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-muted text-forest">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
                      <p className="text-sm font-medium text-foreground">{item.title}</p>
                      <p className="text-xs text-muted-foreground">{when}</p>
                    </div>
                    <p className="mt-0.5 text-xs text-muted-foreground">{nameFor(item.clientId)}</p>
                    {item.preview && <p className="mt-2 line-clamp-3 whitespace-pre-line text-sm text-foreground/80">{item.preview}</p>}
                    <div className="mt-3 flex items-center justify-between gap-2">
                      {item.status ? (
                        <span className="rounded-full bg-muted px-2.5 py-0.5 text-[11px] text-muted-foreground">
                          {item.status === 'completed' ? t('therapistSaved.statusCompleted', 'Completed') : t('therapistSaved.statusOpen', 'Not done yet')}
                        </span>
                      ) : <span />}
                      <Button variant="outline" size="sm" className="h-8 rounded-full px-3 text-xs" onClick={() => setOpenItem(item)}>
                        {t('therapistSaved.open', 'Open')}
                      </Button>
                    </div>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <Sheet open={!!openItem} onOpenChange={(o) => { if (!o) setOpenItem(null); }}>
        <SheetContent side="right" className="w-full sm:max-w-lg overflow-y-auto">
          {openItem && (() => {
            const Icon = KIND_ICON[openItem.kind];
            const when = Number.isFinite(Date.parse(openItem.date)) ? format(new Date(openItem.date), "d MMM yyyy 'at' HH:mm") : '';
            const kindLabel = openItem.kind === 'quick' ? t('therapistSaved.kinds.quick', 'Quick note') : openItem.kind === 'session' ? t('therapistSaved.kinds.session', 'Session note') : t('therapistSaved.kinds.homework', 'Homework');
            return (
              <div className="space-y-5">
                <SheetHeader className="text-left">
                  <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-muted px-2.5 py-1 text-[11px] font-medium text-forest">
                    <Icon className="h-3.5 w-3.5" aria-hidden="true" /> {kindLabel}
                  </span>
                  <SheetTitle className="font-display text-2xl leading-tight">{openItem.title}</SheetTitle>
                  <SheetDescription>{nameFor(openItem.clientId)}{when ? ` · ${when}` : ''}</SheetDescription>
                </SheetHeader>
                {openItem.status && (
                  <span className="inline-block rounded-full bg-muted px-2.5 py-0.5 text-[11px] text-muted-foreground">
                    {openItem.status === 'completed' ? t('therapistSaved.statusCompleted', 'Completed') : t('therapistSaved.statusOpen', 'Not done yet')}
                  </span>
                )}
                {openItem.details && openItem.details.length > 0 && (
                  <dl className="grid grid-cols-1 gap-3 rounded-2xl border border-border bg-muted/30 p-4 sm:grid-cols-2">
                    {openItem.details.map((d) => (
                      <div key={d.label} className="min-w-0">
                        <dt className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">{d.label}</dt>
                        <dd className="mt-0.5 text-sm text-foreground break-words">
                          {d.href ? <a href={d.href} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-primary underline underline-offset-4 break-all"><ExternalLink className="h-3 w-3 shrink-0" />{d.value}</a> : d.value}
                        </dd>
                      </div>
                    ))}
                  </dl>
                )}
                <div className="rounded-2xl border border-border bg-card p-4">
                  {openItem.body?.trim()
                    ? <p className="whitespace-pre-line text-[15px] leading-7 text-foreground">{openItem.body}</p>
                    : <p className="text-sm text-muted-foreground">{t('therapistSaved.noText', 'No written text was saved with this item.')}</p>}
                </div>
                <div className="flex flex-wrap gap-2">
                  {openItem.body?.trim() && (
                    <Button variant="outline" size="sm" className="rounded-full gap-1.5" onClick={async () => {
                      try { await navigator.clipboard.writeText(openItem.body ?? ''); toast({ title: t('therapistSaved.copied', 'Copied') }); } catch { /* clipboard blocked */ }
                    }}>
                      <Copy className="h-3.5 w-3.5" /> {t('therapistSaved.copy', 'Copy text')}
                    </Button>
                  )}
                  <Button size="sm" className="rounded-full" onClick={() => { const id = openItem.clientId; setOpenItem(null); onOpenClient(id); }}>
                    {t('therapistSaved.openClient', 'Open in workspace')}
                  </Button>
                </div>
              </div>
            );
          })()}
        </SheetContent>
      </Sheet>
    </div>
  );
}
