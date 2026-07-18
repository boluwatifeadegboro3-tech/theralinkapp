import { useMemo, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Loader2, Sparkles } from 'lucide-react';
import { motion } from 'framer-motion';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { fireMilestone } from '@/lib/milestones';
import { toast } from '@/hooks/use-toast';
import type { TheralinkNotice } from '@/hooks/useTheralinkNotices';

/**
 * Contextual reflection page opened from a Theralink notice card.
 * Renders the observation, why it was noticed, three guided questions
 * seeded from the notice kind, and a journal editor. On save the
 * reflection is stored and the source notice is marked dismissed
 * with reason `completed` so it won't resurface.
 */

const CREAM = '#f7f4ef';
const FOREST = '#2d4a3e';
const SAGE = '#4a7c6a';
const SAGE_BG = '#d8e2dc';
const INK = '#2a2620';
const INK_MUTED = '#8b8478';

interface LocationState {
  notice?: TheralinkNotice;
}

function questionsFor(notice: TheralinkNotice | null): { why: string; questions: string[]; title: string } {
  if (!notice) {
    return {
      title: 'A reflection',
      why: 'This reflection was opened from a Theralink observation.',
      questions: [
        'What is coming up for you as you read this?',
        'When did you first notice this pattern in yourself?',
        'What would feel supportive to try next?',
      ],
    };
  }
  const body = notice.body;
  switch (notice.kind) {
    case 'emotional':
      return {
        title: 'What this is weighing',
        why: 'Theralink noticed this theme returning across recent check-ins. Sitting with it for a moment can help name what is underneath.',
        questions: [
          `When you read "${body}" — what does your body do first?`,
          'What has been feeding this in your day-to-day life lately?',
          'If a close friend told you the same thing, what would you want them to hear?',
        ],
      };
    case 'moment':
      return {
        title: 'Being with this moment',
        why: 'This came from a recent moment you moved through. Reflecting can turn a passing feeling into insight.',
        questions: [
          'What was happening around you when this feeling was strongest?',
          'What did you do that helped — even a little?',
          'What might you want to try differently next time it shows up?',
        ],
      };
    case 'positive':
      return {
        title: 'Noticing what is working',
        why: 'Theralink flagged an actual shift in your entries. Naming a positive change makes it easier to keep.',
        questions: [
          `"${body}" — what do you think has been contributing to that?`,
          'What has been different in your routine, sleep or relationships lately?',
          'What is one small thing you want to protect going forward?',
        ],
      };
    case 'consistency':
      return {
        title: 'Your rhythm',
        why: 'You have been showing up more consistently. That kind of quiet steadiness is worth marking.',
        questions: [
          'What has made checking in easier this week?',
          'How does it feel in your body when you do it regularly versus when you skip?',
          'What would make it easy to keep going next week?',
        ],
      };
    case 'journaling':
    default:
      return {
        title: 'What comes next',
        why: 'Theralink noticed something worth putting into words. Writing about it, even briefly, helps consolidate the shift.',
        questions: [
          `"${body}" — what makes that true for you right now?`,
          'What have you been telling yourself about it?',
          'What is one honest sentence you would want future you to read?',
        ],
      };
  }
}

