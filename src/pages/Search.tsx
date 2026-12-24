import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useReading } from '@/hooks/useReading';
import { useSay } from '@/i18n/plain';
import { ArrowRight, BookOpen, Compass, LifeBuoy, MessageCircle, Search as SearchIcon, Wrench, X } from 'lucide-react';
import { DesktopShell } from '@/components/layout/DesktopShell';
import { MobileBottomNav } from '@/components/MobileBottomNav';
import { SmartBackButton } from '@/components/navigation/SmartBackButton';
import { BrandLoader } from '@/components/BrandLoader';
import { CrisisSupport } from '@/components/shared/CrisisSupport';
import { usePageMeta } from '@/hooks/usePageMeta';
import { supabase } from '@/integrations/supabase/client';
import { momentImageForPath } from '@/lib/momentImages';
import { scanForCrisisLanguage } from '@/lib/riskDetection';
import { buildCatalog, keywordSearch, resolveAiResults, type SearchKind, type SearchResult } from '@/lib/smartSearch';

const MAX_QUERY = 200;
const AI_WATCHDOG_MS = 8000;
const KIND_ICON = { moment: Compass, read: BookOpen, exercise: Wrench } as const;

/**
 * Smart search: type what is going on in your own words and get the one
 * best place to start, plus a few that also fit. Keyword matches show at
 * once; the smart-search function then re-ranks them by meaning. Crisis
 * words always show human help first. Typed words are never saved.
 */
