import { useCallback, useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { format } from '@/lib/dateFormat';
import { useSay } from '@/i18n/plain';
import { ChevronRight, ClipboardList, NotebookPen, Search, StickyNote } from 'lucide-react';
import { PhotoHeader } from '@/components/layout/PhotoHeader';
import savedPhoto from '@/assets/auth-misty-river.webp';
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
import { useSearchParams } from 'react-router-dom';
import { parseNoteSections } from '@/lib/sessionNoteSections';
import { SessionNoteBody } from './SessionNoteBody';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog';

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
  /** A session note's own parts: what was agreed, and the focus for next time. */
  note?: { agreed: string[]; focus: string | null };
}

const lines = (value: unknown): string[] => (Array.isArray(value) ? value.filter((x): x is string => typeof x === 'string' && !!x.trim()) : []);
/** A note's first words, without the headings around them. */
const plainPreview = (text: string | null) => parseNoteSections(text).flatMap((s) => s.blocks.flatMap((b) => b.lines)).join(' ').slice(0, 400);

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

/** How many of one person's items show before "Show more". */
const SHOWN = 3;

export interface SavedGroup { key: string; name: string | null; items: SavedItem[] }

/**
 * One group per person, whoever has the newest item first. People whose name
 * is not known share one last group, so two of them are never shown as one.
 */
