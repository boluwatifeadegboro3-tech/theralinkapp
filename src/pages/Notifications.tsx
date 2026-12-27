import { useSay } from '@/i18n/plain';
import { useStoredText } from '@/i18n/storedText';
import { useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft, X, Bell, Calendar, CalendarCheck, CalendarClock, CalendarX, MessageCircle, UserPlus, UserX, BadgeCheck,
  Share2, Megaphone, AlarmClock, Settings, Video, ClipboardCheck, Users, Mail, Target, Activity,
} from 'lucide-react';
import { usePageMeta } from '@/hooks/usePageMeta';
import { shortTime } from '@/lib/shortTime';
import { useNotifications, type NotificationRow } from '@/hooks/useNotifications';
import { useSmartBack } from '@/hooks/useSmartBack';
import { useAuth } from '@/lib/auth';
import { LoadFailed } from '@/components/common/LoadFailed';

const KIND_ICONS: Record<string, React.ElementType> = {
  session_request: Calendar,
  session_request_accepted: CalendarCheck,
  session_request_declined: CalendarX,
  session_request_cancelled: CalendarX,
  session_proposal: CalendarClock,
  session_proposal_response: CalendarCheck,
  session_response: CalendarCheck,
  video_session_booked: Video,
  client_connected: UserPlus,
  client_accepted_invite: UserPlus,
  client_connection_request: UserPlus,
  connection_accepted: UserPlus,
  invite_accepted: UserPlus,
  therapist_accepted_invite: UserPlus,
  connection_declined: UserX,
  connection_request_expired: UserX,
  client_declined_invite: UserX,
  invite_declined: UserX,
  therapist_message: MessageCircle,
  client_message: MessageCircle,
  shared_entry: Share2,
  therapist_shared: ClipboardCheck,
  new_assignment: ClipboardCheck,
  therapist_shared_due: AlarmClock,
  self_reminder: AlarmClock,
  exercise_follow_up: AlarmClock,
  discoverability_decision: BadgeCheck,
  circle_waitlist_promoted: Users,
  therapist_invitation: Mail,
  focus_ready: Target,
  weekly_checkup: Activity,
  system_update: Megaphone,
};

/** A direct action shown on unread notifications people act on. */
const KIND_ACTION: Record<string, 'reply' | 'review' | 'viewSession' | 'start'> = {
  therapist_message: 'reply',
  client_message: 'reply',
  session_request: 'review',
  client_connection_request: 'review',
  therapist_invitation: 'review',
  session_proposal: 'review',
  session_request_accepted: 'viewSession',
  session_proposal_response: 'viewSession',
  video_session_booked: 'viewSession',
  therapist_shared: 'start',
  new_assignment: 'start',
  therapist_shared_due: 'start',
};

function bucketFor(d: Date): 'today' | 'week' | 'earlier' {
  const now = Date.now();
  const ageMs = now - d.getTime();
  const dayMs = 24 * 60 * 60 * 1000;
  if (ageMs < dayMs) return 'today';
  if (ageMs < 7 * dayMs) return 'week';
  return 'earlier';
}

