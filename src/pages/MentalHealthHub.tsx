import { useReading } from '@/hooks/useReading';
import { PausableLink as Link } from '@/components/layout/PausableLink';
import { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, ArrowRight, ChevronDown, Search } from 'lucide-react';
import { TheralinkLogo } from '@/components/TheralinkLogo';
import { Footer } from '@/components/Footer';
import { usePageMeta } from '@/hooks/usePageMeta';
import { PUBLIC_SHARE_META } from '@/lib/shareMeta';
import { GUIDE_AREAS, GUIDE_QUESTIONS } from '@/config/guideTitles';
import heroPhoto from '@/assets/auth-misty-river.webp';
import { useSay, withParts } from '@/i18n/plain';

const META = PUBLIC_SHARE_META['/mental-health'];
const FIRST_QUESTIONS = 6;
const FIRST_AREAS = 6;

/**
 * Public mental health guide hub. Crawlers read a separate baked copy listing every
 * guide (src/lib/publicLandings.ts), so this visible page can fold lists away.
 */
export default function MentalHealthHub() {
  const say = useSay();
  const { read, peek } = useReading();
  usePageMeta({ title: META.title, description: META.description });
  useEffect(() => { window.scrollTo(0, 0); }, []);
  const [query, setQuery] = useState('');
  const [allQuestions, setAllQuestions] = useState(false);
  const [allAreas, setAllAreas] = useState(false);

  const q = query.trim().toLowerCase();
  const results = useMemo(() => {
    if (!q) return [];
    const all = [
      ...GUIDE_QUESTIONS,
      ...GUIDE_AREAS.flatMap(({ topics }) => topics),
    ];
    return all.filter((g) => `${g.title} ${peek(g.title)}`.toLowerCase().includes(q)).slice(0, 12);
  }, [q, peek]);

  const questions = allQuestions ? GUIDE_QUESTIONS : GUIDE_QUESTIONS.slice(0, FIRST_QUESTIONS);
  const shownAreas = allAreas ? GUIDE_AREAS : GUIDE_AREAS.slice(0, FIRST_AREAS);
  const row = 'flex items-center justify-between gap-3 rounded-2xl border border-border/70 bg-card p-4 text-[15px] font-semibold text-foreground transition-colors hover:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring';

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <main className="flex-1">
        <section aria-labelledby="mh-heading" className="relative isolate flex min-h-[360px] flex-col overflow-hidden text-white md:min-h-[420px]">
          <img src={heroPhoto} alt="" width={1600} height={1000} fetchPriority="high" className="absolute inset-0 -z-10 h-full w-full object-cover" />
          <span aria-hidden="true" className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(0,0,0,.35),rgba(0,0,0,.05)_40%,rgba(10,30,22,.85))]" />
          <div className="mx-auto flex w-full max-w-3xl items-center justify-between px-4 pt-4 md:px-6">
            <Link to="/" className="flex items-center gap-2 font-display text-xl text-white">
              <TheralinkLogo size="sm" className="h-7" />
              {say('Theralink')}
            </Link>
            <Link to="/onboarding" className="rounded-full bg-white px-4 py-2 text-[13.5px] font-semibold text-forest hover:bg-white/90">{say('Start free')}</Link>
          </div>
          <div className="mx-auto mt-auto w-full max-w-3xl px-4 pb-7 md:px-6 md:pb-10">
            <p className="font-sans text-[10.5px] font-semibold uppercase tracking-[0.14em] text-white/85">{say('Free guides · No sign-up')}</p>
            <h1 id="mh-heading" className="mt-1.5 font-display text-[34px] leading-[1.08] tracking-tight md:text-5xl">
              {withParts(say('What are you <em>going through?</em>'), { em: (words) => <span className="italic font-light">{words}</span> })}
            </h1>
            <p className="mt-2 text-[14.5px] text-white/90 md:text-base">{say('Short, plain-English reads. For learning, not diagnosis.')}</p>
          </div>
        </section>

        {/* Extra wrapper so the app-wide 'fill the width' rule for main > div keeps this column bounded. */}
        <div><div className="mx-auto w-full max-w-3xl px-4 md:px-6">
          <div className="mt-5">
            <label htmlFor="mh-search" className="sr-only">{say('Search the guides')}</label>
            <div className="flex h-[52px] items-center gap-2.5 rounded-2xl border border-border/70 bg-card px-4">
              <Search className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
              <input
                id="mh-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={say('Search: sleep, panic, grief…')}
                className="h-full w-full bg-transparent text-[15px] text-foreground placeholder:text-muted-foreground focus:outline-none"
              />
            </div>
          </div>

          <Link to="/get-help" className="mt-3.5 flex items-center gap-2 rounded-2xl border border-border/70 bg-card px-4 py-3 text-[14px] text-muted-foreground hover:bg-muted/40">
            <AlertTriangle className="h-4 w-4 shrink-0 text-destructive" aria-hidden="true" />
            {say('In danger now?')} <span className="font-semibold text-destructive">{say('Get help now →')}</span>
          </Link>

          {q ? (
            <section aria-labelledby="mh-results" className="mt-9">
              <h2 id="mh-results" className="font-display text-2xl text-foreground">{say('Results')}</h2>
              <p className="sr-only" role="status">{say('{{number}} guides found', { number: results.length })}</p>
              {results.length ? (
                <ul className="mt-3.5 grid gap-2.5">
                  {results.map((g) => (
                    <li key={g.id}><Link to={`/library/${g.id}`} className={row}>{read(g.title)}<ArrowRight className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" /></Link></li>
                  ))}
                </ul>
              ) : (
                <p className="mt-3 text-[14.5px] text-muted-foreground">{withParts(say('Nothing matches yet. Try a shorter word, or <link>browse the Library</link>.'), { link: (words) => <Link to="/library" className="font-semibold text-forest underline underline-offset-2">{words}</Link> })}</p>
              )}
            </section>
          ) : (
            <>
              <section aria-labelledby="mh-common" className="mt-10">
                <h2 id="mh-common" className="font-display text-2xl text-foreground md:text-3xl">{withParts(say('Most <em>read</em>'), { em: (words) => <span className="italic font-light text-[#4b7a63]">{words}</span> })}</h2>
                <ul className="mt-3.5 grid gap-2.5 md:grid-cols-2">
                  {questions.map((g) => (
                    <li key={g.id}><Link to={`/library/${g.id}`} className={row}>{read(g.title)}<ArrowRight className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" /></Link></li>
                  ))}
                </ul>
                {GUIDE_QUESTIONS.length > FIRST_QUESTIONS && (
                  <button type="button" aria-expanded={allQuestions} onClick={() => setAllQuestions((v) => !v)} className="mx-auto mt-4 flex items-center gap-1 text-[14px] font-semibold text-forest">
                    {allQuestions ? say('Show fewer') : say('Show all {{number}} questions', { number: GUIDE_QUESTIONS.length })}
                    <ChevronDown className={`h-4 w-4 transition-transform ${allQuestions ? 'rotate-180' : ''}`} aria-hidden="true" />
                  </button>
                )}
              </section>

              <section aria-labelledby="mh-areas" className="mt-10">
                <h2 id="mh-areas" className="font-display text-2xl text-foreground md:text-3xl">{withParts(say('By area of <em>life</em>'), { em: (words) => <span className="italic font-light text-[#4b7a63]">{words}</span> })}</h2>
                <p className="mt-1 text-[13.5px] text-muted-foreground">{say('Tap an area to see its guides.')}</p>
                <div className="mt-3.5 overflow-hidden rounded-[18px] border border-border/70 bg-card">
                  {shownAreas.map(({ area, topics }, i) => (
                    <details key={area.id} className={`group ${i ? 'border-t border-border/60' : ''}`}>
                      <summary className="flex cursor-pointer list-none items-center gap-3 px-4 py-4 text-[15px] text-foreground hover:bg-muted/30 [&::-webkit-details-marker]:hidden">
                        <span className="flex-1">{say(area.title)}</span>
                        <span className="text-[12.5px] text-muted-foreground">{topics.length}</span>
                        <ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180" aria-hidden="true" />
                      </summary>
                      <ul className="bg-muted/30 px-4">
                        {topics.map((t, j) => (
                          <li key={t.id} className={j ? 'border-t border-border/50' : ''}>
                            <Link to={`/library/${t.id}`} className="flex items-center justify-between gap-3 py-3 text-[14px] text-forest hover:underline">
                              {peek(t.title)}<ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </details>
                  ))}
                  {GUIDE_AREAS.length > FIRST_AREAS && (
                    <button type="button" aria-expanded={allAreas} onClick={() => setAllAreas((v) => !v)} className="flex w-full items-center justify-between border-t border-border/60 px-4 py-4 text-[15px] font-semibold text-forest hover:bg-muted/30">
                      {allAreas ? say('Show fewer areas') : say('Show all {{number}} areas', { number: GUIDE_AREAS.length })}
                      <ChevronDown className={`h-4 w-4 transition-transform ${allAreas ? 'rotate-180' : ''}`} aria-hidden="true" />
                    </button>
                  )}
                </div>
                <Link to="/library" className="mx-auto mt-4 block w-fit text-[14px] font-semibold text-forest">{say('Browse the full Library →')}</Link>
              </section>
            </>
          )}

          <section aria-labelledby="mh-end" className="my-8 rounded-[24px] bg-forest px-5 py-7 text-center text-forest-foreground">
            <h2 id="mh-end" className="font-display text-[24px] leading-tight md:text-[30px]">{withParts(say('Want help that <em>fits your day?</em>'), { em: (words) => <span className="italic font-light text-white/85">{words}</span> })}</h2>
            <Link to="/onboarding" className="mx-auto mt-4 flex h-[52px] max-w-[320px] items-center justify-center rounded-full bg-white text-base font-semibold text-forest hover:bg-white/90">{say('Start free')}</Link>
            <p className="mt-2 text-[12.5px] opacity-75">{say('Free · No card')}</p>
          </section>
        </div></div>
      </main>
      <Footer />
    </div>
  );
}
