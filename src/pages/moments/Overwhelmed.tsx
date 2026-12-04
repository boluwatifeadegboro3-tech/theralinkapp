import { BrandLoader } from '@/components/BrandLoader';
import { useMomentState, useMomentNavigate } from '@/hooks/useMomentState';
import { MomentHowTo } from '@/components/moments/MomentHowTo';
import { MomentStepCounter } from '@/components/moments/MomentStepCounter';
import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Plus, ArrowLeft } from 'lucide-react';
import { AnimatePresence } from 'framer-motion';
import { SoftTransition } from '@/components/transitions/SoftTransition';
import { MomentChrome } from '@/components/moments/MomentChrome';
import { MomentReflection } from '@/components/moments/MomentReflection';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { usePageMeta } from '@/hooks/usePageMeta';
import { BreathingVisual } from '@/components/BreathingVisual';
import { toast } from '@/hooks/use-toast';
import { holdClockWhileHidden } from '@/lib/momentPractice';
import { noteGuestWritingNotSaved } from '@/hooks/useMomentWritingSave';

type Step = 'settle' | 'offload' | 'thinking' | 'plan' | 'parked';

const SAGE = 'hsl(var(--sage))';
const INK = 'hsl(var(--forest))';
const BREATH_SECONDS = 40;

