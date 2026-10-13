import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Wind, Pencil, Target } from 'lucide-react';
import { MomentChrome } from '@/components/moments/MomentChrome';
import { MomentReflection } from '@/components/moments/MomentReflection';
import { usePageMeta } from '@/hooks/usePageMeta';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/integrations/supabase/client';

const CREAM = '#eef2f8';
const SOFT = 'rgba(238,242,248,0.62)';

type ToolId = 'breath' | 'dump' | 'scan';

const BREATH_PHASES = [
  { name: 'breathe in', secs: 4 },
  { name: 'hold', secs: 7 },
  { name: 'breathe out', secs: 8 },
];

/** 01 · I can't sleep — midnight navy, faint stars, slow tools only. */
export default function CantSleep() {
  usePageMeta({ title: "Can't sleep. Theralink", description: '' });
  const { t } = useTranslation('moments');
  const navigate = useNavigate();
  const { user } = useAuth();
  const [tool, setTool] = useState<ToolId | null>(null);
  const [done, setDone] = useState(false);
  // "How are you feeling now?" only comes after all three things are done.
  // Finishing one moves straight into the next one — no detour back to the
  // list in between.
  const [completed, setCompleted] = useState<ToolId[]>([]);

  // The Brain Dump step's writing was previously pure local state inside
  // BrainDump, discarded the instant it unmounted — same gap already fixed
  // for Overthinking's "write it down" step.
  const persistDump = async (text: string) => {
    const trimmed = text.trim();
    if (!user?.id || !trimmed) return;
    try {
      await supabase.from('user_tool_entries').insert({
        user_id: user.id,
        tool_type: 'cant_sleep_write',
        entry_data: { thought: trimmed },
      });
    } catch { /* best-effort */ }
  };

  const TOOLS: { id: ToolId; icon: typeof Wind; label: string; body: string }[] = [
    { id: 'breath', icon: Wind, label: t('cant_sleep.toolBreathLabel'), body: t('cant_sleep.toolBreathBody') },
    { id: 'dump', icon: Pencil, label: t('cant_sleep.toolDumpLabel'), body: t('cant_sleep.toolDumpBody') },
    { id: 'scan', icon: Target, label: t('cant_sleep.toolScanLabel'), body: t('cant_sleep.toolScanBody') },
  ];
  const nextTool = TOOLS.find((tl) => !completed.includes(tl.id)) ?? null;

  const finishTool = (id: ToolId, text?: string) => {
    if (id === 'dump' && text) void persistDump(text);
    const next = completed.includes(id) ? completed : [...completed, id];
    setCompleted(next);
    if (next.length >= TOOLS.length) {
      setTool(null);
      setDone(true);
      return;
    }
    const upcoming = TOOLS.find((tl) => !next.includes(tl.id));
    setTool(upcoming ? upcoming.id : null);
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
            {t('cant_sleep.headingPlain')} <em>{t('cant_sleep.headingEmphasis')}</em>
          </h1>
          <p className="text-center text-[13.5px] mt-2" style={{ color: SOFT }}>
            {t('cant_sleep.subtitle')}
          </p>

          <p
            className="text-[14px] italic text-center mt-6 mb-3 px-2"
            style={{ fontFamily: "'Cormorant Garamond', serif", color: 'rgba(238,242,248,0.8)' }}
          >
            “{t('cant_sleep.quote')}”
          </p>
          <p className="text-[12.5px] text-center mb-6 px-2" style={{ color: SOFT }}>
            ⓘ {t('cant_sleep.howItWorks')}
          </p>

          {completed.length > 0 && nextTool && (
            <p className="text-center text-[13px] mb-3" style={{ color: SOFT }}>
              {t('cant_sleep.progressNote', { count: completed.length, total: TOOLS.length, next: nextTool.label.toLowerCase() })}
            </p>
          )}

          <div className="flex flex-col gap-2.5">
            {TOOLS.map((tl) => {
              const Icon = tl.icon;
              const isDone = completed.includes(tl.id);
              const isNext = nextTool?.id === tl.id && completed.length > 0;
              return (
                <button
                  key={tl.id}
                  type="button"
                  onClick={() => setTool(tl.id)}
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
                      {tl.label}{isDone ? t('cant_sleep.doneSuffix') : ''}
                    </span>
                    <span className="block text-[12.5px]" style={{ color: SOFT }}>{tl.body}</span>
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
              {t('cant_sleep.talkToThera')}
            </button>
            <button
              type="button"
              onClick={() => setTool('breath')}
              className="px-5 py-2.5 rounded-full text-[13px]"
              style={{ background: 'rgba(223,231,245,0.1)', border: '1px solid rgba(223,231,245,0.22)', color: CREAM }}
            >
              {t('cant_sleep.justBreathe')}
            </button>
          </div>
        </div>
      )}

      {tool === 'breath' && !done && <SleepBreath onDone={() => finishTool('breath')} />}
      {tool === 'dump' && !done && <BrainDump onDone={(text) => finishTool('dump', text)} />}
      {tool === 'scan' && !done && <BodyScan onDone={() => finishTool('scan')} />}

      {done && (
        <div className="flex-1 flex flex-col items-center justify-center pt-8">
          <p
            className="text-[22px] italic text-center"
            style={{ fontFamily: "'Cormorant Garamond', serif", color: CREAM }}
          >
            {t('cant_sleep.done')}
          </p>
          <p className="text-[13px] text-center mt-1.5" style={{ color: SOFT }}>
            {t('cant_sleep.doneBody')}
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
  const { t } = useTranslation('moments');
  const [idx, setIdx] = useState(0);
  const [count, setCount] = useState(BREATH_PHASES[0].secs);
  const [round, setRound] = useState(1);
  const startRef = useRef(performance.now());
  const total = BREATH_PHASES.reduce((s, p) => s + p.secs, 0);
  // The circle must be visibly animating the instant this screen opens — no
  // dead first frame. It mounts at a neutral scale, then on the very next
  // paint we flip to the phase's target scale so the CSS transition kicks
  // off immediately instead of the browser just painting the end state.
  const [animateIn, setAnimateIn] = useState(false);

  useEffect(() => {
    const raf1 = requestAnimationFrame(() => setAnimateIn(true));
    return () => cancelAnimationFrame(raf1);
  }, []);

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

  const phaseLabel = idx === 0 ? t('cant_sleep.breatheIn') : idx === 1 ? t('cant_sleep.hold') : t('cant_sleep.breatheOut');
  const targetScale = idx === 2 ? 0.72 : 1.16;
  const scale = animateIn ? targetScale : 1;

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
          transition: `transform ${BREATH_PHASES[idx].secs}s ease-in-out`,
        }}
      >
        <span className="text-[13px] italic mb-1" style={{ fontFamily: "'Cormorant Garamond', serif" }}>
          {phaseLabel}
        </span>
        <span className="text-[28px]" style={{ fontFamily: "'DM Mono', monospace" }}>{count}</span>
      </div>
      <p className="text-[12px] mt-8" style={{ color: SOFT, letterSpacing: '1px' }}>
        {t('cant_sleep.roundOf6', { round })}
      </p>
      <button type="button" onClick={onDone} className="mt-4 text-[12.5px] underline" style={{ color: SOFT }}>
        {t('cant_sleep.thatsEnough')}
      </button>
    </div>
  );
}

function BrainDump({ onDone }: { onDone: (text: string) => void }) {
  const { t } = useTranslation('moments');
  const [text, setText] = useState('');
  return (
    <div className="flex-1 flex flex-col pt-6">
      <p className="text-[20px] italic" style={{ fontFamily: "'Cormorant Garamond', serif", color: CREAM }}>
        {t('cant_sleep.brainDumpHeading')}
      </p>
      <p className="text-[13px] mt-1.5" style={{ color: SOFT }}>
        {t('cant_sleep.brainDumpBody')}
      </p>
      <textarea
        autoFocus
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={9}
        placeholder={t('cant_sleep.brainDumpPlaceholder')}
        className="mt-5 w-full rounded-2xl p-4 text-[14px] bg-transparent outline-none resize-none"
        style={{ border: '1px solid rgba(223,231,245,0.18)', color: CREAM }}
      />
      <button
        type="button"
        onClick={() => onDone(text)}
        className="mt-4 w-full rounded-full py-3 text-[13.5px]"
        style={{ background: 'rgba(223,231,245,0.12)', border: '1px solid rgba(223,231,245,0.22)', color: CREAM }}
      >
        {t('cant_sleep.leaveItHere')}
      </button>
    </div>
  );
}

function BodyScan({ onDone }: { onDone: () => void }) {
  const { t } = useTranslation('moments');
  const SCAN_PARTS = [
    t('cant_sleep.scanPart1'), t('cant_sleep.scanPart2'), t('cant_sleep.scanPart3'),
    t('cant_sleep.scanPart4'), t('cant_sleep.scanPart5'), t('cant_sleep.scanPart6'),
    t('cant_sleep.scanPart7'), t('cant_sleep.scanPart8'), t('cant_sleep.scanPart9'),
  ];
  const [i, setI] = useState(0);
  useEffect(() => {
    const id = setInterval(() => {
      setI((prev) => {
        if (prev >= SCAN_PARTS.length - 1) { clearInterval(id); onDone(); return prev; }
        return prev + 1;
      });
    }, 9000);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [onDone]);

  return (
    <div className="flex-1 flex flex-col items-center justify-center min-h-[420px] text-center">
      <p className="text-[12px] uppercase mb-4" style={{ color: SOFT, letterSpacing: '2px' }}>
        {t('cant_sleep.bodyScanLabel')}
      </p>
      <p className="text-[24px] italic" style={{ fontFamily: "'Cormorant Garamond', serif", color: CREAM }}>
        {t('cant_sleep.letPartRest', { part: SCAN_PARTS[i] })}
      </p>
      <p className="text-[12.5px] mt-3" style={{ color: SOFT }}>
        {t('cant_sleep.scanProgress', { current: i + 1, total: SCAN_PARTS.length })}
      </p>
      <button type="button" onClick={onDone} className="mt-8 text-[12.5px] underline" style={{ color: SOFT }}>
        {t('cant_sleep.thatsEnough')}
      </button>
    </div>
  );
}
