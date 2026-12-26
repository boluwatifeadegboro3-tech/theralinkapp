import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { MessageCircle, NotebookPen } from 'lucide-react';
import { parseISO } from 'date-fns';
import { CalmNowButton } from '@/components/calm/CalmNowButton';
import { PageErrorBoundary } from '@/components/PageErrorBoundary';
import { Skeleton } from '@/components/ui/skeleton';
import { useActionCompletion } from '@/hooks/useActionCompletion';
import { useFocusActionPlan, type FocusRecommendation } from '@/hooks/useFocusActionPlan';
import { useFocusAreas } from '@/hooks/useFocusAreas';
import { useHasCheckedIn } from '@/hooks/useHasCheckedIn';
import { useLinkedTherapist } from '@/hooks/useLinkedTherapist';
import { useNextSession } from '@/hooks/useNextSession';
import { useSavedWork } from '@/hooks/useSavedWork';
import { useSay } from '@/i18n/plain';
import { useAuth } from '@/lib/auth';
import { format } from '@/lib/dateFormat';
import { FOCUS_REST_EVENT, isRestingToday, setRestingToday } from '@/lib/focusRest';
import { interleaveByArea, orderFocusSteps } from '@/lib/focusStepOrder';
import { focusAreaLabel, isKnownExperienceId } from '@/lib/lifeExperiences';
import { startRightNowSequence, withRightNowMarker } from '@/lib/rightNowSequence';
import { CarryingStage } from './CarryingStage';
import { DailyPlanCard } from './DailyPlanCard';
import { FirstDaySteps } from './FirstDaySteps';
import { HomeGreeting } from './HomeGreeting';
import { HomeRow } from './HomeRow';
import { InvitationWaitingLink } from './InvitationWaitingLink';
import { RiskFlagWarning } from './RiskFlagWarning';
import { RightNowDeck } from './premium/RightNowDeck';
import { TodaysFocusCard } from './TodaysFocusCard';
import { YesterdayStepCheck } from './YesterdayStepCheck';

const FIRST_DAYS_MS = 3 * 24 * 60 * 60 * 1000;
/** Never repeated back on Home: these answers point to human help elsewhere. */
const KEPT_QUIET = new Set(['hurt_myself_when_too_much', 'thoughts_that_scare_me']);

/** New account and nothing done yet. Kept as a function so the clock is read once per visit. */
const isNewAccount = (createdAt?: string | null) => !!createdAt && Date.now() - new Date(createdAt).getTime() < FIRST_DAYS_MS;

export function HomeScreen({ hasRiskFlag }: { hasRiskFlag: boolean }) {
  const { profile } = useAuth();
  const areas = useFocusAreas();
  const notices = (
    <PageErrorBoundary>
      <div className="grid gap-4 empty:hidden [&:not(:empty)]:mt-6">
        {/* Shows only while a therapist's invitation is waiting for an answer. */}
        <InvitationWaitingLink />
        <RiskFlagWarning hasRiskFlag={hasRiskFlag} />
      </div>
    </PageErrorBoundary>
  );

  if (areas.loading && !areas.hasAny) return <Skeleton className="mt-8 h-[460px] w-full rounded-[28px]" aria-hidden="true" />;
  if (!areas.hasAny) {
    return (
      <>
        <HomeGreeting nickname={profile?.nickname || null} />
        {notices}
        <HomeColumns main={<div id="todays-steps" data-tour="focus-today" className="scroll-mt-24 rounded-[28px] border border-card-border bg-card p-6 md:p-8"><CarryingStage initialIds={areas.ids} initialCustom={areas.customEntries} onSaved={async () => { await areas.refresh(); }} /></div>} />
      </>
    );
  }
  return <HomeWithSteps areas={areas} notices={notices} />;
}

