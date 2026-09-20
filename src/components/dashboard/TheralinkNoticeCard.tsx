import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import type { TFunction } from 'i18next';
import { useTheralinkNotices, type TheralinkNotice } from '@/hooks/useTheralinkNotices';
import { useInsightActions } from '@/hooks/useInsightActions';
import { mapNoticeToDimension } from '@/lib/insightMapping';
import { markNoticeAnchor } from '@/lib/interventionOutcomes';

/**
 * Theralink Notice card v4 — fixed home placement under Your Path Today.
 * Never a dead end: renders 1-3 action CTAs sourced from `insight_actions`
 * for the notice's mapped dimension+direction, always ending with "Not now".
 *
 * Falls back to the notice's own primary CTA when no dimension mapping
 * exists (e.g. memory-driven notices about a specific person).
 */

const SAGE = 'hsl(var(--sage))';
const SAGE_BG = 'hsl(var(--sage-pale))';
const CREAM = 'hsl(var(--cream))';
const INK_MUTED = 'hsl(var(--ink-muted))';
const FOREST = 'hsl(var(--forest))';

const MEANING_KEY: Record<TheralinkNotice['kind'], string> = {
  emotional: 'sittingWith',
  journaling: 'compoundQuietly',
  moment: 'sittingWith',
  positive: 'worthNoticing',
  consistency: 'compoundQuietly',
};

function fallbackCta(notice: TheralinkNotice, t: TFunction): { label: string; to: string; useReflection?: boolean } {
  switch (notice.kind) {
    case 'emotional':
      return {
        label: t('theralinkNoticeCard.fallbackCta.exploreWithThera'),
        to: `/thera?from=insight&ref=${encodeURIComponent(notice.body)}`,
      };
    case 'moment':
      return {
        label: t('theralinkNoticeCard.fallbackCta.openMoment'),
        to: notice.momentId ? `/moments/${notice.momentId}` : `/reflect/insight/${notice.key}`,
        useReflection: !notice.momentId,
      };
    case 'positive':
      return { label: t('theralinkNoticeCard.fallbackCta.reflectOnThis'), to: `/reflect/insight/${notice.key}`, useReflection: true };
    case 'consistency':
    case 'journaling':
    default:
      return { label: t('theralinkNoticeCard.fallbackCta.writeAboutThis'), to: `/reflect/insight/${notice.key}`, useReflection: true };
  }
}

const primaryBtn: React.CSSProperties = {
  background: SAGE,
  color: CREAM,
  border: 'none',
  padding: '9px 16px',
  borderRadius: 999,
  fontFamily: 'Outfit, sans-serif',
  fontSize: 13,
  fontWeight: 500,
  cursor: 'pointer',
};
const secondaryBtn: React.CSSProperties = {
  background: 'transparent',
  color: FOREST,
  border: `1px solid ${SAGE}`,
  padding: '8px 15px',
  borderRadius: 999,
  fontFamily: 'Outfit, sans-serif',
  fontSize: 13,
  fontWeight: 500,
  cursor: 'pointer',
};

export function TheralinkNoticeCard() {
  const { t } = useTranslation('dashboard');
  const navigate = useNavigate();
  const { notice, dismiss } = useTheralinkNotices();

  const mapping = notice ? mapNoticeToDimension(notice.key) : null;
  const { actions } = useInsightActions(mapping?.dimension, mapping?.direction, 3);

  const go = (to: string, extraState?: Record<string, unknown>) => {
    if (notice) markNoticeAnchor(notice.key, mapping?.dimension ?? null);
    navigate(to, extraState ? { state: extraState } : undefined);
  };

  return (
    <AnimatePresence mode="wait">
      {notice && (
        <motion.section
          key={notice.key}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.4, ease: [0.25, 0.1, 0.25, 1] }}
          aria-label={t('theralinkNoticeCard.ariaLabel')}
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
            {t('theralinkNoticeCard.noticedSomething')}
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
            {notice.body} {t(`theralinkNoticeCard.meanings.${MEANING_KEY[notice.kind]}`)}
          </p>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
            {actions.length > 0 ? (
              actions.map((a, i) => (
                <button
                  key={a.id}
                  type="button"
                  onClick={() => go(a.cta_href || `/reflect/insight/${notice.key}`, { notice, action: a })}
                  style={i === 0 ? primaryBtn : secondaryBtn}
                >
                  {a.label}
                </button>
              ))
            ) : (() => {
              const cta = fallbackCta(notice, t);
              return (
                <button
                  type="button"
                  onClick={() => go(cta.to, cta.useReflection ? { notice } : undefined)}
                  style={primaryBtn}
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
                padding: '4px 8px',
                fontFamily: 'Outfit, sans-serif',
                fontSize: 12,
                color: INK_MUTED,
                cursor: 'pointer',
                textDecoration: 'underline',
                textUnderlineOffset: 3,
              }}
            >
              {t('theralinkNoticeCard.notNow')}
            </button>
          </div>
        </motion.section>
      )}
    </AnimatePresence>
  );
}