export default function Overwhelmed() {
  const { t, i18n } = useTranslation('moments');
  usePageMeta({
    title: t('overwhelmed.pageMeta.title').replace(/\.\s*Theralink$/, ''),
    description:
      'Slow your breath, write down everything that is piling up, and let Theralink help you pick one small thing to start with.',
  });
  const navigate = useMomentNavigate();
  const { user } = useAuth();
  const [searchParams] = useSearchParams();

  const [step, setStep] = useMomentState<Step>('step', 'settle');
  const [items, setItems] = useMomentState<string[]>('items', ['']);
  const [plan, setPlan] = useMomentState<{ pick: string; step: string; why: string } | null>('plan', null);
  const [secondsLeft, setSecondsLeft] = useState(BREATH_SECONDS);
  const [phase, setPhase] = useState<'in' | 'hold' | 'out'>('in');
  // Real value is always set by the effect below before it's read; this
  // placeholder only satisfies the ref's type.
  const startedAt = useRef<number>(0);
  const savingRef = useRef(false);

  useEffect(() => {
    if (searchParams.get('reflect') === '1') setStep('parked');
  }, [searchParams]);

  // Paced breathing runs immediately. No input, no decisions.
  useEffect(() => {
    if (step !== 'settle') return;
    startedAt.current = Date.now();
    const tick = window.setInterval(() => {
      const elapsed = Math.floor((Date.now() - startedAt.current) / 1000);
      const remaining = Math.max(0, BREATH_SECONDS - elapsed);
      setSecondsLeft(remaining);
      const inCycle = elapsed % 10;
      setPhase(inCycle < 4 ? 'in' : 'out');
      if (remaining === 0) setStep('offload');
    }, 250);
    const release = holdClockWhileHidden(startedAt, () => Date.now());
    return () => { window.clearInterval(tick); release(); };
  }, [step]);

  const update = (i: number, v: string) => {
    const next = [...items];
    next[i] = v;
    setItems(next);
  };
  const add = () => setItems([...items, '']);

  const persist = async (kind: string, text: string) => {
    if (!text.trim()) return true;
    if (!user?.id) { noteGuestWritingNotSaved(t('newMoments.notSavedGuest', "Carry on. Your words aren't saved because you're not signed in.")); return true; }
    try {
      const result = await supabase.from('captured_moments').insert({
        user_id: user.id,
        kind,
        text: text.trim(),
        source: 'moment_overwhelmed',
      });
      if (result.error) throw result.error;
    } catch {
      toast({ title: t('newMoments.saveFailed'), variant: 'destructive' });
      return false;
    }
    if (kind === 'overwhelm_list') void import('@/lib/memory').then(({ rememberFromText }) => rememberFromText({ text: text.trim(), source_type: 'tool_entry' })).catch(() => {});
    return true;
  };

  const decideForMe = async () => {
    if (savingRef.current) return;
    savingRef.current = true;
    const filtered = items.map((s) => s.trim()).filter(Boolean);
    setStep('thinking');
    if (filtered.length && !(await persist('overwhelm_list', filtered.join('\n')))) {
      savingRef.current = false;
      setStep('offload');
      return;
    }

    let result = {
      pick: filtered[0] ?? '',
      step: filtered[0]
        ? t('overwhelmed.fallback.stepWithPick', { pick: filtered[0] })
        : t('overwhelmed.fallback.stepDefault'),
      why: t('overwhelmed.fallback.why'),
    };
    try {
      const controller = new AbortController();
      // Margin above the edge function's own 9s watchdog — this is strictly
      // a backstop for a hang before the request even reaches the function
      // (network/proxy-level), which the server watchdog can't cover.
      const watchdog = setTimeout(() => controller.abort(), 11000);
      try {
        const { data } = await supabase.functions.invoke('overwhelm-next-step', {
          body: { items: filtered, language: i18n.language },
          signal: controller.signal,
        });
        if (data && typeof (data as any).step === 'string' && (data as any).step.trim()) {
          result = data as any;
        }
      } finally {
        clearTimeout(watchdog);
      }
    } catch {
      // deterministic fallback above already stands
    }
    setPlan(result);
    void persist('overwhelm_next_step', result.step);
    setStep('plan');
    savingRef.current = false;
  };

  // A reload/revisit while a request was stuck in flight would otherwise
  // leave this restored straight into a frozen 'thinking' spinner with no
  // way out (step is persisted before the call starts). Retry instead —
  // items is restored from the same persisted state, and the watchdogs
  // above now guarantee this resolves within ~11s even in the worst case.
  useEffect(() => {
    if (step === 'thinking') void decideForMe();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <MomentChrome background="linear-gradient(180deg, hsl(var(--cream)) 0%, hsl(var(--cream-deep)) 100%)">
      <div className="pt-4 pb-2">
        {step === 'plan' && (
          <button
            type="button"
            onClick={() => setStep('offload')}
            className="inline-flex items-center gap-1.5 text-[13px] mb-3 opacity-75 hover:opacity-100"
            style={{ color: SAGE }}
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            {t('overwhelmed.backToList')}
          </button>
        )}
        <h1
          className="text-[30px] font-medium leading-[1.1] tracking-tight"
          style={{ fontFamily: "var(--font-display)", color: INK }}
        >
          {step === 'settle' && <>{t('overwhelmed.settleHeading')}</>}
          {(step === 'offload' || step === 'thinking') && (
            <>
              {t('overwhelmed.offloadHeadingPlain')} <em style={{ color: SAGE }}>{t('overwhelmed.offloadHeadingEmphasis')}</em> {t('overwhelmed.offloadHeadingTail')}
            </>
          )}
          {step === 'plan' && <>{t('overwhelmed.planHeading')}</>}
          {step === 'parked' && <>{t('overwhelmed.parkedHeading')}</>}
        </h1>
        {step === 'settle' && (
          <>
            <p className="text-[14px] mt-2" style={{ color: 'hsl(var(--ink-soft))' }}>
              {t('overwhelmed.settleSubtitle')}
            </p>
            <MomentHowTo>{t('overwhelmed.howItWorks')}</MomentHowTo>
          </>
        )}
        {step === 'offload' && (
          <p className="text-[14px] mt-2" style={{ color: 'hsl(var(--ink-soft))' }}>
            {t('overwhelmed.offloadSubtitle')}
          </p>
        )}
        {step !== 'parked' && (
          <MomentStepCounter
            step={step === 'settle' ? 1 : step === 'plan' ? 3 : 2}
            total={3}
            color="hsl(var(--ink-soft))"
            trackColor="hsl(var(--sage) / 0.15)"
            fillColor="hsl(var(--sage))"
          />
        )}
      </div>

      <AnimatePresence mode="wait">
      {step === 'settle' && (
        <SoftTransition key="settle" intent="crisis" className="flex-1 flex flex-col items-center justify-center">
          <BreathingVisual
            phase={phase === 'in' ? 'inhale' : phase === 'hold' ? 'hold' : 'exhale'}
            inhaleSeconds={4}
            exhaleSeconds={6}
            restSize={120}
            activeSize={200}
          />
          <p className="mt-8 text-[15px]" style={{ color: INK }}>
            {phase === 'in' ? t('overwhelmed.breatheInLabel') : phase === 'hold' ? t('overwhelmed.hold') : t('overwhelmed.breatheOutLabel')}
          </p>
          <p className="mt-1 text-[12px]" style={{ color: 'hsl(var(--ink-soft))' }}>
            {secondsLeft}s
          </p>
          <button
            type="button"
            onClick={() => setStep('offload')}
            className="mt-8 text-[13px] underline-offset-4 hover:underline"
            style={{ color: 'hsl(var(--ink-soft))' }}
          >
            {t('overwhelmed.skipAhead')}
          </button>
        </SoftTransition>
      )}

      {step === 'offload' && (
        <SoftTransition key="offload" intent="crisis">
          <div className="space-y-2 mt-4">
            {items.map((v, i) => (
              <div
                key={i}
                className="flex items-center gap-3 px-4 py-3 rounded-2xl bg-card"
                style={{ border: '1px solid hsl(var(--sage) / 0.18)' }}
              >
                <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ background: SAGE }} />
                <input
                  value={v}
                  onChange={(e) => update(i, e.target.value)}
                  placeholder={t('overwhelmed.placeholder')}
                  className="min-w-0 flex-1 bg-transparent outline-none text-[14px] placeholder:opacity-40"
                  style={{ color: 'hsl(var(--ink))' }}
                />
              </div>
            ))}
            <button
              type="button"
              onClick={add}
              className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-2xl text-[13px]"
              style={{
                border: '1px dashed hsl(var(--sage) / 0.4)',
                color: SAGE,
                background: 'transparent',
              }}
            >
              <Plus className="w-3.5 h-3.5" />
              {t('overwhelmed.addAnother')}
            </button>
          </div>

          <div className="mt-8 flex flex-col items-center gap-3">
            <button
              type="button"
              onClick={decideForMe}
              className="w-full px-5 py-3.5 rounded-full text-[14px] font-medium transition-opacity hover:opacity-90"
              style={{ background: INK, color: 'hsl(var(--cream))' }}
            >
              {t('overwhelmed.tellMeWhereToStart')}
            </button>
            <button
              type="button"
              onClick={async () => {
                const filtered = items.map((s) => s.trim()).filter(Boolean);
                if (filtered.length && !(await persist('overwhelm_list', filtered.join('\n')))) return;
                setStep('parked');
              }}
              className="text-[13px] underline-offset-4 hover:underline"
              style={{ color: 'hsl(var(--ink-soft))' }}
            >
              {t('overwhelmed.orLeaveItDone')}
            </button>
          </div>
        </SoftTransition>
      )}

      {step === 'thinking' && (
        <SoftTransition key="thinking" intent="crisis" className="flex-1 flex flex-col items-center justify-center gap-3">
          <BrandLoader className="w-5 h-5 animate-spin" style={{ color: SAGE }} />
          <p className="text-[13px]" style={{ color: 'hsl(var(--ink-soft))' }}>
            {t('overwhelmed.thinkingLabel')}
          </p>
        </SoftTransition>
      )}

      {step === 'plan' && plan && (
        <SoftTransition key="plan" intent="crisis">
          {plan.pick && (
            <div
              className="mt-4 px-4 py-3 rounded-2xl bg-card"
              style={{ border: '1px solid hsl(var(--sage) / 0.22)' }}
            >
              <p className="text-[11px] uppercase tracking-wider mb-1" style={{ color: SAGE }}>
                {t('overwhelmed.theOneToHold')}
              </p>
              <p className="text-[15px]" style={{ color: 'hsl(var(--ink))' }}>{plan.pick}</p>
            </div>
          )}

          <div
            className="mt-3 px-4 py-4 rounded-2xl"
            style={{ background: 'hsl(var(--sage) / 0.10)', border: '1px solid hsl(var(--sage) / 0.22)' }}
          >
            <p className="text-[11px] uppercase tracking-wider mb-1.5" style={{ color: SAGE }}>
              {t('overwhelmed.yourNextStep')}
            </p>
            <p className="text-[15px] leading-snug" style={{ color: INK }}>{plan.step}</p>
            {plan.why && (
              <p className="text-[13px] mt-2" style={{ color: 'hsl(var(--ink-soft))' }}>{plan.why}</p>
            )}
          </div>

          <div className="mt-7 flex flex-col items-center gap-3">
            <button
              type="button"
              onClick={() => setStep('parked')}
              className="w-full px-5 py-3.5 rounded-full text-[14px] font-medium transition-opacity hover:opacity-90"
              style={{ background: INK, color: 'hsl(var(--cream))' }}
            >
              {t('overwhelmed.okayStartThere')}
            </button>
            <button
              type="button"
              onClick={() => {
                void persist('overwhelm_write_link', plan.pick);
                const returnTo = encodeURIComponent('/moments/overwhelmed?reflect=1');
                navigate(`/journal/new?prompt=${encodeURIComponent(plan.pick || plan.step)}&returnTo=${returnTo}`);
              }}
              className="text-[13px] underline-offset-4 hover:underline"
              style={{ color: 'hsl(var(--ink-soft))' }}
            >
              {t('overwhelmed.somethingElseWrite')}
              {!user && <span className="block text-[12px]">{t('newMoments.journalNeedsAccount', 'Your journal is kept in your account, so you will be asked to sign in first.')}</span>}
            </button>
          </div>
        </SoftTransition>
      )}

      {step === 'parked' && (
        <SoftTransition key="parked" intent="crisis" className="flex-1 flex flex-col items-center justify-center text-center">
          <p className="text-[13px]" style={{ color: 'hsl(var(--ink-soft))' }}>
            {t('overwhelmed.parkedBody')}
          </p>
          <MomentReflection momentId="overwhelmed" engaged={secondsLeft < BREATH_SECONDS || items.some((s) => !!s.trim())} theraRef={items.map((s) => s.trim()).filter(Boolean).join('\n')} />
        </SoftTransition>
      )}
      </AnimatePresence>
    </MomentChrome>
  );
}
