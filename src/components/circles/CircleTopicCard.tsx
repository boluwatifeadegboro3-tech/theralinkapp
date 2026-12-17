import { memo } from 'react';
import { ChevronDown, Clock, ShieldCheck } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import anxietyPhoto from '@/assets/topic-anxiety.webp';
import forestPhoto from '@/assets/topic-burnout.webp';
import everydayPhoto from '@/assets/circle-everyday.webp';
import hillsPhoto from '@/assets/circle-hills.webp';
import griefPhoto from '@/assets/topic-grief.webp';
import lakePhoto from '@/assets/auth-forest-lake.webp';
import type { GroupedCircles } from './types';
import { DAY_NAMES } from './types';
import { formatCircleTime } from './circleTime';

const PHOTO_BY_TOPIC: Record<string, string> = {
  anxiety: anxietyPhoto,
  burnout: forestPhoto,
  stress: forestPhoto,
  life_transitions: hillsPhoto,
  relationships: hillsPhoto,
  loneliness: hillsPhoto,
  grief: griefPhoto,
  depression: lakePhoto,
  low_mood: lakePhoto,
};

const DAY_KEYS = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];

interface Props {
  group: GroupedCircles;
  memberCounts: Record<string, number>;
  statusFor: (circleId: string) => string | null;
  hasRiskFlag: boolean;
  loading: boolean;
  /** Shown after each time when the page's circles meet in different time zones. */
  showZone: boolean;
  onJoin: (circleId: string) => void;
}

/** One card per topic: what it is for, what it covers (folded) and its times as short rows. */
export const CircleTopicCard = memo(function CircleTopicCard({ group, memberCounts, statusFor, hasRiskFlag, loading, showZone, onJoin }: Props) {
  const { t } = useTranslation('circles');
  const description = group.circles.find((c) => c.description)?.description ?? group.agenda?.objective ?? null;
  const steps = (group.agenda?.agenda_steps ?? []).filter((s): s is string => typeof s === 'string');
  const topicFull = group.circles.every((c) => (memberCounts[c.id] || 0) >= c.max_size);
  const headingId = `circle-topic-${group.topic}`;

  return (
    <article aria-labelledby={headingId} className="overflow-hidden rounded-[22px] border border-card-border bg-card">
      <div className="relative h-24">
        <img src={PHOTO_BY_TOPIC[group.topic] ?? everydayPhoto} alt="" loading="lazy" className="h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-b from-transparent to-foreground/50" aria-hidden="true" />
        <h3 id={headingId} className="absolute bottom-3 left-4 right-4 font-display text-[22px] leading-tight text-background">{group.topicLabel}</h3>
      </div>

      <div className="px-4 pt-3.5">
        {description && <p className="text-[14px] leading-relaxed text-foreground/80">{description}</p>}
        <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[12.5px] text-muted-foreground">
          <span className="inline-flex items-center gap-1.5"><Clock className="h-3.5 w-3.5" aria-hidden="true" />{t('circlesPage.weekly', 'Meets every week')}</span>
          <span className="inline-flex items-center gap-1.5"><ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />{t('circleCard.moderatorLed')}</span>
        </p>
        {group.agenda && (steps.length > 0 || group.agenda.objective) && (
          <details className="group mt-3 border-t border-border/60">
            <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between text-[14px] font-semibold text-forest [&::-webkit-details-marker]:hidden">
              {t('circlesPage.whatYouCover', "What you'll cover")}
              <ChevronDown className="h-4 w-4 transition-transform group-open:rotate-180" aria-hidden="true" />
            </summary>
            <div className="pb-3 text-[13.5px] text-foreground/80">
              {group.agenda.objective && <p className="mb-2">{group.agenda.objective}</p>}
              {steps.length > 0 && (
                <ol className="space-y-1.5">
                  {steps.map((s, i) => (
                    <li key={i} className="flex gap-2">
                      <span aria-hidden="true" className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-sage-pale text-[11px] font-semibold text-forest">{i + 1}</span>
                      {s}
                    </li>
                  ))}
                </ol>
              )}
              {group.agenda.guided_exercise && <p className="mt-2 rounded-xl bg-sage-pale/60 p-3">{group.agenda.guided_exercise}</p>}
            </div>
          </details>
        )}
      </div>

      <ul className="mt-1">
        {group.circles.map((c) => {
          const count = memberCounts[c.id] || 0;
          const full = count >= c.max_size;
          const left = Math.max(0, c.max_size - count);
          const status = statusFor(c.id);
          const day = c.day_of_week !== null && c.day_of_week !== undefined ? t(`days.${DAY_KEYS[c.day_of_week]}`, DAY_NAMES[c.day_of_week]) : null;
          const when = [day, formatCircleTime(c.start_time)].filter(Boolean).join(' · ') || c.schedule_text || t('myCirclesSection.scheduleTBC', 'Schedule TBC');
          const join = full ? t('circleCard.joinWaitlist', 'Join waitlist') : t('circleCard.join', 'Join');
          return (
            <li key={c.id} className="flex items-center gap-3 border-t border-border/60 px-4 py-3">
              <div className="min-w-0 flex-1">
                <p className="text-[15px] font-semibold text-foreground">{when}{showZone && c.timezone ? <span className="font-normal text-muted-foreground"> ({c.timezone})</span> : null}</p>
                <p className={`text-[12.5px] ${full ? 'text-destructive' : 'text-muted-foreground'}`}>
                  {full ? t('circleCard.full', 'Full') : t('circleCard.spotsLeft', { count: left })}
                </p>
              </div>
              {status === 'active' ? (
                <span className="rounded-full bg-sage-pale px-3 py-1.5 text-[12.5px] font-semibold text-forest">{t('circlesPage.youreIn', "You're in")}</span>
              ) : status === 'waitlist' ? (
                <span className="rounded-full bg-muted px-3 py-1.5 text-[12.5px] font-semibold text-muted-foreground">{t('circleCard.onWaitlist', 'On the waitlist')}</span>
              ) : full && !topicFull ? (
                <span className="text-[12.5px] text-muted-foreground">{t('circlesPage.tryAnotherTime', 'Try another time')}</span>
              ) : (
                <button
                  type="button"
                  onClick={() => onJoin(c.id)}
                  disabled={loading || hasRiskFlag}
                  aria-label={`${join}: ${group.topicLabel}, ${when}`}
                  className={`inline-flex min-h-10 shrink-0 items-center rounded-full px-4 text-[13.5px] font-semibold disabled:opacity-50 ${full ? 'border border-border bg-card text-forest' : 'bg-forest text-forest-foreground hover:bg-forest/90'}`}
                >
                  {join}
                </button>
              )}
            </li>
          );
        })}
      </ul>
    </article>
  );
});
