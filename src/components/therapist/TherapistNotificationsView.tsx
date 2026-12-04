import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { formatDistanceToNow } from '@/lib/dateFormat';
import {
  Bell, Calendar, MessageCircle, UserPlus, CheckCircle2, Share2, Megaphone,
  AlarmClock, Settings, X, ClipboardEdit, ClipboardCheck, ShieldAlert, BarChart3,
} from 'lucide-react';
import { useNotifications, type NotificationRow } from '@/hooks/useNotifications';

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

  return (
    <div className="w-full max-w-2xl mx-auto px-5 pt-6 pb-28">
      <div className="flex items-start justify-between gap-3 mb-6">
        <div>
          {/* The console header already shows the "Notifications" title. */}
          <h2 className="sr-only">{t('notificationsPage.heading')}</h2>
          <p className="text-sm text-muted-foreground pt-1.5">{unreadCount > 0
              ? tt('therapistNotificationsView.subtitleUnread', { count: unreadCount })
              : tt('therapistNotificationsView.subtitleCaughtUp')}</p>
        </div>
        <div className="flex items-center gap-3.5 pt-2 shrink-0">
          {anyUnread && (
            <button
              type="button"
              onClick={() => markAllRead()}
              className="rounded-full border border-primary/30 px-3 py-1 text-xs font-medium text-primary hover:bg-primary/10 transition-colors"
            >
              {t('notificationsPage.markAllRead')}
            </button>
          )}
          <button
            type="button"
            onClick={() => navigate('/therapist?tab=settings#notifications')}
            aria-label={t('notificationsPage.notificationSettings')}
            className="inline-flex p-0.5 text-muted-foreground hover:text-foreground transition-colors"
          >
            <Settings className="h-4 w-4" />
          </button>
        </div>
      </div>

      {isLoading && <p className="text-sm text-muted-foreground">{t('notificationsPage.catchingUp')}</p>}

      {!isLoading && !hasAny && (
        <div className="text-center py-20">
          <Bell className="h-8 w-8 text-muted-foreground/40 mx-auto mb-4" />
          <p className="font-display italic text-xl text-muted-foreground">{t('notificationsPage.allCaughtUp')}</p>
          <p className="text-sm text-muted-foreground/80 mt-2">{t('notificationsPage.willLetYouKnow')}</p>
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
                      onDragEnd={(_, info) => { if (info.offset.x < -120) dismiss(n.id); }}
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, x: -100 }}
                      transition={{ duration: 0.2 }}
                    >
                      <div className={`relative rounded-2xl border px-4 py-3 pr-10 ${unread ? 'border-primary/20 bg-primary/[0.04]' : 'border-card-border bg-card'}`}>
                        <button type="button" onClick={() => handleTap(n)} className="flex items-start gap-3 w-full text-left">
                          <div className={`shrink-0 w-9 h-9 rounded-xl flex items-center justify-center ${unread ? 'bg-primary/15 text-primary' : 'bg-foreground/5 text-muted-foreground'}`}>
                            <Icon className="h-4 w-4" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-foreground leading-snug flex items-start gap-2">
                              {unread && <span aria-hidden className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-primary" />}
                              <span className="sr-only">{unread ? t('notificationsPage.unread', 'Unread') : ''}</span>
                              {n.title}
                            </p>
                            {n.body && <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">{n.body}</p>}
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
    </div>
  );
}
