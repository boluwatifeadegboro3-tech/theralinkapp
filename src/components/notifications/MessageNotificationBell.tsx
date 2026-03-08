import { useState } from 'react';
import { Bell, MessageCircle, Sparkles, Check, Loader2, AlertTriangle, BookOpen } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useMessageNotifications } from '@/hooks/useMessageNotifications';
import { formatDistanceToNow } from 'date-fns';
import { useNavigate } from 'react-router-dom';

export function MessageNotificationBell() {
  const navigate = useNavigate();
  const { notifications, unreadCount, loading, markAsRead, markAllAsRead } = useMessageNotifications();
  const [open, setOpen] = useState(false);

  const handleNotificationClick = async (notification: { id: string; message_type: string; reference_id: string | null; read_at: string | null }) => {
    if (!notification.read_at) {
      await markAsRead(notification.id);
    }

    switch (notification.message_type) {
      case 'therapist_client':
        navigate('/therapist-client');
        break;
      case 'daily_quote':
        navigate('/dashboard');
        break;
      case 'risk_flag':
        navigate('/therapist');
        break;
      case 'new_assignment':
        navigate('/my-therapist');
        break;
      default:
        navigate('/dashboard');
    }

    setOpen(false);
  };

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'daily_quote': return <Sparkles className="w-4 h-4" />;
      case 'risk_flag': return <AlertTriangle className="w-4 h-4" />;
      case 'new_assignment': return <BookOpen className="w-4 h-4" />;
      default: return <MessageCircle className="w-4 h-4" />;
    }
  };

  const getNotificationLabel = (type: string) => {
    switch (type) {
      case 'daily_quote': return 'Daily inspiration';
      case 'risk_flag': return '⚠ Client risk alert';
      case 'new_assignment': return 'New exercise assigned';
      default: return 'New message';
    }
  };

  const getNotificationColor = (type: string) => {
    switch (type) {
      case 'daily_quote': return 'bg-amber-500/10 text-amber-600';
      case 'risk_flag': return 'bg-destructive/10 text-destructive';
      case 'new_assignment': return 'bg-primary/10 text-primary';
      default: return 'bg-primary/10 text-primary';
    }
  };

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
        <div className="flex items-center justify-between p-3 border-b">
          <h4 className="font-semibold text-sm">Notifications</h4>
          {unreadCount > 0 && (
            <Button
              variant="ghost"
              size="sm"
              className="h-7 text-xs"
              onClick={markAllAsRead}
            >
              <Check className="w-3 h-3 mr-1" />
              Mark all read
            </Button>
          )}
        </div>

        <ScrollArea className="h-[300px]" aria-label="Notification list">
          {loading ? (
            <div className="flex items-center justify-center p-6" role="status" aria-live="polite">
              <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" aria-hidden="true" />
              <span className="sr-only">Loading notifications</span>
            </div>
          ) : notifications.length === 0 ? (
            <div className="flex flex-col items-center justify-center p-6 text-center" role="status">
              <Bell className="w-8 h-8 text-muted-foreground mb-2" aria-hidden="true" />
              <p className="text-sm text-muted-foreground">No notifications yet</p>
            </div>
          ) : (
            <ul className="divide-y" role="list" aria-label="Notifications">
              {notifications.map((notification) => (
                <li key={notification.id}>
                  <button
                    onClick={() => handleNotificationClick(notification)}
                    className={`w-full p-3 text-left hover:bg-muted/50 transition-colors flex items-start gap-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring ${
                      !notification.read_at ? 'bg-primary/5' : ''
                    }`}
                    aria-label={`${getNotificationLabel(notification.message_type)}, ${formatDistanceToNow(new Date(notification.created_at), { addSuffix: true })}${!notification.read_at ? ', unread' : ''}`}
                  >
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${getNotificationColor(notification.message_type)}`} aria-hidden="true">
                      {getNotificationIcon(notification.message_type)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">
                        {getNotificationLabel(notification.message_type)}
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
              ))}
            </ul>
          )}
        </ScrollArea>
      </PopoverContent>
    </Popover>
  );
}
