import { useNavigate } from 'react-router-dom';
import { Wind, Anchor, Cloud, Flame, HeartCrack, Waves } from 'lucide-react';

/**
 * MomentsGrid — the new spine of the between-sessions experience.
 *
 * Six clinically-distinct acute states. One tap, immediate tool. Zero friction:
 * tapping a moment opens the tool directly, no check-in required first.
 */

interface Moment {
  id: string;
  icon: React.ElementType;
  label: string;
  /** route to navigate to. Optional `?from=moment_<id>` is appended for soft analytics. */
  to: string;
}

const MOMENTS: Moment[] = [
  // The four "calming" moments all land on /emergency-calm so the user always
  // sees the same "You're safe here" chooser and picks what feels right.
  { id: 'spiralling', icon: Waves, label: "I'm spiralling", to: '/emergency-calm' },
  { id: 'overwhelmed', icon: Cloud, label: "I'm overwhelmed", to: '/emergency-calm' },
  { id: 'ground', icon: Anchor, label: 'I need to ground myself', to: '/emergency-calm' },
  { id: 'far-away', icon: Wind, label: 'I feel far away', to: '/emergency-calm' },
  // Anger goes to the therapeutic tools library for active regulation.
  { id: 'angry', icon: Flame, label: "I'm angry", to: '/tools' },
  // Grief lands in the held-space "Sit with this" screen.
  { id: 'grieving', icon: HeartCrack, label: "I'm grieving", to: '/sit' },
];

export function MomentsGrid() {
  const navigate = useNavigate();

  return (
    <section aria-label="Right now">
      <div className="mb-3 flex items-baseline justify-between">
        <p className="eyebrow" style={{ color: '#4a7c6a' }}>Right now</p>
        <p className="text-xs text-muted-foreground">It's okay to just tap.</p>
      </div>
      <div className="grid grid-cols-2 gap-3">
        {MOMENTS.map((m) => {
          const Icon = m.icon;
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => navigate(`${m.to}${m.to.includes('?') ? '&' : '?'}from=moment_${m.id}`)}
              className="group relative rounded-[18px] bg-card border-[1.5px] border-card-border p-4 text-left transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md overflow-hidden"
            >
              <span className="absolute inset-x-0 top-0 h-px bg-primary opacity-0 group-hover:opacity-100 transition-opacity" />
              <div className="w-9 h-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center mb-3 group-hover:bg-primary/20 transition-colors">
                <Icon className="h-4 w-4" />
              </div>
              <p className="font-display text-base font-normal text-foreground leading-tight">
                {m.label}
              </p>
            </button>
          );
        })}
      </div>
    </section>
  );
}
