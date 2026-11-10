import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { formatDistanceToNow } from '@/lib/dateFormat';
import { ArrowRight, BookOpen, Check, Footprints, History, MoreHorizontal, PenLine, X, type LucideIcon } from 'lucide-react';
import { TheralinkMark } from '@/components/TheralinkMark';
import { useSavedWork, type SavedWorkItem } from '@/hooks/useSavedWork';
import { usePageMeta } from '@/hooks/usePageMeta';
import { Button } from '@/components/ui/button';
import { SmartBackButton } from '@/components/navigation/SmartBackButton';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';

type GroupKey = 'all' | 'writing' | 'exercises' | 'guidedTracks';

const GROUP_DEFS: { key: Exclude<GroupKey, 'all'>; kinds: SavedWorkItem['kind'][]; icon: LucideIcon }[] = [
  { key: 'writing', kinds: ['journal'], icon: PenLine },
  { key: 'exercises', kinds: ['tool', 'exposure_ladder', 'thought_challenge'], icon: TheralinkMark },
  { key: 'guidedTracks', kinds: ['track'], icon: Footprints },
];

const groupFor = (item: SavedWorkItem) => GROUP_DEFS.find((g) => g.kinds.includes(item.kind));

type When = 'today' | 'week' | 'earlier';
function whenOf(iso: string): When {
  const d = new Date(iso);
  const now = new Date();
  if (d.toDateString() === now.toDateString()) return 'today';
  return now.getTime() - d.getTime() < 7 * 86400000 ? 'week' : 'earlier';
}
const WHEN_LABEL: Record<When, string> = { today: 'Today', week: 'Earlier this week', earlier: 'Older' };

