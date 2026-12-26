import { lazy, Suspense, useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Wind, Droplets, Hand, LifeBuoy, Waves } from 'lucide-react';
import { useAuth } from '@/lib/auth';
import { useSay } from '@/i18n/plain';
import { HomeRowText, homeRowClass } from '@/components/dashboard/HomeRow';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';

/**
 * The one calm entry point: a two-minute body reset, or the longer guided
 * help for spiralling thoughts. Replaces the separate "I'm spiraling" tile.
 */
/** Pages where a one-tap calm button helps; exercise pages already are calm tools. */
const SHOW_ON = [/^\/dashboard/, /^\/library/, /^\/toolkit/, /^\/tools$/, /^\/progress/, /^\/history/, /^\/my-therapist/, /^\/journal/, /^\/profile/];

// The guided spiral help is large, so it only loads once someone picks it.
const SpiralSessionModal = lazy(() => import('@/components/emergency/spiral-v2/SpiralSessionModal').then((m) => ({ default: m.SpiralSessionModal })));

const RESETS = [
  { to: '/emergency-calm?start=breathing', label: 'Breathe with me', hint: 'Follow the circle', Icon: Wind },
  { to: '/tools/cold-reset', label: 'Cold water reset', hint: 'Calm your body fast', Icon: Droplets },
  { to: '/moments/ground', label: '5-4-3-2-1 grounding', hint: 'Come back to the room', Icon: Hand },
];

export function CalmNowButton({ variant = 'card' }: { variant?: 'card' | 'pill' | 'tile' | 'round' | 'row' } = {}) {
  const { user } = useAuth();
  const say = useSay();
  const location = useLocation();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [spiralOpen, setSpiralOpen] = useState(false);
  // Returning from a Calm now option lands back on the picker until it is closed.
  const params = new URLSearchParams(location.search);
  const reopen = params.get('calm') === '1';
  useEffect(() => {
    if (!reopen) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- consumes a one-shot ?calm=1 marker from the URL (external), then removes it
    setOpen(true);
    params.delete('calm');
    const q = params.toString();
    navigate(`${location.pathname}${q ? `?${q}` : ''}`, { replace: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reopen]);
  if (!user || !SHOW_ON.some((re) => re.test(location.pathname))) return null;
  const backParams = new URLSearchParams(location.search);
  backParams.set('calm', '1');
  const back = encodeURIComponent(`${location.pathname}?${backParams.toString()}`);

  return (
    <>
      {variant === 'round' ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label={say('Calm now')}
          className="w-full rounded-2xl py-1 text-center text-[14.5px] font-medium text-foreground tactile focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <span className="mx-auto mb-2 flex h-[58px] w-[58px] items-center justify-center rounded-full bg-sage-pale text-forest"><Wind className="h-[22px] w-[22px]" strokeWidth={1.7} aria-hidden="true" /></span>
          {say('Calm')}
        </button>
      ) : variant === 'row' ? (
        <button type="button" onClick={() => setOpen(true)} className={homeRowClass}>
          <HomeRowText title={say('Calm now')} hint={say('When it feels like too much')} />
        </button>
      ) : variant === 'tile' ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="flex min-h-[84px] w-full flex-col items-center justify-center gap-1.5 rounded-2xl bg-sage-pale px-2 text-center text-[13px] font-semibold text-forest tactile hover:bg-sage-pale/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
          <Wind className="h-5 w-5" aria-hidden="true" />
          {say('Calm now')}
        </button>
      ) : variant === 'pill' ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-primary px-6 text-[15px] font-medium text-primary-foreground shadow-sm tactile hover:bg-primary/90 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
          <Wind className="h-4 w-4" aria-hidden="true" />
          {say('Calm now')}
        </button>
      ) : (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex w-full items-center gap-3 rounded-2xl border border-card-border bg-card px-4 py-3 text-left tactile hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary"><Wind className="h-4 w-4" aria-hidden="true" /></span>
        <span className="min-w-0 flex-1"><span className="block text-sm font-semibold text-foreground">{say('Calm now')}</span><span className="block text-xs text-muted-foreground">{say("Two-minute body reset, or help when you're spiralling")}</span></span>
      </button>
      )}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle className="text-2xl">{say('Pick one. Start now.')}</DialogTitle>
            <DialogDescription>{say('Calm your body first. Each takes about two minutes.')}</DialogDescription>
          </DialogHeader>
          <div className="grid gap-3">
            {RESETS.map(({ to, label, hint, Icon }) => (
              <button
                key={to}
                type="button"
                onClick={() => { setOpen(false); navigate(`${to}${to.includes('?') ? '&' : '?'}returnTo=${back}`); }}
                className="flex min-h-[72px] items-center gap-4 rounded-2xl border border-border bg-card p-4 text-left tactile hover:border-primary/30 hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary"><Icon className="h-6 w-6" aria-hidden="true" /></span>
                <span><span className="block text-lg font-semibold text-foreground">{say(label)}</span><span className="block text-sm text-muted-foreground">{say(hint)}</span></span>
              </button>
            ))}
          </div>
          <div className="mt-1 border-t border-border pt-3">
                        <button
              type="button"
              onClick={() => { setOpen(false); setSpiralOpen(true); }}
              className="flex min-h-[72px] w-full items-center gap-4 rounded-2xl border border-border bg-card p-4 text-left tactile hover:border-primary/30 hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary"><Waves className="h-6 w-6" aria-hidden="true" /></span>
              <span><span className="block text-lg font-semibold text-foreground">{say("I'm spiralling")}</span><span className="block text-sm text-muted-foreground">{say("Guided help when you're spiralling. A few minutes.")}</span></span>
            </button>
          </div>
          <Link to="/get-help" onClick={() => setOpen(false)} className="mt-1 flex items-center justify-center gap-2 rounded-xl border border-destructive/40 p-3 text-sm font-semibold text-destructive">
            <LifeBuoy className="h-4 w-4" aria-hidden="true" /> {say('In danger? Get urgent help')}
          </Link>
        </DialogContent>
      </Dialog>
      {spiralOpen && (
        <Suspense fallback={null}>
          <SpiralSessionModal open={spiralOpen} onOpenChange={(next) => { setSpiralOpen(next); if (!next) setOpen(true); }} />
        </Suspense>
      )}
    </>
  );
}
