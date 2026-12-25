import { useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { CircleLinks } from '@/components/layout/CircleLinks';
import { lessonExtras, readsForCourse, TOOL_SECTION } from '@/config/readExercises';
import { LIBRARY_LIST } from '@/config/libraryLists';
import { circlePhotos } from '@/lib/circlePhotos';
import { LIBRARY_EXERCISES } from '@/config/exerciseLibrary';
import { useReading } from '@/hooks/useReading';
import { useSay } from '@/i18n/plain';

/**
 * After each course lesson: a small row of things to do that match what the
 * lesson was about, and reads written for the same course. Shows nothing
 * when nothing truly fits.
 */
export function LessonTryThis({ title, courseName, text }: { title: string; courseName: string; text: string }) {
  const say = useSay();
  const { read } = useReading();
  const { t } = useTranslation(['tools', 'tracks']);
  const { pathname, search } = useLocation();
  const extras = lessonExtras(title, courseName, text);
  const words = new Set((`${title} ${text.slice(0, 600)}`.toLowerCase().match(/[a-z]{5,}/g) ?? ([] as string[])).map((w) => w.slice(0, 6)));
  const shared = (s: string) => (s.toLowerCase().match(/[a-z]{5,}/g) ?? ([] as string[])).filter((w) => words.has(w.slice(0, 6))).length;
  const relatedIds = new Set(readsForCourse(courseName, LIBRARY_LIST.map((g) => g.id)));
  const related = LIBRARY_LIST.filter((g) => relatedIds.has(g.id))
    .map((g) => ({ g, n: shared(`${g.title} ${g.summary}`) }))
    .sort((a, b) => b.n - a.n)
    .slice(0, 3)
    .map((x) => x.g);
  if (!extras && related.length === 0) return null;
  const back = encodeURIComponent(`${pathname}${search}`);
  const toolTitle = (id: string) => LIBRARY_EXERCISES[id]?.title ?? t(`tools:allToolsHub.sections.${TOOL_SECTION[id]}.tools.${id}.title`, { defaultValue: id.replace(/-/g, ' ').replace(/^./, (c) => c.toUpperCase()) });
  const items = [
    ...(extras?.exercises ?? []).map((id) => ({ to: `/toolkit?tool=${id}&returnTo=${back}`, label: read(toolTitle(id)), sub: say('Exercise') })),
  ];
  const photos = circlePhotos(items.map((i) => i.to));
  const readPhotos = circlePhotos(related.map((g) => `${g.id}-read`));
  return (
    <div className="space-y-6 border-t border-border pt-5">
      {items.length > 0 && (
        <section aria-labelledby="lesson-try-this">
          <h3 id="lesson-try-this" className="mb-3 font-display text-[18px] text-foreground">{say('Now try this')}</h3>
          <CircleLinks items={items.map((item, i) => ({ ...item, image: photos[i] }))} label={say('Now try this')} size="sm" />
        </section>
      )}
      {related.length > 0 && (
        <section aria-labelledby="lesson-related">
          <h3 id="lesson-related" className="mb-3 font-display text-[18px] text-foreground">{t('tracks:libraryPage.relatedReads', 'Related reads')}</h3>
          <CircleLinks
            items={related.map((g, i) => ({ to: `/library/${g.id}`, label: read(g.title), sub: say('{{minutes}} min', { minutes: g.minutes }), image: readPhotos[i] }))}
            label={t('tracks:libraryPage.relatedReads', 'Related reads')}
            size="sm"
          />
        </section>
      )}
    </div>
  );
}
