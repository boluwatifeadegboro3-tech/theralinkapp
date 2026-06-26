import { Sparkles } from 'lucide-react';

// Lightweight static mock of the client check in card.
// Shown only on mobile (< md). Pure JSX, no animation beyond CSS fade.
export function MobileHeroVisual() {
  const moods = ['😔', '😕', '😐', '🙂', '😊'];
  // Simple static mood sparkline points (last 7 days)
  const points = [3, 2, 3, 4, 3, 4, 5];
  const max = 5;
  const w = 220;
  const h = 48;
  const stepX = w / (points.length - 1);
  const path = points
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${i * stepX} ${h - (p / max) * h}`)
    .join(' ');

  return (
    <div
      className="md:hidden mx-auto mt-8 mb-2 max-w-[300px] animate-fade-in"
      aria-hidden="true"
    >
      <div className="rounded-2xl border border-border/60 bg-card shadow-md p-4 text-left">
        <div className="flex items-center justify-between mb-3">
          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
            Today's check in
          </p>
          <Sparkles className="h-3.5 w-3.5 text-primary" />
        </div>

        <div className="flex items-center justify-between mb-4">
          {moods.map((m, i) => (
            <button
              key={i}
              type="button"
              tabIndex={-1}
              className={`w-9 h-9 rounded-full flex items-center justify-center text-lg ${
                i === 3
                  ? 'bg-primary/15 ring-2 ring-primary/40'
                  : 'bg-muted/50'
              }`}
            >
              {m}
            </button>
          ))}
        </div>

        <div className="rounded-lg bg-muted/40 p-3 mb-3">
          <p className="text-[11px] font-medium text-muted-foreground mb-1">
            Today's reflection
          </p>
          <p className="text-xs text-foreground/80 leading-relaxed">
            Felt steadier today. The breathing exercise before work helped.
          </p>
        </div>

        <div>
          <p className="text-[11px] font-medium text-muted-foreground mb-1.5">
            Mood · last 7 days
          </p>
          <svg
            width={w}
            height={h}
            viewBox={`0 0 ${w} ${h}`}
            className="w-full h-auto"
            preserveAspectRatio="none"
          >
            <path
              d={path}
              fill="none"
              stroke="hsl(var(--primary))"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {points.map((p, i) => (
              <circle
                key={i}
                cx={i * stepX}
                cy={h - (p / max) * h}
                r="2.5"
                fill="hsl(var(--primary))"
              />
            ))}
          </svg>
        </div>
      </div>
    </div>
  );
}
