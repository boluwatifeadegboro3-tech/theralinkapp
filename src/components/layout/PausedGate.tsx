import type { ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Lock } from 'lucide-react';
import { useAuth } from '@/lib/auth';
import { useSay } from '@/i18n/plain';
import { SplashScreen } from '@/components/SplashScreen';
import { PAUSABLE_AREAS, type PausableArea } from '@/config/pausedAreas';
import { usePausedAreas } from '@/hooks/usePausedAreas';

/** The calm notice shown in place of a paused part of the app. */
export function PausedNotice({ name }: { name: string }) {
  const say = useSay();
  const { user } = useAuth();
  return (
    <main className="bg-background">
      {/* The card sits one level down: the app widens any width-capped block placed directly in a page. */}
      <div className="flex min-h-[80dvh] items-center justify-center px-6 py-16">
      <div className="w-full max-w-md rounded-3xl border border-card-border bg-card px-6 py-10 text-center">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-muted text-muted-foreground">
          <Lock className="h-6 w-6" strokeWidth={1.6} aria-hidden="true" />
        </span>
        <p className="mt-5 text-sm font-medium text-muted-foreground">{say(name)}</p>
        <h1 className="mt-1 font-display text-2xl text-foreground">{say('Paused for now')}</h1>
        <p className="mt-3 text-[15px] leading-relaxed text-muted-foreground">
          {say('This part of Theralink is paused for now. Nothing you saved has been removed.')}
        </p>
        <Link
          to={user ? '/dashboard' : '/'}
          className="mt-7 inline-flex min-h-11 items-center justify-center rounded-full bg-primary px-6 text-sm font-medium text-primary-foreground hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
          {say('Back to Home')}
        </Link>
      </div>
      </div>
    </main>
  );
}

/**
 * Wraps the screens of a part an admin can pause. While it is paused, everyone
 * except admins gets the notice. Nothing is deleted, and unpausing brings the
 * screen straight back.
 */
export function PausedGate({ area: id, children }: { area: PausableArea['id']; children: ReactNode }) {
  const location = useLocation();
  const individualRead = id === 'library' && new URLSearchParams(location.search).has('guide');
  const area = PAUSABLE_AREAS.find((a) => a.id === id)!;
  const { loading } = useAuth();
  const { isLoading, isClosedFor } = usePausedAreas();
  // Reads stay instant for visitors; the other parts wait so the screen never flashes before the notice.
  if (!area.signedInOnly && (isLoading || loading)) return <SplashScreen />;
  if (!individualRead && isClosedFor(area)) return <PausedNotice name={area.name} />;
  return <>{children}</>;
}