export default function Search() {
  const { t, i18n } = useTranslation('common');
  const { t: tTools } = useTranslation('tools');
  const say = useSay();
  const { read } = useReading();
  usePageMeta({ title: t('smartSearch.metaTitle', 'Search | Theralink'), description: t('smartSearch.metaDescription', 'Find the right help for what you are going through.') });

  const [params, setParams] = useSearchParams();
  const submitted = (params.get('q') ?? '').slice(0, MAX_QUERY).trim();
  const [query, setQuery] = useState(submitted);
  const [ai, setAi] = useState<{ q: string; results: SearchResult[] | null; crisis?: boolean } | null>(null);
  const [thinking, setThinking] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const catalog = useMemo(
    () => buildCatalog(tTools('allToolsHub.sections', { returnObjects: true })),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- rebuild only when the language changes
    [i18n.language],
  );

  const crisis = useMemo(() => (submitted ? scanForCrisisLanguage(submitted).flagged : false) || (ai?.q === submitted && ai?.crisis === true), [submitted, ai]);
  const keyword = useMemo<SearchResult[]>(() => (submitted ? keywordSearch(submitted, catalog).map((item) => ({ item })) : []), [submitted, catalog]);
  const results = ai?.q === submitted && ai.results ? ai.results : keyword;

  useEffect(() => {
    if (!submitted || scanForCrisisLanguage(submitted).flagged) return;
    let cancelled = false;
    const controller = new AbortController();
    const watchdog = setTimeout(() => controller.abort(), AI_WATCHDOG_MS);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- shows the quiet "matching by meaning" line while the request runs
    setThinking(true);
    supabase.functions
      .invoke('smart-search', {
        body: { query: submitted, language: i18n.language, items: catalog.map(({ key, kind, title, about }) => ({ key, kind, title, about })) },
        signal: controller.signal,
      })
      .then(({ data }) => {
        if (cancelled) return;
        if ((data as { crisis?: boolean } | null)?.crisis) setAi({ q: submitted, results: null, crisis: true });
        else setAi({ q: submitted, results: resolveAiResults(data, catalog) });
      })
      .catch(() => { /* keyword results stay on screen */ })
      .finally(() => { clearTimeout(watchdog); if (!cancelled) setThinking(false); });
    return () => { cancelled = true; controller.abort(); clearTimeout(watchdog); };
  }, [submitted, catalog, i18n.language]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const q = query.trim().slice(0, MAX_QUERY);
    setParams(q ? { q } : {}, { replace: true });
  };

  const kindLabel = (kind: SearchKind) =>
    kind === 'moment' ? t('smartSearch.kindMoment', 'Moment') : kind === 'read' ? t('smartSearch.kindRead', 'Library') : t('smartSearch.kindExercise', 'Exercise');

  const theraTo = `/thera?from=search&ref=${encodeURIComponent(submitted || t('smartSearch.theraDefault', 'Can we talk something through?'))}`;
  const [best, ...also] = results;

  return (
    <div className="min-h-screen bg-background pb-28 text-foreground md:pb-0">
      <DesktopShell>
        <main id="main-content" className="mx-auto w-full max-w-2xl px-4 py-6 sm:px-6">
          <div className="flex items-center gap-2">
            <SmartBackButton label="" ariaLabel={t('actions.back', 'Back')} fallback="/dashboard" />
            <form onSubmit={submit} role="search" className="relative min-w-0 flex-1">
              <label htmlFor="smart-search-input" className="sr-only">{t('smartSearch.label', "What's going on?")}</label>
              <SearchIcon className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
              <input
                ref={inputRef}
                id="smart-search-input"
                type="search"
                enterKeyHint="search"
                autoFocus={!submitted}
                maxLength={MAX_QUERY}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t('smartSearch.placeholder', "What's going on?")}
                className="h-12 w-full rounded-full border border-card-border bg-card pl-11 pr-12 text-[15px] text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-search-cancel-button]:hidden"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => { setQuery(''); setParams({}, { replace: true }); inputRef.current?.focus(); }}
                  aria-label={t('smartSearch.clear', 'Clear')}
                  className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-muted text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              )}
            </form>
          </div>

          {!submitted && (
            <section className="mt-8" aria-labelledby="search-tips">
              <h1 id="search-tips" className="font-display text-[26px] leading-tight">{t('smartSearch.emptyTitle', 'Tell us what is going on')}</h1>
              <p className="mt-2 text-[15px] leading-6 text-muted-foreground">{t('smartSearch.emptyBody', 'Use your own words. We find the best place to start.')}</p>
              <div className="mt-5 flex flex-wrap gap-2">
                {[
                  t('smartSearch.try1', 'My ex messaged me'),
                  t('smartSearch.try2', "I can't sleep before my exam"),
                  t('smartSearch.try3', 'My boss shouted at me'),
                  t('smartSearch.try4', 'I feel alone'),
                ].map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => { setQuery(s); setParams({ q: s }, { replace: true }); }}
                    className="min-h-11 rounded-full border border-card-border bg-card px-4 text-[14px] font-medium text-foreground hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </section>
          )}

          {submitted && crisis && (
            <section aria-labelledby="search-crisis" className="mt-6">
              <div className="rounded-2xl border border-destructive/30 bg-card p-5">
                <h1 id="search-crisis" className="text-[12px] font-semibold uppercase tracking-[0.08em] text-destructive">{t('smartSearch.crisisKicker', "You don't have to handle this alone")}</h1>
                <p className="mt-2 font-display text-[22px] leading-tight text-foreground">{t('smartSearch.crisisTitle', 'Please talk to a person now')}</p>
                <p className="mt-1.5 text-[14px] leading-6 text-muted-foreground">{t('smartSearch.crisisBody', 'If you might not be safe, real people can help right now, any time.')}</p>
                <Link to="/get-help" className="mt-4 inline-flex h-12 items-center justify-center gap-2 rounded-full bg-destructive px-6 text-[15px] font-semibold text-destructive-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                  <LifeBuoy className="h-4 w-4" aria-hidden="true" />{t('smartSearch.getHelp', 'Get help now')}
                </Link>
                <CrisisSupport compact hideDisclaimer className="mt-4" />
              </div>
              <h2 className="mt-8 text-[12px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">{t('smartSearch.whenSafe', "When you're safe")}</h2>
              <div className="mt-3 space-y-2">
                <ResultRow to="/moments/lonely?from=search" kind="moment" kindLabel={kindLabel('moment')} title={t('smartSearch.reachOne', 'Reach one person')} why={t('smartSearch.reachOneWhy', 'Short steps to let someone in.')} />
                <TheraRow to={theraTo} label={t('smartSearch.talkThera', 'Talk it through with Thera')} />
              </div>
            </section>
          )}

          {submitted && !crisis && (
            <div className="mt-6">
              {best ? (
                <>
                  <h1 className="text-[12px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">{t('smartSearch.startHere', 'Start here')}</h1>
                  <BestCard result={best} kindLabel={kindLabel(best.item.kind)} startLabel={t('smartSearch.start', 'Start')} />
                  {also.length > 0 && (
                    <section aria-labelledby="search-also" className="mt-8">
                      <h2 id="search-also" className="text-[12px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">{t('smartSearch.alsoFits', 'Also fits')}</h2>
                      <ul className="mt-3 space-y-2">
                        {also.slice(0, 3).map((r) => (
                          <li key={r.item.key}>
                            <ResultRow to={withFrom(r.item.to)} kind={r.item.kind} kindLabel={kindLabel(r.item.kind)} title={r.item.kind === 'read' ? read(r.item.title) : say(r.item.title)} why={r.why ?? (r.item.kind === 'read' ? read(r.item.about) : say(r.item.about))} />
                          </li>
                        ))}
                      </ul>
                    </section>
                  )}
                </>
              ) : !thinking ? (
                <div className="rounded-2xl border border-card-border bg-card p-5">
                  <h1 className="font-display text-[20px] leading-tight">{t('smartSearch.noneTitle', 'Nothing fits exactly yet')}</h1>
                  <p className="mt-1.5 text-[14px] leading-6 text-muted-foreground">{t('smartSearch.noneBody', 'Make a Moment for it: write what is going on and get short, practical steps.')}</p>
                  <Link to="/moments/custom" state={{ about: submitted }} className="mt-4 inline-flex h-11 items-center gap-2 rounded-full bg-forest px-5 text-[14px] font-semibold text-forest-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                    {t('smartSearch.makeMoment', 'Make my steps')}<ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>
              ) : null}

              {thinking && (
                <p role="status" className="mt-4 flex items-center gap-2 text-[13px] text-muted-foreground">
                  <BrandLoader size="sm" className="text-primary" />
                  {t('smartSearch.thinking', 'Finding the best fit…')}
                </p>
              )}

              <div className="mt-8">
                <TheraRow to={theraTo} label={t('smartSearch.talkThera', 'Talk it through with Thera')} />
              </div>
              {best && (
                <Link to="/moments/custom" state={{ about: submitted }} className="mt-2 flex min-h-11 items-center gap-1.5 px-1 text-[14px] font-semibold text-primary hover:underline">
                  {t('smartSearch.notQuite', 'Not quite it? Make your own Moment')}<ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              )}
              <p className="mt-6 text-center text-[12px] text-muted-foreground">{ai?.q === submitted && ai.results
                ? t('smartSearch.footnote', 'Matched by meaning, not exact words. Nothing you type is saved.')
                : t('smartSearch.footnotePlain', 'Nothing you type is saved.')}</p>
            </div>
          )}
        </main>
      </DesktopShell>
      <MobileBottomNav />
    </div>
  );
}

