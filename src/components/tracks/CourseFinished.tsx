import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { BrandLoader } from '@/components/BrandLoader';
import { Button } from '@/components/ui/button';
import { DesktopShell } from '@/components/layout/DesktopShell';
import { courseArea } from '@/config/courseAreas';
import { supabase } from '@/integrations/supabase/client';
import { getRelatedCircleTopics } from '@/lib/trackCircleMapping';
import { useBackOverride } from '@/lib/backOverride';
import { useReading } from '@/hooks/useReading';
import { usePausedAreas } from '@/hooks/usePausedAreas';
import { toast } from '@/hooks/use-toast';
import { useSay } from '@/i18n/plain';
import type { Track } from './types';

interface CourseFinishedProps {
  course: Track;
  photo: string;
  userId: string;
  next: Track | null;
  nextPhoto: string;
  onBack: () => void;
}

const row = 'flex min-h-[64px] w-full items-center gap-3.5 rounded-xl py-3 text-start text-[17px] font-semibold leading-6 text-foreground transition-colors hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring';

/** After the last lesson of a course: what was finished, the certificate, and what may help next. */
export function CourseFinished({ course, photo, userId, next, nextPhoto, onBack }: CourseFinishedProps) {
  const { t, i18n } = useTranslation('tracks');
  const say = useSay();
  const { read } = useReading();
  useBackOverride(onBack);
  const heading = useRef<HTMLHeadingElement>(null);
  const circlesPaused = usePausedAreas().isMarkedPaused('/circles');
  const [circle, setCircle] = useState<string | null>(null);
  const [making, setMaking] = useState(false);

  useEffect(() => {
    window.scrollTo({ top: 0 });
    heading.current?.focus({ preventScroll: true });
  }, []);

  // A circle is offered only when one on this subject exists; a failed look-up simply offers none.
  useEffect(() => {
    const topics = getRelatedCircleTopics(course.name);
    if (topics.length === 0) return;
    let here = true;
    void (async () => {
      const { data } = await (supabase.rpc as any)('get_discoverable_circles');
      const match = ((data ?? []) as { title: string; topic: string }[]).find((c) => topics.includes(c.topic));
      if (here && match) setCircle(match.title);
    })();
    return () => { here = false; };
  }, [course.name]);

  const download = async () => {
    if (making) return;
    setMaking(true);
    try {
      const [{ data }, { downloadCourseCertificate }] = await Promise.all([
        supabase.from('profiles').select('nickname').eq('id', userId).maybeSingle(),
        import('@/lib/courseCertificate'),
      ]);
      await downloadCourseCertificate({ name: data?.nickname ?? '', course: read(course.name), photo, completedOn: new Date(), rtl: i18n.dir() === 'rtl', say });
    } catch {
      toast({ title: say('Your certificate could not be made. Please try again.'), variant: 'destructive' });
    } finally {
      setMaking(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <DesktopShell>
        <main className="md:px-5 md:pt-6">
          <div>
            <div className="mx-auto flex min-h-[100dvh] max-w-2xl flex-col pb-8 md:min-h-0 md:pb-12">
              <div className="on-photo relative isolate flex min-h-[320px] flex-col justify-end overflow-hidden px-5 pb-6 pt-16 md:rounded-3xl">
                <img src={photo} alt="" width={1200} height={600} className="absolute inset-0 -z-10 h-full w-full object-cover" />
                <span className="absolute inset-0 -z-10 bg-gradient-to-t from-foreground/80 via-foreground/45 to-foreground/5" aria-hidden="true" />
                <p className="text-base text-background">{say('You finished')}</p>
                <h1 ref={heading} tabIndex={-1} className="mt-1 break-words font-display text-[34px] leading-[1.12] tracking-tight text-background outline-none">{read(course.name)}</h1>
              </div>

              <div className="flex flex-1 flex-col px-5 pt-5 md:px-1">
                <p className="text-[17px] leading-7 text-foreground/85">{t('trackCompletionScreen.showingUpCounts')}</p>
                <Button className="mt-5 h-auto min-h-[52px] w-full whitespace-normal rounded-full px-6 py-3 text-base" disabled={making} onClick={() => { void download(); }}>
                  {making && <BrandLoader className="h-5 w-5" />}
                  {say('Download your certificate')}
                </Button>

                <h2 className="mt-7 font-sans text-[15px] font-normal leading-6 text-muted-foreground">{say("When you're ready")}</h2>
                <ul>
                  {next && (
                    <li className="border-b border-border">
                      <Link to={`/tracks?trackId=${next.id}`} className={row}>
                        <img src={nextPhoto} alt="" width={112} height={112} className="h-14 w-14 shrink-0 rounded-2xl object-cover" />
                        <span className="min-w-0 flex-1">{read(next.name)}</span>
                        <ChevronRight className="h-5 w-5 shrink-0 text-forest rtl:rotate-180" aria-hidden="true" />
                      </Link>
                    </li>
                  )}
                  <li className="border-b border-border">
                    <Link to={`/library?area=${courseArea(course.name)}&part=exercises`} className={row}>
                      <span className="min-w-0 flex-1">{say('Exercises for this course')}</span>
                      <ChevronRight className="h-5 w-5 shrink-0 text-forest rtl:rotate-180" aria-hidden="true" />
                    </Link>
                  </li>
                  {circle && !circlesPaused && (
                    <li className="border-b border-border">
                      <Link to="/circles" className={row}>
                        <span className="min-w-0 flex-1">{t('trackCompletionScreen.joinCircle', { circleName: circle })}</span>
                        <ChevronRight className="h-5 w-5 shrink-0 text-forest rtl:rotate-180" aria-hidden="true" />
                      </Link>
                    </li>
                  )}
                </ul>

                <Link to="/dashboard" className="mx-auto mt-auto inline-flex min-h-[48px] translate-y-3 items-center rounded-full px-6 pt-1 text-base font-semibold text-forest focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                  {say('Back to Home')}
                </Link>
              </div>
            </div>
          </div>
        </main>
      </DesktopShell>
    </div>
  );
}
