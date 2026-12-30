import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { differenceInCalendarDays } from 'date-fns';
import { format } from '@/lib/dateFormat';
import { useSay } from '@/i18n/plain';
import { LoadFailed } from '@/components/common/LoadFailed';
import {
  Bell, Calendar, MessageCircle, UserPlus, CheckCircle2, Share2, Megaphone,
  AlarmClock, Settings, X, ClipboardEdit, ClipboardCheck, ShieldAlert, BarChart3,
} from 'lucide-react';
import { useStoredText } from '@/i18n/storedText';
import { useNotifications, type NotificationRow } from '@/hooks/useNotifications';
import { PhotoHeader } from '@/components/layout/PhotoHeader';
import notificationsPhoto from '@/assets/circle-hills.webp';

/**
 * Therapist Notifications view — deliberately the same layout as the client
 * Notifications page (Today / This week / Earlier, swipe to dismiss,
 * settings shortcut) so both roles learn one pattern. Requests
 * that need a decision stay in the Requests tab and are filtered out by
 * useNotifications.
 */
const KIND_ICONS: Record<string, React.ElementType> = {
  session_request: Calendar,
  session_request_accepted: CheckCircle2,
  session_request_declined: Calendar,
  session_request_cancelled: Calendar,
  video_session_booked: Calendar,
  client_connected: UserPlus,
  client_accepted_invite: UserPlus,
  connection_accepted: UserPlus,
  therapist_message: MessageCircle,
  client_message: MessageCircle,
  shared_entry: Share2,
  intake_updated: ClipboardEdit,
  assignment_completed: ClipboardCheck,
  risk_flag: ShieldAlert,
  weekly_progress_summary: BarChart3,
  discoverability_decision: CheckCircle2,
  self_reminder: AlarmClock,
  system_update: Megaphone,
};

const FALLBACK_ROUTE: Record<string, string> = {
  session_request: '/therapist?tab=requests',
  session_request_accepted: '/therapist?tab=requests',
  session_request_declined: '/therapist?tab=requests',
  session_request_cancelled: '/therapist?tab=sessions',
  client_connected: '/therapist?tab=clients',
  client_accepted_invite: '/therapist?tab=clients',
  connection_accepted: '/therapist?tab=clients',
  therapist_message: '/therapist?tab=messages',
  client_message: '/therapist?tab=messages',
  shared_entry: '/therapist?tab=clients',
  intake_updated: '/therapist?tab=clients',
  assignment_completed: '/therapist?tab=workspace',
  discoverability_decision: '/therapist?tab=settings',
  therapist_invitation: '/therapist?tab=settings',
  system_update: '/therapist?tab=settings',
};

const routeFor = (n: NotificationRow) => n.route || FALLBACK_ROUTE[n.kind] || '/therapist';

function bucketFor(d: Date): 'today' | 'week' | 'earlier' {
  const days = differenceInCalendarDays(new Date(), d);
  if (days < 1) return 'today';
  return days < 7 ? 'week' : 'earlier';
}

/** The time today, the day this week, the date before that. */
const whenFor = (d: Date) => format(d, { today: 'HH:mm', week: 'EEE', earlier: 'd MMM' }[bucketFor(d)]);

