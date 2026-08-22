import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Flame, Sprout, Pencil } from 'lucide-react';
import { MomentChrome } from '@/components/moments/MomentChrome';
import { MomentReflection } from '@/components/moments/MomentReflection';
import { usePageMeta } from '@/hooks/usePageMeta';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/integrations/supabase/client';
import { triggerIntelligenceUpdate } from '@/lib/intelligence';

const CREAM = '#eceaf6';
const SOFT = 'rgba(236,234,246,0.62)';

/** 05 · I'm feeling low — deep indigo, witnessing before action. */
export default function Low() {
  usePageMeta({ title: 'Feeling low. Theralink', description: '' });
  const navigate = useNavigate();
  const { user } = useAuth();
  const [weight, setWeight] = useState('');
  const [care, setCare] = useState<string | null>(null);
  const [helps, setHelps] = useState('');
  const [done, setDone] = useState(false);
  const [saving, setSaving] = useState(false);

  const finish = async () => {
    if (saving) return;
    setSaving(true);
    const w = weight.trim();
    const h = helps.trim();
    if (user?.id && (w || h || care)) {
      const composed = [
        w ? `Today's weight: ${w}` : null,
        care ? `One small act of care: ${care}` : null,
        h ? `What would help: ${h}` : null,
      ].filter(Boolean).join('\n');
      try {
        await Promise.all([
          (supabase.from('user_tool_entries') as any).insert({
            user_id: user.id,
            tool_type: 'moment_low',
            entry_data: { weight: w || null, care, helps: h || null, source: 'moment_low' },
          }),
          (supabase.from('check_ins') as any).insert({
            user_id: user.id,
            mode: 'moment',
            title: 'A low moment',
            reflection_text: composed,
            free_text: composed,
            feeling_tags: ['moment_low', 'low'],
          }),
        ]);
        triggerIntelligenceUpdate();
      } catch {/* silent — the moment still completes */}
    }
    setSaving(false);
    setDone(true);
  };

  const pill = {
    background: 'rgba(236,234,246,0.09)',
    border: '1px solid rgba(236,234,246,0.22)',
    color: CREAM,
  };


  return (
    <MomentChrome
      darkText
      background="linear-gradient(180deg, #1b1f3d 0%, #2a2f57 65%, #3d4272 100%)"
    >
      {!done ? (
        <div className="pt-4">
          <h1 className="text-[26px] leading-tight" style={{ fontFamily: "'Cormorant Garamond', serif", color: CREAM }}>
            Low is allowed. <em>Let's just be here for a moment.</em>
          </h1>
          <p className="text-[13.5px] mt-2" style={{ color: SOFT }}>
            You don't have to feel better right now. Just a little less alone.
          </p>
          <p
            className="text-[14px] italic mt-5 mb-6"
            style={{ fontFamily: "'Cormorant Garamond', serif", color: 'rgba(236,234,246,0.82)' }}
          >
            “Low doesn't mean wrong. It means something has been heavy and your body knows it.”
          </p>

          <div className="rounded-2xl p-4" style={pill}>
            <div className="flex items-center gap-2.5 mb-2">
              <Flame className="h-4 w-4" strokeWidth={1.5} />
              <div>
                <p className="text-[14px]">Name today's weight</p>
                <p className="text-[12.5px]" style={{ color: SOFT }}>One word. You don't have to explain.</p>
              </div>
            </div>
            <input
              value={weight}
              onChange={(e) => setWeight(e.target.value)}
              maxLength={30}
              placeholder="one word"
              className="w-full rounded-xl px-3.5 py-2.5 text-[14px] bg-transparent outline-none"
              style={{ border: '1px solid rgba(236,234,246,0.2)', color: CREAM }}
            />
          </div>

          <div className="rounded-2xl p-4 mt-2.5" style={pill}>
            <div className="flex items-center gap-2.5 mb-2">
              <Sprout className="h-4 w-4" strokeWidth={1.5} />
              <div>
                <p className="text-[14px]">One small act of care</p>
                <p className="text-[12.5px]" style={{ color: SOFT }}>Water, warmth, a short walk. Just one.</p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              {['A glass of water', 'Something warm', 'A short walk', 'Lie down for ten'].map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setCare(care === c ? null : c)}
                  aria-pressed={care === c}
                  className="rounded-full px-3.5 py-2 text-[12.5px]"
                  style={{
                    background: care === c ? 'rgba(236,234,246,0.22)' : 'transparent',
                    border: '1px solid rgba(236,234,246,0.22)',
                    color: CREAM,
                  }}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-2xl p-4 mt-2.5" style={pill}>
            <div className="flex items-center gap-2.5 mb-2">
              <Pencil className="h-4 w-4" strokeWidth={1.5} />
              <div>
                <p className="text-[14px]">Write what would help right now</p>
                <p className="text-[12.5px]" style={{ color: SOFT }}>Even if it's just “I don't know.”</p>
              </div>
            </div>
            <textarea
              value={helps}
              onChange={(e) => setHelps(e.target.value)}
              rows={3}
              className="w-full rounded-xl p-3 text-[14px] bg-transparent outline-none resize-none"
              style={{ border: '1px solid rgba(236,234,246,0.2)', color: CREAM }}
            />
          </div>

          <p
            className="text-[15px] italic text-center mt-7"
            style={{ fontFamily: "'Cormorant Garamond', serif", color: 'rgba(236,234,246,0.88)' }}
          >
            “Low days pass. You don't have to hurry them.”
          </p>

          <div className="flex items-center justify-center gap-3 mt-5">
            <button type="button" onClick={() => navigate('/thera?from=moment_low')} className="px-5 py-2.5 rounded-full text-[13px]" style={pill}>
              Talk to Thera
            </button>
            <button type="button" onClick={() => setDone(true)} className="px-5 py-2.5 rounded-full text-[13px]" style={pill}>
              Just sit here
            </button>
          </div>
        </div>
      ) : (
        <div className="flex-1 flex flex-col items-center justify-center pt-8 text-center">
          <p className="text-[22px] italic" style={{ fontFamily: "'Cormorant Garamond', serif", color: CREAM }}>
            Low days pass. You don't have to hurry them.
          </p>
          <MomentReflection
            momentId="low"
            pillBg="rgba(236,234,246,0.08)"
            pillBorder="rgba(236,234,246,0.22)"
            pillText={CREAM}
            accentColor="#4b4f86"
          />
        </div>
      )}
    </MomentChrome>
  );
}
