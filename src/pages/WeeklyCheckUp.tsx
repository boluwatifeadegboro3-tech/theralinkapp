import { useSay } from '@/i18n/plain';
import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useQueryClient } from '@tanstack/react-query';
import { ArrowRight } from 'lucide-react';
import { PhotoHeader } from '@/components/layout/PhotoHeader';
import { RatingSteps, type RatingItem } from '@/components/checkin/RatingSteps';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { useToast } from '@/hooks/use-toast';
import { usePageMeta } from '@/hooks/usePageMeta';
import { calculateWellbeing, WELLBEING_SUPPORT, type WellbeingKey } from '@/lib/wellbeing';
import { hardestArea, legacyRatingColumns, previousScore, snoozeCheckUp, WEEKLY_CHECKUP_DB_MODE, WEEKLY_CHECKUP_MODE } from '@/lib/weeklyCheckUp';
import photo from '@/assets/auth-misty-river.webp';

type Values = Record<WellbeingKey, number | null>;
const EMPTY: Values = { emotional: null, stress: null, sleep: null, functioning: null, coping: null };

export interface CheckUpResult { score: number | null; previous: number | null; hardest: WellbeingKey | null }

export function CheckUpResultView({ result }: { result: CheckUpResult }) {
  const say = useSay();
  const { t } = useTranslation('dashboard');
  const { score, previous, hardest } = result;
  const diff = score !== null && previous !== null ? score - previous : null;
  return (
    <div className="pt-10 text-center">
      <p className="text-[11.5px] font-semibold uppercase tracking-[0.16em] text-forest">{t('weeklyCheckUp.thisWeek', 'This week')}</p>
      {score !== null ? (
        <>
          <h1 className="mt-2 font-display text-[28px] text-foreground">{t('weeklyCheckUp.yourScore', 'Your Wellbeing Score')}</h1>
          <p className="mt-4 font-display text-[76px] leading-none text-foreground">{score}</p>
          <p className="mt-1.5 text-[14px] text-muted-foreground">{t('weeklyCheckUp.outOf100', 'out of 100')}</p>
          {diff !== null && (
            <p className="mt-4 inline-block rounded-full bg-forest/10 px-3.5 py-1.5 text-[13.5px] font-semibold text-forest">
              {diff === 0
                ? t('weeklyCheckUp.same', 'The same as last time')
                : diff > 0
                  ? t('weeklyCheckUp.up', 'Up {{n}} since last time', { n: diff })
                  : t('weeklyCheckUp.down', 'Down {{n}} since last time', { n: Math.abs(diff) })}
            </p>
          )}
        </>
      ) : (
        <>
          <h1 className="mt-2 font-display text-[28px] text-foreground">{t('weeklyCheckUp.savedTitle', 'Saved')}</h1>
          <p className="mx-auto mt-3 max-w-xs text-[14.5px] text-muted-foreground">{t('weeklyCheckUp.noScore', 'Rate all five next time to get a score. Skipped answers are never counted as zero.')}</p>
        </>
      )}
      {hardest && (
        <div className="mt-8 rounded-[20px] border border-border/70 bg-card p-4 text-left">
          <p className="text-[12px] font-semibold uppercase tracking-[0.1em] text-forest">{t('weeklyCheckUp.worthKnowing', 'Worth knowing')}</p>
          <p className="mt-1.5 text-[14.5px] leading-relaxed text-foreground">
            {t(`weeklyCheckUp.hardest.${hardest}`, { defaultValue: '{{area}} was your lowest rating this week.', area: hardest })}
          </p>
          <Link to={WELLBEING_SUPPORT[hardest].href} className="mt-2 inline-flex items-center gap-1 text-[14px] font-semibold text-forest hover:underline">
            {t(`weeklyCheckUp.support.${hardest}`, say(WELLBEING_SUPPORT[hardest].title))} <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      )}
      <Link to="/progress" className="mt-10 flex h-14 w-full items-center justify-center rounded-full bg-forest text-[16px] font-semibold text-forest-foreground">
        {t('weeklyCheckUp.seeProgress', 'See your progress')}
      </Link>
      <Link to="/dashboard" className="mt-4 inline-block text-[14px] font-semibold text-muted-foreground hover:underline">{t('weeklyCheckUp.backHome', 'Back to Home')}</Link>
    </div>
  );
}

