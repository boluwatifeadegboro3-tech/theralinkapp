import { Link } from 'react-router-dom';
import { ArrowRight, Target } from 'lucide-react';
import { useFocusAreas } from '@/hooks/useFocusAreas';
import { LIFE_EXPERIENCE_GROUPS } from '@/lib/lifeExperiences';

// Build id → label map from taxonomy
const ID_TO_LABEL: Record<string, string> = (() => {
  const map: Record<string, string> = {};
  try {
    for (const g of LIFE_EXPERIENCE_GROUPS as any[]) {
      for (const item of g.items || []) {
        map[item.id] = item.label;
      }
    }
  } catch { /* taxonomy shape may vary */ }
  return map;
})();

export function FocusAreasMiniCard() {
  const { ids, customEntries, loading } = useFocusAreas();
  const labels = [
    ...ids.map((id) => ID_TO_LABEL[id]).filter(Boolean),
    ...customEntries,
  ].slice(0, 3);

  return (
    <div className="rounded-[20px] bg-card border border-card-border p-5 flex flex-col gap-3 h-full">
      <div className="flex items-center justify-between">
        <p className="eyebrow" style={{ color: 'hsl(var(--sage))' }}>Your focus</p>
        <Link to="/profile/focus-areas" className="text-muted-foreground hover:text-primary transition-colors" aria-label="Edit focus areas">
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {loading ? (
        <div className="space-y-2">
          <div className="h-6 rounded-md bg-muted/40 animate-pulse" />
          <div className="h-6 rounded-md bg-muted/40 animate-pulse w-2/3" />
        </div>
      ) : labels.length === 0 ? (
        <Link to="/profile/focus-areas" className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors">
          <Target className="h-4 w-4" />
          Set your focus areas
        </Link>
      ) : (
        <ul className="space-y-1.5">
          {labels.map((label, i) => (
            <li
              key={i}
              className="text-sm text-foreground leading-snug px-3 py-2 rounded-lg bg-primary/5 border border-primary/10"
            >
              {label}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
