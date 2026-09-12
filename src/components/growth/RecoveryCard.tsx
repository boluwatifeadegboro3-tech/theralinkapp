const INK = 'hsl(var(--ink))';
const INK_SOFT = 'hsl(var(--ink-soft))';
const MUTED = 'hsl(var(--ink-muted))';
const FOREST = 'hsl(var(--forest))';
const CARD = { background: 'hsl(var(--card))', border: '1px solid hsl(var(--card-border))' };

interface Props {
  start: number | null;
  now: number | null;
  faster: number | null;
}

/**
 * How long a hard moment takes to settle, then versus now. Only rendered when
 * there are enough completed hard-moment sessions to say something honest.
 */
export function RecoveryCard({ start, now, faster }: Props) {
  if (start === null || now === null) return null;

  return (
    <div className="rounded-2xl p-5" style={CARD}>
      <p className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: MUTED }}>
        Recovery time
      </p>
      <p className="text-[13px] mt-1 leading-snug" style={{ color: INK_SOFT }}>
        How long it takes you to settle after a hard moment.
      </p>

      <div className="grid grid-cols-2 gap-3 mt-4">
        <div className="rounded-xl p-3.5" style={{ background: 'hsl(var(--cream))' }}>
          <p className="text-[11.5px]" style={{ color: MUTED }}>
            When you started
          </p>
          <p className="text-[22px] font-semibold mt-0.5" style={{ color: INK }}>
            {start} min
          </p>
        </div>
        <div className="rounded-xl p-3.5" style={{ background: '#eef6f1' }}>
          <p className="text-[11.5px]" style={{ color: '#4a7a63' }}>
            Now
          </p>
          <p className="text-[22px] font-semibold mt-0.5" style={{ color: FOREST }}>
            {now} min
          </p>
        </div>
      </div>

      <p className="text-[13.5px] mt-3 leading-snug" style={{ color: INK }}>
        {faster !== null && faster > 5
          ? `You are settling about ${faster}% faster than when you started.`
          : faster !== null && faster < -5
            ? 'Hard moments are taking a bit longer to settle lately. That happens in heavier stretches.'
            : 'Your recovery time is holding roughly steady.'}
      </p>
    </div>
  );
}
