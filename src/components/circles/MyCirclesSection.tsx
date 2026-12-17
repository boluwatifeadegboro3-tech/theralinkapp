import { memo } from 'react';
import { safeHttpUrl } from '@/lib/safeUrl';
import { CalendarDays, LogOut, Video } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { format } from '@/lib/dateFormat';
import type { Circle, CircleMember } from './types';
import { TOPIC_LABELS } from './types';
import { formatCircleTime, nextCircleDate } from './circleTime';
import { CircleReportDialog, type CircleReportProps } from './CircleReportDialog';

const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const DAY_KEYS = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];

interface MyCirclesSectionProps {
  memberships: CircleMember[];
  circles: Circle[];
  meetingLinks: Record<string, string | null>;
  memberCounts?: Record<string, number>;
  loading: boolean;
  onLeave: (circleId: string) => void;
  /** Report a problem in the member's own circle; the dialog opens for one circle at a time. */
  report?: Omit<CircleReportProps, 'open' | 'onOpenChange'> & { openFor: string | null; onOpenChange: (circleId: string, open: boolean) => void };
}

/** "Your circle": the one green card with the next session and how to join it. */
export const MyCirclesSection = memo(function MyCirclesSection({
  memberships,
  circles,
  meetingLinks,
  memberCounts = {},
  loading,
  onLeave,
  report,
}: MyCirclesSectionProps) {
  const { t } = useTranslation('circles');
  const activeMembers = memberships.filter((m) => m.status === 'active');
  if (activeMembers.length === 0) return null;

  return (
    <div className="space-y-3">
      {activeMembers.map((membership) => {
        const circle = circles.find((c) => c.id === membership.circle_id);
        if (!circle) return null;
        const meetingLink = safeHttpUrl(meetingLinks[circle.id]);
        const topic = t(`topics.${circle.topic}`, TOPIC_LABELS[circle.topic] ?? circle.title);
        const day = circle.day_of_week !== null && circle.day_of_week !== undefined
          ? t('myCirclesSection.dayPlural', '{{day}}s', { day: t(`days.${DAY_KEYS[circle.day_of_week]}`, DAY_NAMES[circle.day_of_week]) })
          : null;
        const time = formatCircleTime(circle.start_time);
        const people = memberCounts[circle.id];
        const next = nextCircleDate(circle);
        const meta = [time, typeof people === 'number' && people > 0 ? t('myCirclesSection.people', { count: people, defaultValue: '{{count}} people' }) : null].filter(Boolean).join(' · ');

        return (
          <section key={membership.id} aria-label={t('myCirclesSection.heading', 'Your circle')} className="rounded-[22px] bg-forest p-5 text-forest-foreground">
            <h3 className="font-display text-[22px] leading-tight">{[topic, day].filter(Boolean).join(' · ')}</h3>
            {(meta || circle.schedule_text) && <p className="mt-1 text-[14px] opacity-85">{meta || circle.schedule_text}</p>}
            {next && (
              <p className="mt-4 flex items-center gap-2.5 rounded-2xl bg-forest-foreground/10 px-3.5 py-3 text-[14px]">
                <CalendarDays className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
                {t('myCirclesSection.nextSession', 'Next session: {{when}}', { when: `${format(next, 'EEEE d MMM')}${time ? `, ${time}` : ''}` })}
              </p>
            )}
            <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2">
              {meetingLink ? (
                <a
                  href={meetingLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-11 items-center gap-2 rounded-full bg-background px-5 text-[14.5px] font-semibold text-forest hover:bg-background/90"
                >
                  <Video className="h-[18px] w-[18px]" aria-hidden="true" />
                  {t('myCirclesSection.joinSession', 'Join session')}
                </a>
              ) : (
                <span className="inline-flex h-11 items-center rounded-full border border-forest-foreground/40 px-5 text-[14px] font-semibold opacity-85">
                  {t('myCirclesSection.noLinkYet', 'Link not ready yet')}
                </span>
              )}
              <button
                type="button"
                disabled={loading}
                onClick={() => onLeave(circle.id)}
                className="ml-auto inline-flex min-h-11 items-center gap-1.5 text-[13.5px] font-semibold opacity-85 hover:opacity-100 disabled:opacity-50"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                {t('myCirclesSection.leave', 'Leave')}
              </button>
            </div>
            {report && (
              <CircleReportDialog
                circleId={circle.id}
                {...report}
                open={report.openFor === circle.id}
                onOpenChange={(open) => report.onOpenChange(circle.id, open)}
                triggerClassName="mt-1 inline-flex min-h-10 items-center gap-1.5 text-[13px] font-medium opacity-75 hover:opacity-100"
              />
            )}
          </section>
        );
      })}
    </div>
  );
});
