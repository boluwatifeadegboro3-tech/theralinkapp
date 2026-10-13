import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { X } from 'lucide-react';
import { getActiveActivity, clearActiveActivity, type ActiveActivity } from '@/lib/activeActivity';

/** One calm line offering to pick up an exercise left part-way through. */
export function ResumeActivityCard({ embedded = false }: { embedded?: boolean } = {}) {
  const [a, setA] = useState<ActiveActivity | null>(() => getActiveActivity());

  useEffect(() => {
    const sync = () => setA(getActiveActivity());
    window.addEventListener('theralink:activity-changed', sync);
    window.addEventListener('focus', sync);
    return () => {
      window.removeEventListener('theralink:activity-changed', sync);
      window.removeEventListener('focus', sync);
    };
  }, []);

  if (!a) return null;

  // Embedded in the Today hero card: a slim one-line link instead of its
  // own bordered row, so it reads as a quiet aside above the focus plan
  // rather than a fourth stacked card.
  if (embedded) {
    return (
      <div className="mb-3 flex items-center justify-between gap-2">
        <Link to={a.route} className="text-xs font-semibold text-primary hover:underline truncate">
          Continue: {a.title} · step {Math.min(a.step + 1, a.total)} of {a.total} →
        </Link>
        <button
          type="button"
          aria-label="Dismiss"
          onClick={() => clearActiveActivity()}
          className="shrink-0 rounded-md p-1 text-muted-foreground hover:text-foreground"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-3 rounded-xl border border-border bg-card px-4 py-3">
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium text-foreground truncate">Pick up where you left off</p>
        <p className="text-xs text-muted-foreground truncate">
          {a.title} · step {Math.min(a.step + 1, a.total)} of {a.total}
        </p>
      </div>
      <Link
        to={a.route}
        className="rounded-lg bg-primary px-3 py-1.5 text-sm font-medium text-primary-foreground"
      >
        Resume
      </Link>
      <button
        type="button"
        aria-label="Dismiss"
        onClick={() => clearActiveActivity()}
        className="rounded-md p-1.5 text-muted-foreground hover:text-foreground"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}
