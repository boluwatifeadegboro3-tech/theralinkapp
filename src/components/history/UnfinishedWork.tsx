import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowRight, Check, MoreHorizontal, X } from 'lucide-react';
import type { SavedWorkItem, useSavedWork } from '@/hooks/useSavedWork';
import { useSay } from '@/i18n/plain';
import { formatDistanceToNow } from '@/lib/dateFormat';
import { savedWorkImage } from '@/lib/savedWorkImage';
import { Button } from '@/components/ui/button';
import { LoadFailed } from '@/components/common/LoadFailed';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import EMPTY from '@/assets/moments/rest-guilt.webp';

type Work = ReturnType<typeof useSavedWork>;

const newestFirst = (items: SavedWorkItem[]) => [...items].sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt));

function useStarted() {
  const { t } = useTranslation('dashboard');
  return (iso: string) => t('savedWorkPage.started', { when: formatDistanceToNow(new Date(iso), { addSuffix: true }), defaultValue: 'Started {{when}}' });
}

/** History → All: one quiet line to the latest thing left unfinished. Hidden when there is nothing. */
export function UnfinishedLine({ work, onOpen }: { work: Work; onOpen: () => void }) {
  const { t } = useTranslation('dashboard');
  const started = useStarted();
  const lead = newestFirst(work.items)[0];
  if (work.loading || !lead) return null;
  return (
    <button type="button" onClick={onOpen}
      className="mb-8 flex w-full items-center gap-3.5 rounded-2xl border border-card-border bg-card p-3 pr-4 text-left hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
      <img src={savedWorkImage(lead)} alt="" width={48} height={48} className="h-12 w-12 shrink-0 rounded-full object-cover" />
      <span className="min-w-0 flex-1">
        <span className="block text-[15px] font-semibold text-foreground">{t('savedWorkCard.pickUp', 'Pick up where you left off')}</span>
        <span className="mt-0.5 block truncate text-[13.5px] text-muted-foreground">{lead.label} · {started(lead.createdAt)}</span>
      </span>
      <ArrowRight className="h-4 w-4 shrink-0 text-foreground" aria-hidden="true" />
    </button>
  );
}

/** History → Unfinished: what was started and left, newest first, each one tap from carrying on. */
export function UnfinishedWork({ work }: { work: Work }) {
  const { t } = useTranslation('dashboard');
  const say = useSay();
  const navigate = useNavigate();
  const started = useStarted();
  const { loading, loadFailed, refresh, markDone, remove } = work;
  const items = newestFirst(work.items);

  if (loading) return <div className="space-y-3" aria-hidden="true">{[0, 1, 2].map((i) => <div key={i} className="h-20 animate-pulse rounded-2xl bg-muted/50" />)}</div>;
  if (loadFailed && !items.length) return <LoadFailed onRetry={() => { void refresh(); }} />;
  if (!items.length) {
    return (
      <div className="overflow-hidden rounded-3xl border border-card-border bg-card text-center">
        <img src={EMPTY} alt="" width={800} height={400} className="h-36 w-full object-cover" />
        <div className="p-6">
          <p className="text-[15px] leading-6 text-foreground">{t('savedWorkPage.emptyPlain', 'Nothing in progress. Anything you start and leave will wait here.')}</p>
          <Button onClick={() => navigate('/toolkit')} className="mt-4 rounded-full px-6">{t('savedWorkPage.browseToolkit', 'Browse the Toolkit')}</Button>
        </div>
      </div>
    );
  }
  return (
    <section aria-label={say('Unfinished')}>
      <ul className="divide-y divide-border overflow-hidden rounded-3xl border border-card-border bg-card">
        {items.map((item) => (
          <li key={`${item.kind}-${item.id}`} className="flex items-center gap-1 pr-2">
            <button type="button" onClick={() => navigate(item.route)}
              className="flex min-h-[76px] min-w-0 flex-1 items-center gap-3.5 px-4 py-3.5 text-left hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring">
              <img src={savedWorkImage(item)} alt="" width={48} height={48} className="h-12 w-12 shrink-0 rounded-full object-cover" />
              <span className="min-w-0 flex-1">
                <span className="block text-[15.5px] font-semibold leading-snug text-foreground">{item.label}</span>
                <span className="mt-0.5 block text-[13.5px] text-muted-foreground">{started(item.createdAt)}</span>
              </span>
              <span className="shrink-0 text-[13.5px] font-semibold text-forest">{t('savedWorkPage.continue', { defaultValue: 'Continue' })}</span>
            </button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="h-11 w-11 shrink-0 text-muted-foreground" aria-label={t('savedWorkPage.removeAriaLabel', { label: item.label })}>
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => markDone(item)}><Check className="mr-2 h-4 w-4" />{t('savedWorkPage.markDone', { defaultValue: 'Mark finished' })}</DropdownMenuItem>
                <DropdownMenuItem onClick={() => remove(item)} className="text-destructive"><X className="mr-2 h-4 w-4" />{t('savedWorkPage.removeShort', { defaultValue: 'Remove' })}</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </li>
        ))}
      </ul>
    </section>
  );
}
