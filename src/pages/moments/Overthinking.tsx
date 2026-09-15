import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MomentChrome } from '@/components/moments/MomentChrome';
import { MomentReflection } from '@/components/moments/MomentReflection';
import { usePageMeta } from '@/hooks/usePageMeta';

const CREAM = '#f7efe4';
const SOFT = 'rgba(247,239,228,0.62)';

const BREAK_STEPS = [
  'Stand up.',
  'Shake your hands out, hard.',
  'Roll your shoulders back, twice.',
  'Look at something across the room.',
  'One long exhale. Sit back down.',
];

/** 04 · I'm overthinking — deep amber, expanding rings, externalise then interrupt. */
export default function Overthinking() {
  usePageMeta({ title: 'Overthinking. Theralink', description: '' });
  const navigate = useNavigate();
  const [thought, setThought] = useState('');
  const [phase, setPhase] = useState<'capture' | 'break' | 'done'>('capture');
  const [secs, setSecs] = useState(60);

  useEffect(() => {
    if (phase !== 'break') return;
    const id = setInterval(() => {
      setSecs((s) => {
        if (s <= 1) { clearInterval(id); setPhase('done'); return 0; }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [phase]);

  const stepIdx = Math.min(BREAK_STEPS.length - 1, Math.floor((60 - secs) / 12));
  const pill = {
    background: 'rgba(247,239,228,0.1)',
    border: '1px solid rgba(247,239,228,0.24)',
    color: CREAM,
  };

  return (
    <MomentChrome
      darkText
      background="linear-gradient(180deg, #3a2413 0%, #4d3118 55%, #35210f 100%)"
    >
      {/* Expanding rings — contained above the form so they never cross controls. */}
      <div className="pointer-events-none absolute inset-x-0 top-16 h-36 overflow-hidden flex items-center justify-center z-0 opacity-50" aria-hidden>
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            className="absolute rounded-full"
            style={{
              width: 132,
              height: 132,
              border: '1px solid rgba(214,158,84,0.28)',
              animation: `theralink-loop 7s ease-out ${i * 2.3}s infinite`,
            }}
          />
        ))}
        <style>{`@keyframes theralink-loop{0%{transform:scale(.35);opacity:.5}100%{transform:scale(2.1);opacity:0}}`}</style>
      </div>

      {phase === 'capture' && (
        <div className="pt-4 pb-10">
          <h1 className="text-[26px] leading-tight" style={{ fontFamily: "'Cormorant Garamond', serif", color: CREAM }}>
            Your brain is looping. <em>Let's interrupt the cycle.</em>
          </h1>
          <p className="text-[13.5px] mt-2" style={{ color: SOFT }}>
            Get the thoughts out. Then we break the loop.
          </p>
          <p
            className="text-[14px] italic mt-5 mb-4"
            style={{ fontFamily: "'Cormorant Garamond', serif", color: 'rgba(247,239,228,0.82)' }}
          >
            “What's the thought that keeps coming back? Write it here. Get it out of your head and onto the page.”
          </p>
          <textarea
            autoFocus
            value={thought}
            onChange={(e) => setThought(e.target.value)}
            rows={6}
            placeholder="I keep thinking about…"
            className="w-full rounded-2xl p-4 text-[14px] bg-transparent outline-none resize-none"
            style={{ border: '1px solid rgba(247,239,228,0.2)', color: CREAM }}
          />
          <button
            type="button"
            onClick={() => setPhase('break')}
            className="mt-4 w-full rounded-2xl px-4 py-4 text-left"
            style={pill}
          >
            <span className="block text-[14px]">Circuit break — 60 seconds</span>
            <span className="block text-[12.5px]" style={{ color: SOFT }}>
              Physical pattern interrupt. Stand up, shake it out.
            </span>
          </button>

          <div className="flex flex-col min-[360px]:flex-row items-stretch min-[360px]:items-center justify-center gap-3 mt-6">
            <button type="button" onClick={() => navigate('/thera?from=moment_overthinking')} className="min-h-11 px-5 py-2.5 rounded-full text-[13px] whitespace-nowrap" style={pill}>
              Talk to Thera
            </button>
            <button type="button" onClick={() => navigate('/journal/new')} className="min-h-11 px-5 py-2.5 rounded-full text-[13px] whitespace-nowrap" style={pill}>
              What's underneath?
            </button>
          </div>
        </div>
      )}

      {phase === 'break' && (
        <div className="flex-1 flex flex-col items-center justify-center min-h-[420px] text-center">
          <p className="text-[11px] uppercase mb-4" style={{ color: SOFT, letterSpacing: '2px' }}>circuit break</p>
          <p className="text-[26px] italic" style={{ fontFamily: "'Cormorant Garamond', serif", color: CREAM }}>
            {BREAK_STEPS[stepIdx]}
          </p>
          <p className="text-[30px] mt-6" style={{ fontFamily: "'DM Mono', monospace", color: CREAM }}>{secs}</p>
          <button type="button" onClick={() => setPhase('done')} className="mt-6 text-[12.5px] underline" style={{ color: SOFT }}>
            that's enough
          </button>
        </div>
      )}

      {phase === 'done' && (
        <div className="flex-1 flex flex-col items-center justify-center pt-8 text-center">
          <p className="text-[22px] italic" style={{ fontFamily: "'Cormorant Garamond', serif", color: CREAM }}>
            The loop is broken for now.
          </p>
          <p className="text-[13px] mt-1.5" style={{ color: SOFT }}>
            If it starts again, that's normal. You know how to interrupt it.
          </p>
          <MomentReflection
            momentId="overthinking"
            pillBg="rgba(247,239,228,0.08)"
            pillBorder="rgba(247,239,228,0.22)"
            pillText={CREAM}
            accentColor="#a5701f"
          />
        </div>
      )}
    </MomentChrome>
  );
}
