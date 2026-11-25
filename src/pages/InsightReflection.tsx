import { BrandLoader } from '@/components/BrandLoader';
import { useMemo, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { Trans, useTranslation } from 'react-i18next';
import type { TFunction } from 'i18next';
import { ArrowLeft, ArrowRight, CheckCircle2, Clock, TrendingUp } from 'lucide-react';
import { TheralinkMark } from '@/components/TheralinkMark';
import { motion } from 'framer-motion';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { fireMilestone } from '@/lib/milestones';
import { fireActivation } from '@/lib/activationAnalytics';
import { toast } from '@/hooks/use-toast';
import type { TheralinkNotice } from '@/hooks/useTheralinkNotices';
import { useSmartBack } from '@/hooks/useSmartBack';
import { useUnsavedChangesGuard } from '@/hooks/useUnsavedChangesGuard';
import { UnsavedChangesDialog } from '@/components/common/UnsavedChangesDialog';

/**
 * Contextual reflection page opened from a Theralink notice card.
 * Renders the observation, three guided questions seeded from the notice
 * kind, and a journal editor. On save we (a) persist the reflection with
 * full linkage (notice, mood-at-time, related check-in), (b) show an
 * explicit success screen so the user knows where it went, and only then
 * (c) offer navigation to the Timeline or Home.
 */

const CREAM = 'hsl(var(--cream))';
const FOREST = 'hsl(var(--forest))';
const SAGE = 'hsl(var(--sage))';
const SAGE_BG = 'hsl(var(--sage-pale))';
const INK = 'hsl(var(--ink))';
const INK_MUTED = 'hsl(var(--ink-muted))';

interface LocationState {
  notice?: TheralinkNotice;
}

function questionsFor(notice: TheralinkNotice | null, t: TFunction): { why: string; questions: string[]; title: string } {
  if (!notice) {
    return {
      title: t('insightReflectionPage.defaultTitle'),
      why: t('insightReflectionPage.defaultWhy'),
      questions: t('insightReflectionPage.defaultQuestions', { returnObjects: true }) as string[],
    };
  }
  const body = notice.body;
  switch (notice.kind) {
    case 'emotional':
      return {
        title: t('insightReflectionPage.emotional.title'),
        why: t('insightReflectionPage.emotional.why'),
        questions: [
          t('insightReflectionPage.emotional.q1', { body }),
          t('insightReflectionPage.emotional.q2'),
          t('insightReflectionPage.emotional.q3'),
        ],
      };
    case 'moment':
      return {
        title: t('insightReflectionPage.moment.title'),
        why: t('insightReflectionPage.moment.why'),
        questions: [
          t('insightReflectionPage.moment.q1'),
          t('insightReflectionPage.moment.q2'),
          t('insightReflectionPage.moment.q3'),
        ],
      };
    case 'positive':
      return {
        title: t('insightReflectionPage.positive.title'),
        why: t('insightReflectionPage.positive.why'),
        questions: [
          t('insightReflectionPage.positive.q1', { body }),
          t('insightReflectionPage.positive.q2'),
          t('insightReflectionPage.positive.q3'),
        ],
      };
    case 'consistency':
      return {
        title: t('insightReflectionPage.consistency.title'),
        why: t('insightReflectionPage.consistency.why'),
        questions: [
          t('insightReflectionPage.consistency.q1'),
          t('insightReflectionPage.consistency.q2'),
          t('insightReflectionPage.consistency.q3'),
        ],
      };
    case 'journaling':
    default:
      return {
        title: t('insightReflectionPage.journaling.title'),
        why: t('insightReflectionPage.journaling.why'),
        questions: [
          t('insightReflectionPage.journaling.q1', { body }),
          t('insightReflectionPage.journaling.q2'),
          t('insightReflectionPage.journaling.q3'),
        ],
      };
  }
}

export default function InsightReflection() {
  const { t } = useTranslation('dashboard');
  const navigate = useNavigate();
  const { goBack } = useSmartBack('/dashboard');
  const { user } = useAuth();
  const { noticeKey } = useParams<{ noticeKey: string }>();
  const location = useLocation();
  const state = (location.state ?? {}) as LocationState;
  const notice = state.notice ?? null;

  const { title, why, questions } = useMemo(() => questionsFor(notice, t), [notice, t]);

  const [answers, setAnswers] = useState<string[]>(['', '', '']);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState<null | {
    savedAt: string;
    hasTherapist: boolean;
  }>(null);

  const canSave = answers.some((a) => a.trim().length >= 3);
  const guard = useUnsavedChangesGuard(!saved && !saving && answers.some((a) => a.trim().length > 0));

  const handleSave = async () => {
    if (!user || !canSave || saving) return;
    setSaving(true);
    try {
      // 1) Look up the most recent check-in from today so we can attach
      //    mood / emotions / check-in id as reflection metadata.
      const since = new Date();
      since.setHours(0, 0, 0, 0);
      const { data: ci } = await supabase
        .from('check_ins')
        .select('id, mood_int, feeling_tags')
        .eq('user_id', user.id)
        .gte('created_at', since.toISOString())
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();

      // 2) Detect whether the user has a connected therapist so the
      //    success screen tells the truth about who will see it.
      const { count: therapistCount } = await supabase
        .from('therapist_clients')
        .select('id', { count: 'exact', head: true })
        .eq('client_user_id', user.id)
        .eq('status', 'active');
      const hasTherapist = (therapistCount ?? 0) > 0;

      // 3) Fold the guided prompts + answers into q1/a1/q2/a2 so it renders
      //    correctly in the existing history UI, and persist full linkage.
      const q1 = questions[0];
      const a1 = answers[0].trim();
      const q2 = [questions[1], answers[1]?.trim(), '', questions[2], answers[2]?.trim()]
        .filter(Boolean)
        .join('\n\n');

      const { error } = await (supabase as unknown as { from: (t: string) => { insert: (v: Record<string, unknown>) => Promise<{ error: unknown }> } })
        .from('reflections')
        .insert({
          user_id: user.id,
          title: notice ? `${title} — ${notice.body.slice(0, 60)}` : title,
          q1,
          a1: a1 || questions.map((q, i) => `${q}\n${answers[i]?.trim() ?? ''}`).join('\n\n'),
          q2: q2 || null,
          notice_key: notice?.key ?? noticeKey ?? null,
          notice_kind: notice?.kind ?? null,
          insight_body: notice?.body ?? null,
          mood_at_time: ci?.mood_int ?? null,
          emotions: ci?.feeling_tags ?? null,
          check_in_id: ci?.id ?? null,
        });
      if (error) throw error;

      // 4) Mark the source notice completed so it won't resurface.
      if (notice?.key) {
        await (supabase as unknown as { from: (t: string) => { insert: (v: Record<string, unknown>) => Promise<unknown> } })
          .from('theralink_notices_dismissed')
          .insert({ user_id: user.id, notice_key: notice.key });
      }

      void fireMilestone('first_reflection');
      void fireActivation('first_reflection', user.id, { notice_kind: notice?.kind ?? null });
      try {
        window.dispatchEvent(new CustomEvent('theralink:reflection-saved'));
      } catch {/* ignore */}
      void import('@/lib/interventionOutcomes')
        .then(({ logInterventionOutcome }) => logInterventionOutcome('reflection', user.id))
        .catch(() => {});
      void import('@/lib/memory')
        .then(({ rememberFromText }) => rememberFromText({
          text: [notice?.body, ...questions.map((q, i) => `${q}\n${answers[i]?.trim() ?? ''}`)]
            .filter(Boolean)
            .join('\n\n'),
          source_type: 'reflection',
        }))
        .catch(() => {});

      setSaved({
        savedAt: new Date().toISOString(),
        hasTherapist,
      });
    } catch (e) {
      const message = e instanceof Error ? e.message : t('insightReflectionPage.pleaseTryAgain');
      toast({
        variant: 'destructive',
        title: t('insightReflectionPage.couldNotSave'),
        description: message,
      });
      setSaving(false);
    }
  };

  // ─── Success screen ──────────────────────────────────────────────
  if (saved) {
    return (
      <div
        className="route-frame"
        style={{
          minHeight: '100dvh',
          background: CREAM,
          padding: '20px 16px 40px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          style={{ maxWidth: 480, width: '100%' }}
        >
          <div
            style={{
              width: 56,
              height: 56,
              borderRadius: 999,
              background: SAGE,
              color: CREAM,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 20px',
            }}
          >
            <CheckCircle2 className="h-7 w-7" />
          </div>
          <h1
            style={{
              fontFamily: "var(--font-display)",
              fontSize: 28,
              color: FOREST,
              margin: 0,
              marginBottom: 8,
              textAlign: 'center',
            }}
          >
            {t('insightReflectionPage.success.title')}
          </h1>
          <p style={{ color: INK_MUTED, fontSize: 13, textAlign: 'center', margin: 0, marginBottom: 24 }}>
            {new Date(saved.savedAt).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}
          </p>

          <ul style={{ listStyle: 'none', padding: 0, margin: '0 0 24px 0', display: 'flex', flexDirection: 'column', gap: 12 }}>
            <SuccessLine icon={<Clock className="h-4 w-4" />}>
              <Trans i18nKey="insightReflectionPage.success.timeline" ns="dashboard" components={{ strong: <strong /> }} />
            </SuccessLine>
            <SuccessLine icon={<TheralinkMark className="h-4 w-4" />}>
              {t('insightReflectionPage.success.thera')}
            </SuccessLine>
            <SuccessLine icon={<TrendingUp className="h-4 w-4" />}>
              <Trans i18nKey="insightReflectionPage.success.progress" ns="dashboard" components={{ strong: <strong /> }} />
            </SuccessLine>
            {saved.hasTherapist && (
              <SuccessLine icon={<CheckCircle2 className="h-4 w-4" />}>
                {t('insightReflectionPage.success.therapist')}
              </SuccessLine>
            )}
          </ul>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <button type="button" onClick={() => navigate('/history', { replace: true })} style={primaryBtn}>
              {t('insightReflectionPage.success.viewTimeline')} <ArrowRight className="h-4 w-4" />
            </button>
            <button type="button" onClick={() => navigate('/dashboard', { replace: true })} style={secondaryBtn}>
              {t('insightReflectionPage.success.continueHome')}
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div
      className="route-frame"
      style={{
        minHeight: '100dvh',
        background: CREAM,
        padding: '20px 16px 40px',
      }}
    >
      <UnsavedChangesDialog guard={guard} whatIsLost={t('insightReflectionPage.unsavedWhat', 'your answers to these questions')} />
      <div style={{ maxWidth: 640, margin: '0 auto' }}>
        <button
          type="button"
          onClick={() => goBack()}
          aria-label={t('insightReflectionPage.back')}
          style={{
            background: 'none',
            border: 'none',
            color: INK_MUTED,
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            fontSize: 13,
            cursor: 'pointer',
            fontFamily: 'var(--font-sans)',
            padding: 0,
            marginBottom: 20,
          }}
        >
          <ArrowLeft className="h-4 w-4" /> {t('insightReflectionPage.back')}
        </button>

        {/* Observation card */}
        <motion.section
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.25, 0.1, 0.25, 1] }}
          style={{
            background: SAGE_BG,
            borderLeft: `3px solid ${SAGE}`,
            borderRadius: 16,
            padding: 20,
            marginBottom: 20,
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
            {t('insightReflectionPage.noticedLabel')}
          </p>
          <p
            style={{
              fontFamily: "var(--font-display)",
              fontStyle: 'italic',
              fontSize: 17,
              color: FOREST,
              lineHeight: 1.5,
              margin: 0,
              marginBottom: notice ? 14 : 0,
            }}
          >
            {notice?.body ?? t('insightReflectionPage.defaultObservation')}
          </p>
          <div
            style={{
              display: 'flex',
              gap: 8,
              alignItems: 'flex-start',
              color: INK_MUTED,
              fontSize: 12,
              lineHeight: 1.5,
            }}
          >
            <TheralinkMark className="h-3.5 w-3.5" style={{ marginTop: 2, flexShrink: 0, color: SAGE }} />
            <span>
              <strong style={{ color: FOREST, fontWeight: 500 }}>{t('insightReflectionPage.whyThisWasNoticed')}</strong>
              {why}
            </span>
          </div>
        </motion.section>

        {/* Guided questions + editor */}
        <h1
          style={{
            fontFamily: "var(--font-display)",
            fontSize: 24,
            color: FOREST,
            margin: 0,
            marginBottom: 18,
          }}
        >
          {title}
        </h1>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          {questions.map((q, i) => (
            <label key={i} style={{ display: 'block' }}>
              <span
                style={{
                  display: 'block',
                  fontSize: 14,
                  color: INK,
                  fontFamily: 'var(--font-sans)',
                  fontWeight: 500,
                  marginBottom: 8,
                  lineHeight: 1.45,
                }}
              >
                {q}
              </span>
              <textarea
                value={answers[i]}
                onChange={(e) => {
                  const next = [...answers];
                  next[i] = e.target.value;
                  setAnswers(next);
                }}
                placeholder={t('insightReflectionPage.answerPlaceholder')}
                rows={i === 0 ? 5 : 3}
                style={{
                  width: '100%',
                  border: `1px solid ${SAGE}33`,
                  borderRadius: 12,
                  background: 'hsl(var(--card))',
                  padding: 14,
                  fontSize: 15,
                  color: INK,
                  fontFamily: 'inherit',
                  lineHeight: 1.55,
                  resize: 'vertical',
                  outline: 'none',
                  boxSizing: 'border-box',
                }}
              />
            </label>
          ))}
        </div>

        <div style={{ marginTop: 24, display: 'flex', justifyContent: 'flex-end', gap: 12 }}>
          <button
            type="button"
            onClick={() => goBack()}
            style={{
              background: 'none',
              border: 'none',
              color: INK_MUTED,
              fontSize: 13,
              cursor: 'pointer',
              fontFamily: 'var(--font-sans)',
              padding: '10px 16px',
            }}
          >
            {t('insightReflectionPage.notNow')}
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={!canSave || saving}
            style={{
              background: canSave && !saving ? SAGE : `${SAGE}88`,
              color: CREAM,
              border: 'none',
              padding: '10px 22px',
              borderRadius: 999,
              fontFamily: 'var(--font-sans)',
              fontSize: 14,
              fontWeight: 500,
              cursor: canSave && !saving ? 'pointer' : 'not-allowed',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
            }}
          >
            {saving && <BrandLoader className="h-4 w-4 animate-spin" />}
            {saving ? t('insightReflectionPage.saving') : t('insightReflectionPage.saveReflection')}
          </button>
        </div>
      </div>
    </div>
  );
}

function SuccessLine({ icon, children }: { icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <li
      style={{
        display: 'flex',
        gap: 12,
        alignItems: 'flex-start',
        background: 'hsl(var(--card))',
        border: `1px solid ${SAGE}22`,
        borderRadius: 12,
        padding: '12px 14px',
        fontSize: 14,
        color: INK,
        lineHeight: 1.5,
      }}
    >
      <span style={{ color: SAGE, marginTop: 2, flexShrink: 0 }}>{icon}</span>
      <span>{children}</span>
    </li>
  );
}

const primaryBtn: React.CSSProperties = {
  background: SAGE,
  color: CREAM,
  border: 'none',
  padding: '14px 22px',
  borderRadius: 999,
  fontFamily: 'var(--font-sans)',
  fontSize: 15,
  fontWeight: 500,
  cursor: 'pointer',
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 8,
};

const secondaryBtn: React.CSSProperties = {
  background: 'transparent',
  color: FOREST,
  border: `1px solid ${SAGE}55`,
  padding: '12px 22px',
  borderRadius: 999,
  fontFamily: 'var(--font-sans)',
  fontSize: 14,
  cursor: 'pointer',
};
