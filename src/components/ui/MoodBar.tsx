interface MoodBarProps {
  /** 1-10 score */
  value: number;
  /** "mood" → higher is better; "stress" → lower is better */
  type: 'mood' | 'stress';
  className?: string;
}

function colorFor(score: number) {
  // Higher score → greener. Clamp to 1-10.
  const v = Math.max(1, Math.min(10, score));
  if (v <= 2) return 'bg-red-500';
  if (v <= 4) return 'bg-orange-400';
  if (v <= 6) return 'bg-amber-400';
  if (v <= 8) return 'bg-emerald-500';
  return 'bg-green-600';
}

/**
 * Compact horizontal mood/stress bar (6px tall).
 * For "stress", the color logic is inverted (lower stress = greener).
 */
export function MoodBar({ value, type, className = '' }: MoodBarProps) {
  const colorScore = type === 'stress' ? 11 - value : value;
  const color = colorFor(colorScore);
  const widthPct = Math.max(8, Math.min(100, value * 10));

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <div className="relative h-1.5 flex-1 rounded-full bg-muted overflow-hidden">
        <div
          className={`absolute inset-y-0 left-0 rounded-full ${color} transition-[width] duration-300`}
          style={{ width: `${widthPct}%` }}
        />
      </div>
      <span className="text-[11px] font-semibold text-foreground tabular-nums w-4 text-right">
        {value}
      </span>
    </div>
  );
}
