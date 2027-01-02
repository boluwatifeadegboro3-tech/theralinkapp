import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ChevronRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { BrandLoader } from '@/components/BrandLoader';
import { useSay } from '@/i18n/plain';
import type { NextStep, NextStepsPlan } from '@/lib/checkin/nextSteps';
import { CheckInReminder } from '@/components/checkin/CheckInReminder';
import { WordChoices } from '@/components/checkin/RatingSteps';
import { FEEL_NOW_OPTIONS } from '../constants';
import { optionLabel } from '../logic';

const FEELING_CHOICES = FEEL_NOW_OPTIONS.map((_, value) => value);
const PRIMARY = 'flex h-14 w-full items-center justify-center rounded-full bg-forest text-[16px] font-semibold text-forest-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-60';
const HEADING = 'font-display text-[30px] leading-[1.2] tracking-tight text-foreground outline-none';

function Row({ title, minutes, onClick, disabled }: { title: string; minutes?: string; onClick: () => void; disabled?: boolean }) {
  return (
    <button type="button" onClick={onClick} disabled={disabled} className="flex min-h-14 w-full items-center justify-between gap-4 py-3.5 text-start focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60">
      <span className="text-[17px] font-medium leading-snug text-foreground">{title}</span>
      {minutes
        ? <span className="shrink-0 text-[14px] text-muted-foreground">{minutes}</span>
        : <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground rtl:rotate-180" aria-hidden="true" />}
    </button>
  );
}

/**
 * The end of a check-in: one step to do now, with a few others as a short
 * list. Once a step has been done it asks how that felt instead.
 */
export function WhatMightHelp({ plan, shaping, loadingOthers, doneIds, feedback, onFeedback, onPickStep, onTalkToThera, onDone, notShifting, onGetHelp, onMoreSteps, onOtherSteps, sessionRow }: {
  plan: NextStepsPlan | null;
  /** The steps are still being fitted to what the person said. */
  shaping: boolean;
  loadingOthers: boolean;
  doneIds: string[];
  feedback: string | null;
  onFeedback: (value: string) => void;
  onPickStep: (step: NextStep) => void;
  onTalkToThera: () => void;
  onDone: () => void;
  /** Several steps in a row have not helped. */
  notShifting: boolean;
  onGetHelp: () => void;
  onMoreSteps: () => void;
  onOtherSteps: () => void;
  sessionRow?: ReactNode;
}) {
  const { t } = useTranslation('dashboard');
  const say = useSay();
  const [openedId, setOpenedId] = useState<string | null>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);

  const all = plan?.steps ?? [];
  // Talking to Thera is always the last line, so it is not offered twice.
  const withoutThera = all.filter((s) => s.tool !== 'thera');
  const pending = (withoutThera.length ? withoutThera : all).filter((s) => !doneIds.includes(s.id));
  const someDone = all.some((s) => doneIds.includes(s.id));
  const opened = pending.find((s) => s.id === openedId) ?? null;
  const askHow = someDone && !opened;
  const main = opened ?? (askHow ? null : pending[0] ?? null);
  const others = pending.filter((s) => s !== main).slice(0, 2);
  const minutes = (s: NextStep) => (s.durationMin != null ? t('checkInFlow.result.durationMin', { minutes: s.durationMin }) : undefined);
  const busy = shaping || loadingOthers;
  const sameWorse = feedback === 'No different' || feedback === 'Difficult';

  useEffect(() => { if (openedId) headingRef.current?.focus(); }, [openedId]);

  const pick = (s: NextStep) => {
    // A step away from the app has no screen of its own: show what it is first, never tick it off unseen.
    if (s.tool === 'real_life' || !s.route) setOpenedId(s.id);
    else onPickStep(s);
  };

  return (
    <div>
      {askHow ? (
        <>
          <h1 className={`${HEADING} mb-5`}>{t('checkInFlow.result.howDidThatFeel')}</h1>
          <WordChoices
            label={t('checkInFlow.result.howDidThatFeel')}
            choices={FEELING_CHOICES.map((value) => ({ value, label: optionLabel(t, FEEL_NOW_OPTIONS[value]) }))}
            value={feedback === null ? null : FEEL_NOW_OPTIONS.indexOf(feedback)}
            onPick={(value) => onFeedback(FEEL_NOW_OPTIONS[value])}
          />
          {sameWorse && !notShifting && (
            <p className="mt-6 text-[16px] leading-normal text-muted-foreground" role="status">
              {t('checkInFlow.result.sameWorseAck', "Thank you for saying so. It is okay that this one did not shift things. Different days need different things, so let's try something else.")}
            </p>
          )}
        </>
      ) : busy ? (
        <div role="status" className="flex items-center gap-3 py-10 text-[17px] text-muted-foreground">
          <BrandLoader className="h-5 w-5 animate-spin" />
          {loadingOthers ? t('checkInFlow.result.findingDifferent') : t('checkInFlow.result.shapingNextSteps')}
        </div>
      ) : main ? (
        <>
          <h1 ref={headingRef} tabIndex={-1} className={HEADING}>{say('One small step for now')}</h1>
          <section aria-labelledby="check-in-step" className="mt-5 rounded-[22px] border border-foreground/10 bg-card p-[22px]">
            {minutes(main) && <p className="text-[14px] text-muted-foreground">{minutes(main)}</p>}
            <h2 id="check-in-step" className="mt-1 font-display text-[23px] leading-tight text-foreground">{main.title}</h2>
            <p className="mt-1.5 text-[16px] leading-normal text-muted-foreground">{main.detail}</p>
            <button type="button" className={`${PRIMARY} mt-5`} onClick={() => { setOpenedId(null); onPickStep(main); }}>
              {main.tool === 'real_life' || !main.route ? say('I did it') : say('Start')}
            </button>
          </section>
        </>
      ) : (
        <h1 className={HEADING}>{t('checkInFlow.result.doingOkay')}</h1>
      )}

      {notShifting && (
        <section className="mt-7 rounded-[22px] border border-destructive/30 bg-destructive/5 p-5">
          <h2 className="text-[17px] font-semibold text-foreground">{t('checkInFlow.result.notShiftingHeading')}</h2>
          <p className="mt-1.5 text-[16px] leading-normal text-muted-foreground">{t('checkInFlow.result.notShiftingBody')}</p>
          <button type="button" onClick={onGetHelp} className="mt-2 min-h-11 text-[16px] font-semibold text-destructive underline underline-offset-4">
            {t('checkInFlow.result.seeSupportOptions')}
          </button>
        </section>
      )}

      <div className="mt-7">
        {!busy && (main || others.length > 0) && <p className="text-[15px] text-muted-foreground">{say('Or try')}</p>}
        <div className="[&>*:not(:last-child)]:border-b [&>*]:border-foreground/10">
          {!busy && others.map((s) => <Row key={s.id} title={s.title} minutes={minutes(s)} onClick={() => pick(s)} />)}
          {askHow && feedback && (sameWorse || pending.length === 0) && (
            <Row
              title={busy ? t(loadingOthers ? 'checkInFlow.result.findingDifferent' : 'checkInFlow.result.shapingNextSteps') : say('Show me something else')}
              onClick={sameWorse ? onOtherSteps : onMoreSteps}
              disabled={busy}
            />
          )}
          {main?.tool !== 'thera' && <Row title={t('checkInFlow.result.talkToTheraAboutThis')} onClick={onTalkToThera} />}
          {sessionRow}
        </div>
      </div>

      {/* Not while someone has just said that nothing is helping. */}
      {!busy && !notShifting && <CheckInReminder quiet className="mt-7" />}

      {main || busy ? (
        <button type="button" onClick={onDone} className="mx-auto mt-4 flex min-h-11 items-center px-4 text-[16px] font-semibold text-forest underline-offset-4 hover:underline dark:text-foreground">
          {say('Finish')}
        </button>
      ) : (
        <button type="button" onClick={onDone} className={`${PRIMARY} mt-7`}>{say('Finish')}</button>
      )}
    </div>
  );
}
