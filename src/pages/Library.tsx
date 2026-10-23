import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowRight, BookOpen, Clock, Layers } from 'lucide-react';
import { LIBRARY_GUIDES } from '@/config/libraryGuides';
import { SmartBackButton } from '@/components/navigation/SmartBackButton';
import { Button } from '@/components/ui/button';
import { MobileBottomNav } from '@/components/MobileBottomNav';
import { DesktopShell } from '@/components/layout/DesktopShell';
import { usePageMeta } from '@/hooks/usePageMeta';
import { TrackFinder } from '@/components/tracks/TrackFinder';
import { supabase } from '@/integrations/supabase/client';

/**
 * /library — On-demand reading. Describe what you are looking for and the
 * right reads are offered; otherwise browse the programmes.
 */
export default function Library() {
  const { t } = useTranslation('tracks');
  usePageMeta({
    title: t('libraryPage.pageTitle'),
    description: t('libraryPage.pageDescription'),
  });
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const guide = LIBRARY_GUIDES.find((g) => g.id === params.get('guide')) ?? null;
  useEffect(() => { window.scrollTo({ top: 0 }); }, [guide?.id]);
  const [tracks, setTracks] = useState<{ id: string; name: string; description: string | null }[]>([]);

  useEffect(() => {
    supabase
      .from('tracks')
      .select('id, name, description')
      .order('name')
      .then(({ data }) => setTracks(data ?? []));
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-background pb-28 md:pb-0">
      <DesktopShell className="flex flex-col flex-1">
      <header className="sticky top-0 z-20 bg-background/80 backdrop-blur border-b border-border/50">
        <div className="container mx-auto px-4 h-14 flex items-center gap-3">
          {guide ? (
            <SmartBackButton label="Cancel" ariaLabel="Cancel" iconClassName="hidden" className="h-9 px-2 text-muted-foreground" />
          ) : (
            <SmartBackButton label="" size="icon" ariaLabel={t('libraryPage.backAriaLabel')} className="h-9 w-9 text-muted-foreground" />
          )}
          <h1 className="font-display text-lg">{t('libraryPage.heading')}</h1>
        </div>
      </header>

      {guide ? (
      <main className="flex-1 w-full max-w-2xl mx-auto md:mx-0 px-5 md:px-10 py-8">
        <p className="text-xs uppercase tracking-[0.14em] text-muted-foreground flex items-center gap-1.5">
          <Clock className="h-3.5 w-3.5" /> {guide.minutes} min read
        </p>
        <h2 className="font-display text-3xl text-foreground mt-2 leading-tight">{guide.title}</h2>
        <p className="text-base text-muted-foreground mt-3 leading-relaxed">{guide.summary}</p>
        <div className="mt-8 space-y-7">
          {guide.sections.map((sec) => (
            <section key={sec.heading}>
              <h3 className="text-lg font-semibold text-foreground mb-2">{sec.heading}</h3>
              <p className="text-[15px] leading-7 text-foreground/85">{sec.body}</p>
            </section>
          ))}
        </div>
        {guide.tryIt && (
          <Link to={guide.tryIt.to} className="mt-8 flex items-center justify-between rounded-2xl border border-primary/30 bg-primary/5 p-4 text-primary font-medium hover:bg-primary/10">
            {guide.tryIt.label} <ArrowRight className="h-4 w-4" />
          </Link>
        )}
        <Button variant="outline" className="mt-8 w-full" onClick={() => setParams({}, { replace: false })}>
          Go back
        </Button>
        <section className="mt-10 pt-6 border-t border-border">
          <h3 className="text-xs uppercase tracking-[0.14em] text-muted-foreground mb-3">References</h3>
          <ol className="space-y-2 list-decimal pl-5">
            {guide.references.map((r) => (
              <li key={r} className="text-xs leading-5 text-muted-foreground">{r}</li>
            ))}
          </ol>
          <p className="text-xs text-muted-foreground mt-4 italic">For learning only. It does not replace advice from your therapist or doctor.</p>
        </section>
      </main>
      ) : (
      <main className="flex-1 w-full max-w-2xl mx-auto md:mx-0 px-5 md:px-10 py-6 space-y-6">
        <TrackFinder tracks={tracks} onSelect={(trackId) => navigate(`/tracks?trackId=${trackId}`)} />

        <p className="text-sm text-muted-foreground leading-relaxed">
          {t('libraryPage.description')}
        </p>

        <button
          type="button"
          onClick={() => navigate('/tracks')}
          className="w-full text-left rounded-[18px] bg-card border-[1.5px] border-card-border p-5 transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md"
        >
          <div className="flex items-start gap-4">
            <div className="w-11 h-11 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
              <Layers className="h-5 w-5" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-display text-lg text-foreground">{t('libraryPage.programsTitle')}</p>
              <p className="text-sm text-muted-foreground mt-1 leading-snug">
                {t('libraryPage.programsDescription')}
              </p>
            </div>
            <ArrowRight className="h-4 w-4 text-muted-foreground shrink-0 mt-1" />
          </div>
        </button>

        <section>
          <h2 className="font-display text-xl text-foreground mb-1">Program readings</h2>
          <p className="text-sm text-muted-foreground mb-4">Part of Programs: sourced guides on how the mind and body work, each linked to an exercise.</p>
          <div className="grid gap-3 sm:grid-cols-2">
            {LIBRARY_GUIDES.map((g) => (
              <button
                key={g.id}
                type="button"
                onClick={() => setParams({ guide: g.id })}
                className="text-left rounded-2xl bg-card border border-card-border p-4 transition-all hover:border-primary/40 hover:shadow-sm"
              >
                <div className="flex items-center gap-2 text-xs text-muted-foreground mb-2">
                  <BookOpen className="h-3.5 w-3.5 text-primary" /> {g.minutes} min · {g.references.length} sources
                </div>
                <p className="font-medium text-foreground leading-snug">{g.title}</p>
                <p className="text-sm text-muted-foreground mt-1 leading-snug">{g.summary}</p>
              </button>
            ))}
          </div>
        </section>

        <p className="text-xs text-muted-foreground text-center pt-2">
          {t('libraryPage.footer')}
        </p>
      </main>
      )}
      </DesktopShell>

      <MobileBottomNav />
    </div>
  );
}
