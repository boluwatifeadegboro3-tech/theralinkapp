import { useState } from 'react';
import { Bell, MessageCircle, Sparkles, Check, Loader2, AlertTriangle, BookOpen, Calendar, UserCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { useMessageNotifications } from '@/hooks/useMessageNotifications';
import { formatDistanceToNow } from 'date-fns';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/lib/auth';
import { useTranslation } from 'react-i18next';

type NotificationType = 'therapist_client' | 'daily_quote' | 'risk_flag' | 'new_assignment' | 'session_request' | 'session_response' | 'accepted_invite' | string;

const NOTIFICATION_META: Record<string, { label: string; icon: React.ElementType; colorClass: string; group: string }> = {
  risk_flag:        { label: 'Client risk alert',     icon: AlertTriangle,   colorClass: 'bg-destructive/10 text-destructive',    group: 'Clinical' },
  therapist_client: { label: 'New message',            icon: MessageCircle,   colorClass: 'bg-primary/10 text-primary',            group: 'Messages' },
  session_request:  { label: 'Session request',        icon: Calendar,        colorClass: 'bg-primary/10 text-primary',            group: 'Sessions' },
  session_response: { label: 'Session response',       icon: Calendar,        colorClass: 'bg-primary/10 text-primary',            group: 'Sessions' },
  new_assignment:   { label: 'New exercise assigned',  icon: BookOpen,        colorClass: 'bg-accent/10 text-accent-foreground',   group: 'Activity' },
  accepted_invite:  { label: 'Client accepted invite', icon: UserCheck,       colorClass: 'bg-[hsl(var(--success,142_70%_45%))]/10 text-[hsl(var(--success,142_70%_45%))]', group: 'Connections' },
  daily_quote:      { label: 'Daily inspiration',      icon: Sparkles,        colorClass: 'bg-amber-500/10 text-amber-600',        group: 'Updates' },
};

function getMeta(type: string) {
  return NOTIFICATION_META[type] ?? { label: 'Notification', icon: Bell, colorClass: 'bg-muted text-muted-foreground', group: 'Other' };
}

function getRoute(type: NotificationType, userRole: string | null): string {
  const isTherapist = userRole === 'therapist' || userRole === 'admin';
  switch (type) {
    case 'therapist_client': return isTherapist ? '/therapist?tab=messages' : '/my-therapist?chat=1';
    case 'session_request':  return isTherapist ? '/therapist' : '/my-therapist';
    case 'session_response': return isTherapist ? '/therapist' : '/my-therapist';
    case 'new_assignment':   return isTherapist ? '/therapist' : '/my-therapist';
    case 'risk_flag':        return isTherapist ? '/therapist' : '/dashboard';
    case 'accepted_invite':  return isTherapist ? '/therapist' : '/dashboard';
    case 'daily_quote':      return '/dashboard';
    default:                 return '/dashboard';
  }
}

export function MessageNotificationBell() {
  const { t } = useTranslation('common');
  const navigate = useNavigate();
  const { userRole } = useAuth();
  const { notifications, unreadCount, loading, markAsRead, markAllAsRead } = useMessageNotifications();
  const [open, setOpen] = useState(false);

  const handleNotificationClick = async (notification: { id: string; message_type: string; reference_id: string | null; read_at: string | null }) => {
    if (!notification.read_at) {
      await markAsRead(notification.id);
    }
    navigate(getRoute(notification.message_type, userRole));
    setOpen(false);
  };

  // Group notifications
  const groups: Record<string, typeof notifications> = {};
  notifications.forEach(n => {
    const group = getMeta(n.message_type).group;
    if (!groups[group]) groups[group] = [];
    groups[group].push(n);
  });

  const unreadNotifications = notifications.filter(n => !n.read_at);
  const hasUnread = unreadNotifications.length > 0;

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="relative"
          aria-label={unreadCount > 0 ? `Notifications, ${unreadCount} unread` : 'Notifications'}
          aria-haspopup="true"
          aria-expanded={open}
        >
          <Bell className="h-5 w-5" aria-hidden="true" />
          {unreadCount > 0 && (
            <Badge
              variant="destructive"
              className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 text-xs"
              aria-hidden="true"
            >
              {unreadCount > 9 ? '9+' : unreadCount}
            </Badge>
          )}
          <span className="sr-only">
            {unreadCount > 0 ? `${unreadCount} unread notifications` : 'No new notifications'}
          </span>
        </Button>
      </PopoverTrigger>

      <PopoverContent className="w-80 p-0" align="end">
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b">
          <div className="flex items-center gap-2">
            <h4 className="font-semibold text-sm">Notifications</h4>
            {hasUnread && (
              <Badge variant="secondary" className="text-[10px] px-1.5 py-0 h-4">
                {unreadCount} new
              </Badge>
            )}
          </div>
          {hasUnread && (
            <Button
              variant="ghost"
              size="sm"
              className="h-7 text-xs text-muted-foreground"
              onClick={markAllAsRead}
            >
              <Check className="w-3 h-3 mr-1" />
              Mark all read
            </Button>
          )}
        </div>

        <ScrollArea className="max-h-[360px]" aria-label="Notification list">
          {loading ? (
            <div className="flex items-center justify-center p-8" role="status">
              <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
            </div>
          ) : notifications.length === 0 ? (
            <div className="flex flex-col items-center justify-center p-8 text-center">
              <Bell className="w-8 h-8 text-muted-foreground mb-2" />
              <p className="text-sm text-muted-foreground">All caught up!</p>
              <p className="text-xs text-muted-foreground mt-1">No notifications yet.</p>
            </div>
          ) : (
            <div>
              {Object.entries(groups).map(([group, items], gi) => (
                <div key={group}>
                  {gi > 0 && <Separator />}
                  <div className="px-4 py-1.5">
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">{group}</p>
                  </div>
                  <ul role="list">
                    {items.map((notification) => {
                      const meta = getMeta(notification.message_type);
                      const Icon = meta.icon;
                      return (
                        <li key={notification.id}>
                          <button
                            onClick={() => handleNotificationClick(notification)}
                            className={`w-full px-4 py-3 text-left hover:bg-muted/50 transition-colors flex items-start gap-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring ${
                              !notification.read_at ? 'bg-primary/5' : ''
                            }`}
                            aria-label={`${meta.label}, ${formatDistanceToNow(new Date(notification.created_at), { addSuffix: true })}${!notification.read_at ? ', unread' : ''}`}
                          >
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${meta.colorClass}`} aria-hidden="true">
                              <Icon className="w-3.5 h-3.5" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className={`text-sm truncate ${!notification.read_at ? 'font-semibold' : 'font-medium'}`}>
                                {meta.label}
                              </p>
                              <p className="text-xs text-muted-foreground">
                                {formatDistanceToNow(new Date(notification.created_at), { addSuffix: true })}
                              </p>
                            </div>
                            {!notification.read_at && (
                              <div className="w-2 h-2 rounded-full bg-primary shrink-0 mt-2" aria-hidden="true" />
                            )}
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}
            </div>
          )}
        </ScrollArea>
      </PopoverContent>
    </Popover>
  );
}
