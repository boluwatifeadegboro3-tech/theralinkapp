import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Sparkles, LifeBuoy } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { useSmartBack } from '@/hooks/useSmartBack';
import { triggerIntelligenceUpdate } from '@/lib/intelligence';

interface MomentReflectionProps {
  momentId: string;
  textColor?: string;
  pillBg?: string;
  pillBorder?: string;
  pillText?: string;
  accentColor?: string;
}

type Answer = 'better' | 'same' | 'worse';

/**
 * Optional reflection footer after a moment's primary tool.
 * Each answer leads somewhere meaningful instead of dumping the user back.
 */
export function MomentReflection({
  momentId,
  textColor = 'rgba(42,38,32,0.7)',
  pillBg = 'rgba(255,255,255,0.6)',
  pillBorder = 'rgba(74,124,106,0.25)',
  pillText = '#1e3a2f',
  accentColor = '#4a7c6a',
}: MomentReflectionProps) {
  const { goBack } = useSmartBack('/dashboard');
  const { user } = useAuth();
  const [answered, setAnswered] = useState<Answer | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const log = async (answer: Answer) => {
    if (answered || submitting) return;
    setSubmitting(true);
    setAnswered(answer);
    if (user?.id) {
      try {
        await supabase.from('user_tool_entries').insert({
          user_id: user.id,
          tool_type: `moment_${momentId}`,
          entry_data: { mood_after: answer, source: 'moment_reflection' } as any,
        });
        triggerIntelligenceUpdate();
      } catch {/* silent */}
    }
    setSubmitting(false);
  };

  const followUp = () => {
    if (answered === 'better') {
      return {
        title: 'Good. that\'s worth noticing.',
        body: 'Tiny wins land in the nervous system. Want to capture it?',
        actions: [
          { label: 'Save as a reflection', to: '/reflections' },
          { label: 'Back to dashboard', to: '/dashboard' },
        ],
      };
    }
    if (answered === 'same') {
      return {
        title: 'Okay. Sometimes it takes more than one pass.',
        body: 'Try another short reset. they stack.',
        actions: [
          { label: 'Try a 30-second cold reset', to: '/tools/cold-reset' },
          { label: 'Read a Companion', to: '/library' },
        ],
      };
    }
    return {
      title: 'Thanks for telling the truth.',
      body: 'Let\'s try something deeper, or reach for support.',
      actions: [
        { label: 'Try a deeper reset (Sit)', to: '/sit' },
        { label: 'Talk to someone now', to: '/get-help' },
      ],
    };
  };

  if (answered) {
    const fu = followUp();
    return (
      <div className="mt-10 mb-2 max-w-md mx-auto px-4 animate-in fade-in duration-500">
        <div
          className="rounded-2xl p-5 text-center"
          style={{ background: pillBg, border: `1px solid ${pillBorder}`, color: pillText }}
        >
          <div className="inline-flex items-center justify-center w-9 h-9 rounded-full mb-3"
               style={{ background: accentColor, color: '#f7f4ef' }}>
            {answered === 'worse' ? <LifeBuoy className="h-4 w-4" /> : <Sparkles className="h-4 w-4" />}
          </div>
          <p className="font-display text-lg mb-1" style={{ fontFamily: "'Cormorant Garamond', serif" }}>
            {fu.title}
          </p>
          <p className="text-sm opacity-80 mb-4">{fu.body}</p>
          <div className="flex flex-col gap-2">
            {fu.actions.map((a) => (
              <Link
                key={a.to}
                to={a.to}
                className="inline-flex items-center justify-between gap-2 rounded-full px-4 py-2.5 text-sm transition-colors"
                style={{ background: accentColor, color: '#f7f4ef' }}
              >
                <span>{a.label}</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            ))}
            <button
              type="button"
              onClick={() => goBack()}
              className="text-[12px] mt-1 underline-offset-4 hover:underline opacity-60"
              style={{ color: pillText }}
            >
              just close this
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mt-10 mb-2 text-center animate-in fade-in duration-700">
      <p
        className="text-[15px] mb-4 italic"
        style={{ fontFamily: "'Cormorant Garamond', serif", color: textColor }}
      >
        How are you now?
      </p>
      <div className="flex items-center justify-center gap-2 mb-3">
        {(['better', 'same', 'worse'] as Answer[]).map((a) => (
          <button
            key={a}
            type="button"
            onClick={() => log(a)}
            disabled={submitting}
            className="px-5 py-2 rounded-full text-[13px] transition-all disabled:opacity-50"
            style={{ background: pillBg, border: `1px solid ${pillBorder}`, color: pillText }}
          >
            {a}
          </button>
        ))}
      </div>
      <button
        type="button"
        onClick={() => goBack()}
        className="text-[11px] underline-offset-4 hover:underline"
        style={{ color: textColor, opacity: 0.6 }}
      >
        skip
      </button>
    </div>
  );
}