function HomeWithSteps({ areas, notices }: { areas: ReturnType<typeof useFocusAreas>; notices: React.ReactNode }) {
  const { t } = useTranslation('dashboard');
  const say = useSay();
  const navigate = useNavigate();
  const { user, profile } = useAuth();
  const { data, loading, generating, complete, regeneratePlan } = useFocusActionPlan();
  const { logCompletion, logOutcome } = useActionCompletion();
  const hasCheckedIn = useHasCheckedIn(user?.id);
  const [completions, setCompletions] = useState<Record<string, Promise<string | null | undefined>>>({});
  const [resting, setResting] = useState(() => isRestingToday(user?.id));
  const [newAccount] = useState(() => isNewAccount(profile?.created_at));

  // One step per focus area at a time, the same order as /focus/steps.
  const steps = useMemo(() => interleaveByArea(orderFocusSteps(data)), [data]);
  const firstDay = newAccount && !steps.some((r) => r.status === 'completed');
  const safetyMode = data.some((r) => (r.severity ?? 1) >= 4);

  useEffect(() => {
    const sync = () => setResting(isRestingToday(user?.id));
    sync();
    window.addEventListener(FOCUS_REST_EVENT, sync);
    return () => window.removeEventListener(FOCUS_REST_EVENT, sync);
  }, [user?.id]);

  // Only explicit focus-area changes reshape the plan. Check-in steps are
  // appended through acceptance, never by listening to check-in saves.
  useEffect(() => {
    const onSaved = (e: Event) => {
      const d = (e as CustomEvent).detail ?? {};
      void regeneratePlan({
        customText: d.customText,
        lifeExperienceIds: Array.isArray(d.lifeExperienceIds) ? d.lifeExperienceIds : undefined,
        customEntries: Array.isArray(d.customEntries) ? d.customEntries : undefined,
      });
    };
    window.addEventListener('theralink:life-context-saved', onSaved);
    return () => window.removeEventListener('theralink:life-context-saved', onSaved);
  }, [regeneratePlan]);

  // Opening a step starts a sequence, so finishing it leads to the next one.
  const openStep = (r: FocusRecommendation) => {
    if (!r.route) { navigate('/focus/steps'); return; }
    startRightNowSequence(steps.filter((x) => x.status !== 'completed' && x.status !== 'skipped' && x.route).map((x) => ({ id: x.id, route: x.route! })));
    navigate(withRightNowMarker(r.route, r.id));
  };

  // Ticks the step off and records it, so Progress can learn what tends to help.
  const finishStep = useCallback((r: FocusRecommendation) => {
    void complete(r.id);
    const saved = logCompletion({ actionTitle: r.title, actionSource: 'focus_recommendation', sourceId: r.id, checkinId: null, focusArea: r.concern ?? r.category ?? null, route: r.route ?? null });
    setCompletions((prev) => ({ ...prev, [r.id]: saved }));
  }, [complete, logCompletion]);

  const rateStep = (r: FocusRecommendation, helped: boolean) => {
    void completions[r.id]?.then((id) => { if (id) void logOutcome(id, { foundHelpful: helped }); });
  };

  const chosen: [string, string][] = [
    ...areas.ids.filter((id) => isKnownExperienceId(id) && !KEPT_QUIET.has(id)).map((id): [string, string] => [id, focusAreaLabel(t, id)]),
    ...areas.customEntries.filter(Boolean).map((c): [string, string] => [c, c]),
  ];

  if (firstDay && !safetyMode) {
    const first = steps[0];
    return (
      <>
        <HomeGreeting nickname={profile?.nickname || null} firstDay>
          <p className="mt-2.5 max-w-xl break-words text-[15.5px] leading-relaxed text-muted-foreground">
            {chosen[0] && <>{say('You told us: “{{area}}”', { area: chosen[0][1] })}<br /></>}
            {say('Three small things to start with.')}
          </p>
        </HomeGreeting>
        {notices}
        <HomeColumns
          firstDay
          main={
            <div id="todays-steps" data-tour="focus-today" className="scroll-mt-24">
              <FirstDaySteps checkedIn={hasCheckedIn === true} areas={chosen} firstStepTitle={first?.title} onFirstStep={first ? () => openStep(first) : undefined} />
            </div>
          }
        />
      </>
    );
  }

  return (
    <>
      <HomeGreeting nickname={profile?.nickname || null} />
      {notices}
      <HomeColumns
        main={
          <div id="todays-steps" data-tour="focus-today" className="scroll-mt-24">
            <TodaysFocusCard
              steps={steps}
              loading={loading}
              generating={generating}
              resting={resting}
              safetyMode={safetyMode}
              onOpen={openStep}
              onDone={finishStep}
              onHelped={rateStep}
              onMore={(tryDifferent) => void regeneratePlan(tryDifferent ? { customText: "Some of today's steps felt difficult. Suggest different approaches for the same focus." } : undefined)}
              onRest={(rest) => { setResting(rest); setRestingToday(user?.id, rest); }}
            />
          </div>
        }
      />
    </>
  );
}