export default function Notifications() {
  const say = useSay();
  const stored = useStoredText();
  const { t } = useTranslation('common');
  usePageMeta({
    title: t('notificationsPage.pageTitle'),
    description: t('notificationsPage.pageDescription'),
  });
  const navigate = useNavigate();
  const { goBack } = useSmartBack('/dashboard');
  const { notifications, isLoading, markRead, markAllRead, dismiss, loadFailed, retry } = useNotifications();
  const { userRole } = useAuth();
  const settingsHref = userRole === 'therapist' ? '/therapist?tab=settings#notifications' : '/settings/notifications';

  const grouped = useMemo(() => {
    const buckets: Record<'today' | 'week' | 'earlier', NotificationRow[]> = {
      today: [],
      week: [],
      earlier: [],
    };
    for (const n of notifications) {
      buckets[bucketFor(new Date(n.created_at))].push(n);
    }
    return buckets;
  }, [notifications]);

  // Deterministic fallback routes so every kind lands somewhere concrete.
  const FALLBACK_ROUTE: Record<string, string> = {
    session_request: '/therapist?tab=requests',
    session_request_accepted: '/my-therapist',
    session_request_declined: '/my-therapist',
    client_connected: '/therapist?tab=clients',
    connection_accepted: '/my-therapist',
    therapist_message: '/my-therapist?tab=messages',
    client_message: '/therapist?tab=messages',
    shared_entry: '/therapist?tab=clients',
    discoverability_decision: '/therapist?tab=settings',
    self_reminder: '/dashboard',
    exercise_follow_up: '/toolkit',
    therapist_shared: '/my-therapist?tab=exercises',
    therapist_shared_due: '/my-therapist?tab=exercises',
    video_session_booked: '/dashboard',
    therapist_invitation: '/invitations',
    system_update: settingsHref,
  };

  const routeFor = (n: NotificationRow) =>
    n.route || FALLBACK_ROUTE[n.kind] || '/dashboard';

  const handleTap = async (n: NotificationRow) => {
    if (!n.read_at) markRead(n.id);
    navigate(routeFor(n));
  };

  const hasAny = notifications.length > 0;
  const unreadCount = notifications.filter((n) => !n.read_at).length;
  const anyUnread = unreadCount > 0;

  return (
    <div className="min-h-screen bg-background pb-28">
      <header className="sticky top-0 z-30 bg-background/90 backdrop-blur-md border-b border-card-border">
        <div className="max-w-2xl mx-auto md:mx-0 md:pl-12 px-5 py-3 flex items-center justify-between">
          <button
            type="button"
            onClick={() => goBack()}
            aria-label={t('notificationsPage.back')}
            className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4" />
            {t('notificationsPage.back')}
          </button>
          <div className="flex items-center gap-3.5">
            {anyUnread && (
              <button
                type="button"
                onClick={() => markAllRead()}
                className="rounded-full border border-primary/30 px-3 py-1 text-xs font-medium text-primary hover:bg-primary/10 transition-colors"
              >
                {t('notificationsPage.markAllRead')}
              </button>
            )}
            <Link
              to={settingsHref}
              aria-label={t('notificationsPage.notificationSettings')}
              className="inline-flex p-0.5 text-muted-foreground hover:text-foreground transition-colors"
            >
              <Settings className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-2xl mx-auto md:mx-0 md:pl-12 px-5 pt-6">
        <h1 className="font-display text-3xl text-foreground mb-1">{t('notificationsPage.heading')}</h1>
        <p className="text-sm text-muted-foreground mb-6">
          {loadFailed ? null : unreadCount > 0
            ? t('notificationsPage.newCount', { count: unreadCount, defaultValue: '{{count}} new' })
            : t('notificationsPage.noneNew', 'Nothing new')}
        </p>

        {isLoading && (
          <p className="text-sm text-muted-foreground">{t('notificationsPage.catchingUp')}</p>
        )}

        {loadFailed && <LoadFailed onRetry={() => { void retry(); }} />}

        {!isLoading && !loadFailed && !hasAny && (
          <div className="text-center py-20">
            <Bell className="h-8 w-8 text-muted-foreground/40 mx-auto mb-4" />
            <p className="font-display italic text-xl text-muted-foreground">
              {t('notificationsPage.allCaughtUp')}
            </p>
            <p className="text-sm text-muted-foreground/80 mt-2">
              {t('notificationsPage.willLetYouKnow')}
            </p>
          </div>
        )}

        {(['today', 'week', 'earlier'] as const).map((bucket) => {
          const list = grouped[bucket];
          if (list.length === 0) return null;
          const label = bucket === 'today' ? t('notificationsPage.today') : bucket === 'week' ? t('notificationsPage.thisWeek') : t('notificationsPage.earlier');
          return (
            <section key={bucket} className="mb-7">
              <h2 className="mx-1 mb-2.5 font-sans text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">{label}</h2>
              <ul className="overflow-hidden rounded-3xl border border-border bg-card divide-y divide-border/70">
                <AnimatePresence initial={false}>
                  {list.map((n) => {
                    const Icon = KIND_ICONS[n.kind] ?? Bell;
                    const unread = !n.read_at;
                    const action = unread ? KIND_ACTION[n.kind] : undefined;
                    return (
                      <motion.li
                        key={n.id}
                        layout
                        drag="x"
                        dragConstraints={{ left: 0, right: 0 }}
                        dragElastic={0.4}
                        onDragEnd={(_, info) => {
                          if (info.offset.x < -120) dismiss(n.id);
                        }}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0, x: -100 }}
                        transition={{ duration: 0.2 }}
                        className="group relative bg-card"
                      >
                        <button
                          type="button"
                          onClick={() => handleTap(n)}
                          className="flex w-full items-start gap-3.5 p-4 pr-10 text-left transition-colors hover:bg-muted/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
                        >
                          <span
                            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                              unread ? 'bg-forest/10 text-forest' : 'bg-muted text-muted-foreground'
                            }`}
                            aria-hidden="true"
                          >
                            <Icon className="h-5 w-5" />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className={`block leading-snug text-foreground ${unread ? 'font-semibold' : 'font-medium text-foreground/85'}`}>
                              {unread && <span className="sr-only">{t('notificationsPage.unread', 'Unread')}: </span>}
                              {stored(n.title)}
                            </span>
                            {n.body && (
                              <span className="mt-0.5 block line-clamp-2 text-sm text-muted-foreground">{stored(n.body)}</span>
                            )}
                            <span className="mt-2 flex items-center gap-2.5">
                              {action && (
                                <span
                                  className={`rounded-full px-3 py-1 text-xs font-semibold ${
                                    action === 'reply' || action === 'start'
                                      ? 'bg-forest text-primary-foreground'
                                      : 'border border-forest/30 text-forest'
                                  }`}
                                >
                                  {t(`notificationsPage.actions.${action}`)}
                                </span>
                              )}
                              <span className="text-xs text-muted-foreground">{shortTime(n.created_at, say)}</span>
                            </span>
                          </span>
                          {unread && <span className="absolute right-4 top-5 h-2 w-2 rounded-full bg-forest" aria-hidden="true" />}
                        </button>
                        <button
                          type="button"
                          onClick={() => dismiss(n.id)}
                          aria-label={t('notificationsPage.dismiss')}
                          className="absolute bottom-3 right-2.5 hidden rounded-md p-1.5 text-muted-foreground opacity-0 transition-opacity hover:bg-foreground/5 hover:text-foreground focus-visible:opacity-100 group-hover:opacity-100 md:block"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </motion.li>
                    );
                  })}
                </AnimatePresence>
              </ul>
            </section>
          );
        })}

        {hasAny && (
          <p className="mt-2 text-center text-xs text-muted-foreground md:hidden">{t('notificationsPage.swipeHint', 'Swipe left to clear one')}</p>
        )}
      </main>
    </div>
  );
}
