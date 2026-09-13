import { useNavigate } from 'react-router-dom';
import { formatDistanceToNow } from '@/lib/dateFormat';
import { ArrowLeft, BookmarkCheck, Check, ChevronRight, X } from 'lucide-react';
import { useSavedWork } from '@/hooks/useSavedWork';
import { usePageMeta } from '@/hooks/usePageMeta';

/** Everything the user started and can come back to, deep-linked to where it lives. */
export default function Saved() {
  const { items, loading, markDone, remove } = useSavedWork(100);
  const navigate = useNavigate();

  usePageMeta({
    title: 'Your saved work | TheraLink',
    description: 'Pick up anything you started: tools, tracks and journal drafts, all in one place.',
  });

  return (
    <div className="min-h-screen bg-background pb-24">
      <div className="max-w-2xl mx-auto px-4 pt-6">
        <button
          onClick={() => navigate('/dashboard')}
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground mb-4"
        >
          <ArrowLeft className="h-4 w-4" /> Back to dashboard
        </button>

        <h1 className="text-xl font-semibold text-foreground flex items-center gap-2 mb-1">
          <BookmarkCheck className="h-5 w-5 text-primary" />
          Your saved work
        </h1>
        <p className="text-sm text-muted-foreground mb-5">
          Things you started and can come back to. Finished items leave this list.
        </p>

        {loading && <p className="text-sm text-muted-foreground">Loading…</p>}

        {!loading && items.length === 0 && (
          <div className="bg-card border border-border/50 rounded-xl p-6 text-center">
            <p className="text-sm text-muted-foreground">
              Nothing waiting for you right now. Anything you start and do not finish will show up here.
            </p>
          </div>
        )}

        <ul className="space-y-2">
          {items.map((item) => (
            <li
              key={`${item.kind}-${item.id}`}
              className="flex items-center gap-1 bg-card border border-border/50 rounded-xl px-2 hover:bg-muted/40 transition-colors"
            >
              <button
                onClick={() => navigate(item.route)}
                className="flex-1 min-w-0 text-left flex items-center justify-between gap-3 px-2 py-3"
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
                  <ChevronRight className="h-4 w-4 text-muted-foreground" />
                </div>
              </button>
              <button
                type="button"
                onClick={() => markDone(item)}
                aria-label={`Mark ${item.label} as done`}
                title="Mark as done"
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-medium text-muted-foreground hover:text-primary hover:bg-background transition-colors"
              >
                <Check className="h-4 w-4" />
                Done
              </button>

              <button
                type="button"
                onClick={() => remove(item)}
                aria-label={`Remove ${item.label} from saved work`}
                title="Remove from saved work"
                className="p-2 rounded-md text-muted-foreground hover:text-destructive hover:bg-background transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
