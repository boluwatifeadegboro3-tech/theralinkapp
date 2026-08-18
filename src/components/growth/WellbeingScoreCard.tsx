const INK = '#1a1a14';
const INK_SOFT = '#5a564e';
const MUTED = '#9e9889';
const FOREST = '#2d4a3e';
const CARD = { background: '#fff', border: '1px solid #ece9e0' };

interface Props {
  score: number;
  changeSinceJoin: number | null;
  message: string;
  hasEnough: boolean;
}

/**
 * One number out of 100, with an honest explanation of what feeds it.
 * The explanation matters more than the number.
 */
export function WellbeingScoreCard({ score, changeSinceJoin, message, hasEnough }: Props) {
  const pctFull = Math.max(0, Math.min(100, score));
  return (
    <div className="rounded-2xl p-5" style={CARD}>
      <p className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: MUTED }}>
        Wellbeing score
      </p>
      <p className="text-[12px] mt-0.5" style={{ color: MUTED }}>
        Higher = better. 0 to 100.
      </p>


      <div className="flex items-end gap-2 mt-2">
        <span className="text-[40px] font-semibold leading-none" style={{ color: FOREST }}>
          {hasEnough ? score : '—'}
        </span>
        <span className="text-[14px] pb-1.5" style={{ color: MUTED }}>
          / 100
        </span>
        {hasEnough && changeSinceJoin !== null && changeSinceJoin !== 0 && (
          <span
            className="ml-auto rounded-full px-2.5 py-1 text-[12px] font-medium"
            style={{
              background: changeSinceJoin > 0 ? '#eef6f1' : '#fbf3f0',
              color: changeSinceJoin > 0 ? '#2d6a4e' : '#a8563f',
            }}
          >
            {changeSinceJoin > 0 ? '+' : ''}
            {changeSinceJoin} since you joined
          </span>
        )}
      </div>

      <div className="mt-3 h-1.5 w-full rounded-full" style={{ background: '#f0ece3' }}>
        <div
          className="h-1.5 rounded-full transition-all"
          style={{ width: `${hasEnough ? pctFull : 0}%`, background: FOREST }}
        />
      </div>

      <p className="text-[13.5px] mt-3 leading-snug" style={{ color: INK }}>
        {message}
      </p>
      <p className="text-[12.5px] mt-2 leading-snug" style={{ color: INK_SOFT }}>
        Why this number: it blends how you have rated your mood and stress recently, how consistently you
        check in, and how often you use reflections, tools or support. It is a rough gauge, not a diagnosis.
      </p>
    </div>
  );
}
