import { Link } from 'react-router-dom';
import { Bell } from 'lucide-react';
import { useSay } from '@/i18n/plain';
import { useNotifications } from '@/hooks/useNotifications';

/**
 * Generic notifications bell. Soft sage dot when any unread — no red badge.
 */
export function NotificationBell() {
  const say = useSay();
  const { unreadCount } = useNotifications();

  return (
    <Link
      to="/notifications"
      aria-label={
        unreadCount > 0 ? say('Notifications, {{number}} unread', { number: unreadCount }) : say('Notifications')
      }
      className="relative w-9 h-9 rounded-full flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-foreground/5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
    >
      <Bell className="h-5 w-5" strokeWidth={1.6} />
      {unreadCount > 0 && (
        <span
          aria-hidden="true"
          className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-primary/70"
        />
      )}
    </Link>
  );
}
