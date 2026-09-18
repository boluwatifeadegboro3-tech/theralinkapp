import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Wind, Pencil, Target } from 'lucide-react';
import { MomentChrome } from '@/components/moments/MomentChrome';
import { MomentReflection } from '@/components/moments/MomentReflection';
import { usePageMeta } from '@/hooks/usePageMeta';

const CREAM = '#eef2f8';
const SOFT = 'rgba(238,242,248,0.62)';

type ToolId = 'breath' | 'dump' | 'scan';

const TOOLS: { id: ToolId; icon: typeof Wind; label: string; body: string }[] = [
  { id: 'breath', icon: Wind, label: '4-7-8 sleep breath', body: 'The rhythm that signals rest' },
  { id: 'dump', icon: Pencil, label: 'Brain dump before bed', body: 'Empty the mind onto the page' },
  { id: 'scan', icon: Target, label: 'Body scan, slowly', body: 'Head to toe. Let each part rest.' },
];

const BREATH_PHASES = [
  { name: 'breathe in', secs: 4 },
  { name: 'hold', secs: 7 },
  { name: 'breathe out', secs: 8 },
];

const SCAN_PARTS = [
  'your forehead', 'your jaw', 'your shoulders', 'your arms and hands',
  'your chest', 'your stomach', 'your hips', 'your legs', 'your feet',
];

