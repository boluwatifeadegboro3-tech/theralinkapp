import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { formatDistanceToNow } from '@/lib/dateFormat';
import { ArrowLeft, Check, ChevronRight, X } from 'lucide-react';
import { useSavedWork, type SavedWorkItem } from '@/hooks/useSavedWork';
import { usePageMeta } from '@/hooks/usePageMeta';
import { Button } from '@/components/ui/button';

const GROUPS: { title: string; kinds: SavedWorkItem['kind'][] }[] = [
  { title: 'launch.writing', kinds: ['journal'] },
  { title: 'launch.exercises', kinds: ['tool', 'energy_audit', 'exposure_ladder', 'thought_challenge', 'burnout_check'] },
  { title: 'launch.skills', kinds: ['skill'] },
  { title: 'launch.tracks', kinds: ['track'] },
];

/** Everything the user started and can come back to, grouped by type. */
export default function Saved() {
  const { t } = useTranslation('dashboard');
  const { items, loading, markDone, remove } = useSavedWork(100);
  const navigate = useNavigate();

  usePageMeta({
    title: t('savedWorkPage.meta.title'),
    description: t('savedWorkPage.meta.description'),
  });

  const groups = GROUPS.map((g) => ({ ...g, items: items.filter((i) => g.kinds.includes(i.kind)) })).filter(
    (g) => g.items.length > 0,
  );

  return (
    <div className="min-h-screen bg-background pb-28">
      <div className="max-w-2xl mx-auto px-5 pt-6">
        <Button
          variant="ghost"
          onClick={() => navigate('/dashboard')}
          className="mb-6 h-auto gap-1.5 px-0 text-sm text-muted-foreground hover:bg-transparent hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" /> {t('savedWorkPage.backToDashboard')}
        </Button>

        <h1 className="font-display text-2xl font-light text-foreground mb-1.5">{t('savedWorkPage.heading')}</h1>
        <p className="text-sm text-muted-foreground mb-8">{t('savedWorkPage.subtitle')}</p>

        {loading && (
          <div className="space-y-3">
            {[0, 1, 2].map((i) => <div key={i} className="h-16 rounded-xl bg-muted/50 animate-pulse" />)}
          </div>
        )}

        {!loading && items.length === 0 && (
          <div className="rounded-2xl border border-border/50 bg-card p-8 text-center">
            <p className="text-sm text-muted-foreground">{t('savedWorkPage.emptyState')}</p>
          </div>
        )}

        <div className="space-y-10">
          {groups.map((g) => (
            <section key={g.title}>
              <div className="mb-3 flex items-baseline justify-between">
                <h2 className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">{t(g.title)}</h2>
                <span className="text-[11px] text-muted-foreground">{g.items.length}</span>
              </div>
              <ul className="divide-y divide-border/60 rounded-2xl border border-border/60 bg-card">
                {g.items.map((item) => (
                  <li key={`${item.kind}-${item.id}`} className="flex items-center gap-2 px-4 py-3.5">
                    <button
                      type="button"
                      onClick={() => navigate(item.route)}
                      className="flex min-w-0 flex-1 items-center justify-between gap-3 text-left"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-[14px] font-medium text-foreground">{item.label}</p>
                        <p className="truncate text-xs text-muted-foreground">
                          {item.preview || item.source} · {formatDistanceToNow(new Date(item.createdAt), { addSuffix: true })}
                        </p>
                      </div>
                      <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" />
                    </button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => markDone(item)}
                      aria-label={t('savedWorkPage.done')}
                      title={t('savedWorkPage.done')}
                      className="h-8 w-8 shrink-0 text-muted-foreground hover:text-primary"
                    >
                      <Check className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => remove(item)}
                      aria-label={t('savedWorkPage.removeAriaLabel', { label: item.label })}
                      title={t('savedWorkPage.removeTitle')}
                      className="h-8 w-8 shrink-0 text-muted-foreground hover:text-destructive"
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