/** What sits around the day's step: quick help, what is waiting, and Moments. */
function HomeColumns({ main, firstDay = false }: { main: React.ReactNode; firstDay?: boolean }) {
  const { t } = useTranslation('dashboard');
  const say = useSay();
  const { hasTherapist, loading } = useLinkedTherapist();
  const session = useNextSession();
  const { items: savedWork } = useSavedWork(1);
  const saved = savedWork[0];
  const round = 'mx-auto mb-2 flex h-[58px] w-[58px] items-center justify-center rounded-full bg-sage-pale text-forest';
  const quick = 'rounded-2xl py-1 text-center text-[14.5px] font-medium text-foreground tactile focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring';
  const list = 'divide-y divide-border/70 overflow-hidden rounded-3xl border border-card-border bg-card';
  const findTherapist = !loading && !hasTherapist && <HomeRow to="/find-support" title={say('Find a therapist')} hint={say('Or invite the one you have')} />;

  const quickHelp = (
    <div data-tour="let-it-out" className="grid grid-cols-3 gap-2">
      <Link to="/thera" className={quick}><span className={round}><MessageCircle className="h-[22px] w-[22px]" strokeWidth={1.7} aria-hidden="true" /></span>{say('Talk')}</Link>
      <Link to="/journal/new" className={quick}><span className={round}><NotebookPen className="h-[22px] w-[22px]" strokeWidth={1.7} aria-hidden="true" /></span>{say('Write')}</Link>
      <div data-tour="calm-now" className="flex"><CalmNowButton variant="round" /></div>
    </div>
  );

  return (
    <>
      <div className="mt-7 grid gap-10 lg:grid-cols-[minmax(0,1.6fr)_minmax(300px,1fr)] lg:items-start lg:gap-12">
        <div className="grid min-w-0 gap-5">
          <PageErrorBoundary>{main}</PageErrorBoundary>
          {/* The daily plan always sits straight under Today's focus once set up. */}
          <PageErrorBoundary><div className="empty:hidden"><DailyPlanCard /></div></PageErrorBoundary>
        </div>
        <div className="grid min-w-0 gap-10">
          {firstDay ? (
            <section aria-labelledby="whenever-heading" data-tour="let-it-out">
              <h2 id="whenever-heading" className="font-display text-[23px] text-foreground">{say('Whenever you need it')}</h2>
              <div className={`mt-4 ${list}`}>
                <HomeRow to="/thera" title={say('Talk to Thera')} hint={say('Think it through, any time')} />
                <div data-tour="right-now"><CalmNowButton variant="row" /></div>
                {findTherapist}
              </div>
            </section>
          ) : (
            <>
              {quickHelp}
              <div className="grid gap-4">
                <PageErrorBoundary><YesterdayStepCheck /></PageErrorBoundary>
                <div className={`${list} empty:hidden`}>
                  {session
                    ? <HomeRow to="/my-therapist" title={say('Your next session')} hint={sessionLine(say, session)} />
                    : !loading && hasTherapist && <HomeRow to="/my-therapist" title={say('My therapist')} />}
                  {findTherapist}
                  {saved && <HomeRow to={saved.route} title={saved.label} hint={say('Carry on where you stopped')} />}
                </div>
              </div>
            </>
          )}
        </div>
      </div>
      {!firstDay && <div className="mt-12 md:mt-14"><PageErrorBoundary><RightNowDeck /></PageErrorBoundary></div>}
      <Link to="/get-help" className="mx-auto mt-10 flex min-h-11 w-fit items-center gap-1 text-[14px] text-muted-foreground hover:text-foreground">
        {t('dashboardPage.dangerLead', 'In danger now?')}{' '}
        <span className="font-semibold text-destructive">{t('dashboardPage.dangerLink', 'Get help now')}</span>
      </Link>
    </>
  );
}

function sessionLine(say: ReturnType<typeof useSay>, s: { scheduledFor: string; therapistName: string | null }) {
  const d = parseISO(s.scheduledFor);
  const when = `${format(d, 'EEEE d MMMM')}, ${format(d, 'p')}`;
  return s.therapistName ? say('{{when}} with {{name}}', { when, name: s.therapistName }) : when;
}
