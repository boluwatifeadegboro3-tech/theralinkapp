import { ChevronRight } from 'lucide-react';
import { PausableLink } from '@/components/layout/PausableLink';
import { SmartBackButton } from '@/components/navigation/SmartBackButton';
import { TopicTiles } from '@/components/toolkit/TopicTiles';
import { Button } from '@/components/ui/button';
import { useSay } from '@/i18n/plain';
import { useReading } from '@/hooks/useReading';
import { coursePhotos } from '@/config/courseAreas';
import { featuredProgrammes } from '@/lib/programmePhotos';

export interface StartedCourse {
  track_id: string;
  last_module_id: string | null;
  last_lesson_index: number;
}

interface MyCoursesProps<Row extends StartedCourse> {
  courses: { id: string; name: string }[];
  /** Courses the person has opened, the latest first. */
  started: Row[];
  /** The lesson "Carry on" opens, with its place in the course; null when every lesson is done. */
  nextLesson: (row: Row) => { number: number; title: string } | null;
  onCarryOn: (row: Row) => void;
}

const ROW = 'flex min-h-[64px] w-full items-center gap-4 border-b border-border py-3 text-start focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring';

/** "My courses": the one to carry on with, then any others started. Four to choose from when there are none. */
export function MyCourses<Row extends StartedCourse>({ courses, started, nextLesson, onCarryOn }: MyCoursesProps<Row>) {
  const say = useSay();
  const { read } = useReading();
  const photos = coursePhotos(courses);
  const rows = started.flatMap((row) => {
    const course = courses.find((c) => c.id === row.track_id);
    return course ? [{ row, course, lesson: nextLesson(row) }] : [];
  });
  const current = rows.find((r) => r.lesson);
  const others = rows.filter((r) => r !== current);
  const featured = featuredProgrammes(courses);
  const toStart = [...featured, ...courses.filter((c) => !featured.includes(c))].slice(0, 4);

  return (
    <div>
    {/* One level in: the computer layout widens whatever sits directly in the page. */}
    <div className="mx-auto max-w-2xl px-5 pt-5 md:pt-8">
      <SmartBackButton label="" size="icon" ariaLabel={say('Back')} className="mb-4 h-11 w-11 rounded-full border border-border bg-card text-foreground" iconClassName="h-5 w-5" />
      <h1 id="my-courses" className="font-display text-[32px] leading-tight text-foreground">{say('My courses')}</h1>

      {current?.lesson && (
        <section aria-labelledby="current-course" className="mt-5">
          <div className="on-photo relative flex min-h-[250px] flex-col justify-end overflow-hidden rounded-[26px] bg-foreground sm:min-h-[300px]">
            <img src={photos.get(current.course.id)} alt="" className="absolute inset-0 h-full w-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-foreground/85 via-foreground/35 to-transparent" aria-hidden="true" />
            <div className="relative bg-gradient-to-t from-foreground/55 via-foreground/55 via-75% to-transparent px-5 pb-5 pt-12 text-background">
              <h2 id="current-course" className="font-display text-[26px] leading-tight text-background">{read(current.course.name)}</h2>
              <p className="mt-1.5 text-[16px] leading-snug">{say('Lesson {{number}}: {{title}}', { number: current.lesson.number, title: read(current.lesson.title) })}</p>
            </div>
          </div>
          <Button className="mt-4 h-[52px] w-full rounded-full text-[17px]" onClick={() => onCarryOn(current.row)}>{say('Carry on')}</Button>
        </section>
      )}

      {others.length > 0 && (
        <section aria-labelledby="other-courses" className="mt-8">
          <h2 id="other-courses" className="font-display text-[22px] leading-tight text-foreground">{say('Also started')}</h2>
          <ul className="mt-1">
            {others.map(({ row, course, lesson }) => (
              <li key={course.id}>
                <button type="button" onClick={() => onCarryOn(row)} className={ROW}>
                  <img src={photos.get(course.id)} alt="" loading="lazy" className="h-12 w-12 shrink-0 rounded-xl object-cover" />
                  <span className="min-w-0 flex-1 break-words text-[17px] font-semibold leading-snug text-foreground">{read(course.name)}</span>
                  {!lesson && <span className="text-[15px] text-muted-foreground">{say('Finished')}</span>}
                  <ChevronRight className="h-5 w-5 shrink-0 text-forest rtl:rotate-180" aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      {rows.length === 0 && (
        <>
          <p className="mb-5 mt-2 text-[16px] leading-relaxed text-muted-foreground">{say("You haven't started one yet. Pick a course and it stays here, so you can carry on any time.")}</p>
          <TopicTiles labelledBy="my-courses" items={toStart.map((c) => ({ id: c.id, label: read(c.name), image: photos.get(c.id) ?? '', to: `/tracks?trackId=${c.id}` }))} />
        </>
      )}

      <PausableLink to="/library?section=programmes" className={`${ROW} mt-4 text-[17px] font-semibold text-foreground`}>
        <span className="flex-1">{rows.length > 0 ? say('Find another course') : say('All courses')}</span>
        <ChevronRight className="h-5 w-5 shrink-0 text-forest rtl:rotate-180" aria-hidden="true" />
      </PausableLink>
    </div>
    </div>
  );
}
