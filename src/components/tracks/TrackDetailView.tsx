import { Link } from 'react-router-dom';
import { Check, ChevronRight } from 'lucide-react';
import { Trans, useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { PhotoHeader } from '@/components/layout/PhotoHeader';
import { DesktopShell } from '@/components/layout/DesktopShell';
import { MobileBottomNav } from '@/components/MobileBottomNav';
import { courseArea } from '@/config/courseAreas';
import { useReading } from '@/hooks/useReading';
import { useSay } from '@/i18n/plain';
import { cn } from '@/lib/utils';
import type { Track, Module, TrackProgress } from './types';

interface TrackDetailViewProps {
  track: Track;
  photo: string;
  modules: Module[];
  trackProgress: TrackProgress | null;
  /** The lesson the person last had open. */
  lastModuleId: string | null;
  isModuleCompleted: (moduleId: string) => boolean;
  onStartModule: (module: Module, lessonIndex?: number) => void;
}

const isAddictionTrack = (name: string) => /addiction|compulsive|gambling/i.test(name);

/** Courses whose reader may need a person now, so the way to one comes before the lessons. */
const mayNeedHelpNow = (name: string) => /depress|low mood|suicid|nothing feels like it matters/i.test(name) || courseArea(name) === 'professional-help';

/** A course: what it gives you, one button to go on, then its lessons. */
export function TrackDetailView({ track, photo, modules, trackProgress, lastModuleId, isModuleCompleted, onStartModule }: TrackDetailViewProps) {
  const { t } = useTranslation('tracks');
  const say = useSay();
  const { read } = useReading();

  const done = modules.filter((m) => isModuleCompleted(m.id)).length;
  const finished = modules.length > 0 && done === modules.length;
  // Someone who opened a lesson without finishing it has started too.
  const begun = done > 0 || modules.some((m) => m.id === lastModuleId);
  const next = modules.find((m) => m.id === lastModuleId && !isModuleCompleted(m.id)) ?? modules.find((m) => !isModuleCompleted(m.id));
  const about = track.track_outcome_statement || track.description;
  const slower = trackProgress?.pacing_mode && trackProgress.pacing_mode !== 'normal';
  const help = { 1: <Link to="/get-help" className="font-semibold text-foreground underline underline-offset-4" /> };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <DesktopShell className="flex flex-col flex-1">
        <main className="flex-1 px-4 pb-32 pt-4 md:pb-12 md:pt-6">
          <PhotoHeader
            image={photo}
            title={read(track.name)}
            subtitle={done > 0
              ? say('Lessons done: {{number}} of {{total}}', { number: done, total: modules.length })
              : say('Short lessons: {{number}}', { number: modules.length })}
            back={{ fallback: '/library?section=programmes', label: t('common:actions.back') }}
          />
          {/* The photo fills the page on a computer; the words and lessons keep a width that reads well. */}
          <div>
          <div className="mx-auto max-w-2xl">
          <div className="px-1">
            {!begun && about && <p className="mt-5 text-[17px] leading-7 text-foreground/85">{read(about)}</p>}
            {begun && slower && (
              <p className="mt-5 text-[15px] leading-6 text-muted-foreground">
                {t(trackProgress?.pacing_mode === 'stabilize' ? 'adaptivePacingBanner.stabilizeMessage' : 'adaptivePacingBanner.slowMessage')}
              </p>
            )}
            {mayNeedHelpNow(track.name) && (
              <p className="mt-4 text-[15px] leading-6 text-muted-foreground"><Trans t={t} i18nKey="trackDetailView.crisisNoteBody" components={help} /></p>
            )}
            {isAddictionTrack(track.name) && (
              <p className="mt-4 text-[15px] leading-6 text-muted-foreground"><Trans t={t} i18nKey="trackDetailView.addictionNoteBody" components={help} /></p>
            )}
          </div>

          {modules.length > 0 && (
            <Button className="mt-5 h-auto min-h-[52px] w-full whitespace-normal rounded-full px-6 py-3 text-base" onClick={() => (next ? onStartModule(next) : onStartModule(modules[0], 0))}>
              {finished ? say('Start again') : begun && next ? say('Carry on with lesson {{number}}', { number: modules.indexOf(next) + 1 }) : say('Start')}
            </Button>
          )}

          <ol className="mt-3 px-1">
            {modules.map((module, index) => {
              const completed = isModuleCompleted(module.id);
              const current = module.id === next?.id;
              return (
                <li key={module.id} className="border-b border-border">
                  <button
                    type="button"
                    onClick={() => onStartModule(module)}
                    aria-current={current ? 'step' : undefined}
                    className="flex min-h-[60px] w-full items-center gap-3.5 rounded-xl py-3 text-start transition-colors hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <span
                      className={cn(
                        'flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[13px] font-semibold',
                        completed ? 'bg-forest text-background' : current ? 'border-2 border-forest text-forest' : 'border border-muted-foreground/40 text-muted-foreground',
                      )}
                    >
                      {completed ? <Check className="h-4 w-4" role="img" aria-label={t('moduleView.completed')} /> : index + 1}
                    </span>
                    <span className={cn('min-w-0 flex-1 text-[17px] leading-6', completed ? 'text-muted-foreground' : 'text-foreground', current ? 'font-semibold' : 'font-medium')}>
                      {read(module.title)}
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>

          <Link
            to={`/library?area=${courseArea(track.name)}&part=exercises`}
            className="mt-2 flex min-h-[52px] items-center justify-between gap-3 rounded-xl px-1 text-base font-semibold text-forest focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {say('Exercises for this course')}
            <ChevronRight className="h-5 w-5 rtl:rotate-180" aria-hidden="true" />
          </Link>
          <p className="mt-2 px-1 text-[13px] leading-5 text-muted-foreground">{say('This is self-help, not therapy or medical care.')}</p>
          </div>
          </div>
        </main>
      </DesktopShell>
      <MobileBottomNav />
    </div>
  );
}
