import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { AnimatePresence, motion } from 'framer-motion';
import { CARD_BORDER, FOREST, INK, INK_SOFT, WHITE } from '../constants';
import { ContinueButton, TextWithVoice } from './shared';

export interface Turn {
  question: string;
  answer: string;
}

/**
 * The check-in as a conversation: what's been said so far, then Thera's
 * current question with a few tappable short answers and a free-text box.
 */
export function Conversation({
  turns, question, suggestions, thinking, value, onChange, onVoiceFilled, onSend, onFinish,
}: {
  turns: Turn[];
  question: string;
  suggestions: string[];
  thinking: boolean;
  value: string;
  onChange: (s: string) => void;
  onVoiceFilled: (s: string) => void;
  onSend: (answer?: string) => void;
  onFinish: () => void;
}) {
  const { t } = useTranslation('dashboard');
  const endRef = useRef<HTMLDivElement | null>(null);
  const boxRef = useRef<HTMLDivElement | null>(null);
  const isFirstRunRef = useRef(true);

  /** With nothing written yet, take them to the box instead of doing nothing. */
  const send = () => {
    if (value.trim()) onSend();
    else boxRef.current?.querySelector('textarea')?.focus();
  };

  useEffect(() => {
    // Skip the very first run (screen just mounted) — smooth-scrolling the
    // whole document while the entry animation is still playing is what
    // reads as the screen "vibrating" on entry. Only scroll for turns that
    // happen after the user is already settled on the screen.
    if (isFirstRunRef.current) {
      isFirstRunRef.current = false;
      return;
    }
    const el = endRef.current;
    if (el && typeof el.scrollIntoView === 'function') {
      el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, [turns.length, question, thinking]);

  return (
    <div className="space-y-6">
      {turns.length > 0 && (
        <div className="space-y-4">
          {turns.map((turn, i) => (
            <div key={`${i}-${turn.question}`} className="space-y-1">
              <p className="text-[14px]" style={{ color: INK_SOFT, fontFamily: "var(--font-sans)" }}>
                {turn.question}
              </p>
              <div
                className="rounded-2xl px-4 py-3 text-[16px]"
                style={{ background: WHITE, color: INK, border: `1px solid ${CARD_BORDER}`, fontFamily: "var(--font-sans)" }}
              >
                {turn.answer}
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="pt-2">
        {/* A long question steps down a size so it never pushes the box off a phone screen. */}
        <h1
          className={`font-display leading-[1.2] tracking-tight text-foreground ${question.length > 90 ? 'text-[25px]' : 'text-[30px]'}`}
          aria-live="polite"
        >
          {/* Every turn of every check-in swaps this text - without a
              crossfade it was the single most-repeated raw instant
              replacement in the whole flow. */}
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={thinking ? 'thinking' : question}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18, ease: 'easeOut' }}
              className="inline-block"
            >
              {thinking ? t('checkInFlow.conversation.thinking', 'One moment…') : question}
            </motion.span>
          </AnimatePresence>
        </h1>
      </div>

      {!thinking && suggestions.length > 0 && (
        <div className="flex flex-wrap gap-2.5">
          {suggestions.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => onSend(s)}
              className="min-h-12 rounded-full border border-foreground/15 bg-card px-[18px] py-2.5 text-start text-[16px] font-medium leading-snug text-foreground tap-press hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {s}
            </button>
          ))}
        </div>
      )}

      <div ref={boxRef}>
      <TextWithVoice
        value={value}
        onChange={onChange}
        onVoiceFilled={onVoiceFilled}
        placeholder={t('checkInFlow.conversation.placeholder', 'Say as much or as little as you like…')}
        rows={6}
        onSubmit={send}
      />
      </div>

      <div className="flex justify-center">
        <ContinueButton onClick={send} className="mt-0" />
      </div>

      {turns.length >= 2 && (
        <div className="text-center">
          <button
            type="button"
            onClick={onFinish}
            className="min-h-11 text-[15px] underline-offset-4 hover:underline"
            style={{ color: INK_SOFT, fontFamily: "var(--font-sans)" }}
          >
            {t('checkInFlow.conversation.finish', "That's everything for now")}
          </button>
        </div>
      )}

      <div ref={endRef} />
    </div>
  );
}

export const FOREST_ACCENT = FOREST;
