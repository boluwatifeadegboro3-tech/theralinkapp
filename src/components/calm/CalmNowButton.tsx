import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Wind, Droplets, Hand, LifeBuoy } from 'lucide-react';
import { useAuth } from '@/lib/auth';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';

/** Pages where a one-tap calm button helps; exercise pages already are calm tools. */
const SHOW_ON = [/^\/dashboard/, /^\/library/, /^\/toolkit/, /^\/tools$/, /^\/progress/, /^\/history/, /^\/my-therapist/, /^\/journal/, /^\/profile/];

const RESETS = [
  { to: '/sit', label: 'Breathe with me', hint: 'Follow the circle', Icon: Wind },
  { to: '/tools/cold-reset', label: 'Cold water reset', hint: 'Calm your body fast', Icon: Droplets },
  { to: '/moments/ground', label: '5-4-3-2-1 grounding', hint: 'Come back to the room', Icon: Hand },
];

export function CalmNowButton() {
  const { user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  if (!user || !SHOW_ON.some((re) => re.test(location.pathname))) return null;
  const back = encodeURIComponent(location.pathname + location.search);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="fixed right-4 bottom-[calc(5.5rem+env(safe-area-inset-bottom))] z-40 flex items-center gap-2 rounded-full bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 md:bottom-6"
      >
        <Wind className="h-4 w-4" aria-hidden="true" /> Calm now
      </button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle className="text-2xl">Pick one. Start now.</DialogTitle>
            <DialogDescription>Each takes about two minutes.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-3">
            {RESETS.map(({ to, label, hint, Icon }) => (
              <button
                key={to}
                type="button"
                onClick={() => { setOpen(false); navigate(`${to}?returnTo=${back}`); }}
                className="flex min-h-[72px] items-center gap-4 rounded-2xl border border-border bg-card p-4 text-left hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary"><Icon className="h-6 w-6" aria-hidden="true" /></span>
                <span><span className="block text-lg font-semibold text-foreground">{label}</span><span className="block text-sm text-muted-foreground">{hint}</span></span>
              </button>
            ))}
          </div>
          <Link to="/get-help" onClick={() => setOpen(false)} className="mt-1 flex items-center justify-center gap-2 rounded-xl border border-destructive/40 p-3 text-sm font-semibold text-destructive">
            <LifeBuoy className="h-4 w-4" aria-hidden="true" /> In danger? Get urgent help
          </Link>
        </DialogContent>
      </Dialog>
    </>
  );
}
