import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MomentChrome } from '@/components/moments/MomentChrome';
import { MomentReflection } from '@/components/moments/MomentReflection';
import { usePageMeta } from '@/hooks/usePageMeta';

type Mode = 'menu' | 'move' | 'write' | 'underneath';

const MOVE_PROMPTS = [
  'fists tight. squeeze',
  'release. exhale hard',
  'shake your hands out',
  'press feet into the floor',
  'one big breath',
];

export default function Anger() {
  usePageMeta({ title: 'Anger is information. Theralink', description: '' });
  const navigate = useNavigate();
  const [mode, setMode] = useState<Mode>('menu');
  const [seconds, setSeconds] = useState(90);
  const [vent, setVent] = useState('');
  const tickRef = useRef<number | null>(null);
  const [moveDone, setMoveDone] = useState(false);

  useEffect(() => {
    if (mode !== 'move') return;
    setSeconds(90);
    setMoveDone(false);
    tickRef.current = window.setInterval(() => {
      setSeconds((s) => {
        if (s <= 1) {
          window.clearInterval(tickRef.current!);
          setMoveDone(true);
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => {
      if (tickRef.current) window.clearInterval(tickRef.current);
    };
  }, [mode]);

  const noiseSvg = `data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 200'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2'/><feColorMatrix values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.6 0'/></filter><rect width='100%25' height='100%25' filter='url(%23n)'/></svg>`;

  return (
    <MomentChrome
      darkText
      background="linear-gradient(180deg, #c4623a 0%, #a85a3e 100%)"
      labelColor="rgba(247,244,239,0.6)"
      crisisColor="rgba(247,244,239,0.7)"
    >
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage: `url("${noiseSvg}")`,
          backgroundSize: '200px 200px',
          opacity: 0.4,
          mixBlendMode: 'overlay',
        }}
      />

      {mode === 'menu' && (
        <div className="relative z-10">
          <div className="pt-4 pb-3">
            <h1
              className="text-[28px] font-medium leading-tight"
              style={{ fontFamily: "'Cormorant Garamond', serif", color: 'hsl(var(--cream))' }}
            >
              Anger is <strong className="font-semibold">information</strong>. Let's move it.
            </h1>
            <p className="text-[13px] mt-2" style={{ color: 'rgba(247,244,239,0.85)' }}>
              you don't have to be calm. you have to be safe.
            </p>
            <p
              className="text-[15px] mt-4 italic"
              style={{ fontFamily: "'Cormorant Garamond', serif", color: 'rgba(247,244,239,0.95)' }}
            >
              Something crossed a line. Your body is telling you it mattered.
            </p>
          </div>

          <div className="space-y-3 mt-3">
            {/* Primary */}
            <button
              type="button"
              onClick={() => setMode('move')}
              className="w-full text-left rounded-2xl p-5"
              style={{
                background: 'hsl(var(--cream))',
                boxShadow: '0 18px 40px -12px rgba(0,0,0,0.35)',
              }}
            >
              <p
                className="text-[18px] font-medium mb-1"
                style={{ fontFamily: "'Cormorant Garamond', serif", color: '#a85a3e' }}
              >
                Move it through your body
              </p>
              <p className="text-[12px]" style={{ color: '#6b3a2a' }}>
                90 seconds. fists, breath, motion.
              </p>
            </button>

            <button
              type="button"
              onClick={() => setMode('write')}
              className="w-full text-left rounded-2xl p-4"
              style={{
                background: 'rgba(247,244,239,0.12)',
                border: '1px solid rgba(247,244,239,0.25)',
              }}
            >
              <p className="text-[15px] font-medium mb-1" style={{ color: 'hsl(var(--cream))' }}>
                Write what you can't say
              </p>
              <p className="text-[12px]" style={{ color: 'rgba(247,244,239,0.7)' }}>
                private. nobody sees this.
              </p>
            </button>

            <button
              type="button"
              onClick={() => setMode('underneath')}
              className="w-full text-left rounded-2xl p-4"
              style={{
                background: 'rgba(247,244,239,0.12)',
                border: '1px solid rgba(247,244,239,0.25)',
              }}
            >
              <p className="text-[15px] font-medium mb-1" style={{ color: 'hsl(var(--cream))' }}>
                What's underneath?
              </p>
              <p className="text-[12px]" style={{ color: 'rgba(247,244,239,0.7)' }}>
                after the heat. hurt, fear, helplessness.
              </p>
            </button>
          </div>

          <div className="mt-8 flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => navigate('/thera?from=moment_anger')}
              className="px-4 py-2.5 rounded-full text-[12px]"
              style={{
                background: 'rgba(247,244,239,0.15)',
                border: '1px solid rgba(247,244,239,0.3)',
                color: 'hsl(var(--cream))',
              }}
            >
              Talk to Thera
            </button>
            <button
              type="button"
              onClick={() => navigate('/dashboard')}
              className="px-4 py-2.5 rounded-full text-[12px]"
              style={{
                background: 'rgba(247,244,239,0.15)',
                border: '1px solid rgba(247,244,239,0.3)',
                color: 'hsl(var(--cream))',
              }}
            >
              I just need space
            </button>
          </div>
        </div>
      )}

      {mode === 'move' && (
        <div className="relative z-10 flex-1 flex flex-col items-center justify-center text-center pt-4">
          <p
            className="text-[18px] italic mb-6"
            style={{ fontFamily: "'Cormorant Garamond', serif", color: 'hsl(var(--cream))' }}
          >
            {moveDone ? 'rest. breathe.' : MOVE_PROMPTS[Math.floor((90 - seconds) / 18) % MOVE_PROMPTS.length]}
          </p>
          <div
            className="text-[64px] font-medium mb-6"
            style={{ fontFamily: "'DM Mono', monospace", color: 'hsl(var(--cream))' }}
          >
            {String(seconds).padStart(2, '0')}
          </div>
          {!moveDone ? (
            <button
              type="button"
              onClick={() => setMode('menu')}
              className="px-5 py-2 rounded-full text-[12px]"
              style={{
                background: 'rgba(247,244,239,0.15)',
                border: '1px solid rgba(247,244,239,0.3)',
                color: 'hsl(var(--cream))',
              }}
            >
              Stop
            </button>
          ) : (
            <MomentReflection
              momentId="anger"
              textColor="rgba(247,244,239,0.9)"
              pillBg="rgba(247,244,239,0.15)"
              pillBorder="rgba(247,244,239,0.35)"
              pillText="hsl(var(--cream))"
              accentColor="#5c2018"
            />
          )}
        </div>
      )}

      {mode === 'write' && (
        <div className="relative z-10 mt-3">
          <p className="text-[12px] mb-3" style={{ color: 'rgba(247,244,239,0.75)' }}>
            this never leaves your device. nothing is saved.
          </p>
          <textarea
            value={vent}
            onChange={(e) => setVent(e.target.value)}
            placeholder="say it all. nobody is here."
            rows={10}
            className="w-full rounded-2xl p-4 outline-none resize-none"
            style={{
              background: 'rgba(247,244,239,0.95)',
              color: 'hsl(var(--ink))',
              fontFamily: "'Outfit', sans-serif",
            }}
          />
          <div className="flex items-center justify-between mt-3">
            <button
              type="button"
              onClick={() => {
                setVent('');
                setMode('menu');
              }}
              className="text-[12px] underline-offset-4 hover:underline"
              style={{ color: 'hsl(var(--cream))' }}
            >
              clear and close
            </button>
            <button
              type="button"
              onClick={() => setMode('underneath')}
              className="text-[12px]"
              style={{ color: 'rgba(247,244,239,0.85)' }}
            >
              what's underneath? →
            </button>
          </div>
        </div>
      )}

      {mode === 'underneath' && (
        <div className="relative z-10 mt-3">
          <p
            className="text-[20px] italic mb-3"
            style={{ fontFamily: "'Cormorant Garamond', serif", color: 'hsl(var(--cream))' }}
          >
            Under the heat. what else is there?
          </p>
          <div className="space-y-2">
            {['hurt', 'fear', 'helplessness', 'grief', 'shame', 'unmet need'].map((w) => (
              <div
                key={w}
                className="px-4 py-3 rounded-2xl"
                style={{
                  background: 'rgba(247,244,239,0.12)',
                  border: '1px solid rgba(247,244,239,0.2)',
                  color: 'hsl(var(--cream))',
                  fontFamily: "'Cormorant Garamond', serif",
                  fontSize: '16px',
                }}
              >
                {w}
              </div>
            ))}
          </div>
          <p
            className="text-[12px] mt-4 italic text-center"
            style={{ color: 'rgba(247,244,239,0.7)', fontFamily: "'Cormorant Garamond', serif" }}
          >
            naming is enough. no answer required.
          </p>
          <MomentReflection
            momentId="anger"
            textColor="rgba(247,244,239,0.9)"
            pillBg="rgba(247,244,239,0.15)"
            pillBorder="rgba(247,244,239,0.35)"
            pillText="hsl(var(--cream))"
            accentColor="#5c2018"
          />
        </div>
      )}
    </MomentChrome>
  );
}
