import { useAuth } from '@/lib/auth';
import { CrisisSupportLink } from '@/components/shared/CrisisSupportLink';

/**
 * A small, always-present "get support now" affordance guaranteed to render
 * on every authenticated client screen, regardless of whether that page
 * remembers to include MobileBottomNav/ClientSidebar/MomentChrome's own
 * crisis links. Mounted once in AppShell rather than per-page, so a future
 * page can't accidentally ship without it. Client-only — therapists/admins
 * have their own console and don't need this client-safety surface.
 */
export function GlobalCrisisAffordance() {
  const { user, userRole, loading } = useAuth();

  if (loading || !user) return null;
  if (userRole === 'therapist' || userRole === 'admin') return null;

  return (
    <CrisisSupportLink
      className="fixed right-4 bottom-[calc(4.5rem+env(safe-area-inset-bottom))] lg:bottom-4 z-40 rounded-full border border-card-border bg-card/95 backdrop-blur-xl px-3 py-2 shadow-lg"
    />
  );
}
