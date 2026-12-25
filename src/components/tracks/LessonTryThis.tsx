import { useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { CircleLinks } from '@/components/layout/CircleLinks';
import { lessonExtras, TOOL_SECTION } from '@/config/readExercises';
import { circlePhotos } from '@/lib/circlePhotos';
import { LIBRARY_EXERCISES } from '@/config/exerciseLibrary';
import { useReading } from '@/hooks/useReading';
import { useSay } from '@/i18n/plain';

const PRACTICE_LABEL: Record<string, string> = {
  breathing: 'Breathing practices',
  body: 'Calming the body',
  thoughts: 'Working with thoughts',
  feelings: 'Feelings and habits',
  people: 'People and connection',
};

/**
 * After each course lesson: a small row of things to do that match what the
 * lesson was about. Shows nothing when no exercise truly fits.
 */
export function LessonTryThis({ title, courseName, text }: { title: string; courseName: string; text: string }) {
  const say = useSay();
  const { read } = useReading();
  const { t } = useTranslation(['tools', 'tracks']);
  const { pathname, search } = useLocation();
  const extras = lessonExtras(title, courseName, text);
  if (!extras) return null;
  const back = encodeURIComponent(`${pathname}${search}`);
  const toolTitle = (id: string) => LIBRARY_EXERCISES[id]?.title ?? t(`tools:allToolsHub.sections.${TOOL_SECTION[id]}.tools.${id}.title`, { defaultValue: id.replace(/-/g, ' ').replace(/^./, (c) => c.toUpperCase()) });
  const items = [
    ...extras.exercises.map((id) => ({ to: `/toolkit?tool=${id}&returnTo=${back}`, label: read(toolTitle(id)), sub: say('Exercise') })),
    { to: `/toolkit?view=skills&group=${extras.practice}&returnTo=${back}`, label: say(PRACTICE_LABEL[extras.practice]), sub: say('Daily practice') },
    { to: `/toolkit?view=sounds&returnTo=${back}`, label: say('Calming sounds'), sub: say('Sound') },
  ];
  const photos = circlePhotos(items.map((i) => i.to));
  return (
    <section aria-labelledby="lesson-try-this" className="border-t border-border pt-5">
      <h3 id="lesson-try-this" className="mb-3 font-display text-[18px] text-foreground">{say('Now try this')}</h3>
      <CircleLinks items={items.map((item, i) => ({ ...item, image: photos[i] }))} label={say('Now try this')} size="sm" />
    </section>
  );
}
