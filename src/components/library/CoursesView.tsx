import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { useSay } from '@/i18n/plain';
import { useReading } from '@/hooks/useReading';
import { useLoadAttempt } from '@/hooks/useLoadAttempt';
import { supabase } from '@/integrations/supabase/client';
import { PausableLink as Link } from '@/components/layout/PausableLink';
import { PhotoHeader } from '@/components/layout/PhotoHeader';
import { LoadFailed } from '@/components/common/LoadFailed';
import { BrandLoader } from '@/components/BrandLoader';
import { TopicTiles, type TopicItem } from '@/components/toolkit/TopicTiles';
import { GroupList } from '@/components/library/GroupList';
import { AREA_SHORT, areaPhoto } from '@/config/libraryThemes';
import { coursePhotos, coursesByTheme, pickCourses, type Course } from '@/config/courseAreas';
import { MOMENT_IMAGES } from '@/lib/momentImages';
import headerPhoto from '@/assets/landing-forest.webp';

const COURSES = '/library?section=programmes';

/**
 * Courses: six to start from, then all of them in the Library's six groups.
 * `group` comes from the address: nothing, "all", or one group's id.
 */
export function CoursesView({ group, focusAreas, focusLoading, everyday, comma, urgentHelp }: {
  group: string | null;
  focusAreas: string[];
  focusLoading: boolean;
  everyday: string[];
  comma: string;
  /** Shown first where someone may need a person now. */
  urgentHelp: ReactNode;
}) {
  const say = useSay();
  const { t } = useTranslation('tracks');
  const { read } = useReading();
  const [courses, setCourses] = useState<Course[] | null>(null);
  const { failed, setFailed, attempt, retry } = useLoadAttempt();

  useEffect(() => {
    let here = true;
    void supabase.from('tracks').select('id, name').order('name').then(({ data, error }) => {
      if (!here) return;
      if (error) setFailed(true);
      else setCourses(data ?? []);
    });
    return () => { here = false; };
  }, [attempt, setFailed]);

  const photos = useMemo(() => coursePhotos(courses ?? []), [courses]);
  const groups = useMemo(() => coursesByTheme(courses ?? []), [courses]);
  const tile = (c: Course): TopicItem => ({ id: c.id, label: read(c.name), image: photos.get(c.id) ?? '', to: `/tracks?trackId=${c.id}` });
  const week: TopicItem = { id: 'week', label: t('libraryPage.weekCourseTitle', { defaultValue: 'A week to get unstuck' }), image: MOMENT_IMAGES['starting-again'], to: '/sprint' };
  const waiting = failed ? <LoadFailed onRetry={retry} className="mt-5" /> : <div className="flex justify-center py-12"><BrandLoader /></div>;
  const ready = courses !== null && !failed;

  const one = groups.find((g) => g.theme.id === group);
  if (group) {
    return (
      <div className="space-y-5">
        <h1 id="course-groups" className="px-1 font-display text-[28px] leading-tight text-foreground">{one ? say(one.theme.title) : say('All courses')}</h1>
        {group === 'help' && urgentHelp}
        {!ready ? waiting : one ? <TopicTiles labelledBy="course-groups" items={one.courses.map(tile)} /> : (
          <GroupList
            labelledBy="course-groups"
            rows={groups.map(({ theme, areas }) => ({
              id: theme.id,
              to: `${COURSES}&group=${theme.id}`,
              title: say(theme.title),
              image: areaPhoto(theme.photoOf),
              examples: areas.slice(0, 3).map((id) => say(AREA_SHORT[id])).join(comma),
            }))}
          />
        )}
      </div>
    );
  }

  return (
    <div>
      <PhotoHeader image={headerPhoto} title={<span id="courses-title">{say('Courses')}</span>} subtitle={say('One short lesson a day, step by step.')} back={{ label: t('libraryPage.backAriaLabel'), fallback: '/library' }} />
      {!ready || focusLoading ? waiting : (
        <div className="mt-5">
          <TopicTiles threeAcross labelledBy="courses-title" items={[week, ...pickCourses(courses, focusAreas, everyday, photos, 5, [week.image, headerPhoto]).map(tile)]} />
          <Link to={`${COURSES}&group=all`} className="mt-4 flex min-h-[52px] items-center justify-center rounded-full border border-card-border bg-card px-5 text-[16px] font-semibold text-forest md:mx-auto md:w-fit md:px-12 transition-colors hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring dark:text-foreground">
            {say('All courses')}
          </Link>
        </div>
      )}
    </div>
  );
}
