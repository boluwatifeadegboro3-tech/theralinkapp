import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { AnimatePresence, motion } from 'framer-motion';
import { CARD_BORDER, FOREST, FOREST_DEEP, INK, INK_SOFT, SAGE_PALE, WHITE } from '../constants';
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
  const isFirstRunRef = useRef(true);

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
              <p className="text-[12.5px]" style={{ color: INK_SOFT, fontFamily: "'Outfit', sans-serif" }}>
                {turn.question}
              </p>
              <div
                className="rounded-2xl px-4 py-3 text-[14px]"
                style={{ background: WHITE, color: INK, border: `1px solid ${CARD_BORDER}`, fontFamily: "'Outfit', sans-serif" }}
              >
                {turn.answer}
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="text-center pt-2">
        <h1
          className="italic px-2 min-h-[60px] flex items-center justify-center"
          style={{ fontFamily: "'Cormorant Garamond', serif", color: FOREST_DEEP, fontSize: 22, lineHeight: 1.35 }}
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
        <div className="flex flex-wrap justify-center gap-2">
          {suggestions.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => onSend(s)}
              className="rounded-full px-4 py-2 text-[13px] tap-press"
              style={{ background: SAGE_PALE, color: FOREST_DEEP, fontFamily: "'Outfit', sans-serif" }}
            >
              {s}
            </button>
          ))}
        </div>
      )}

      <TextWithVoice
        value={value}
        onChange={onChange}
        onVoiceFilled={onVoiceFilled}
        placeholder={t('checkInFlow.conversation.placeholder', 'Say as much or as little as you like…')}
        rows={4}
        onSubmit={() => onSend()}
      />

      <div className="flex justify-center">
        <ContinueButton onClick={() => onSend()} />
      </div>

      {turns.length >= 2 && (
        <div className="text-center">
          <button
            type="button"
            onClick={onFinish}
            className="text-[13px] underline-offset-4 hover:underline"
            style={{ color: INK_SOFT, fontFamily: "'Outfit', sans-serif" }}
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