export function TherapistNotificationsView() {
  const say = useSay();
  const { t } = useTranslation('common');
  const stored = useStoredText();
  const { t: tt } = useTranslation('therapist');
  const navigate = useNavigate();
  const { notifications, isLoading, loadFailed, retry, unreadCount, markRead, markAllRead, dismiss, dismissRead } = useNotifications();

  const grouped = useMemo(() => {
    // Same title + body within the same minute only shows once.
    const seen = new Set<string>();
    const buckets: Record<'today' | 'week' | 'earlier', NotificationRow[]> = { today: [], week: [], earlier: [] };
    for (const n of notifications) {
      const key = `${n.title}|${n.body ?? ''}|${n.created_at.slice(0, 16)}`;
      if (seen.has(key)) continue;
      seen.add(key);
      buckets[bucketFor(new Date(n.created_at))].push(n);
    }
    return buckets;
  }, [notifications]);

  const hasAny = notifications.length > 0;
  const anyRead = notifications.some((n) => n.read_at);
  const anyUnread = notifications.some((n) => !n.read_at);

  const handleTap = (n: NotificationRow) => {
    if (!n.read_at) markRead(n.id);
    navigate(routeFor(n));
  };

  const buckets = (['today', 'week', 'earlier'] as const).filter((b) => grouped[b].length > 0);

  return (
    <div className="w-full max-w-2xl mx-auto px-4 pt-4 pb-28 sm:px-6 sm:pt-6">
      <PhotoHeader
        image={notificationsPhoto}
        title={t('notificationsPage.heading')}
        subtitle={isLoading || loadFailed ? undefined : unreadCount > 0
          ? tt('therapistNotificationsView.newCount', '{{count}} new', { count: unreadCount })
          : tt('therapistNotificationsView.caughtUpShort', 'All caught up')}
        corner={
          <button
            type="button"
            onClick={() => navigate('/therapist?tab=settings#notifications')}
            className="inline-flex h-10 items-center gap-1.5 rounded-full bg-card/90 px-4 text-sm font-semibold text-foreground"
          >
            <Settings className="h-4 w-4" aria-hidden="true" /> {tt('therapistNotificationsView.settings', 'Settings')}
          </button>
        }
      />

      {isLoading && <p className="mt-6 text-sm text-muted-foreground">{t('notificationsPage.catchingUp')}</p>}

      {loadFailed && <div className="mt-6"><LoadFailed onRetry={() => void retry()} /></div>}

      {!isLoading && !loadFailed && !hasAny && (
        <div className="py-16 text-center">
          <Bell className="mx-auto mb-4 h-8 w-8 text-muted-foreground/40" aria-hidden="true" />
          <p className="font-display text-xl italic text-muted-foreground">{t('notificationsPage.allCaughtUp')}</p>
          <p className="mt-2 text-sm text-muted-foreground/80">{t('notificationsPage.willLetYouKnow')}</p>
        </div>
      )}

      {buckets.map((bucket, index) => {
        const list = grouped[bucket];
        const label = bucket === 'today' ? t('notificationsPage.today') : bucket === 'week' ? t('notificationsPage.thisWeek') : t('notificationsPage.earlier');
        return (
          <section key={bucket} className="mt-6" aria-label={label}>
            <div className="mb-2.5 flex items-baseline justify-between px-1">
              <h2 className="font-sans text-[15px] font-normal text-muted-foreground">{label}</h2>
              {index === 0 && anyUnread && (
                <button type="button" onClick={() => markAllRead()} className="min-h-8 text-[15px] font-semibold text-forest underline-offset-4 hover:underline dark:text-foreground">
                  {t('notificationsPage.markAllRead')}
                </button>
              )}
            </div>
            <ul className="overflow-hidden rounded-3xl border border-card-border bg-card">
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
                      onDragEnd={(_, info) => { if (info.offset.x < -120) dismiss(n.id); }}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.2 }}
                      className="group relative border-t border-border first:border-t-0"
                    >
                      <button type="button" onClick={() => handleTap(n)} className="flex w-full items-start gap-3.5 px-4 py-4 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring">
                        {/* One calm green for all; only a safety alert stands out. */}
                        <span aria-hidden="true" className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${n.kind === 'risk_flag' ? 'bg-destructive text-white' : 'bg-primary/10 text-primary'}`}>
                          <Icon className="h-[18px] w-[18px]" />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className={`block text-[16px] leading-snug text-foreground ${unread ? 'font-semibold' : 'font-normal'}`}>
                            <span className="sr-only">{unread ? t('notificationsPage.unread', 'Unread') + ': ' : ''}</span>
                            {stored(n.title)}
                          </span>
                          {n.body && <span className="mt-0.5 block text-[14.5px] leading-snug text-muted-foreground line-clamp-2">{stored(n.body)}</span>}
                        </span>
                        <span className="flex shrink-0 items-center gap-1.5 pt-0.5 text-[14px] text-muted-foreground transition-opacity group-focus-within:opacity-0 group-hover:opacity-0 [@media(hover:none)]:!opacity-100">
                          {whenFor(new Date(n.created_at))}
                          {unread && <span aria-hidden="true" className="h-2 w-2 rounded-full bg-forest dark:bg-foreground" />}
                        </span>
                      </button>
                      {/* With a mouse or keyboard, Remove takes the time's place; on a phone, swipe or clear the read ones below. */}
                      <button
                        type="button"
                        onClick={() => dismiss(n.id)}
                        aria-label={`${t('notificationsPage.dismiss')}: ${stored(n.title)}`}
                        className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full text-muted-foreground opacity-0 transition-opacity hover:bg-muted hover:text-foreground focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring group-focus-within:opacity-100 group-hover:opacity-100 [@media(hover:none)]:hidden"
                      >
                        <X className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </motion.li>
                  );
                })}
              </AnimatePresence>
            </ul>
          </section>
        );
      })}

      {anyRead && (
        <button type="button" onClick={() => void dismissRead()} className="mx-auto mt-6 block min-h-11 px-4 text-[14.5px] text-muted-foreground underline-offset-4 hover:underline">
          {say('Clear the ones you have read')}
        </button>
      )}
    </div>
  );
}
