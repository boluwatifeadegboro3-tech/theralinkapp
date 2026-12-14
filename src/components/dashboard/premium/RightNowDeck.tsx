import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { MomentsGrid } from '@/components/dashboard/MomentsGrid';
import { useFocusAreas } from '@/hooks/useFocusAreas';

interface Situation {
  id: string;
  label: string;
  to: string;
  /** Focus areas that bring this situation to the front. */
  focus?: string[];
  /** Comes first late at night. */
  night?: boolean;
}

/**
 * Real-life situations people arrive with, each opening an existing Moment.
 * Home leads with what is happening; feelings stay underneath as a second way in.
 */
const SITUATIONS: Situation[] = [
  { id: 'after-argument', label: 'After an argument', to: '/moments/after-argument', focus: ['conflict_with_family', 'worried_about_relationship', 'co_parenting_hard'] },
  { id: 'overwhelmed', label: 'Too much to do', to: '/moments/overwhelmed', focus: ['feel_overwhelmed', 'burnt_out', 'work_stressing_me'] },
  { id: 'feeling-stuck', label: 'I cannot get started', to: '/moments/feeling-stuck', focus: ['feel_stuck', 'lost_about_direction'] },
  { id: 'exam-nerves', label: 'Before an exam or interview', to: '/moments/exam-nerves', focus: ['job_loss_or_change'] },
  { id: 'saying-no', label: 'I need to say no', to: '/moments/saying-no', focus: ['people_pleasing', 'toxic_workplace'] },
  { id: 'dreading', label: 'Dreading something coming up', to: '/moments/dreading', focus: ['difficult_decision', 'money_stress', 'worried_about_money'] },
  { id: 'cant-sleep', label: 'I cannot sleep', to: '/moments/cant-sleep', focus: ['sleep_stopped_working'], night: true },
  { id: 'heartbreak', label: 'After a breakup', to: '/moments/heartbreak', focus: ['breakup_or_divorce'] },
  { id: 'message-my-ex', label: 'I want to message my ex', to: '/moments/message-my-ex', focus: ['breakup_or_divorce'] },
  { id: 'thinking-about-them', label: 'I cannot stop thinking about them', to: '/moments/thinking-about-them', focus: ['breakup_or_divorce', 'miss_someone'] },
  { id: 'asking-for-help', label: 'I need to ask for help', to: '/moments/asking-for-help', focus: ['havent_told_anyone', 'struggling_to_cope'] },
  { id: 'lonely', label: 'Feeling alone', to: '/moments/lonely', focus: ['feel_lonely', 'friendship_ending'] },
  { id: 'grief', label: 'Missing someone I have lost', to: '/moments/grief', focus: ['grieving_someone', 'pregnancy_loss', 'parent_ageing_or_dying'] },
];

/** Situations in the order that fits this person: what they chose first, sleep first late at night. */
export function orderSituations(focusIds: string[], hour: number): Situation[] {
  const chosen = new Set(focusIds);
  const night = hour >= 22 || hour < 5;
  const score = (s: Situation) => (night && s.night ? 2 : 0) + (s.focus?.some((f) => chosen.has(f)) ? 1 : 0);
  return [...SITUATIONS].sort((a, b) => score(b) - score(a));
}

const SHOWN = 6;

/**
 * Home's "right now" area: what is happening first (real-life situations),
 * then the four feeling Moments that fit this person best. The rest live on /moments.
 */
export function RightNowDeck() {
  const { t } = useTranslation('dashboard');
  const { ids } = useFocusAreas();
  const situations = orderSituations(ids, new Date().getHours()).slice(0, SHOWN);
  return (
    <section data-tour="right-now" aria-labelledby="right-now-heading" className="w-full">
      <div className="flex items-baseline justify-between gap-3">
        <h2 id="right-now-heading" className="font-display text-[22px] leading-tight text-foreground">
          {t('premiumHome.situationsTitle', 'What is happening right now?')}
        </h2>
        <Link to="/moments" className="inline-flex min-h-11 shrink-0 items-center rounded text-sm font-semibold text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
          {t('premiumHome.seeAllMoments', 'See all')}
        </Link>
      </div>
      <p className="mt-1 text-[14px] leading-relaxed text-muted-foreground">
        {t('premiumHome.situationsBody', 'Choose the closest. Each one asks about your situation and gives you something practical to do.')}
      </p>
      <ul className="mt-5 grid gap-3 md:grid-cols-2">
        {situations.map((s) => (
          <li key={s.id}>
            <Link
              to={`${s.to}?from=moment_${s.id}`}
              className="tap flex min-h-[56px] items-center justify-between gap-3 rounded-2xl border border-card-border bg-card px-5 py-3 text-[15px] font-medium text-foreground hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <span className="min-w-0">{t(`premiumHome.situation.${s.id}`, s.label)}</span>
              <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ul>
      <h3 className="mt-9 font-display text-[18px] leading-tight text-foreground">
        {t('premiumHome.feelingsTitle', 'Or start from how you feel')}
      </h3>
      <div className="mt-4"><MomentsGrid hideHeader compact rail limit={4} /></div>
    </section>
  );
}
