import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { formatDistanceToNow } from '@/lib/dateFormat';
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
 * Notifications page (icon cards, Today / This week / Earlier, swipe or ×
 * to dismiss, settings shortcut) so both roles learn one pattern. Requests
 * that need a decision stay in the Requests tab and are filtered out by
 * useNotifications.
 */
const KIND_ICONS: Record<string, React.ElementType> = {
  session_request: Calendar,
  session_request_accepted: CheckCircle2,
  session_request_declined: Calendar,
  session_request_cancelled: Calendar,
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

/** Each kind gets one colour so the list reads at a glance. */
const KIND_TONE: Record<string, string> = {
  therapist_message: 'bg-[#3a7bd5]',
  client_message: 'bg-[#3a7bd5]',
  session_request: 'bg-[#c4623a]',
  client_connected: 'bg-[#c4623a]',
  client_accepted_invite: 'bg-[#c4623a]',
  connection_accepted: 'bg-[#c4623a]',
  session_request_accepted: 'bg-forest',
  session_request_declined: 'bg-forest',
  session_request_cancelled: 'bg-forest',
  self_reminder: 'bg-forest',
  risk_flag: 'bg-destructive',
  weekly_progress_summary: 'bg-[#e0a028]',
  shared_entry: 'bg-[#e0a028]',
  intake_updated: 'bg-[#e0a028]',
  assignment_completed: 'bg-[#8a6fc7]',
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
  const ageMs = Date.now() - d.getTime();
  const dayMs = 24 * 60 * 60 * 1000;
  if (ageMs < dayMs) return 'today';
  if (ageMs < 7 * dayMs) return 'week';
  return 'earlier';
}

export function TherapistNotificationsView() {
  const { t } = useTranslation('common');
  const stored = useStoredText();
  const { t: tt } = useTranslation('therapist');
  const navigate = useNavigate();
  const { notifications, isLoading, unreadCount, markRead, markAllRead, dismiss } = useNotifications();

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
        subtitle={unreadCount > 0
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

      {!isLoading && !hasAny && (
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
              <h2 className="text-xs font-semibold uppercase tracking-[0.08em] text-muted-foreground">{label}</h2>
              {index === 0 && anyUnread && (
                <button type="button" onClick={() => markAllRead()} className="text-sm font-semibold text-primary hover:underline">
                  {t('notificationsPage.markAllRead')}
                </button>
              )}
            </div>
            <ul className="overflow-hidden rounded-3xl border border-card-border bg-card px-4">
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
                      className="group relative border-t border-border/60 first:border-t-0"
                    >
                      <button type="button" onClick={() => handleTap(n)} className="flex w-full items-start gap-3 py-3.5 pr-8 text-left">
                        <span aria-hidden="true" className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-white ${KIND_TONE[n.kind] ?? 'bg-muted-foreground'}`}>
                          <Icon className="h-4 w-4" />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className={`block text-[15px] leading-snug text-foreground ${unread ? 'font-semibold' : 'font-medium'}`}>
                            <span className="sr-only">{unread ? t('notificationsPage.unread', 'Unread') + ': ' : ''}</span>
                            {stored(n.title)}
                          </span>
                          {n.body && <span className="mt-0.5 block text-[13px] text-muted-foreground line-clamp-2">{stored(n.body)}</span>}
                          <span className="mt-1 block text-xs text-muted-foreground/80">
                            {formatDistanceToNow(new Date(n.created_at), { addSuffix: true })}
                          </span>
                        </span>
                        {unread && <span aria-hidden="true" className="mt-2 h-2.5 w-2.5 shrink-0 rounded-full bg-[#c4623a]" />}
                      </button>
                      <button
                        type="button"
                        onClick={() => dismiss(n.id)}
                        aria-label={t('notificationsPage.dismiss')}
                        className="absolute right-0 top-3 rounded-md p-1.5 text-muted-foreground/50 hover:bg-foreground/5 hover:text-foreground"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </motion.li>
                  );
                })}
              </AnimatePresence>
            </ul>
          </section>
        );
      })}
    </div>
  );
}
