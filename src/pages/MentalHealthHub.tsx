import { Link } from 'react-router-dom';
import { useEffect } from 'react';
import { ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { TheralinkLogo } from '@/components/TheralinkLogo';
import { Footer } from '@/components/Footer';
import { usePageMeta } from '@/hooks/usePageMeta';
import { PUBLIC_SHARE_META } from '@/lib/shareMeta';
import { SEARCH_PHRASE_GUIDES } from '@/config/searchPhraseGuides';
import { areaLinks } from '@/lib/publicLandings';

const META = PUBLIC_SHARE_META['/mental-health'];

export default function MentalHealthHub() {
  usePageMeta({ title: META.title, description: META.description });
  useEffect(() => { window.scrollTo(0, 0); }, []);
  const areas = areaLinks();

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <header className="border-b border-border">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4 md:px-6">
          <Link to="/" className="flex items-center gap-2 font-display text-xl text-primary">
            <TheralinkLogo size="sm" className="h-7" />
            Theralink
          </Link>
          <Button asChild size="sm"><Link to="/questionnaire">Start free</Link></Button>
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-12 md:px-6 md:py-16">
        <section aria-labelledby="mh-heading" className="max-w-3xl">
          <p className="eyebrow mb-3">Mental health</p>
          <h1 id="mh-heading" className="font-display text-4xl font-light leading-tight text-foreground md:text-5xl">
            Find what you are going through
          </h1>
          <p className="mt-5 text-lg leading-relaxed text-muted-foreground">
            Free, plain-English guides for everyday struggles and life experiences. Read without signing up. These guides are for learning, not diagnosis.
          </p>
          <p className="mt-4 text-sm">
            In danger now? <Link to="/get-help" className="font-medium text-destructive underline underline-offset-2">Get help now</Link>
          </p>
        </section>

        <section aria-labelledby="mh-common" className="mt-14">
          <h2 id="mh-common" className="font-display text-2xl text-foreground md:text-3xl">Common questions people ask</h2>
          <ul className="mt-6 grid gap-3">
            {SEARCH_PHRASE_GUIDES.map((g) => (
              <li key={g.id}>
                <Link to={`/library/${g.id}`} className="flex items-start justify-between gap-4 rounded-xl border border-border bg-card p-4 transition-colors hover:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                  <span>
                    <span className="block font-medium text-foreground">{g.title}</span>
                    <span className="mt-1 block text-sm text-muted-foreground">{g.summary}</span>
                  </span>
                  <ArrowRight className="mt-1 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="mh-areas" className="mt-16">
          <h2 id="mh-areas" className="font-display text-2xl text-foreground md:text-3xl">Explore by area of life</h2>
          <div className="mt-6 space-y-8">
            {areas.map(({ area, topics }) => (
              <div key={area.id}>
                <h3 className="font-medium text-foreground">{area.title}</h3>
                <ul className="mt-2 flex flex-wrap gap-2">
                  {topics.map((t) => (
                    <li key={t.id}>
                      <Link to={`/library/${t.id}`} className="inline-flex min-h-11 items-center rounded-full border border-border px-4 text-sm text-foreground hover:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">{t.title}</Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <Button asChild variant="outline" className="mt-10"><Link to="/library">Browse the full Library</Link></Button>
        </section>
      </main>
      <Footer />
    </div>
  );
}
