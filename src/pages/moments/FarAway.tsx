import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MomentChrome } from '@/components/moments/MomentChrome';
import { MomentReflection } from '@/components/moments/MomentReflection';
import { usePageMeta } from '@/hooks/usePageMeta';

export default function FarAway() {
  usePageMeta({ title: 'Find your way back, slowly. Theralink', description: '' });
  const navigate = useNavigate();
  const [where, setWhere] = useState('');
  const [truth, setTruth] = useState('');
  const [touched, setTouched] = useState<Set<number>>(new Set());

  const tap = (i: number) => {
    const next = new Set(touched);
    next.add(i);
    setTouched(next);
  };

  const allDone = touched.size >= 3;

  return (
    <MomentChrome
      darkText
      background="linear-gradient(180deg, #6b5f7a 0%, #c9c0d4 100%)"
      labelColor="rgba(247,244,239,0.55)"
      crisisColor="rgba(247,244,239,0.6)"
    >
      <div
        className="absolute top-0 left-0 right-0 h-[260px] pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse at top, rgba(255,255,255,0.25) 0%, rgba(255,255,255,0) 70%)',
        }}
      />
      <div className="pt-4 pb-4 relative z-10">
        <h1
          className="text-[28px] italic font-medium leading-tight"
          style={{ fontFamily: "'Cormorant Garamond', serif", color: 'hsl(var(--cream))' }}
        >
          Let's find your way back, slowly
        </h1>
        <p className="text-[13px] mt-2" style={{ color: 'rgba(247,244,239,0.75)' }}>
          no rush. you're here. one anchor at a time.
        </p>
      </div>

      <div className="space-y-3 mt-2">
        {/* Anchor 01 */}
        <div
          onClick={() => tap(0)}
          className="rounded-2xl p-4"
          style={{
            background: 'rgba(255,255,255,0.18)',
            backdropFilter: 'blur(14px)',
            WebkitBackdropFilter: 'blur(14px)',
            border: '1px solid rgba(255,255,255,0.25)',
          }}
        >
          <p
            className="text-[10px] font-medium mb-2"
            style={{
              fontFamily: "'DM Mono', monospace",
              color: 'rgba(247,244,239,0.65)',
              letterSpacing: '1.5px',
            }}
          >
            ANCHOR 01
          </p>
          <p className="text-[14px] mb-3" style={{ color: 'hsl(var(--cream))' }}>
            Name where you are.
          </p>
          <input
            value={where}
            onChange={(e) => setWhere(e.target.value)}
            onFocus={() => tap(0)}
            placeholder="I am in…"
            className="w-full bg-transparent outline-none text-[15px] italic pb-1"
            style={{
              fontFamily: "'Cormorant Garamond', serif",
              color: 'hsl(var(--cream))',
              borderBottom: '1px solid rgba(247,244,239,0.4)',
            }}
          />
        </div>

        {/* Anchor 02 */}
        <button
          type="button"
          onClick={() => tap(1)}
          className="w-full text-left rounded-2xl p-4"
          style={{
            background: touched.has(1) ? 'rgba(255,255,255,0.28)' : 'rgba(255,255,255,0.18)',
            backdropFilter: 'blur(14px)',
            WebkitBackdropFilter: 'blur(14px)',
            border: '1px solid rgba(255,255,255,0.25)',
          }}
        >
          <p
            className="text-[10px] font-medium mb-2"
            style={{
              fontFamily: "'DM Mono', monospace",
              color: 'rgba(247,244,239,0.65)',
              letterSpacing: '1.5px',
            }}
          >
            ANCHOR 02
          </p>
          <p className="text-[14px] mb-2" style={{ color: 'hsl(var(--cream))' }}>
            Find a strong sensation.
          </p>
          <p className="text-[13px]" style={{ color: 'rgba(247,244,239,0.75)' }}>
            Cold water. Strong taste. Press your feet into the floor.
          </p>
        </button>

        {/* Anchor 03 */}
        <div
          onClick={() => tap(2)}
          className="rounded-2xl p-4"
          style={{
            background: 'rgba(255,255,255,0.18)',
            backdropFilter: 'blur(14px)',
            WebkitBackdropFilter: 'blur(14px)',
            border: '1px solid rgba(255,255,255,0.25)',
          }}
        >
          <p
            className="text-[10px] font-medium mb-2"
            style={{
              fontFamily: "'DM Mono', monospace",
              color: 'rgba(247,244,239,0.65)',
              letterSpacing: '1.5px',
            }}
          >
            ANCHOR 03
          </p>
          <p className="text-[14px] mb-3" style={{ color: 'hsl(var(--cream))' }}>
            One sentence that's true right now.
          </p>
          <input
            value={truth}
            onChange={(e) => setTruth(e.target.value)}
            onFocus={() => tap(2)}
            placeholder="I am here. This is now."
            className="w-full bg-transparent outline-none text-[15px] italic pb-1"
            style={{
              fontFamily: "'Cormorant Garamond', serif",
              color: 'hsl(var(--cream))',
              borderBottom: '1px solid rgba(247,244,239,0.4)',
            }}
          />
        </div>
      </div>

      <div className="mt-6 flex items-center justify-center gap-3">
        <button
          type="button"
          onClick={() => navigate('/tools?focus=body_scan')}
          className="px-4 py-2.5 rounded-full text-[12px]"
          style={{
            background: 'rgba(255,255,255,0.15)',
            border: '1px solid rgba(255,255,255,0.3)',
            color: 'hsl(var(--cream))',
          }}
        >
          Slow body scan
        </button>
        <button
          type="button"
          onClick={() => navigate('/thera?from=moment_faraway')}
          className="px-4 py-2.5 rounded-full text-[12px]"
          style={{
            background: 'rgba(255,255,255,0.15)',
            border: '1px solid rgba(255,255,255,0.3)',
            color: 'hsl(var(--cream))',
          }}
        >
          Talk to Thera
        </button>
      </div>

      {allDone && (
        <MomentReflection
          momentId="faraway"
          textColor="rgba(247,244,239,0.85)"
          pillBg="rgba(255,255,255,0.15)"
          pillBorder="rgba(255,255,255,0.35)"
          pillText="hsl(var(--cream))"
          accentColor="#6b5f7a"
        />
      )}
    </MomentChrome>
  );
}
