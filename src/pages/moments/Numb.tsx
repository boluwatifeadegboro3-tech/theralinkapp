import { useMomentState, useMomentNavigate } from '@/hooks/useMomentState';
import { MomentHowTo } from '@/components/moments/MomentHowTo';
import { useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Eye, Hand, Music } from 'lucide-react';
import { AnimatePresence } from 'framer-motion';
import { SoftTransition } from '@/components/transitions/SoftTransition';
import { Progress } from '@/components/ui/progress';
import { MomentChrome } from '@/components/moments/MomentChrome';
import { MomentReflection } from '@/components/moments/MomentReflection';
import { usePageMeta } from '@/hooks/usePageMeta';
import { useAuth } from '@/lib/auth';
import { saveToolEntry } from '@/lib/toolEntry';

const INK = '#2f2b26';
const SOFT = 'rgba(47,43,38,0.6)';

/** 02 · I feel numb — muted warm grey. Staying with it, not breaking through it. */
export default function Numb() {
  usePageMeta({
    title: 'Feeling numb',
    description:
      'A gentle Moment for feeling numb: notice one thing you can see and one thing you can touch, and stay with what is here without forcing more.',
  });
  const { t } = useTranslation('moments');
  useMomentNavigate();
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const [seen, setSeen] = useMomentState<number[]>('seen', []);
  const [note, setNote] = useMomentState('note', '');
  const [done, setDone] = useMomentState('done', false);

  // Previously discarded the instant the person left this screen — never
  // saved, never visible again, same gap already fixed for Overthinking's
  // own "write it down" step.
  const persistNote = async (text: string) => {
    const trimmed = text.trim();
    if (!user?.id || !trimmed) return;
    try {
      await saveToolEntry({
        userId: user.id,
        toolType: 'numb_write',
        entryData: { thought: trimmed },
      });
    } catch { /* best-effort */ }
    import('@/lib/memory').then(({ rememberFromText }) => rememberFromText({ text: trimmed, source_type: 'tool_entry' }));
  };

  useEffect(() => {
    if (searchParams.get('reflect') === '1') setDone(true);
  }, [searchParams]);

  const PROMPTS = [
    { icon: Eye, label: t('numb.promptSee'), body: t('numb.promptSeeBody') },
    { icon: Hand, label: t('numb.promptTouch'), body: t('numb.promptTouchBody') },
    { icon: Music, label: t('numb.promptHear'), body: t('numb.promptHearBody') },
  ];

  const toggle = (i: number) =>
    setSeen((prev) => (prev.includes(i) ? prev.filter((x) => x !== i) : [...prev, i]));

  return (
    <MomentChrome
      background="linear-gradient(180deg, #d9d5cd 0%, #cfcac1 60%, #d4d0c8 100%)"
      labelColor="rgba(47,43,38,0.4)"
    >
      <AnimatePresence mode="wait">
      {!done ? (
        <SoftTransition key="active" intent="crisis" className="pt-4">
          <h1
            className="text-[26px] leading-tight"
            style={{ fontFamily: "var(--font-display)", color: INK }}
          >
            {t('numb.headingPlain')} <em>{t('numb.headingEmphasis')}</em>
          </h1>
          <p className="text-[13.5px] mt-2" style={{ color: SOFT }}>
            {t('numb.subtitle')}
          </p>

          <p
            className="text-[14px] italic mt-6 mb-3"
            style={{ fontFamily: "var(--font-display)", color: 'rgba(47,43,38,0.78)' }}
          >
            “{t('numb.quote')}”
          </p>
          <MomentHowTo>{t('numb.howItWorks')}</MomentHowTo>

          <p className="text-[11px] uppercase mb-1.5" style={{ color: SOFT, letterSpacing: '2px' }}>
            {t('numb.stepOf', { n: Math.min(seen.length, PROMPTS.length) + 1, total: PROMPTS.length + 1, defaultValue: 'Step {{n}} of {{total}}' })}
          </p>
          <Progress
            value={((Math.min(seen.length, PROMPTS.length) + 1) / (PROMPTS.length + 1)) * 100}
            className="h-1 mb-3 bg-[rgba(47,43,38,0.1)]"
            aria-label={t('numb.stepOf', { n: Math.min(seen.length, PROMPTS.length) + 1, total: PROMPTS.length + 1, defaultValue: 'Step {{n}} of {{total}}' })}
          />
          <AnimatePresence mode="wait">
          {seen.length < PROMPTS.length && (() => {
            const p = PROMPTS[seen.length];
            const Icon = p.icon;
            return (
              <SoftTransition key={`prompt-${seen.length}`} intent="crisis">
                <div className="flex items-start gap-3 rounded-2xl px-4 py-3.5" style={{ background: 'rgba(255,255,255,0.35)', border: '1px solid rgba(47,43,38,0.12)', color: INK }}>
                  <Icon className="h-4 w-4 mt-0.5 shrink-0" strokeWidth={1.5} />
                  <span>
                    <span className="block text-[14px]">{p.label}</span>
                    <span className="block text-[12.5px]" style={{ color: SOFT }}>{p.body}</span>
                  </span>
                </div>
                <div className="flex flex-col items-center gap-3 mt-5">
                  <button type="button" onClick={() => toggle(seen.length)} className="w-full max-w-xs px-5 py-3 rounded-full text-[13.5px]" style={{ background: 'rgba(47,43,38,0.08)', border: '1px solid rgba(47,43,38,0.18)', color: INK }}>
                    {t('numb.doneNext', 'Done, next')}
                  </button>
                  <button type="button" onClick={() => toggle(seen.length)} className="text-[12.5px] underline-offset-4 hover:underline" style={{ color: SOFT }}>
                    {t('numb.skipStep', 'Skip this step')}
                  </button>
                </div>
              </SoftTransition>
            );
          })()}

          {seen.length >= PROMPTS.length && (
          <SoftTransition key="note" intent="crisis">
          <div className="mt-7">
            <label className="text-[13px]" style={{ color: INK }}>
              {t('numb.noteLabel')}
            </label>
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              rows={3}
              placeholder={t('numb.notePlaceholder')}
              className="mt-2 w-full rounded-2xl p-3.5 text-[14px] bg-transparent outline-none resize-none"
              style={{ border: '1px solid rgba(47,43,38,0.16)', color: INK }}
            />
          </div>

          <div className="flex flex-col items-center gap-3 mt-6">
            <button
              type="button"
              onClick={() => { void persistNote(note); setDone(true); }}
              className="w-full max-w-xs px-5 py-3 rounded-full text-[13.5px]"
              style={{ background: 'rgba(47,43,38,0.08)', border: '1px solid rgba(47,43,38,0.18)', color: INK }}
            >
              {t('numb.thatsEnough')}
            </button>
          </div>
          </SoftTransition>
          )}
          </AnimatePresence>
        </SoftTransition>
      ) : (
        <SoftTransition key="done" intent="crisis" className="flex-1 flex flex-col items-center justify-center pt-8 text-center">
          <p className="text-[22px] italic" style={{ fontFamily: "var(--font-display)", color: INK }}>
            {t('numb.done')}
          </p>
          <MomentReflection
            settleFirst
            momentId="numb"
            theraRef={note}
            pillBg="rgba(255,255,255,0.5)"
            pillBorder="rgba(47,43,38,0.14)"
            pillText={INK}
            accentColor="hsl(var(--forest))"
          />
        </SoftTransition>
      )}
      </AnimatePresence>
    </MomentChrome>
  );
}