export function groupByPerson(items: SavedItem[], knownName: (id: string) => string | undefined): SavedGroup[] {
  const groups = new Map<string, SavedGroup>();
  for (const item of items) {
    const name = knownName(item.clientId) || null;
    const key = name ? item.clientId : 'others';
    if (!groups.has(key)) groups.set(key, { key, name, items: [] });
    groups.get(key)!.items.push(item);
  }
  return [...groups.values()].sort((a, b) => Number(!a.name) - Number(!b.name));
}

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
  const say = useSay();
  const { t } = useTranslation(['therapist', 'common']);
  const { user } = useAuth();
  const [items, setItems] = useState<SavedItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  // Opened from one person's page: only theirs, read on their own so an older note is never cut off by other people's.
  const [params, setParams] = useSearchParams();
  const onlyClient = params.get('client');
  const [filter, setFilter] = useState<SavedFilter>(params.get('kind') === 'session' ? 'session' : 'all');
  const [deleting, setDeleting] = useState<SavedItem | null>(null);
  const [query, setQuery] = useState('');
  const [openItem, setOpenItem] = useState<SavedItem | null>(null);
  const [unfolded, setUnfolded] = useState<string[]>([]);
  const [openedAt] = useState(() => Date.now());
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

  const removeNote = async () => {
    if (!deleting) return;
    const { error } = await supabase.from('therapist_session_notes').delete().eq('id', deleting.id.slice(2));
    setDeleting(null);
    if (error) { toast({ title: t('sessionNotes.deleteNoteFailed'), variant: 'destructive' }); return; }
    setItems((all) => all.filter((i) => i.id !== deleting.id));
    setOpenItem(null);
    toast({ title: t('sessionNotes.noteDeleted') });
  };

  const load = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setFailed(false);
    try {
      const mine = { therapist_id: user.id, ...(onlyClient ? { client_id: onlyClient } : {}) };
      const [quick, session, homework] = await Promise.all([
        supabase.from('therapist_quick_notes').select('id, client_id, note_content, note_type, created_at').match(mine).order('created_at', { ascending: false }).limit(200),
        supabase.from('therapist_session_notes').select('id, client_id, note_content, content, session_type, session_date, created_at, key_themes, action_items, next_session_focus').match(mine).order('created_at', { ascending: false }).limit(200),
        supabase.from('therapist_assignments').select('id, client_id, title, instructions, personal_note, status, created_at, due_date, resource_url, assignment_type, completed_at, client_notes').match(mine).order('created_at', { ascending: false }).limit(200),
      ]);
      if (quick.error || session.error || homework.error) throw quick.error || session.error || homework.error;
      const typeLabel = (type: string) => ({
        initial: t('sessionNotes.initial'), 'follow-up': t('sessionNotes.followUp'), crisis: t('sessionNotes.crisis'), 'check-in': t('sessionNotes.checkIn'), review: t('sessionNotes.review'),
      } as Record<string, string>)[type] ?? type.replace(/[-_]+/g, ' ');
      const next: SavedItem[] = [
        ...(quick.data ?? []).map((r) => ({
          id: `q-${r.id}`, kind: 'quick' as const, clientId: r.client_id,
          title: t('therapistSaved.kinds.quick', 'Quick note'), preview: r.note_content ?? '', body: r.note_content ?? '', date: r.created_at,
          details: r.note_type ? [{ label: t('therapistSaved.detail.type', 'Type'), value: String(r.note_type) }] : [],
        })),
        ...(session.data ?? []).map((r) => ({
          id: `s-${r.id}`, kind: 'session' as const, clientId: r.client_id,
          title: lines(r.key_themes).join(', ') || t('therapistSaved.kinds.sessionNotes', 'Session notes'), preview: plainPreview(r.note_content || r.content) || lines(r.action_items)[0] || r.next_session_focus || '',
          note: { agreed: lines(r.action_items), focus: r.next_session_focus }, body: r.note_content || r.content || '',
          details: [
            ...(r.session_type ? [{ label: t('therapistSaved.detail.sessionType', 'Session type'), value: typeLabel(r.session_type) }] : []),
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
  }, [user, t, onlyClient]);

  // eslint-disable-next-line react-hooks/set-state-in-effect -- async fetch-on-mount; the data setState calls run after the awaited Supabase queries resolve
  useEffect(() => { void load(); }, [load]);

  const visible = useMemo(() => filterSavedItems(items, filter, query, nameFor), [items, filter, query, nameFor]);
  const tabs: { key: SavedFilter; label: string }[] = [
    { key: 'all', label: t('therapistSaved.tabs.all', 'All') },
    { key: 'quick', label: t('therapistSaved.tabs.notes', 'Notes') },
    { key: 'session', label: t('therapistSaved.tabs.sessions', 'Sessions') },
    { key: 'homework', label: t('therapistSaved.tabs.practices', 'Practices') },
  ];

  const noteCount = items.filter((i) => i.kind !== 'homework').length;
  const practiceCount = items.length - noteCount;
  const weekAgo = openedAt - 7 * 24 * 60 * 60 * 1000;
  const groups = groupByPerson(visible, (id) => names.get(id));
  const shortDate = (iso: string) => {
    const d = Date.parse(iso);
    if (!Number.isFinite(d)) return '';
    return d >= weekAgo ? format(new Date(d), 'EEE') : format(new Date(d), 'd MMM');
  };

  return (
    <div className="mx-auto w-full max-w-3xl space-y-4 px-4 pb-10 pt-4 sm:px-8">
      <PhotoHeader
        image={savedPhoto}
        back={onlyClient ? { fallback: `/therapist?view=workspace&client=${onlyClient}&wtab=clinical`, label: t('common:actions.back') } : undefined}
        title={(onlyClient && names.get(onlyClient)) || t('therapistSaved.title', 'Saved')}
        subtitle={loading
          ? undefined
          : t('therapistSaved.headerSummary', '{{notes}} notes · {{practices}} practices sent', { notes: noteCount, practices: practiceCount })}
      />

      <div className="relative">
        <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t('therapistSaved.searchPlaceholder', 'Search by client or text')}
          aria-label={t('therapistSaved.searchPlaceholder', 'Search by client or text')}
          className="h-11 rounded-full bg-card pl-10"
        />
      </div>

      <div className="flex gap-0.5 rounded-full bg-muted p-1" role="group" aria-label={t('therapistSaved.filterLabel', 'Show')}>
        {tabs.map((tab) => (
          <button
            key={tab.key}
            type="button"
            aria-pressed={filter === tab.key}
            onClick={() => setFilter(tab.key)}
            className={cn(
              'h-9 flex-1 rounded-full text-[13px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
              filter === tab.key ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground',
            )}
          >
            {tab.label}
          </button>
        ))}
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
        <p className="rounded-2xl border border-border bg-card px-4 py-8 text-center text-sm text-muted-foreground">
          {items.length === 0 || !query.trim()
            ? t('therapistSaved.emptyShort', 'Nothing saved yet. Notes and practices you send will show here.')
            : t('therapistSaved.noResults', 'Nothing matches your search.')}
        </p>
      ) : (
        groups.map((group) => {
          const heading = group.name ?? say('Other clients');
          const all = !!onlyClient || unfolded.includes(group.key);
          return (
            <section key={group.key} aria-labelledby={`saved-${group.key}`} className="pt-3">
              <div className="mb-3 flex items-center gap-3 px-1">
                <span aria-hidden="true" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-sage-pale font-display text-[16px] text-forest">{heading.charAt(0).toUpperCase()}</span>
                <h2 id={`saved-${group.key}`} className="min-w-0 truncate font-sans text-[17px] font-semibold text-foreground">{heading}</h2>
              </div>
              <ul className="divide-y divide-border overflow-hidden rounded-3xl border border-card-border bg-card">
                {(all ? group.items : group.items.slice(0, SHOWN)).map((item) => (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => setOpenItem(item)}
                      className="flex w-full items-center gap-3 px-5 py-4 text-left transition-colors hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
                    >
                      <span className="min-w-0 flex-1">
                        <span className="block text-[16px] leading-snug text-foreground">{item.title}</span>{' '}
                        <span className="mt-0.5 block truncate text-[14.5px] text-muted-foreground">
                          {item.kind !== 'homework' ? item.preview
                            : item.status === 'completed' ? t('therapistSaved.statusDone', 'Done') : t('therapistSaved.statusOpen', 'Not done yet')}
                        </span>
                      </span>
                      <span className="shrink-0 text-[14px] text-muted-foreground">{shortDate(item.date)}</span>
                      <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground/60" aria-hidden="true" />
                    </button>
                  </li>
                ))}
              </ul>
              {group.items.length > SHOWN && !all && (
                <button
                  type="button"
                  onClick={() => setUnfolded((open) => [...open, group.key])}
                  aria-label={`${say('Show more')}: ${heading}`}
                  className="mt-1 min-h-11 px-5 text-[15px] font-semibold text-forest underline-offset-4 hover:underline dark:text-foreground"
                >
                  {say('Show more')}
                </button>
              )}
            </section>
          );
        })
      )}

      {onlyClient && !loading && (
        <button type="button" onClick={() => setParams({ view: 'saved' })} className="min-h-11 px-1 text-[15px] font-semibold text-forest underline-offset-4 hover:underline dark:text-foreground">{say('See everyone')}</button>
      )}

      <AlertDialog open={!!deleting} onOpenChange={(o) => { if (!o) setDeleting(null); }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t('sessionNotes.deleteConfirmTitle')}</AlertDialogTitle>
            <AlertDialogDescription>{t('sessionNotes.deleteConfirmDesc')}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t('clients.cancel')}</AlertDialogCancel>
            <AlertDialogAction onClick={() => void removeNote()} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">{t('sessionNotes.deleteConfirmBtn')}</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <Sheet open={!!openItem} onOpenChange={(o) => { if (!o) setOpenItem(null); }}>
        <SheetContent side="right" className="w-full sm:max-w-lg overflow-y-auto">
          {openItem && (() => {
            const Icon = KIND_ICON[openItem.kind];
            const when = Number.isFinite(Date.parse(openItem.date)) ? format(new Date(openItem.date), 'd MMM yyyy, HH:mm') : '';
            const kindLabel = openItem.kind === 'quick' ? t('therapistSaved.kinds.quick', 'Quick note') : openItem.kind === 'session' ? t('therapistSaved.kinds.sessionNotes', 'Session notes') : t('therapistSaved.kinds.practice', 'Practice');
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
                  {openItem.note
                    ? <SessionNoteBody text={openItem.body ?? ''} agreed={openItem.note.agreed} focus={openItem.note.focus} />
                    : openItem.body?.trim()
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
                  {openItem.kind === 'session' && (
                    <Button variant="ghost" size="sm" className="rounded-full text-destructive hover:text-destructive" onClick={() => setDeleting(openItem)}>{t('sessionNotes.deleteNote')}</Button>
                  )}
                </div>
              </div>
            );
          })()}
        </SheetContent>
      </Sheet>
    </div>
  );
}