/** Unfinished work, newest first: the most recent item leads, the rest sit in a calm dated list. */
export default function Saved() {
  const { t } = useTranslation('dashboard');
  const { items, loading, markDone, remove } = useSavedWork(100);
  const navigate = useNavigate();
  const [tab, setTab] = useState<GroupKey>('all');

  usePageMeta({ title: t('savedWorkPage.meta.title'), description: t('savedWorkPage.meta.description') });

  const counts: Record<GroupKey, number> = { all: items.length, writing: 0, exercises: 0, guidedTracks: 0 };
  for (const g of GROUP_DEFS) counts[g.key] = items.filter((i) => g.kinds.includes(i.kind)).length;
  const tabs: GroupKey[] = ['all', ...GROUP_DEFS.filter((g) => counts[g.key] > 0).map((g) => g.key)];
  const activeTab = tabs.includes(tab) ? tab : 'all';
  const tabLabel = (key: GroupKey) => (key === 'all' ? t('sectionHeader.all') : t(`savedWorkPage.groups.${key}`));

  const visible = useMemo(() => {
    const list = activeTab === 'all' ? items : items.filter((i) => groupFor(i)?.key === activeTab);
    return [...list].sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt));
  }, [items, activeTab]);

  const [lead, ...rest] = visible;
  const buckets = useMemo(() => {
    const out: Record<When, SavedWorkItem[]> = { today: [], week: [], earlier: [] };
    for (const i of rest) out[whenOf(i.createdAt)].push(i);
    return out;
  }, [rest]);

  const ago = (iso: string) => formatDistanceToNow(new Date(iso), { addSuffix: true });
  const typeLabel = (item: SavedWorkItem) => { const g = groupFor(item); return g ? t(`savedWorkPage.groups.${g.key}`) : ''; };

  const Actions = ({ item }: { item: SavedWorkItem }) => (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground" aria-label={t('savedWorkPage.removeAriaLabel', { label: item.label })}>
          <MoreHorizontal className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={() => markDone(item)}><Check className="mr-2 h-4 w-4" />{t('savedWorkPage.markDone', { defaultValue: 'Mark finished' })}</DropdownMenuItem>
        <DropdownMenuItem onClick={() => remove(item)} className="text-destructive"><X className="mr-2 h-4 w-4" />{t('savedWorkPage.removeShort', { defaultValue: 'Remove' })}</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );

  return (
    <div className="min-h-screen bg-background pb-28">
      <div className="mx-auto max-w-2xl px-5 pt-6">
        <SmartBackButton
          label={t('savedWorkPage.backToDashboard')}
          className="mb-6 h-auto gap-1.5 px-0 text-sm text-muted-foreground hover:bg-transparent hover:text-foreground"
          iconClassName="mr-0"
        />

        <div className="flex items-end justify-between gap-4">
          <div>
            <h1 className="font-display text-3xl font-light text-foreground">{t('savedWorkPage.heading')}</h1>
            <p className="mt-1 text-sm leading-6 text-muted-foreground">{t('savedWorkPage.subtitle')}</p>
          </div>
          <button type="button" onClick={() => navigate('/history')} className="hidden shrink-0 items-center gap-1.5 text-xs font-medium text-primary hover:underline sm:inline-flex">
            <History className="h-3.5 w-3.5" aria-hidden="true" /> {t('savedWorkPage.seeFinished', { defaultValue: 'See finished work in History' })}
          </button>
        </div>

        {!loading && items.length > 0 && tabs.length > 2 && (
          <div className="mt-6 flex gap-1 rounded-full border border-border/60 bg-muted/50 p-1" role="tablist">
            {tabs.map((key) => (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={activeTab === key}
                onClick={() => setTab(key)}
                className={`flex-1 rounded-full px-3 py-2 text-xs font-medium transition-all duration-200 ${activeTab === key ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}
              >
                {tabLabel(key)} <span className="ml-1 tabular-nums opacity-60">{counts[key]}</span>
              </button>
            ))}
          </div>
        )}

        <div className="mt-6">
          {loading && <div className="space-y-3">{[0, 1, 2].map((i) => <div key={i} className="h-20 animate-pulse rounded-2xl bg-muted/50" />)}</div>}

          {!loading && items.length === 0 && (
            <div className="rounded-2xl border border-dashed border-border bg-card p-8 text-center">
              <BookOpen className="mx-auto h-6 w-6 text-muted-foreground" aria-hidden="true" />
              <p className="mt-3 text-sm leading-6 text-muted-foreground">{t('savedWorkPage.emptyState')}</p>
            </div>
          )}

          {lead && (() => {
            const Icon = groupFor(lead)?.icon ?? BookOpen;
            return (
              <section className="rounded-2xl border border-primary/20 bg-primary/5 p-5">
                <div className="flex items-start justify-between gap-3">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-primary">Pick up where you left off</p>
                  <Actions item={lead} />
                </div>
                <div className="mt-1 flex items-start gap-3">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-card text-primary"><Icon className="h-5 w-5" aria-hidden="true" /></span>
                  <div className="min-w-0">
                    <h2 className="font-display text-xl font-light leading-tight text-foreground">{lead.label}</h2>
                    <p className="mt-1 text-xs text-muted-foreground">{typeLabel(lead)} · {lead.source} · {ago(lead.createdAt)}</p>
                  </div>
                </div>
                {lead.preview && <p className="mt-4 line-clamp-3 text-sm leading-6 text-foreground/80">“{lead.preview}”</p>}
                <Button onClick={() => navigate(lead.route)} className="mt-5 w-full gap-1.5 rounded-xl sm:w-auto">
                  {t('savedWorkPage.continue', { defaultValue: 'Continue' })} <ArrowRight className="h-4 w-4" />
                </Button>
              </section>
            );
          })()}

          {(Object.keys(buckets) as When[]).filter((w) => buckets[w].length).map((w) => (
            <section key={w} className="mt-8">
              <h3 className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">{WHEN_LABEL[w]}</h3>
              <ul className="divide-y divide-border/60 overflow-hidden rounded-2xl border border-border/60 bg-card">
                {buckets[w].map((item) => {
                  const Icon = groupFor(item)?.icon ?? BookOpen;
                  return (
                    <li key={`${item.kind}-${item.id}`} className="flex items-center gap-3 px-4 py-3.5">
                      <button type="button" onClick={() => navigate(item.route)} className="flex min-w-0 flex-1 items-center gap-3 text-left">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary"><Icon className="h-4 w-4" aria-hidden="true" /></span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-medium text-foreground">{item.label}</span>
                          <span className="block truncate text-xs text-muted-foreground">
                            {item.preview ? `“${item.preview}”` : `${typeLabel(item)} · ${item.source}`}
                          </span>
                        </span>
                        <span className="hidden shrink-0 text-[11px] text-muted-foreground sm:block">{ago(item.createdAt)}</span>
                        <ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                      </button>
                      <Actions item={item} />
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}

          {!loading && items.length > 0 && (
            <button type="button" onClick={() => navigate('/history')} className="mt-8 inline-flex items-center gap-1.5 text-xs font-medium text-primary hover:underline sm:hidden">
              <History className="h-3.5 w-3.5" aria-hidden="true" /> {t('savedWorkPage.seeFinished', { defaultValue: 'See finished work in History' })}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
