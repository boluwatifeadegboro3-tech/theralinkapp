import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { DesktopShell } from '@/components/layout/DesktopShell';
import { useBackOverride } from '@/lib/backOverride';
import { useReading } from '@/hooks/useReading';
import { lessonPages } from '@/lib/lessonPages';
import { useSay } from '@/i18n/plain';
import { cn } from '@/lib/utils';
import { BookmarkButton } from './BookmarkButton';
import { LessonPage, roundButton } from './LessonPage';
import { PastSuccessRecall } from './PastSuccessRecall';
import type { Track, Module } from './types';

interface ModuleViewProps {
  track: Track;
  module: Module;
  trackModules: Module[];
  helpfulActions: string[];
  bookmarkedModules: Set<string>;
  isCompleted: boolean;
  onBack: () => void;
  onComplete: () => void | Promise<void>;
  onBookmarkToggle: (isBookmarked: boolean) => void;
  /** Page to open on, so a course continues where the person stopped. */
  initialLessonIndex?: number;
  /** Reports each page change so the place can be saved. */
  onLessonIndexChange?: (index: number) => void;
}

/** A lesson, one page at a time, with one button that goes on. */
export function ModuleView({
  track,
  module,
  trackModules,
  helpfulActions,
  bookmarkedModules,
  isCompleted,
  onBack,
  onComplete,
  onBookmarkToggle,
  initialLessonIndex = 0,
  onLessonIndexChange,
}: ModuleViewProps) {
  const { t } = useTranslation('tracks');
  const say = useSay();
  const { read } = useReading();
  useBackOverride(onBack);

  const { pages, sources } = useMemo(() => lessonPages(module), [module]);
  const [index, setIndex] = useState(() => Math.max(0, Math.min(initialLessonIndex, pages.length - 1)));
  const [moved, setMoved] = useState(false);
  const [saving, setSaving] = useState(false);
  useEffect(() => {
    onLessonIndexChange?.(index);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only a page change moves the saved place
  }, [index]);

  const goTo = (next: number) => {
    if (next === index) return;
    setMoved(true);
    setIndex(next);
    window.scrollTo({ top: 0 });
  };
  const finish = async () => {
    if (saving) return;
    setSaving(true);
    try { await onComplete(); } finally { setSaving(false); }
  };

  const position = trackModules.findIndex((m) => m.id === module.id);
  const isLast = index === pages.length - 1;
  const action = module.minimum_viable_action?.trim();
  // Older lessons are one text with an action beside it.
  const plain = pages.length === 1 && !pages[0].title;
  const wide = 'h-auto min-h-[52px] w-full whitespace-normal rounded-full px-6 py-3 text-base';

  return (
    <div className="min-h-screen bg-background">
      <DesktopShell>
        <main className="px-5 pb-16 pt-4 md:pt-8">
          <div>
            <div className="mx-auto max-w-2xl">
              <LessonPage
                key={index}
                page={pages[index]}
                lessonTitle={module.title}
                index={index}
                total={pages.length}
                place={say('Lesson {{number}} of {{total}}', { number: position + 1, total: trackModules.length })}
                moved={moved}
                alsoSpoken={plain && action ? ` ${t('moduleContent.ttsWhatToDo')} ${read(action)}. ${module.low_energy_option ? t('moduleContent.ttsLowEnergyPrefix', { option: read(module.low_energy_option) }) : ''}` : undefined}
                onBack={onBack}
                onGoTo={goTo}
                bookmark={<BookmarkButton moduleId={module.id} isBookmarked={bookmarkedModules.has(module.id)} onToggle={onBookmarkToggle} className={roundButton} />}
              >
                {plain && action && (
                  <section className="mt-7 rounded-[22px] border border-card-border bg-card p-[18px]">
                    <h2 className="font-sans text-sm font-normal text-muted-foreground">{t('moduleContent.todaysAction')}</h2>
                    <p className="mt-1.5 text-[17px] leading-7 text-foreground">{read(action)}</p>
                    {module.low_energy_option && (
                      <p className="mt-3 border-t border-border pt-3 text-[15px] leading-6 text-muted-foreground">{t('moduleContent.lowEnergyPrefix')} {read(module.low_energy_option)}</p>
                    )}
                  </section>
                )}
                {index === 0 && position === 0 && <PastSuccessRecall actions={helpfulActions} />}

                {!isLast ? (
                  <Button className={cn('mt-5', wide)} onClick={() => goTo(index + 1)}>{t('moduleContent.next')}</Button>
                ) : isCompleted ? (
                  <Button className={cn('mt-5', wide)} onClick={onBack}>{t('moduleView.backToTrack', { trackName: read(track.name) })}</Button>
                ) : (
                  <Button className={cn('mt-5', wide)} disabled={saving} onClick={() => { void finish(); }}>{say('Finish lesson')}</Button>
                )}
                {index > 0 && (
                  <Button variant="ghost" className="mt-1.5 h-11 w-full rounded-full text-[15px] text-muted-foreground" onClick={() => goTo(index - 1)}>{t('moduleContent.previous')}</Button>
                )}

                {isLast && sources.length > 0 && (
                  <details className="mt-3 px-1 text-[15px] leading-6 text-muted-foreground">
                    <summary className="cursor-pointer py-2.5 text-center">{say('Sources')}</summary>
                    <ul className="mt-2 space-y-2.5 text-start text-sm">
                      {sources.map((s, i) => (
                        <li key={i} className="break-words">
                          {s.url ? <a href={s.url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">{s.citation}</a> : s.citation}
                        </li>
                      ))}
                    </ul>
                  </details>
                )}
              </LessonPage>
            </div>
          </div>
        </main>
      </DesktopShell>
    </div>
  );
}
