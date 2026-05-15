import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';

interface MomentReflectionProps {
  momentId: string;
  /** Tints — defaults work on cream; pass for dark backgrounds. */
  textColor?: string;
  pillBg?: string;
  pillBorder?: string;
  pillText?: string;
  accentColor?: string;
}

type Answer = 'better' | 'same' | 'worse';

/**
 * Soft optional reflection footer rendered after a moment's primary tool.
 * Three taps (better / same / worse). Skippable. Logs to user_tool_entries.
 * Never gates leaving the screen — purely optional witness.
 */
export function MomentReflection({
  momentId,
  textColor = 'rgba(42,38,32,0.7)',
  pillBg = 'rgba(255,255,255,0.6)',
  pillBorder = 'rgba(74,124,106,0.25)',
  pillText = '#1e3a2f',
  accentColor = '#4a7c6a',
}: MomentReflectionProps) {
  const navigate = useNavigate();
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
      } catch {
        // silent — reflection is optional, never block exit
      }
    }
    setTimeout(() => (window.history.length>1?navigate(-1):navigate('/dashboard')), 900);
  };

  return (
    <div className="mt-10 mb-2 text-center animate-in fade-in duration-700">
      <p
        className="text-[15px] mb-4 italic"
        style={{
          fontFamily: "'Cormorant Garamond', serif",
          color: textColor,
        }}
      >
        How are you now?
      </p>
      <div className="flex items-center justify-center gap-2 mb-3">
        {(['better', 'same', 'worse'] as Answer[]).map((a) => (
          <button
            key={a}
            type="button"
            onClick={() => log(a)}
            disabled={!!answered}
            className="px-5 py-2 rounded-full text-[13px] transition-all disabled:opacity-50"
            style={{
              background: answered === a ? accentColor : pillBg,
              border: `1px solid ${pillBorder}`,
              color: answered === a ? '#f7f4ef' : pillText,
            }}
          >
            {a}
          </button>
        ))}
      </div>
      <button
        type="button"
        onClick={() => (window.history.length>1?navigate(-1):navigate('/dashboard'))}
        className="text-[11px] underline-offset-4 hover:underline"
        style={{ color: textColor, opacity: 0.6 }}
      >
        skip
      </button>
    </div>
  );
}