function withFrom(to: string) {
  return `${to}${to.includes('?') ? '&' : '?'}from=search`;
}

function BestCard({ result, kindLabel, startLabel }: { result: SearchResult; kindLabel: string; startLabel: string }) {
  const say = useSay();
  const { read } = useReading();
  const { item, why } = result;
  const img = item.kind === 'moment' ? momentImageForPath(item.to) : undefined;
  const Icon = KIND_ICON[item.kind];
  return (
    <Link
      to={withFrom(item.to)}
      className="group mt-3 block overflow-hidden rounded-3xl border border-card-border bg-card shadow-soft transition-shadow hover:shadow-lift focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <div className="relative h-36 sm:h-44">
        {img ? (
          <img src={img} alt="" width={800} height={400} decoding="async" className="absolute inset-0 h-full w-full object-cover" />
        ) : (
          <span className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-sage-pale to-primary/25" aria-hidden="true">
            <Icon className="h-10 w-10 text-forest" />
          </span>
        )}
        <span className="absolute left-3 top-3 rounded-lg bg-card px-2 py-0.5 text-[11px] font-semibold text-forest">{kindLabel}</span>
      </div>
      <div className="flex items-end gap-3 p-5">
        <div className="min-w-0 flex-1">
          <p className="font-display text-[22px] leading-tight text-foreground">{item.kind === 'read' ? read(item.title) : say(item.title)}</p>
          {(why || item.about) && <p className="mt-1.5 text-[14px] leading-6 text-muted-foreground">{why ?? (item.kind === 'read' ? read(item.about) : say(item.about))}</p>}
        </div>
        <span className="inline-flex h-11 shrink-0 items-center gap-1.5 rounded-full bg-forest px-5 text-[14px] font-semibold text-forest-foreground">
          {startLabel}<ArrowRight className="h-4 w-4" aria-hidden="true" />
        </span>
      </div>
    </Link>
  );
}

function ResultRow({ to, kind, kindLabel, title, why }: { to: string; kind: SearchKind; kindLabel: string; title: string; why?: string }) {
  const Icon = KIND_ICON[kind];
  return (
    <Link to={to} className="flex min-h-16 items-center gap-3 rounded-2xl border border-card-border bg-card p-4 hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sage-pale text-forest"><Icon className="h-4 w-4" aria-hidden="true" /></span>
      <span className="min-w-0 flex-1">
        <span className="block text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">{kindLabel}</span>
        <span className="block text-[15px] font-semibold text-foreground">{title}</span>
        {why && <span className="mt-0.5 block text-[13px] leading-5 text-muted-foreground line-clamp-2">{why}</span>}
      </span>
      <ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
    </Link>
  );
}

function TheraRow({ to, label }: { to: string; label: string }) {
  return (
    <Link to={to} className="flex min-h-14 items-center gap-3 rounded-2xl border border-card-border bg-card p-4 hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sage-pale text-forest"><MessageCircle className="h-4 w-4" aria-hidden="true" /></span>
      <span className="flex-1 text-[15px] font-semibold text-foreground">{label}</span>
      <ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
    </Link>
  );
}
