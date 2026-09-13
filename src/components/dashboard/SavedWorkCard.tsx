import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { formatDistanceToNow } from '@/lib/dateFormat';
import { BookmarkCheck, Check, ChevronDown, ChevronRight, X } from 'lucide-react';
import { useSavedWork } from '@/hooks/useSavedWork';

const OPEN_KEY = 'theralink:saved_work_open';

/** Recent saved work from the therapeutic tools, folded away until needed. */
export function SavedWorkCard() {
  const { items, loading, markDone, remove } = useSavedWork(5);
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    try { setOpen(localStorage.getItem(OPEN_KEY) === '1'); } catch { /* ignore */ }
  }, []);

  const toggle = () => {
    setOpen((prev) => {
      const next = !prev;
      try { localStorage.setItem(OPEN_KEY, next ? '1' : '0'); } catch { /* ignore */ }
      return next;
    });
  };

  if (loading || items.length === 0) return null;

  return (
    <section className="bg-card border border-border/50 rounded-xl">
      <button
        type="button"
        onClick={toggle}
        aria-expanded={open}
        className="w-full flex items-center justify-between gap-3 p-4 text-left"
      >
        <span className="text-sm font-semibold text-foreground flex items-center gap-2">
          <BookmarkCheck className="h-4 w-4 text-primary" />
          Your saved work
          <span className="text-xs font-normal text-muted-foreground">
            {items.length} {items.length === 1 ? 'item' : 'items'} waiting
          </span>
        </span>
        <ChevronDown
          className={`h-4 w-4 text-muted-foreground transition-transform ${open ? 'rotate-180' : ''}`}
        />
      </button>

      {open && (
        <div className="px-4 pb-4">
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
                  className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11.5px] font-medium text-muted-foreground hover:text-primary hover:bg-background transition-colors"
                >
                  <Check className="h-3.5 w-3.5" />
                  Done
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

          <button
            onClick={() => navigate('/saved')}
            className="mt-3 text-xs text-primary hover:underline"
          >
            See all
          </button>
        </div>
      )}
    </section>
  );
}
