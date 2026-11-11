import { format } from '@/lib/dateFormat';
import { Check, CheckCheck } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ChatBubbleProps {
  content: string;
  timestamp: string;
  isOwn: boolean;
  isRead?: boolean;
  senderName?: string;
}

export function ChatBubble({
  content,
  timestamp,
  isOwn,
  isRead,
  senderName,
}: ChatBubbleProps) {
  return (
    <div
      className={cn(
        'flex flex-col max-w-[80%] gap-1',
        isOwn ? 'ml-auto items-end' : 'mr-auto items-start'
      )}
    >
      {!isOwn && senderName && (
        <span className="text-xs text-muted-foreground px-2">{senderName}</span>
      )}
      <div
        className={cn(
          'rounded-3xl px-5 py-3 break-words',
          isOwn
            ? 'bg-sage-pale text-foreground rounded-br-lg'
            : 'bg-card border border-card-border/70 text-foreground rounded-bl-lg'
        )}
      >
        <p className="text-[15px] leading-relaxed whitespace-pre-wrap">{content}</p>
      </div>
      <div className="flex items-center gap-1 px-2">
        <span className="text-xs text-muted-foreground">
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
