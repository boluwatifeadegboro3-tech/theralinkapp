import { useEffect, useRef, useState } from 'react';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { UnsavedChangesDialog } from '@/components/common/UnsavedChangesDialog';
import { useAiConsent } from '@/hooks/useAiConsent';
import { useReading } from '@/hooks/useReading';
import { useUnsavedChangesGuard } from '@/hooks/useUnsavedChangesGuard';
import { useBackOverride } from '@/lib/backOverride';
import { useSay } from '@/i18n/plain';
import type { DailyPlan } from '@/config/dailyPlans';
import { PLAN_STORIES, STORY_HINT, WHEN_AGAIN } from '@/config/dailyPlans/stories';
import type { PlanAnswers } from '@/lib/dailyPlan';
import { answersNeedHelp, storyOf } from '@/lib/personalPlan';
import { mainButton, PlanActions, planHeading, planInput, PlanNeedsHelp, PlanWaiting } from './PlanParts';

/** One real moment, when it could come back, and what they would like: all a plan is written from. */
export function PlanSetup({ plan, initial, onMake }: {
  plan: DailyPlan; initial: PlanAnswers;
  /** Resolves to false when it was not saved, or 'help' when a person is needed instead. */
  onMake: (answers: PlanAnswers) => Promise<boolean | 'help'>;
}) {
  const say = useSay();
  const { read } = useReading();
  const { settings } = useAiConsent();
  const asks = PLAN_STORIES[plan.area];
  const [story, setStory] = useState(storyOf(initial));
  const [when, setWhen] = useState(initial.when ?? '');
  const [goal, setGoal] = useState(initial.goal ?? '');
  const [page, setPage] = useState(0);
  const [state, setState] = useState<'asking' | 'making' | 'help'>('asking');
  const dirty = state !== 'making' && (story !== storyOf(initial) || when !== (initial.when ?? '') || goal !== (initial.goal ?? ''));
  const guard = useUnsavedChangesGuard(dirty);
  useBackOverride(state === 'help' ? () => setState('asking') : page > 0 && state === 'asking' ? () => setPage(0) : null);

  const title = useRef<HTMLHeadingElement>(null);
  const shown = useRef(page);
  useEffect(() => {
    if (shown.current === page) return;
    shown.current = page;
    title.current?.focus();
    window.scrollTo?.({ top: 0 });
  }, [page]);

  const submit = async () => {
    // Older answers stay, so a plan already under way keeps reading the same.
    const answers: PlanAnswers = { ...initial, story: story.trim(), when: when.trim(), goal: goal.trim() };
    if (answersNeedHelp(answers)) { setState('help'); return; }
    if (page === 0) { setPage(1); return; }
    setState('making');
    guard.allowNavigation();
    const done = await onMake(answers);
    if (done === 'help') setState('help');
    else if (!done) setState('asking');
  };

  if (state === 'help') return <PlanNeedsHelp onCarryOn={() => setState('asking')} />;
  if (state === 'making') return <PlanWaiting>{say('Writing your four weeks…')}</PlanWaiting>;
  return (
    <form className="flex flex-1 flex-col" onSubmit={(e) => { e.preventDefault(); void submit(); }}>
      <UnsavedChangesDialog guard={guard} whatIsLost={say('the answers you wrote')} />
      {page === 0 ? (
        <>
          <h1 ref={title} tabIndex={-1} id="plan-story" className={planHeading}>{read(asks.question)}</h1>
          <p id="plan-story-hint" className="mt-3 text-[16.5px] leading-relaxed text-muted-foreground">{read(asks.hint ?? STORY_HINT)}</p>
          <Textarea aria-labelledby="plan-story" aria-describedby="plan-story-hint plan-privacy" value={story} maxLength={600} rows={6} onChange={(e) => setStory(e.target.value)} className={`${planInput} mt-5 min-h-[168px] leading-relaxed`} />
          <p id="plan-privacy" className="mt-3.5 text-[14.5px] leading-relaxed text-muted-foreground">
            {settings.ai_features_enabled ? say('AI uses this to write your plan. Your therapist does not see it.') : say('Your therapist does not see this.')}
          </p>
        </>
      ) : (
        <>
          <h1 ref={title} tabIndex={-1} id="plan-when" className={planHeading}>{read(asks.when ?? WHEN_AGAIN)}</h1>
          <p className="mt-3 text-[16.5px] leading-relaxed text-muted-foreground">{say('Your steps will be ready before then.')}</p>
          <Input aria-labelledby="plan-when" value={when} maxLength={200} placeholder={say('For example: Monday and Thursday at 11')} onChange={(e) => setWhen(e.target.value)} className={`${planInput} mt-5`} />
          <h2 id="plan-goal" className="mt-10 font-display text-[25px] leading-[1.18] tracking-tight text-foreground text-balance">{read(plan.goalQuestion)}</h2>
          <Input aria-labelledby="plan-goal" value={goal} maxLength={300} placeholder={read(plan.goalPlaceholder)} onChange={(e) => setGoal(e.target.value)} className={`${planInput} mt-4`} />
        </>
      )}
      <PlanActions><button type="submit" className={mainButton}>{page === 0 ? say('Next') : say('Make my plan')}</button></PlanActions>
    </form>
  );
}
