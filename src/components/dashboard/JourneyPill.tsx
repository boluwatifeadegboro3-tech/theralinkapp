import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, ChevronDown, X } from 'lucide-react';
import { useAuth } from '@/lib/auth';
import { useFirstDayChecklist } from '@/hooks/useFirstDayChecklist';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from '@/components/ui/sheet';
import { cn } from '@/lib/utils';

const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

/**
 * Minimal pinned progress pill — replaces the large Start Here card.
 * Hides after 7 days, on dismissal, or once 5/5 complete.
 */
export function JourneyPill() {
  const navigate = useNavigate();
  const { profile } = useAuth();
  const { items, completed, total, loading, dismissed, dismiss, journey } =
    useFirstDayChecklist();
  const [open, setOpen] = useState(false);

  if (loading || dismissed) return null;
  if (completed >= total) return null;

  const accountAgeMs = profile?.created_at
    ? Date.now() - new Date(profile.created_at).getTime()
    : 0;
  if (accountAgeMs > WEEK_MS) return null;

  const remaining = items.filter((i) => !i.done);

  return (
    <>
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => setOpen(true)}
          className={cn(
            'inline-flex items-center gap-2 h-9 pl-3 pr-2.5 rounded-full',
            'bg-primary/8 border border-primary/15 text-foreground/85',
            'hover:bg-primary/12 hover:border-primary/25 transition-colors'
          )}
          aria-label={`Your journey: ${completed} of ${total} complete`}
        >
          <span className="h-1.5 w-1.5 rounded-full bg-primary" aria-hidden />
          <span className="text-xs font-medium">Your Journey</span>
          <span className="text-xs text-muted-foreground">· {completed}/{total}</span>
          <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
        </button>
        <button
          type="button"
          onClick={dismiss}
          className="p-1 text-muted-foreground/60 hover:text-foreground transition-colors"
          aria-label="Dismiss journey pill"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent side="bottom" className="rounded-t-2xl max-h-[85vh] overflow-y-auto">
          <SheetHeader className="text-left">
            <SheetTitle className="font-display font-light text-xl">
              Your first <em className="text-gold not-italic italic">Theralink journey</em>
            </SheetTitle>
            <SheetDescription className="text-xs leading-relaxed">
              A 5-step gentle intro that mirrors how Theralink works day-to-day: notice how
              you feel, meet a Companion for what you're carrying, try one body-first skill,
              write one honest line, and find people on a similar path. About 10 minutes
              total — pause anytime, pick up where you left off.
            </SheetDescription>
          </SheetHeader>

          <div className="mt-4 mb-3 flex items-center justify-between text-xs text-muted-foreground">
            <span>{completed} of {total} complete</span>
            <span>Built around {journey.builtAround}</span>
          </div>
          <div className="h-1.5 rounded-full bg-muted overflow-hidden mb-5">
            <div
              className="h-full bg-primary transition-all duration-500"
              style={{ width: `${Math.round((completed / total) * 100)}%` }}
            />
          </div>

          {remaining.length === 0 ? (
            <p className="text-sm text-muted-foreground py-4 text-center">
              You've finished every step. Beautifully done.
            </p>
          ) : (
            <ul className="space-y-1.5 pb-4">
              {remaining.map((item) => (
                <li key={item.key}>
                  <button
                    type="button"
                    onClick={() => { setOpen(false); navigate(item.to); }}
                    className="w-full flex items-center gap-3 rounded-xl px-3 py-3 text-left bg-background hover:bg-muted/60 border-[1.5px] border-card-border transition-colors"
                  >
                    <span className="flex-1 min-w-0">
                      <span className="block text-sm font-medium text-foreground">{item.label}</span>
                      <span className="block text-xs text-muted-foreground truncate">{item.description}</span>
                    </span>
                    <ArrowRight className="h-4 w-4 text-muted-foreground shrink-0" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </SheetContent>
      </Sheet>
    </>
  );
}
