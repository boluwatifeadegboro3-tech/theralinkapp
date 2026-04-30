import { useState, useRef, useEffect, useMemo } from 'react';
import { Send, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';
import { ChatBubble } from './ChatBubble';
import { useTherapistClientChat, ChatMessage } from '@/hooks/useTherapistClientChat';
import { useAuth } from '@/lib/auth';
import { Skeleton } from '@/components/ui/skeleton';
import { useTranslation } from 'react-i18next';
import { isSameDay, isToday, isYesterday, format, differenceInDays } from 'date-fns';

function formatDateSeparator(date: Date): string {
  if (isToday(date)) return 'Today';
  if (isYesterday(date)) return 'Yesterday';
  if (differenceInDays(new Date(), date) < 7) return format(date, 'EEEE');
  return format(date, 'd MMM yyyy');
}

interface ChatWindowProps {
  therapistClientId: string;
  otherPartyName?: string;
}

export function ChatWindow({ therapistClientId, otherPartyName }: ChatWindowProps) {
  const { t } = useTranslation('support');
  const { user } = useAuth();
  const { messages, loading, sending, sendMessage, markAsRead } =
    useTherapistClientChat({ therapistClientId });
  const [newMessage, setNewMessage] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  // Mark messages as read when window is focused
  useEffect(() => {
    markAsRead();
  }, [messages, markAsRead]);

  const handleSend = async () => {
    if (!newMessage.trim() || sending) return;

    const messageToSend = newMessage;
    setNewMessage('');
    await sendMessage(messageToSend);
    inputRef.current?.focus();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col h-full p-4 space-y-4">
        <Skeleton className="h-12 w-3/4" />
        <Skeleton className="h-12 w-1/2 ml-auto" />
        <Skeleton className="h-12 w-2/3" />
        <Skeleton className="h-12 w-1/2 ml-auto" />
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      {/* Messages area */}
      <ScrollArea ref={scrollRef} className="flex-1 p-4">
        <div className="space-y-3">
          {messages.length === 0 ? (
            <div className="flex items-center justify-center h-32 text-muted-foreground text-sm">
              No messages yet. Start the conversation!
            </div>
          ) : (
            messages.map((message, idx) => {
              const prev = idx > 0 ? messages[idx - 1] : null;
              const currentDate = new Date(message.created_at);
              const showSeparator =
                !prev || !isSameDay(new Date(prev.created_at), currentDate);
              return (
                <div key={message.id}>
                  {showSeparator && (
                    <div className="flex justify-center my-3">
                      <span className="text-xs text-muted-foreground bg-muted/60 rounded-full px-3 py-1">
                        {formatDateSeparator(currentDate)}
                      </span>
                    </div>
                  )}
                  <ChatBubble
                    content={message.content}
                    timestamp={message.created_at}
                    isOwn={message.sender_id === user?.id}
                    isRead={!!message.read_at}
                    senderName={
                      message.sender_id !== user?.id ? otherPartyName : undefined
                    }
                  />
                </div>
              );
            })
          )}
        </div>
      </ScrollArea>

      {/* Input area */}
      <div className="border-t p-4">
        <div className="flex gap-2 items-end">
          <Textarea
            ref={inputRef}
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Type a message..."
            className="min-h-[44px] max-h-[120px] resize-none"
            rows={1}
          />
          <Button
            onClick={handleSend}
            disabled={!newMessage.trim() || sending}
            size="icon"
            className="shrink-0"
          >
            {sending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Send className="h-4 w-4" />
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}