/** 01 · I can't sleep — midnight navy, faint stars, slow tools only. */
export default function CantSleep() {
  usePageMeta({ title: "Can't sleep. Theralink", description: '' });
  const navigate = useNavigate();
  const [tool, setTool] = useState<ToolId | null>(null);
  const [done, setDone] = useState(false);
  // "How are you feeling now?" only comes after all three things are done.
  // Finishing one returns to the list and points at the next one.
  const [completed, setCompleted] = useState<ToolId[]>([]);
  const nextTool = TOOLS.find((t) => !completed.includes(t.id)) ?? null;

  const finishTool = (id: ToolId) => {
    const next = completed.includes(id) ? completed : [...completed, id];
    setCompleted(next);
    setTool(null);
    if (next.length >= TOOLS.length) setDone(true);
  };

  const stars = useMemo(
    () => Array.from({ length: 26 }, (_, i) => ({
      left: (i * 37) % 100,
      top: (i * 61) % 88,
      delay: (i % 7) * 0.9,
      size: i % 3 === 0 ? 2.5 : 1.6,
    })),
    [],
  );

  return (
    <MomentChrome
      darkText
      background="linear-gradient(180deg, #0b1224 0%, #131c33 55%, #0d1526 100%)"
    >
      {/* Stars — the only animation, very soft */}
      <div className="pointer-events-none fixed inset-0 z-0" aria-hidden>
        {stars.map((s, i) => (
          <span
            key={i}
            className="absolute rounded-full"
            style={{
              left: `${s.left}%`,
              top: `${s.top}%`,
              width: s.size,
              height: s.size,
              background: '#dfe7f5',
              opacity: 0.35,
              animation: `theralink-star 6s ease-in-out ${s.delay}s infinite`,
            }}
          />
        ))}
        <style>{`@keyframes theralink-star{0%,100%{opacity:.14}50%{opacity:.55}}`}</style>
      </div>

      {!tool && !done && (
        <div className="pt-4">
          {/* Moon */}
          <div className="flex justify-center mb-6">
            <div
              className="rounded-full"
              style={{
                width: 84,
                height: 84,
                background: 'radial-gradient(circle at 35% 35%, #f2f5fb 0%, #c9d5ea 55%, #9fb0ce 100%)',
                boxShadow: '0 0 44px rgba(200,215,240,0.35)',
              }}
            />
          </div>

          <h1
            className="text-[27px] leading-tight text-center"
            style={{ fontFamily: "'Cormorant Garamond', serif", color: CREAM }}
          >
            The night is being long. <em>Let's make it softer.</em>
          </h1>
          <p className="text-center text-[13.5px] mt-2" style={{ color: SOFT }}>
            You don't have to force sleep. Let's ease toward it.
          </p>

          <p
            className="text-[14px] italic text-center mt-6 mb-6 px-2"
            style={{ fontFamily: "'Cormorant Garamond', serif", color: 'rgba(238,242,248,0.8)' }}
          >
            “Put the thoughts down here. The night doesn't need you to solve anything.”
          </p>

          {completed.length > 0 && nextTool && (
            <p className="text-center text-[13px] mb-3" style={{ color: SOFT }}>
              That's {completed.length} of {TOOLS.length}. Next: {nextTool.label.toLowerCase()}.
            </p>
          )}

          <div className="flex flex-col gap-2.5">
            {TOOLS.map((t) => {
              const Icon = t.icon;
              const isDone = completed.includes(t.id);
              const isNext = nextTool?.id === t.id && completed.length > 0;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTool(t.id)}
                  className="flex items-start gap-3 text-left rounded-2xl px-4 py-3.5 transition-colors"
                  style={{
                    background: isNext ? 'rgba(223,231,245,0.14)' : 'rgba(223,231,245,0.06)',
                    border: `1px solid rgba(223,231,245,${isNext ? 0.34 : 0.14})`,
                    color: CREAM,
                    opacity: isDone ? 0.55 : 1,
                  }}
                >
                  <Icon className="h-4 w-4 mt-0.5 shrink-0" strokeWidth={1.5} />
                  <span>
                    <span className="block text-[14px]">
                      {t.label}{isDone ? ' · done' : ''}
                    </span>
                    <span className="block text-[12.5px]" style={{ color: SOFT }}>{t.body}</span>
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center justify-center gap-3 mt-7">
            <button
              type="button"
              onClick={() => navigate('/thera?from=moment_cant_sleep')}
              className="px-5 py-2.5 rounded-full text-[13px]"
              style={{ background: 'rgba(223,231,245,0.1)', border: '1px solid rgba(223,231,245,0.22)', color: CREAM }}
            >
              Talk to Thera
            </button>
            <button
              type="button"
              onClick={() => setTool('breath')}
              className="px-5 py-2.5 rounded-full text-[13px]"
              style={{ background: 'rgba(223,231,245,0.1)', border: '1px solid rgba(223,231,245,0.22)', color: CREAM }}
            >
              Just breathe
            </button>
          </div>
        </div>
      )}

      {tool === 'breath' && !done && <SleepBreath onDone={() => finishTool('breath')} />}
      {tool === 'dump' && !done && <BrainDump onDone={() => finishTool('dump')} />}
      {tool === 'scan' && !done && <BodyScan onDone={() => finishTool('scan')} />}

      {done && (
        <div className="flex-1 flex flex-col items-center justify-center pt-8">
          <p
            className="text-[22px] italic text-center"
            style={{ fontFamily: "'Cormorant Garamond', serif", color: CREAM }}
          >
            That's enough for tonight.
          </p>
          <p className="text-[13px] text-center mt-1.5" style={{ color: SOFT }}>
            Let your eyes close whenever they want to.
          </p>
          <MomentReflection
            momentId="cant_sleep"
            textColor={SOFT}
            pillBg="rgba(223,231,245,0.08)"
            pillBorder="rgba(223,231,245,0.22)"
            pillText={CREAM}
            accentColor="#54648c"
          />
        </div>
      )}
    </MomentChrome>
  );
}

function SleepBreath({ onDone }: { onDone: () => void }) {
  const [idx, setIdx] = useState(0);
  const [count, setCount] = useState(BREATH_PHASES[0].secs);
  const [round, setRound] = useState(1);
  const startRef = useRef(performance.now());
  const total = BREATH_PHASES.reduce((s, p) => s + p.secs, 0);

  useEffect(() => {
    let raf = 0;
    const tick = () => {
      const elapsed = (performance.now() - startRef.current) / 1000;
      const cycles = Math.floor(elapsed / total);
      if (cycles >= 6) { onDone(); return; }
      const inCycle = elapsed - cycles * total;
      let acc = 0; let p = 0;
      for (let i = 0; i < BREATH_PHASES.length; i++) {
        if (inCycle < acc + BREATH_PHASES[i].secs) { p = i; break; }
        acc += BREATH_PHASES[i].secs;
      }
      setIdx(p);
      setCount(Math.max(1, Math.ceil(BREATH_PHASES[p].secs - (inCycle - acc))));
      setRound(cycles + 1);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [onDone, total]);

  const phase = BREATH_PHASES[idx];
  const scale = idx === 2 ? 0.72 : 1.16;

  return (
    <div className="flex-1 flex flex-col items-center justify-center min-h-[420px]">
      <div
        className="rounded-full flex flex-col items-center justify-center"
        style={{
          width: 170,
          height: 170,
          background: 'radial-gradient(circle, rgba(200,215,240,0.28) 0%, rgba(200,215,240,0) 70%)',
          border: '1px solid rgba(200,215,240,0.35)',
          color: CREAM,
          transform: `scale(${scale})`,
          transition: `transform ${phase.secs}s ease-in-out`,
        }}
      >
        <span className="text-[13px] italic mb-1" style={{ fontFamily: "'Cormorant Garamond', serif" }}>
          {phase.name}
        </span>
        <span className="text-[28px]" style={{ fontFamily: "'DM Mono', monospace" }}>{count}</span>
      </div>
      <p className="text-[12px] mt-8" style={{ color: SOFT, letterSpacing: '1px' }}>
        round {round} of 6
      </p>
      <button type="button" onClick={onDone} className="mt-4 text-[12.5px] underline" style={{ color: SOFT }}>
        that's enough
      </button>
    </div>
  );
}

function BrainDump({ onDone }: { onDone: () => void }) {
  const [text, setText] = useState('');
  return (
    <div className="flex-1 flex flex-col pt-6">
      <p className="text-[20px] italic" style={{ fontFamily: "'Cormorant Garamond', serif", color: CREAM }}>
        Put the thoughts down here.
      </p>
      <p className="text-[13px] mt-1.5" style={{ color: SOFT }}>
        The night doesn't need you to solve anything. This stays on this screen.
      </p>
      <textarea
        autoFocus
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={9}
        placeholder="Whatever is still awake in your head…"
        className="mt-5 w-full rounded-2xl p-4 text-[14px] bg-transparent outline-none resize-none"
        style={{ border: '1px solid rgba(223,231,245,0.18)', color: CREAM }}
      />
      <button
        type="button"
        onClick={onDone}
        className="mt-4 w-full rounded-full py-3 text-[13.5px]"
        style={{ background: 'rgba(223,231,245,0.12)', border: '1px solid rgba(223,231,245,0.22)', color: CREAM }}
      >
        Leave it here for the night
      </button>
    </div>
  );
}

function BodyScan({ onDone }: { onDone: () => void }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    const id = setInterval(() => {
      setI((prev) => {
        if (prev >= SCAN_PARTS.length - 1) { clearInterval(id); onDone(); return prev; }
        return prev + 1;
      });
    }, 9000);
    return () => clearInterval(id);
  }, [onDone]);

  return (
    <div className="flex-1 flex flex-col items-center justify-center min-h-[420px] text-center">
      <p className="text-[12px] uppercase mb-4" style={{ color: SOFT, letterSpacing: '2px' }}>
        body scan
      </p>
      <p className="text-[24px] italic" style={{ fontFamily: "'Cormorant Garamond', serif", color: CREAM }}>
        Let {SCAN_PARTS[i]} rest.
      </p>
      <p className="text-[12.5px] mt-3" style={{ color: SOFT }}>
        {i + 1} of {SCAN_PARTS.length} · nothing to do but notice
      </p>
      <button type="button" onClick={onDone} className="mt-8 text-[12.5px] underline" style={{ color: SOFT }}>
        that's enough
      </button>
    </div>
  );
}
