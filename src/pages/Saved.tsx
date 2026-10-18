import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { formatDistanceToNow } from '@/lib/dateFormat';
import { ArrowLeft, ArrowRight, BookOpen, Check, Footprints, History, PenLine, Sparkles, X, type LucideIcon } from 'lucide-react';
import { useSavedWork, type SavedWorkItem } from '@/hooks/useSavedWork';
import { usePageMeta } from '@/hooks/usePageMeta';
import { Button } from '@/components/ui/button';

type GroupKey = 'all' | 'writing' | 'exercises' | 'guidedTracks';

const GROUP_DEFS: { key: Exclude<GroupKey, 'all'>; kinds: SavedWorkItem['kind'][]; icon: LucideIcon }[] = [
  { key: 'writing', kinds: ['journal'], icon: PenLine },
  { key: 'exercises', kinds: ['tool', 'exposure_ladder', 'thought_challenge'], icon: Sparkles },
  { key: 'guidedTracks', kinds: ['track'], icon: Footprints },
];

function iconFor(item: SavedWorkItem): LucideIcon {
  return GROUP_DEFS.find((g) => g.kinds.includes(item.kind))?.icon ?? BookOpen;
}

/** Work the person started and hasn't finished, filterable by type, each with one clear Continue action. */
export default function Saved() {
  const { t } = useTranslation('dashboard');
  const { items, loading, markDone, remove } = useSavedWork(100);
  const navigate = useNavigate();
  const [tab, setTab] = useState<GroupKey>('all');

  usePageMeta({ title: t('savedWorkPage.meta.title'), description: t('savedWorkPage.meta.description') });

  const counts: Record<GroupKey, number> = {
    all: items.length,
    writing: 0, exercises: 0, guidedTracks: 0,
  };
  for (const g of GROUP_DEFS) counts[g.key] = items.filter((i) => g.kinds.includes(i.kind)).length;
  const tabs: GroupKey[] = ['all', ...GROUP_DEFS.filter((g) => counts[g.key] > 0).map((g) => g.key)];
  const activeTab = tabs.includes(tab) ? tab : 'all';
  const visible = activeTab === 'all' ? items : items.filter((i) => GROUP_DEFS.find((g) => g.key === activeTab)!.kinds.includes(i.kind));
  const tabLabel = (key: GroupKey) => key === 'all' ? t('sectionHeader.all') : t(`savedWorkPage.groups.${key}`);

  return (
    <div className="min-h-screen bg-background pb-28">
      <div className="mx-auto max-w-2xl px-5 pt-6">
        <Button variant="ghost" onClick={() => navigate('/dashboard')} className="mb-6 h-auto gap-1.5 px-0 text-sm text-muted-foreground hover:bg-transparent hover:text-foreground">
          <ArrowLeft className="h-4 w-4" /> {t('savedWorkPage.backToDashboard')}
        </Button>

        <h1 className="font-display mb-1.5 text-2xl font-light text-foreground">{t('savedWorkPage.heading')}</h1>
        <p className="text-sm leading-6 text-muted-foreground">{t('savedWorkPage.subtitle')}</p>
        <button type="button" onClick={() => navigate('/history')} className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-primary hover:underline">
          <History className="h-3.5 w-3.5" aria-hidden="true" />
          {t('savedWorkPage.seeFinished', { defaultValue: 'See finished work in History' })}
        </button>

        {!loading && items.length > 0 && tabs.length > 2 && (
          <div className="mt-6 flex flex-wrap gap-2" role="tablist">
            {tabs.map((key) => (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={activeTab === key}
                onClick={() => setTab(key)}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${activeTab === key ? 'border-primary bg-primary text-primary-foreground' : 'border-border bg-card text-muted-foreground hover:text-foreground'}`}
              >
                {tabLabel(key)}
                <span className={`rounded-full px-1.5 text-[10px] ${activeTab === key ? 'bg-primary-foreground/20' : 'bg-muted'}`}>{counts[key]}</span>
              </button>
            ))}
          </div>
        )}

        <div className="mt-6">
          {loading && (
            <div className="space-y-3">{[0, 1, 2].map((i) => <div key={i} className="h-28 animate-pulse rounded-2xl bg-muted/50" />)}</div>
          )}

          {!loading && items.length === 0 && (
            <div className="rounded-2xl border border-dashed border-border bg-card p-8 text-center">
              <BookOpen className="mx-auto h-6 w-6 text-muted-foreground" aria-hidden="true" />
              <p className="mt-3 text-sm leading-6 text-muted-foreground">{t('savedWorkPage.emptyState')}</p>
            </div>
          )}

          {(activeTab === 'all' ? GROUP_DEFS.filter((g) => counts[g.key] > 0) : GROUP_DEFS.filter((g) => g.key === activeTab)).map((g) => (
          <section key={g.key} className="mb-8">
          <h2 className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            <g.icon className="h-3.5 w-3.5" aria-hidden="true" /> {t(`savedWorkPage.groups.${g.key}`)}
            <span className="font-normal normal-case tracking-normal">· {counts[g.key]}</span>
          </h2>
          <ul className="space-y-3">
            {visible.filter((i) => g.kinds.includes(i.kind)).map((item) => {
              const Icon = iconFor(item);
              return (
                <li key={`${item.kind}-${item.id}`} className="rounded-2xl border border-border/60 bg-card p-4 shadow-sm">
                  <div className="flex items-start gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-[15px] font-medium text-foreground">{item.label}</p>
                      <p className="mt-0.5 text-[11px] text-muted-foreground">
                        {item.source} · {t('savedWorkPage.started', { when: formatDistanceToNow(new Date(item.createdAt), { addSuffix: true }), defaultValue: 'Started {{when}}' })}
                      </p>
                    </div>
                  </div>
                  {item.preview && (
                    <p className="mt-3 line-clamp-2 border-l-2 border-primary/30 pl-3 text-sm italic leading-6 text-muted-foreground">{item.preview}</p>
                  )}
                  <div className="mt-4 flex items-center justify-between gap-2">
                    <div className="flex gap-1">
                      <Button variant="ghost" size="sm" onClick={() => markDone(item)} className="h-8 gap-1.5 px-2.5 text-xs text-muted-foreground hover:text-primary">
                        <Check className="h-3.5 w-3.5" /> {t('savedWorkPage.markDone', { defaultValue: 'Mark finished' })}
                      </Button>
                      <Button variant="ghost" size="sm" onClick={() => remove(item)} aria-label={t('savedWorkPage.removeAriaLabel', { label: item.label })} className="h-8 gap-1.5 px-2.5 text-xs text-muted-foreground hover:text-destructive">
                        <X className="h-3.5 w-3.5" /> {t('savedWorkPage.removeShort', { defaultValue: 'Remove' })}
                      </Button>
                    </div>
                    <Button size="sm" onClick={() => navigate(item.route)} className="h-9 gap-1.5 rounded-full px-4">
                      {t('savedWorkPage.continue', { defaultValue: 'Continue' })} <ArrowRight className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </li>
              );
            })}
          </ul>
          </section>
          ))}
        </div>
      </div>
    </div>
  );
}
