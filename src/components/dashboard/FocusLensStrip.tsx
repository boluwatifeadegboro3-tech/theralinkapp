import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useFocusLens } from '@/hooks/useFocusLens';
import { LIFE_EXPERIENCE_GROUPS } from '@/lib/lifeExperiences';

/**
 * Always-on indicator under the hero greeting showing what the app is focused
 * on right now. Up to 3 chips + "+N more" + inline Edit link.
 * Hidden when the user has nothing selected (FocusSuggestionsCard takes over).
 */
export function FocusLensStrip() {
  const { activeIds, customEntries, hasAny } = useFocusLens();

  const labelByKey = useMemo(() => {
    const m: Record<string, string> = {};
    LIFE_EXPERIENCE_GROUPS.forEach((g) =>
      g.items.forEach((i) => { m[i.id] = i.label; }),
    );
    return m;
  }, []);

  if (!hasAny) return null;

  const labels = [
    ...activeIds.map((id) => labelByKey[id]).filter(Boolean),
    ...customEntries,
  ];
  const shown = labels.slice(0, 3);
  const extra = labels.length - shown.length;

  return (
    <div className="px-5 md:px-8 mt-4 max-w-xl mx-auto md:mx-0">
      <div className="rounded-2xl border border-border/40 bg-card/60 px-4 py-3">
        <div className="flex items-center justify-between gap-3 mb-2">
          <p className="eyebrow" style={{ color: 'hsl(var(--sage))' }}>You're focused on</p>
          <Link
            to="/profile/focus-areas"
            className="text-xs text-primary hover:underline shrink-0"
          >
            Edit
          </Link>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {shown.map((label) => (
            <span
              key={label}
              className="px-2.5 py-1 rounded-full text-xs bg-primary/10 text-foreground border border-primary/20 leading-snug"
            >
              {label}
            </span>
          ))}
          {extra > 0 && (
            <span className="px-2.5 py-1 rounded-full text-xs text-muted-foreground">
              +{extra} more
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