export default function WeeklyCheckUp() {
  const { t } = useTranslation('dashboard');
  const { user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const qc = useQueryClient();
  usePageMeta({ title: t('weeklyCheckUp.metaTitle', 'Weekly check-up'), description: t('weeklyCheckUp.metaDescription', 'Five quick ratings for your weekly Wellbeing Score.') });
  const [stage, setStage] = useState<'start' | 'rate' | 'done'>('start');
  const [values, setValues] = useState<Values>(EMPTY);
  const [saving, setSaving] = useState(false);
  const [result, setResult] = useState<CheckUpResult | null>(null);

  const items: RatingItem[] = useMemo(() => [
    { key: 'emotional', question: t('weeklyCheckUp.q.emotional', 'Overall, how have you been feeling this week?'), low: t('checkInFlow.ratings.emotionalLow', 'Very difficult'), high: t('checkInFlow.ratings.emotionalHigh', 'Very well') },
    { key: 'stress', question: t('weeklyCheckUp.q.stress', 'How stressed or overwhelmed have you felt?'), low: t('checkInFlow.ratings.stressLow', 'Not at all'), high: t('checkInFlow.ratings.stressHigh', 'Extremely') },
    { key: 'sleep', question: t('weeklyCheckUp.q.sleep', 'How has your sleep and rest been?'), low: t('checkInFlow.ratings.sleepLow', 'Very poor'), high: t('checkInFlow.ratings.sleepHigh', 'Very restorative') },
    { key: 'functioning', question: t('weeklyCheckUp.q.functioning', 'How manageable has everyday life felt?'), low: t('checkInFlow.ratings.functioningLow', 'Not manageable'), high: t('checkInFlow.ratings.functioningHigh', 'Very manageable') },
    { key: 'coping', question: t('weeklyCheckUp.q.coping', 'How well do you feel you have coped?'), low: t('checkInFlow.ratings.copingLow', 'Very difficult'), high: t('checkInFlow.ratings.copingHigh', 'Very well') },
  ], [t]);

  const save = async () => {
    if (!user || saving) return;
    setSaving(true);
    try {
      const { data: earlier } = await supabase.from('check_ins')
        .select('created_at,wellbeing_inputs').eq('user_id', user.id).eq('entry_type', 'check_in')
        .not('wellbeing_inputs', 'is', null).order('created_at', { ascending: false }).limit(20);
      const { error } = await supabase.from('check_ins').insert({
        user_id: user.id,
        mode: WEEKLY_CHECKUP_DB_MODE,
        entry_type: 'check_in',
        ...legacyRatingColumns(values),
        wellbeing_inputs: values,
        additional_notes: { source: WEEKLY_CHECKUP_MODE },
      });
      if (error) throw error;
      window.dispatchEvent(new CustomEvent('theralink:check-in-saved', { detail: {} }));
      void qc.invalidateQueries({ queryKey: ['weekly-checkup-due'] });
      setResult({ score: calculateWellbeing(values), previous: previousScore(earlier ?? [], Date.now()), hardest: hardestArea(values) });
      setStage('done');
    } catch {
      toast({ title: t('weeklyCheckUp.saveFailed', 'Your check-up could not be saved. Please try again.'), variant: 'destructive' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <main className="mx-auto w-full max-w-lg px-4 pb-12 pt-3">
        {stage === 'start' && (
          <>
            <PhotoHeader
              image={photo}
              back={{ label: t('weeklyCheckUp.back', 'Back'), fallback: '/dashboard' }}
              kicker={t('weeklyCheckUp.kicker', 'Weekly check-up')}
              title={<>{t('weeklyCheckUp.titleA', 'How was')} <em className="font-light">{t('weeklyCheckUp.titleB', 'your week?')}</em></>}
              subtitle={t('weeklyCheckUp.subtitle', '5 quick ratings · about 30 seconds')}
            />
            <div className="mt-6 rounded-[22px] border border-border/70 bg-card p-5">
              <p className="text-[12px] font-semibold uppercase tracking-[0.1em] text-forest">{t('weeklyCheckUp.youGet', 'You get')}</p>
              <p className="mt-1.5 text-[15px] leading-relaxed text-foreground">{t('weeklyCheckUp.youGetBody', 'Your Wellbeing Score for the week, and how it compares with last time.')}</p>
            </div>
            <p className="mx-1 mt-5 text-[14px] text-muted-foreground">{t('weeklyCheckUp.youllRate', "You'll rate")}</p>
            <p className="mx-1 mt-1.5 text-[15px] leading-8 text-foreground">{t('weeklyCheckUp.areas', 'Feeling · Stress · Sleep · Everyday life · Coping')}</p>
            <button type="button" onClick={() => setStage('rate')} className="mt-10 flex h-14 w-full items-center justify-center rounded-full bg-forest text-[16px] font-semibold text-forest-foreground">
              {t('weeklyCheckUp.start', 'Start')}
            </button>
            <button type="button" onClick={() => { snoozeCheckUp(); navigate('/dashboard', { replace: true }); }} className="mt-4 w-full text-center text-[14px] font-semibold text-forest hover:underline">
              {t('weeklyCheckUp.remindTomorrow', 'Remind me tomorrow')}
            </button>
          </>
        )}
        {stage === 'rate' && (
          <div className="pt-10">
            <RatingSteps
              items={items}
              values={values}
              onChange={(key, v) => setValues((prev) => ({ ...prev, [key]: v }))}
              kicker={(i, n) => t('weeklyCheckUp.stepKicker', 'Weekly check-up · {{n}} of {{total}}', { n: i + 1, total: n })}
              doneLabel={t('weeklyCheckUp.seeScore', 'See my score')}
              busy={saving}
              onDone={() => void save()}
            />
          </div>
        )}
        {stage === 'done' && result && <CheckUpResultView result={result} />}
      </main>
    </div>
  );
}
