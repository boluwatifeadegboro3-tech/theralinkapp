import { format } from '@/lib/dateFormat';
import { Check, CheckCheck } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ChatBubbleProps {
  content: string;
  timestamp: string;
  isOwn: boolean;
  isRead?: boolean;
  /** Kept for callers; a one-to-one chat doesn't repeat the name on every bubble. */
  senderName?: string;
}

export function ChatBubble({
  content,
  timestamp,
  isOwn,
  isRead,
}: ChatBubbleProps) {
  return (
    <div
      className={cn(
        'flex flex-col max-w-[80%] gap-0.5',
        isOwn ? 'ml-auto items-end' : 'mr-auto items-start'
      )}
    >
      <div
        className={cn(
          'rounded-[20px] px-4 py-2.5 break-words',
          isOwn
            ? 'bg-forest text-forest-foreground rounded-br-md'
            : 'bg-card border border-card-border/70 text-foreground rounded-bl-md'
        )}
      >
        <p className="text-[15px] leading-snug whitespace-pre-wrap">{content}</p>
      </div>
      <div className="flex items-center gap-1 px-2">
        <span className="text-[11px] text-muted-foreground">
          {format(new Date(timestamp), 'HH:mm')}
        </span>
        {isOwn && (
          <span className="text-muted-foreground">
            {isRead ? (
              <CheckCheck className="h-3 w-3 text-primary" />
            ) : (
              <Check className="h-3 w-3" />
            )}
          </span>
        )}
      </div>
    </div>
  );
}