export default function InsightReflection() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { noticeKey } = useParams<{ noticeKey: string }>();
  const location = useLocation();
  const state = (location.state ?? {}) as LocationState;
  const notice = state.notice ?? null;

  const { title, why, questions } = useMemo(() => questionsFor(notice), [notice]);

  const [answers, setAnswers] = useState<string[]>(['', '', '']);
  const [saving, setSaving] = useState(false);

  const canSave = answers.some((a) => a.trim().length >= 3);

  const handleSave = async () => {
    if (!user || !canSave || saving) return;
    setSaving(true);
    try {
      // Persist as a reflection. Fold the guided prompts + answers into q1/a1/q2/a2
      // so it renders correctly in the existing history UI.
      const q1 = questions[0];
      const a1 = answers[0].trim();
      const q2 = [questions[1], answers[1]?.trim(), '', questions[2], answers[2]?.trim()]
        .filter(Boolean)
        .join('\n\n');
      const a2 = null;

      const { error } = await (supabase as any)
        .from('reflections')
        .insert({
          user_id: user.id,
          title: notice ? `${title} — ${notice.body.slice(0, 60)}` : title,
          q1,
          a1: a1 || questions.map((q, i) => `${q}\n${answers[i]?.trim() ?? ''}`).join('\n\n'),
          q2: q2 || null,
        });
      if (error) throw error;

      // Mark the source notice completed so it won't resurface.
      if (notice?.key) {
        await (supabase as any).from('theralink_notices_dismissed').insert({
          user_id: user.id,
          notice_key: notice.key,
        });
      }

      void fireMilestone('first_reflection');
      try {
        window.dispatchEvent(new CustomEvent('theralink:reflection-saved'));
      } catch {}
      void import('@/lib/interventionOutcomes').then(({ logInterventionOutcome }) =>
        logInterventionOutcome('reflection', user.id).catch(() => {}),
      );
      import('@/lib/memory').then(({ rememberFromText }) =>
        rememberFromText({
          text: [notice?.body, ...questions.map((q, i) => `${q}\n${answers[i]?.trim() ?? ''}`)]
            .filter(Boolean)
            .join('\n\n'),
          source_type: 'reflection',
        }),
      );

      toast({ title: 'Saved', description: 'Your reflection is in your history.' });
      navigate('/history');
    } catch (e: any) {
      toast({
        variant: 'destructive',
        title: "Couldn't save",
        description: e?.message ?? 'Please try again.',
      });
      setSaving(false);
    }
  };

  return (
    <div
      className="route-frame"
      style={{
        minHeight: '100dvh',
        background: CREAM,
        padding: '20px 16px 40px',
      }}
    >
      <div style={{ maxWidth: 640, margin: '0 auto' }}>
        <button
          type="button"
          onClick={() => navigate(-1)}
          aria-label="Back"
          style={{
            background: 'none',
            border: 'none',
            color: INK_MUTED,
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            fontSize: 13,
            cursor: 'pointer',
            fontFamily: 'Outfit, sans-serif',
            padding: 0,
            marginBottom: 20,
          }}
        >
          <ArrowLeft className="h-4 w-4" /> Back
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
            I've noticed something
          </p>
          <p
            style={{
              fontFamily: "'Cormorant Garamond', serif",
              fontStyle: 'italic',
              fontSize: 17,
              color: FOREST,
              lineHeight: 1.5,
              margin: 0,
              marginBottom: notice ? 14 : 0,
            }}
          >
            {notice?.body ?? 'This reflection is here to help you sit with a recent Theralink observation.'}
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
            <Sparkles className="h-3.5 w-3.5" style={{ marginTop: 2, flexShrink: 0, color: SAGE }} />
            <span>
              <strong style={{ color: FOREST, fontWeight: 500 }}>Why this was noticed. </strong>
              {why}
            </span>
          </div>
        </motion.section>

        {/* Guided questions + editor */}
        <h1
          style={{
            fontFamily: "'Cormorant Garamond', serif",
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
                  fontFamily: 'Outfit, sans-serif',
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
                placeholder="Take your time…"
                rows={i === 0 ? 5 : 3}
                style={{
                  width: '100%',
                  border: `1px solid ${SAGE}33`,
                  borderRadius: 12,
                  background: '#fff',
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
            onClick={() => navigate(-1)}
            style={{
              background: 'none',
              border: 'none',
              color: INK_MUTED,
              fontSize: 13,
              cursor: 'pointer',
              fontFamily: 'Outfit, sans-serif',
              padding: '10px 16px',
            }}
          >
            Not now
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
              fontFamily: 'Outfit, sans-serif',
              fontSize: 14,
              fontWeight: 500,
              cursor: canSave && !saving ? 'pointer' : 'not-allowed',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
            }}
          >
            {saving && <Loader2 className="h-4 w-4 animate-spin" />}
            {saving ? 'Saving' : 'Save reflection'}
          </button>
        </div>
      </div>
    </div>
  );
}
