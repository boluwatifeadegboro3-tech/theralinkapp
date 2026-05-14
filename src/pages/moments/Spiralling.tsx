import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MomentChrome } from '@/components/moments/MomentChrome';
import { MomentReflection } from '@/components/moments/MomentReflection';
import { usePageMeta } from '@/hooks/usePageMeta';

const PHASES = [
  { name: 'breathe in', secs: 4, scale: 1.15 },
  { name: 'hold', secs: 7, scale: 1.15 },
  { name: 'breathe out', secs: 8, scale: 0.7 },
] as const;

export default function Spiralling() {
  usePageMeta({ title: 'A moment to slow down — TheraLink', description: '' });
  const navigate = useNavigate();
  const [phaseIdx, setPhaseIdx] = useState(0);
  const [count, setCount] = useState<number>(PHASES[0].secs);
  const [round, setRound] = useState(1);
  const [target, setTarget] = useState(4);
  const [done, setDone] = useState(false);
  const tickRef = useRef<number | null>(null);

  useEffect(() => {
    if (done) return;
    let remaining = PHASES[phaseIdx].secs;
    setCount(remaining);
    tickRef.current = window.setInterval(() => {
      remaining -= 1;
      if (remaining <= 0) {
        window.clearInterval(tickRef.current!);
        const nextPhase = (phaseIdx + 1) % PHASES.length;
        if (nextPhase === 0) {
          if (round >= target) {
            setDone(true);
            return;
          }
          setRound((r) => r + 1);
        }
        setPhaseIdx(nextPhase);
      } else {
        setCount(remaining);
      }
    }, 1000);
    return () => {
      if (tickRef.current) window.clearInterval(tickRef.current);
    };
  }, [phaseIdx, round, target, done]);

  const phase = PHASES[phaseIdx];
  const transitionDur = `${phase.secs}s`;

  return (
    <MomentChrome
      darkText
      background="linear-gradient(180deg, #1e3a2f 0%, #2d5142 50%, #1e3a2f 100%)"
    >
      <div className="text-center pt-6 pb-4">
        <h1
          className="text-[26px] italic font-medium leading-tight"
          style={{ fontFamily: "'Cormorant Garamond', serif", color: '#f7f4ef' }}
        >
          Let's slow this down together
        </h1>
      </div>

      {!done ? (
        <>
          <div className="flex-1 flex items-center justify-center relative min-h-[340px]">
            {/* Echo rings */}
            {[0, 1].map((i) => (
              <div
                key={i}
                className="absolute rounded-full border"
                style={{
                  width: 180 + i * 50,
                  height: 180 + i * 50,
                  borderColor: 'rgba(216,226,220,0.18)',
                  transform: `scale(${phase.scale})`,
                  transition: `transform ${transitionDur} ease-in-out, opacity ${transitionDur} ease-in-out`,
                  opacity: 0.5 - i * 0.18,
                }}
              />
            ))}
            {/* Main breath circle */}
            <button
              type="button"
              onClick={() => setTarget((t) => t + 4)}
              aria-label="Extend by four rounds"
              className="rounded-full flex flex-col items-center justify-center text-center"
              style={{
                width: 160,
                height: 160,
                background:
                  'radial-gradient(circle, rgba(216,226,220,0.3) 0%, rgba(216,226,220,0) 70%)',
                border: '1px solid rgba(216,226,220,0.4)',
                color: '#f7f4ef',
                transform: `scale(${phase.scale})`,
                transition: `transform ${transitionDur} ease-in-out`,
              }}
            >
              <span
                className="text-[13px] italic mb-1"
                style={{ fontFamily: "'Cormorant Garamond', serif", letterSpacing: '0.5px' }}
              >
                {phase.name}
              </span>
              <span
                className="text-[28px] font-medium"
                style={{ fontFamily: "'DM Mono', monospace" }}
              >
                {count}
              </span>
            </button>
          </div>

          <p
            className="text-center text-[12px] mt-2 mb-6"
            style={{ color: 'rgba(247,244,239,0.55)', letterSpacing: '1px' }}
          >
            round {round} of {target} — tap circle for more
          </p>

          <div className="flex items-center justify-center gap-3 pb-2">
            <button
              type="button"
              onClick={() => navigate('/moments/ground')}
              className="px-5 py-2.5 rounded-full text-[13px]"
              style={{
                background: 'rgba(216,226,220,0.1)',
                border: '1px solid rgba(216,226,220,0.25)',
                color: '#f7f4ef',
              }}
            >
              Try grounding instead
            </button>
            <button
              type="button"
              onClick={() => navigate('/thera')}
              className="px-5 py-2.5 rounded-full text-[13px]"
              style={{
                background: 'rgba(216,226,220,0.1)',
                border: '1px solid rgba(216,226,220,0.25)',
                color: '#f7f4ef',
              }}
            >
              Talk to Thera
            </button>
          </div>
        </>
      ) : (
        <div className="flex-1 flex flex-col items-center justify-center">
          <p
            className="text-[22px] italic text-center mb-2"
            style={{ fontFamily: "'Cormorant Garamond', serif", color: '#f7f4ef' }}
          >
            That's {target} rounds.
          </p>
          <p className="text-[13px] text-center" style={{ color: 'rgba(247,244,239,0.65)' }}>
            Notice your shoulders. Notice your jaw.
          </p>
          <MomentReflection
            momentId="spiralling"
            textColor="rgba(247,244,239,0.75)"
            pillBg="rgba(216,226,220,0.08)"
            pillBorder="rgba(216,226,220,0.3)"
            pillText="#f7f4ef"
            accentColor="#8aa89a"
          />
        </div>
      )}
    </MomentChrome>
  );
}
