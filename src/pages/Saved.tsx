import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { formatDistanceToNow } from '@/lib/dateFormat';
import { ArrowRight, Check, Footprints, History, MoreHorizontal, PenLine, X, Wrench, type LucideIcon } from 'lucide-react';
import { useSavedWork, type SavedWorkItem } from '@/hooks/useSavedWork';
import { usePageMeta } from '@/hooks/usePageMeta';
import { Button } from '@/components/ui/button';
import { PhotoHeader } from '@/components/layout/PhotoHeader';
import { savedWorkImage } from '@/lib/savedWorkImage';
import HERO from '@/assets/moments/starting-again.webp';
import EMPTY from '@/assets/moments/rest-guilt.webp';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { LoadFailed } from '@/components/common/LoadFailed';

type GroupKey = 'all' | 'writing' | 'exercises' | 'guidedTracks';

const GROUP_DEFS: { key: Exclude<GroupKey, 'all'>; kinds: SavedWorkItem['kind'][]; icon: LucideIcon }[] = [
  { key: 'writing', kinds: ['journal'], icon: PenLine },
  { key: 'exercises', kinds: ['tool', 'exposure_ladder', 'thought_challenge'], icon: Wrench },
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
  const { items, loading, loadFailed, refresh, markDone, remove } = useSavedWork(100);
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

  const renderTile = (item: SavedWorkItem, large = false) => {
    const img = savedWorkImage(item);
    return (
      <div key={`${item.kind}-${item.id}`} className={`on-photo group relative overflow-hidden rounded-3xl ${large ? 'h-48' : 'h-36'}`}>
        {img && <img src={img} alt="" width={800} height={400} className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transition-none" />}
        <span className="absolute inset-0 bg-gradient-to-t from-foreground/85 via-foreground/35 to-transparent" aria-hidden="true" />
        <div className="absolute right-2 top-2 z-10 rounded-full bg-card/90"><Actions item={item} /></div>
        <button type="button" onClick={() => navigate(item.route)} className="absolute inset-0 flex items-end p-4 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-forest">
          <span className="flex w-full items-end justify-between gap-3">
            <span className="min-w-0">
              <span className={`block font-display leading-tight text-background ${large ? 'text-2xl' : 'text-lg'} line-clamp-2`}>{item.label}</span>
              <span className="mt-1 block text-[13px] text-background/85">{typeLabel(item)} · {t('savedWorkPage.started', { when: ago(item.createdAt), defaultValue: 'Started {{when}}' })}</span>
            </span>
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-card px-3.5 py-2 text-[13px] font-semibold text-foreground">
              {t('savedWorkPage.continue', { defaultValue: 'Continue' })} <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
          </span>
        </button>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-background pb-28">
      <main className="mx-auto max-w-2xl px-4 pt-5">
        <PhotoHeader
          image={HERO}
          title={t('savedWorkPage.headingPlain', 'Saved work')}
          subtitle={t('savedWorkPage.subtitlePlain', 'Pick up where you left off.')}
          back={{ label: t('savedWorkPage.back', 'Back') }}
        />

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
          {loading && <div className="space-y-3">{[0, 1, 2].map((i) => <div key={i} className="h-32 animate-pulse rounded-3xl bg-muted/50" />)}</div>}

          {!loading && loadFailed && items.length === 0 && <LoadFailed onRetry={() => { void refresh(); }} />}

          {!loading && !loadFailed && items.length === 0 && (
            <div className="overflow-hidden rounded-3xl border border-card-border bg-card text-center">
              <img src={EMPTY} alt="" width={800} height={400} className="h-36 w-full object-cover" />
              <div className="p-6">
                <p className="text-[15px] leading-6 text-foreground">{t('savedWorkPage.emptyPlain', 'Nothing in progress. Anything you start and leave will wait here.')}</p>
                <Button onClick={() => navigate('/toolkit')} className="mt-4 rounded-full px-6">{t('savedWorkPage.browseToolkit', 'Browse the Toolkit')}</Button>
              </div>
            </div>
          )}

          {lead && renderTile(lead, true)}

          {(Object.keys(buckets) as When[]).filter((w) => buckets[w].length).map((w) => (
            <section key={w} className="mt-7">
              <h2 className="mb-3 font-display text-lg text-foreground">{WHEN_LABEL[w]}</h2>
              <div className="grid gap-3 sm:grid-cols-2">
                {buckets[w].map((item) => renderTile(item))}
              </div>
            </section>
          ))}

          {!loading && items.length > 0 && (
            <button type="button" onClick={() => navigate('/history')} className="mt-8 inline-flex items-center gap-1.5 text-[13px] font-medium text-forest hover:underline">
              <History className="h-3.5 w-3.5" aria-hidden="true" /> {t('savedWorkPage.seeFinished', { defaultValue: 'See finished work in History' })}
            </button>
          )}
        </div>
      </main>
    </div>
  );
}
