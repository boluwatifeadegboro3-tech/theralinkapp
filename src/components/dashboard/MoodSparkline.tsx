import { memo, useMemo } from 'react';

interface MoodSparklineProps {
  checkIns: { mood_int: number; created_at: string }[];
}

export const MoodSparkline = memo(function MoodSparkline({ checkIns }: MoodSparklineProps) {
  const { points, checkInCount } = useMemo(() => {
    const now = new Date();
    const sevenDaysAgo = new Date(now);
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);
    sevenDaysAgo.setHours(0, 0, 0, 0);

    const weekCheckIns = checkIns.filter(
      (c) => new Date(c.created_at) >= sevenDaysAgo
    );

    // Group by day, take latest per day
    const byDay = new Map<string, number>();
    for (const c of weekCheckIns) {
      const key = new Date(c.created_at).toDateString();
      byDay.set(key, c.mood_int);
    }

    // Build 7-day array
    const values: (number | null)[] = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date(sevenDaysAgo);
      d.setDate(d.getDate() + i);
      values.push(byDay.get(d.toDateString()) ?? null);
    }

    // Convert to SVG points (120×28)
    const w = 120;
    const h = 28;
    const padding = 4;
    const pts: { x: number; y: number }[] = [];
    for (let i = 0; i < values.length; i++) {
      if (values[i] !== null) {
        const x = padding + (i / 6) * (w - padding * 2);
        // mood 1-10 → y inverted
        const y = h - padding - ((values[i]! - 1) / 9) * (h - padding * 2);
        pts.push({ x, y });
      }
    }

    return { points: pts, checkInCount: byDay.size };
  }, [checkIns]);

  if (points.length === 0) {
    return (
      <span className="text-xs text-muted-foreground">
        0/7 check ins this week
      </span>
    );
  }

  const polyline = points.map((p) => `${p.x},${p.y}`).join(' ');

  return (
    <span className="inline-flex items-center gap-2">
      <svg
        width={120}
        height={28}
        viewBox="0 0 120 28"
        className="shrink-0"
        aria-label="Mood trend this week"
      >
        <polyline
          points={polyline}
          fill="none"
          stroke="hsl(var(--primary))"
          strokeWidth={1.5}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {points.map((p, i) => (
          <circle
            key={i}
            cx={p.x}
            cy={p.y}
            r={2.5}
            fill="hsl(var(--primary))"
          />
        ))}
      </svg>
      <span className="text-xs text-muted-foreground font-medium">
        {checkInCount}/7 this week
      </span>
    </span>
  );
});
