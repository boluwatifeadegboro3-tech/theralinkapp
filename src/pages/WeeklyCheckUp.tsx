import { useSay } from '@/i18n/plain';
import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useQueryClient } from '@tanstack/react-query';
import { PhotoHeader } from '@/components/layout/PhotoHeader';
import { RatingSteps, type RatingItem } from '@/components/checkin/RatingSteps';
import { closestChoice, wordChoices, type WordScale } from '@/components/checkin/wordScales';
import { CrisisSupportLink } from '@/components/shared/CrisisSupportLink';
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

/** One step on one question moves the score by 4 or 6, which is not a different week. */
const SAME_WEEK = 6;

/** The end of the check-up: the person's own answers in words, never a score. */
export function CheckUpResultView({ result, answers, needsPeople = false }: {
  result: CheckUpResult;
  answers: { label: string; word: string }[];
  /** The hardest words were chosen, so the way to human help is shown too. */
  needsPeople?: boolean;
}) {
  const say = useSay();
  const { t } = useTranslation('dashboard');
  const { score, previous, hardest } = result;
  const diff = score !== null && previous !== null ? score - previous : null;
  const heading = diff === null ? say('Your week')
    : diff > SAME_WEEK ? say('A little lighter than last time')
    : diff < -SAME_WEEK ? say('A little heavier than last time')
    : say('About the same as last time');
  return (
    <div className="pt-10">
      <p className="text-[12px] font-semibold uppercase tracking-[0.16em] text-forest">{t('weeklyCheckUp.thisWeek', 'This week')}</p>
      <h1 className="mt-3 text-balance font-display text-[30px] leading-[1.2] text-foreground">{heading}</h1>
      <dl className="mt-4">
        {answers.map((a) => (
          <div key={a.label} className="flex min-h-[52px] items-center justify-between gap-4 border-b border-border/70 py-2 text-[17px]">
            <dt className="text-muted-foreground">{a.label}</dt>
            <dd className="text-end font-semibold text-foreground">{a.word}</dd>
          </div>
        ))}
      </dl>
      {hardest && (
        <section className="mt-7 rounded-[24px] bg-forest p-6 text-forest-foreground">
          <p className="text-[14.5px] opacity-90">{t('checkInFlow.noticedLabels.whatMightHelp', 'What might help')}</p>
          <h2 className="mt-1 font-display text-[22px] leading-snug">{t(`weeklyCheckUp.hardest.${hardest}`)}</h2>
          <Link to={WELLBEING_SUPPORT[hardest].href} className="mt-4 inline-flex min-h-11 items-center rounded-full bg-background px-5 py-2 text-[15.5px] font-semibold text-foreground">
            {t(`weeklyCheckUp.support.${hardest}`, say(WELLBEING_SUPPORT[hardest].title))}
          </Link>
        </section>
      )}
      <Link to="/dashboard" replace className="mt-5 flex min-h-11 items-center justify-center text-[16px] font-semibold text-forest hover:underline dark:text-foreground">{say('Done')}</Link>
      {needsPeople && <CrisisSupportLink footer className="mt-6 text-center" />}
    </div>
  );
}

export default function WeeklyCheckUp() {
  const { t } = useTranslation('dashboard');
  const { user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const qc = useQueryClient();
  usePageMeta({ title: t('weeklyCheckUp.metaTitle', 'Weekly check-up'), description: t('weeklyCheckUp.metaDescription', 'How your week compares with last time, and one thing that might help.') });
  const [stage, setStage] = useState<'start' | 'rate' | 'done'>('start');
  const [values, setValues] = useState<Values>(EMPTY);
  const [saving, setSaving] = useState(false);
  const [result, setResult] = useState<CheckUpResult | null>(null);

  const items: RatingItem[] = useMemo(() => {
    const words = (scale: WordScale) => wordChoices(scale, t(`checkInFlow.words.${scale}`, { returnObjects: true }) as string[]);
    return [
      { key: 'emotional', question: t('weeklyCheckUp.q.emotional', 'Overall, how have you been feeling this week?'), choices: words('feeling') },
      { key: 'stress', question: t('weeklyCheckUp.q.stress', 'How stressed or overwhelmed have you felt?'), choices: words('stress') },
      { key: 'sleep', question: t('weeklyCheckUp.q.sleep', 'How has your sleep and rest been?'), choices: words('sleep') },
      { key: 'functioning', question: t('weeklyCheckUp.q.functioning', 'How manageable has everyday life felt?'), choices: words('functioning') },
      { key: 'coping', question: t('weeklyCheckUp.q.coping', 'How well do you feel you have coped?'), choices: words('coping') },
    ];
  }, [t]);

  const answers = items.flatMap((i) => {
    const word = closestChoice(i.choices, values[i.key as WellbeingKey])?.label;
    return word ? [{ label: t(`weeklyCheckUp.area.${i.key}`), word }] : [];
  });

  const save = async () => {
    if (!user || saving) return;
    // Every question skipped: there is nothing to keep or to show.
    if (items.every((i) => values[i.key as WellbeingKey] === null)) { navigate('/dashboard', { replace: true }); return; }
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
              subtitle={t('weeklyCheckUp.subtitle', '5 quick questions · about 30 seconds')}
            />
            <div className="mt-6 rounded-[22px] border border-border/70 bg-card p-5">
              <p className="text-[12px] font-semibold uppercase tracking-[0.1em] text-forest">{t('weeklyCheckUp.youGet', 'You get')}</p>
              <p className="mt-1.5 text-[15px] leading-relaxed text-foreground">{t('weeklyCheckUp.youGetBody', 'How your week compares with last time, and one thing that might help.')}</p>
            </div>
            <p className="mx-1 mt-5 text-[14px] text-muted-foreground">{t('weeklyCheckUp.youllRate', "You'll be asked about")}</p>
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
              doneLabel={t('weeklyCheckUp.seeWeek', 'See my week')}
              busy={saving}
              onDone={() => void save()}
            />
          </div>
        )}
        {stage === 'done' && result && <CheckUpResultView result={result} answers={answers} needsPeople={values.emotional === 0 || values.coping === 0} />}
      </main>
    </div>
  );
}
