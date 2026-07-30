import { useNavigate } from 'react-router-dom';
import { formatDistanceToNow } from 'date-fns';
import { BookmarkCheck, ChevronRight } from 'lucide-react';
import { useSavedWork } from '@/hooks/useSavedWork';

/** Recent saved work (tools, reflections, assessments) reachable from home. */
export function SavedWorkCard() {
  const { items, loading } = useSavedWork(5);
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
          onClick={() => navigate('/timeline')}
          className="text-xs text-primary hover:underline"
        >
          See all
        </button>
      </div>

      <ul className="space-y-1.5">
        {items.map((item) => (
          <li key={`${item.kind}-${item.id}`}>
            <button
              onClick={() => navigate(item.route)}
              className="w-full text-left flex items-center justify-between gap-3 rounded-lg px-2.5 py-2 hover:bg-muted/60 transition-colors"
            >
              <div className="min-w-0">
                <p className="text-sm text-foreground truncate">{item.label}</p>
                {item.preview && (
                  <p className="text-xs text-muted-foreground truncate">{item.preview}</p>
                )}
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <span className="text-[11px] text-muted-foreground">
                  {formatDistanceToNow(new Date(item.createdAt), { addSuffix: true })}
                </span>
                <ChevronRight className="h-3.5 w-3.5 text-muted-foreground" />
              </div>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
