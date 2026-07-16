import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useTheralinkNotices, type TheralinkNotice } from '@/hooks/useTheralinkNotices';

/**
 * Theralink Notice card v3 — fixed home placement under Your Path Today.
 * Returns null when there's no active notice (no placeholder).
 *
 * Structure:
 *   1. Eyebrow label "I've noticed something"
 *   2. Observation + a meaning sentence based on notice kind
 *   3. Primary soft action button + "Not now" link (14-day dismissal cooldown
 *      is enforced inside useTheralinkNotices)
 */

const SAGE = '#4a7c6a';
const SAGE_BG = '#d8e2dc';
const CREAM = '#f7f4ef';
const INK_MUTED = '#8b8478';
const FOREST = '#1e3a2f';

const MEANING: Record<TheralinkNotice['kind'], string> = {
  emotional: 'That kind of shift is sometimes worth sitting with.',
  journaling: "Habits like this tend to compound quietly.",
  moment: 'That kind of shift is sometimes worth sitting with.',
  positive: "That's worth noticing.",
  consistency: 'Habits like this tend to compound quietly.',
};

/**
 * Every notice routes to a contextual next step, never a blank editor or
 * generic chat welcome. Reflection kinds open the InsightReflection page
 * with the notice payload in router state. Conversational kinds open
 * Thera with `from=thera_opener&ref=<question>` so Thera's first message
 * is the notice itself (see useSupportChat.primeFromContext).
 */
function ctaFor(notice: TheralinkNotice): { label: string; to: string; useReflection?: boolean } {
  switch (notice.kind) {
    case 'emotional':
      return {
        label: 'Explore this with Thera',
        to: `/thera?from=thera_opener&ref=${encodeURIComponent(notice.body)}`,
      };
    case 'moment':
      return {
        label: 'Open this moment',
        to: notice.momentId ? `/moments/${notice.momentId}` : `/reflect/insight/${notice.key}`,
        useReflection: !notice.momentId,
      };
    case 'positive':
      return { label: 'Reflect on this', to: `/reflect/insight/${notice.key}`, useReflection: true };
    case 'consistency':
    case 'journaling':
    default:
      return { label: 'Write about this', to: `/reflect/insight/${notice.key}`, useReflection: true };
  }
}

export function TheralinkNoticeCard() {
  const navigate = useNavigate();
  const { notice, dismiss } = useTheralinkNotices();

  return (
    <AnimatePresence mode="wait">
      {notice && (
        <motion.section
          key={notice.key}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.4, ease: [0.25, 0.1, 0.25, 1] }}
          aria-label="Theralink observation"
          style={{
            background: SAGE_BG,
            borderLeft: `3px solid ${SAGE}`,
            borderRadius: 16,
            padding: 20,
            boxShadow: '0 2px 12px rgba(30, 58, 47, 0.05)',
          }}
        >
          <p
            style={{
              fontSize: 10,
              letterSpacing: '1.5px',
              textTransform: 'uppercase',
              color: SAGE,
              fontWeight: 600,
              margin: 0,
              marginBottom: 10,
            }}
          >
            I've noticed something
          </p>

          <p
            style={{
              fontFamily: "'Cormorant Garamond', serif",
              fontStyle: 'italic',
              fontSize: 15,
              color: FOREST,
              lineHeight: 1.5,
              margin: 0,
              marginBottom: 16,
            }}
          >
            {notice.body} {MEANING[notice.kind]}
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, alignItems: 'flex-start' }}>
            {(() => {
              const cta = ctaFor(notice);
              return (
                <button
                  type="button"
                  onClick={() => navigate(cta.to, cta.useReflection ? { state: { notice } } : undefined)}
                  style={{
                    background: SAGE,
                    color: CREAM,
                    border: 'none',
                    padding: '9px 18px',
                    borderRadius: 999,
                    fontFamily: 'Outfit, sans-serif',
                    fontSize: 13,
                    fontWeight: 500,
                    cursor: 'pointer',
                  }}
                >
                  {cta.label}
                </button>
              );
            })()}
            <button
              type="button"
              onClick={() => dismiss(notice.key)}
              style={{
                background: 'none',
                border: 'none',
                padding: '4px 0',
                fontFamily: 'Outfit, sans-serif',
                fontSize: 12,
                color: INK_MUTED,
                cursor: 'pointer',
                textDecoration: 'underline',
                textUnderlineOffset: 3,
              }}
            >
              Not now
            </button>
          </div>
        </motion.section>
      )}
    </AnimatePresence>
  );
}
