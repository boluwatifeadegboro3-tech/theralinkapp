import { useNavigate } from 'react-router-dom';
import { formatDistanceToNow } from 'date-fns';
import { BookmarkCheck, Check, ChevronRight, X } from 'lucide-react';
import { useSavedWork } from '@/hooks/useSavedWork';

/** Recent saved work from the therapeutic tools, reachable from home. */
export function SavedWorkCard() {
  const { items, loading, markDone, remove } = useSavedWork(5);
  const navigate = useNavigate();

  if (loading || items.length === 0) return null;

  return (
    <section className="bg-card border border-border/50 rounded-xl p-4">
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-sm font-semibold text-foreground flex items-center gap-2">
          <BookmarkCheck className="h-4 w-4 text-primary" />
          Your saved work
        </h2>
        <button
          onClick={() => navigate('/saved')}
          className="text-xs text-primary hover:underline"
        >
          See all
        </button>
      </div>


      <ul className="space-y-1.5">
        {items.map((item) => (
          <li
            key={`${item.kind}-${item.id}`}
            className="flex items-center gap-1 rounded-lg px-1 hover:bg-muted/60 transition-colors"
          >
            <button
              onClick={() => navigate(item.route)}
              className="flex-1 min-w-0 text-left flex items-center justify-between gap-3 rounded-lg px-1.5 py-2"
            >
              <div className="min-w-0">
                <p className="text-sm text-foreground truncate">{item.label}</p>
                {item.preview && (
                  <p className="text-xs text-muted-foreground truncate">{item.preview}</p>
                )}
                <p className="text-[11px] text-muted-foreground/80 truncate">{item.source}</p>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <span className="text-[11px] text-muted-foreground hidden sm:inline">
                  {formatDistanceToNow(new Date(item.createdAt), { addSuffix: true })}
                </span>
                <ChevronRight className="h-3.5 w-3.5 text-muted-foreground" />
              </div>
            </button>
            <button
              type="button"
              onClick={() => markDone(item)}
              aria-label={`Mark ${item.label} as done`}
              title="Mark as done"
              className="p-1.5 rounded-md text-muted-foreground hover:text-primary hover:bg-background transition-colors"
            >
              <Check className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => remove(item)}
              aria-label={`Remove ${item.label} from saved work`}
              title="Remove from saved work"
              className="p-1.5 rounded-md text-muted-foreground hover:text-destructive hover:bg-background transition-colors"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

