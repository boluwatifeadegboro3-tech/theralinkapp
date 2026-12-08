import { useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'framer-motion';
import { formatDistanceToNow } from '@/lib/dateFormat';
import { ArrowLeft, X, Bell, Calendar, MessageCircle, UserPlus, CheckCircle2, Share2, Megaphone, AlarmClock, Settings, Video } from 'lucide-react';
import { usePageMeta } from '@/hooks/usePageMeta';
import { useNotifications, type NotificationRow } from '@/hooks/useNotifications';
import { useSmartBack } from '@/hooks/useSmartBack';
import { useAuth } from '@/lib/auth';

const KIND_ICONS: Record<string, React.ElementType> = {
  session_request: Calendar,
  session_request_accepted: CheckCircle2,
  session_request_declined: Calendar,
  client_connected: UserPlus,
  connection_accepted: UserPlus,
  therapist_message: MessageCircle,
  client_message: MessageCircle,
  shared_entry: Share2,
  discoverability_decision: CheckCircle2,
  self_reminder: AlarmClock,
  system_update: Megaphone,
  therapist_shared: Share2,
  therapist_shared_due: Share2,
  video_session_booked: Video,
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
  const { t } = useTranslation('common');
  usePageMeta({
    title: t('notificationsPage.pageTitle'),
    description: t('notificationsPage.pageDescription'),
  });
  const navigate = useNavigate();
  const { goBack } = useSmartBack('/dashboard');
  const { notifications, isLoading, markRead, markAllRead, dismiss } = useNotifications();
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
  const anyUnread = notifications.some((n) => !n.read_at);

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
          {t('notificationsPage.subheading')}
        </p>

        {isLoading && (
          <p className="text-sm text-muted-foreground">{t('notificationsPage.catchingUp')}</p>
        )}

        {!isLoading && !hasAny && (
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
            <section key={bucket} className="mb-6">
              <p className="eyebrow mb-2.5">{label}</p>
              <ul className="space-y-2">
                <AnimatePresence initial={false}>
                  {list.map((n) => {
                    const Icon = KIND_ICONS[n.kind] ?? Bell;
                    const unread = !n.read_at;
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
                        initial={{ opacity: 0, y: 4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, x: -100 }}
                        transition={{ duration: 0.2 }}
                      >
                        <div
                          className={`relative rounded-2xl border px-4 py-3 pr-10 ${
                            unread
                              ? 'border-primary/20 bg-primary/[0.04]'
                              : 'border-card-border bg-card'
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => handleTap(n)}
                            className="flex items-start gap-3 w-full text-left"
                          >
                            <div
                              className={`shrink-0 w-9 h-9 rounded-xl flex items-center justify-center ${
                                unread ? 'bg-primary/15 text-primary' : 'bg-foreground/5 text-muted-foreground'
                              }`}
                            >
                              <Icon className="h-4 w-4" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium text-foreground leading-snug flex items-start gap-2">
                                {unread && <span aria-hidden className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-primary" />}
                                <span className="sr-only">{unread ? t('notificationsPage.unread', 'Unread') : ''}</span>
                                {n.title}
                              </p>
                              {n.body && (
                                <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">
                                  {n.body}
                                </p>
                              )}
                              <p className="text-[11px] text-muted-foreground/70 mt-1">
                                {formatDistanceToNow(new Date(n.created_at), { addSuffix: true })}
                              </p>
                            </div>
                          </button>
                          <button
                            type="button"
                            onClick={() => dismiss(n.id)}
                            aria-label={t('notificationsPage.dismiss')}
                            className="absolute top-2.5 right-2.5 p-1.5 rounded-md text-muted-foreground/60 hover:text-foreground hover:bg-foreground/5 transition-colors"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </motion.li>
                    );
                  })}
                </AnimatePresence>
              </ul>
            </section>
          );
        })}

      </main>
    </div>
  );
}
