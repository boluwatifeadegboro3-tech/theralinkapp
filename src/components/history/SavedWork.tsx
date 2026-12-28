import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowRight, Check, Footprints, MoreHorizontal, PenLine, X, Wrench, type LucideIcon } from 'lucide-react';
import { useSavedWork, type SavedWorkItem } from '@/hooks/useSavedWork';
import { formatDistanceToNow } from '@/lib/dateFormat';
import { savedWorkImage } from '@/lib/savedWorkImage';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { LoadFailed } from '@/components/common/LoadFailed';
import { SavedExercisesList } from '@/components/history/SavedExercisesList';
import EMPTY from '@/assets/moments/rest-guilt.webp';

const GROUPS: { key: 'writing' | 'exercises' | 'guidedTracks'; kinds: SavedWorkItem['kind'][]; icon: LucideIcon }[] = [
  { key: 'writing', kinds: ['journal'], icon: PenLine },
  { key: 'exercises', kinds: ['tool', 'exposure_ladder', 'thought_challenge'], icon: Wrench },
  { key: 'guidedTracks', kinds: ['track'], icon: Footprints },
];

/**
 * History → Saved: work that was started and left, newest first, each with
 * Continue, Mark finished and Remove; then the exercises already saved.
 * This is the only place unfinished work is listed (it is not on Home).
 */
export function SavedWork() {
  const { t } = useTranslation('dashboard');
  const { items, loading, loadFailed, refresh, markDone, remove } = useSavedWork(100);
  const navigate = useNavigate();

  const sorted = useMemo(() => [...items].sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt)), [items]);
  // An exercise still in progress is shown once, above, not again in the saved list.
  const inProgressIds = useMemo(() => new Set(items.filter((i) => i.kind === 'tool').map((i) => i.id.replace(/^tool-/, ''))), [items]);
  const [lead, ...rest] = sorted;

  const typeLabel = (item: SavedWorkItem) => {
    const g = GROUPS.find((x) => x.kinds.includes(item.kind));
    return g ? t(`savedWorkPage.groups.${g.key}`) : '';
  };

  const tile = (item: SavedWorkItem, large = false) => {
    const img = savedWorkImage(item);
    return (
      <li key={`${item.kind}-${item.id}`} className={`on-photo group relative overflow-hidden rounded-3xl ${large ? 'h-48 sm:col-span-2' : 'h-36'}`}>
        {img && <img src={img} alt="" width={800} height={400} loading="lazy" className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transition-none" />}
        <span className="absolute inset-0 bg-gradient-to-t from-foreground/85 via-foreground/35 to-transparent" aria-hidden="true" />
        <div className="absolute right-2 top-2 z-10 rounded-full bg-card/90">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-9 w-9 text-muted-foreground" aria-label={t('savedWorkPage.removeAriaLabel', { label: item.label })}>
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => markDone(item)}><Check className="mr-2 h-4 w-4" />{t('savedWorkPage.markDone', { defaultValue: 'Mark finished' })}</DropdownMenuItem>
              <DropdownMenuItem onClick={() => remove(item)} className="text-destructive"><X className="mr-2 h-4 w-4" />{t('savedWorkPage.removeShort', { defaultValue: 'Remove' })}</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
        <button type="button" onClick={() => navigate(item.route)} className="absolute inset-0 flex items-end p-4 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-forest">
          <span className="flex w-full items-end justify-between gap-3">
            <span className="min-w-0">
              <span className={`block font-display leading-tight text-background ${large ? 'text-2xl' : 'text-lg'} line-clamp-2`}>{item.label}</span>
              <span className="mt-1 block text-[13px] text-background/85">{typeLabel(item)} · {t('savedWorkPage.started', { when: formatDistanceToNow(new Date(item.createdAt), { addSuffix: true }), defaultValue: 'Started {{when}}' })}</span>
            </span>
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-card px-3.5 py-2 text-[13px] font-semibold text-foreground">
              {t('savedWorkPage.continue', { defaultValue: 'Continue' })} <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
          </span>
        </button>
      </li>
    );
  };

  // One message for the whole page: the saved list loads afresh once this recovers.
  if (!loading && loadFailed && items.length === 0) return <LoadFailed onRetry={() => { void refresh(); }} />;

  return (
    <div className="space-y-10">
      <section aria-labelledby="saved-in-progress-heading">
        <h2 id="saved-in-progress-heading" className="mb-4 font-display text-xl text-foreground">{t('savedWorkCard.pickUp', 'Pick up where you left off')}</h2>

        {loading && <div className="space-y-3" aria-hidden="true">{[0, 1].map((i) => <div key={i} data-tl-splash className="h-36 animate-pulse rounded-3xl bg-muted/50" />)}</div>}

        {!loading && items.length === 0 && (
          <div className="overflow-hidden rounded-3xl border border-card-border bg-card text-center">
            <img src={EMPTY} alt="" width={800} height={400} className="h-36 w-full object-cover" />
            <div className="p-6">
              <p className="text-[15px] leading-6 text-foreground">{t('savedWorkPage.emptyPlain', 'Nothing in progress. Anything you start and leave will wait here.')}</p>
              <Button onClick={() => navigate('/toolkit')} className="mt-4 rounded-full px-6">{t('savedWorkPage.browseToolkit', 'Browse the Toolkit')}</Button>
            </div>
          </div>
        )}

        {lead && (
          <ul className="grid list-none gap-3 p-0 sm:grid-cols-2">
            {tile(lead, true)}
            {rest.map((item) => tile(item))}
          </ul>
        )}
      </section>

      <SavedExercisesList excludeIds={inProgressIds} quietWhenEmpty />
    </div>
  );
}
