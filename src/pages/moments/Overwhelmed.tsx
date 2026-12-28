import { BrandLoader } from '@/components/BrandLoader';
import { useMomentState, useMomentNavigate } from '@/hooks/useMomentState';
import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Plus, ArrowLeft, MessageCircle } from 'lucide-react';
import { theraFromMoment } from '@/lib/momentContinuity';
import { AnimatePresence } from 'framer-motion';
import { SoftTransition } from '@/components/transitions/SoftTransition';
import { MomentChrome } from '@/components/moments/MomentChrome';
import type { GuestAnswer } from '@/components/moments/GuestMomentEnd';
import { MomentReflection } from '@/components/moments/MomentReflection';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { usePageMeta } from '@/hooks/usePageMeta';
import { toast } from '@/hooks/use-toast';
import { noteGuestWritingNotSaved } from '@/hooks/useMomentWritingSave';
import { noticeWriting } from '@/lib/crisisWatch';
import { saveToolEntry } from '@/lib/toolEntry';

type Step = 'offload' | 'thinking' | 'plan' | 'parked';

const SAGE = 'hsl(var(--sage))';
const INK = 'hsl(var(--forest))';

export default function Overwhelmed() {
  const { t, i18n } = useTranslation('moments');
  usePageMeta({
    title: t('overwhelmed.pageMeta.title').replace(/\.\s*Theralink$/, ''),
    description:
      'Name the loudest thing, write down everything else that is piling up, and let Theralink help you pick one small thing to start with.',
  });
  const navigate = useMomentNavigate();
  const { user } = useAuth();
  const [guestEnded, setGuestEnded] = useState<GuestAnswer | null>(null);
  const [searchParams] = useSearchParams();

  const [step, setStep] = useMomentState<Step>('step', 'offload');
  const [items, setItems] = useMomentState<string[]>('items', ['']);
  const [plan, setPlan] = useMomentState<{ pick: string; step: string; why: string } | null>('plan', null);
  const savingRef = useRef(false);
  const savedRef = useRef<{ id: string | null; entry: Record<string, string> } | null>(null);

  useEffect(() => {
    if (searchParams.get('reflect') === '1') setStep('parked');
  }, [searchParams]);

  const update = (i: number, v: string) => {
    const next = [...items];
    next[i] = v;
    setItems(next);
  };
  const add = () => setItems([...items, '']);

  /**
   * Keeps the list the same way every other Moment does. A failed save says so
   * but never holds anyone back: the words stay on this screen, and someone who
   * is overwhelmed still gets their one small step.
   */
  const saveList = async (list: string[]) => {
    if (!list.length) return;
    if (!user?.id) { noteGuestWritingNotSaved(t('newMoments.notSavedGuest', "Carry on. Your words aren't saved because you're not signed in.")); return; }
    const entry = { loudest: list[0], ...(list.length > 1 ? { also_on_my_mind: list.slice(1).join('\n') } : {}) };
    if (JSON.stringify(entry) === JSON.stringify(savedRef.current?.entry)) return;
    try {
      const { data, error } = await saveToolEntry({ userId: user.id, toolType: 'moment_overwhelmed', entryData: entry });
      if (error) throw error;
      savedRef.current = { id: data?.[0]?.id ?? null, entry };
      void import('@/lib/memory').then(({ rememberFromText }) => rememberFromText({ text: list.join('\n'), source_type: 'tool_entry' })).catch(() => {});
    } catch {
      noticeWriting(list);
      toast({ title: t('overwhelmed.notSaved', "We couldn't save this, but you can carry on."), variant: 'destructive' });
    }
  };

  /** Adds what they were given to start with to the same saved entry. */
  const saveStep = async (next: { pick: string; step: string }) => {
    const saved = savedRef.current;
    if (!user?.id || !saved?.id) return;
    await supabase.from('user_tool_entries')
      .update({ entry_data: { ...saved.entry, start_with: next.pick, next_step: next.step } })
      .eq('id', saved.id).eq('user_id', user.id)
      .then(() => undefined, () => undefined);
  };

  const decideForMe = async (chosen?: string) => {
    if (savingRef.current) return;
    savingRef.current = true;
    const all = items.map((s) => s.trim()).filter(Boolean);
    // Choosing one of their own items asks for a first step for that item only.
    const filtered = chosen ? [chosen] : all;
    setStep('thinking');
    if (!chosen) await saveList(all);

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
          result = chosen ? { ...(data as any), pick: chosen } : data as any;
        }
      } finally {
        clearTimeout(watchdog);
      }
    } catch {
      // deterministic fallback above already stands
    }
    setPlan(result);
    void saveStep(result);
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

  const talkToThera = (where: string) => {
    const soFar = items.map((x) => x.trim()).filter(Boolean).join(' · ');
    navigate(theraFromMoment('overwhelmed', t('overwhelmed.resumeTitle', "I'm overwhelmed"), where, plan?.pick ? `${soFar} · Start with: ${plan.pick}` : soFar));
  };
  const theraLink = (where: string) => (
    <p className="mt-4 text-center text-[13px] text-muted-foreground">
      {t('newMoments.ratherTalk', 'Rather talk it through?')}{' '}
      <button type="button" onClick={() => talkToThera(where)} className="inline-flex items-center gap-1 rounded font-semibold text-forest underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest">
        <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
        {t('newMoments.talkToThera', 'Talk to Thera')}
      </button>
    </p>
  );

  return (
    <MomentChrome
      strongCrisisLink={guestEnded === 'worse'}
      hero={guestEnded ? undefined : {
        title: step === 'plan' ? t('overwhelmed.planHeading')
          : step === 'parked' ? t('overwhelmed.parkedHeading')
          : <>{t('overwhelmed.offloadHeadingPlain')} <em>{t('overwhelmed.offloadHeadingEmphasis')}</em>{t('overwhelmed.offloadHeadingTail')}</>,
        kicker: t('overwhelmed.kickerTwo', "I'm overwhelmed · 2 short steps"),
        step: step === 'plan' || step === 'parked' ? 2 : 1,
        total: 2,
      }}
    >
      <div className="pb-2">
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
        {step === 'offload' && (
          <p className="text-center text-[15px] text-muted-foreground">
            {t('overwhelmed.offloadSubtitle')}
          </p>
        )}
      </div>

      <AnimatePresence mode="wait">
      {step === 'offload' && (
        <SoftTransition key="offload" intent="crisis">
          <div className="space-y-2 mt-4">
            {items.map((v, i) => (
              <div key={i}>
                <label htmlFor={`overwhelm-item-${i}`} className="mb-1.5 mt-2 block text-left text-[12px] font-semibold text-muted-foreground">
                  {i === 0 ? t('overwhelmed.loudestLabel', 'The loudest thing') : t('overwhelmed.alsoLabel', 'Also on my mind')}
                </label>
                <input
                  id={`overwhelm-item-${i}`}
                  value={v}
                  onChange={(e) => update(i, e.target.value)}
                  placeholder={i === 0 ? t('overwhelmed.loudestPlaceholder', 'What needs you most?') : t('overwhelmed.alsoPlaceholder', 'Something else…')}
                  className="w-full rounded-2xl border-[1.5px] border-border bg-card px-4 py-3 text-left text-[15px] text-foreground outline-none placeholder:text-muted-foreground/70 focus-visible:border-forest focus-visible:ring-2 focus-visible:ring-forest/30"
                />
              </div>
            ))}
            <button
              type="button"
              onClick={add}
              className="mt-3 flex w-full items-center justify-center gap-2 rounded-2xl border-[1.5px] border-dashed border-border px-4 py-3 text-[14px] font-semibold text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              {t('overwhelmed.addAnother')}
            </button>
          </div>

          <div className="mt-8 flex flex-col items-center gap-3">
            <button
              type="button"
              onClick={() => void decideForMe()}
              className="w-full px-5 py-3.5 rounded-full text-[14px] font-medium transition-opacity hover:opacity-90"
              style={{ background: INK, color: 'hsl(var(--cream))' }}
            >
              {t('overwhelmed.tellMeWhereToStart')}
            </button>
            <button
              type="button"
              onClick={async () => {
                const filtered = items.map((s) => s.trim()).filter(Boolean);
                await saveList(filtered);
                setStep('parked');
              }}
              className="text-[13px] underline-offset-4 hover:underline"
              style={{ color: 'hsl(var(--ink-soft))' }}
            >
              {t('overwhelmed.orLeaveItDone')}
            </button>
          </div>
          {theraLink(t('overwhelmed.offloadStepName', 'What is loudest right now?'))}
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
          <div className="mt-2 rounded-3xl border border-card-border bg-card px-5 py-6 text-center shadow-sm">
            {plan.pick && (
              <>
                <p className="text-[12px] font-bold uppercase tracking-[0.12em] text-muted-foreground">{t('overwhelmed.theOneToHold')}</p>
                <h2 className="mt-1.5 font-display text-[24px] leading-tight text-foreground">{plan.pick}</h2>
              </>
            )}
            <div className="mt-4 rounded-2xl bg-forest/[0.07] px-4 py-3.5 text-left">
              <p className="text-[12px] font-semibold text-muted-foreground">{t('overwhelmed.yourNextStep')}</p>
              <p className="mt-1 text-[15px] leading-snug text-forest">{plan.step}</p>
              {plan.why && <p className="mt-2 text-[13px] text-muted-foreground">{plan.why}</p>}
            </div>
            <p className="mt-3 text-left text-[13px] text-muted-foreground">{t('overwhelmed.restLine', 'Everything else can wait. Rest counts too.')}</p>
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
            {(() => {
              const others = items.map((x) => x.trim()).filter(Boolean);
              if (others.length < 2) return null;
              return (
                <div className="mt-2 w-full text-center">
                  <p className="text-[13px] font-semibold text-foreground">{t('overwhelmed.ratherAnother', 'Rather start with another?')}</p>
                  <div className="mt-2 flex flex-wrap justify-center gap-2">
                    {others.map((item) => {
                      const on = item === plan.pick;
                      return (
                        <button
                          key={item}
                          type="button"
                          aria-pressed={on}
                          onClick={() => { if (!on) void decideForMe(item); }}
                          className={`rounded-full border-[1.5px] px-4 py-2 text-[14px] font-semibold text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest ${on ? 'border-forest bg-forest/[0.06]' : 'border-border bg-card'}`}
                        >
                          {item}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })()}
            <button
              type="button"
              onClick={() => {
                const returnTo = encodeURIComponent('/moments/overwhelmed?reflect=1');
                navigate(`/journal/new?prompt=${encodeURIComponent(plan.pick || plan.step)}&returnTo=${returnTo}`);
              }}
              className="text-[13px] underline-offset-4 hover:underline text-muted-foreground"
            >
              {t('overwhelmed.writeItOut', 'Write it out instead')}
              {!user && <span className="block text-[12px]">{t('newMoments.journalNeedsAccount', 'Your journal is kept in your account, so you will be asked to sign in first.')}</span>}
            </button>
          </div>
          {theraLink(t('overwhelmed.planHeading'))}
        </SoftTransition>
      )}

      {step === 'parked' && (
        <SoftTransition key="parked" intent="crisis" className="flex-1 flex flex-col items-center justify-center text-center">
          {!guestEnded && <p className="text-[13px]" style={{ color: 'hsl(var(--ink-soft))' }}>
            {t('overwhelmed.parkedBody')}
          </p>}
          <MomentReflection momentId="overwhelmed" onGuestEnd={(answer) => { setGuestEnded(answer); window.scrollTo(0, 0); }} engaged={items.some((s) => !!s.trim())} theraRef={items.map((s) => s.trim()).filter(Boolean).join('\n')} />
        </SoftTransition>
      )}
      </AnimatePresence>
    </MomentChrome>
  );
}
