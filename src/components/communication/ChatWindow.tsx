import { useState, useRef, useEffect } from 'react';
import { Send, Loader2, AlertTriangle, ShieldAlert, Phone, MessageSquare } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';
import { ChatBubble } from './ChatBubble';
import { useTherapistClientChat } from '@/hooks/useTherapistClientChat';
import { useAuth } from '@/lib/auth';
import { Skeleton } from '@/components/ui/skeleton';
import { isSameDay, isToday, isYesterday, differenceInDays } from 'date-fns';
import { format } from '@/lib/dateFormat';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter,
} from '@/components/ui/dialog';
import { Link } from 'react-router-dom';
import { useCrisisCountry } from '@/hooks/useCrisisCountry';
import { findCrisisCountry } from '@/config/crisisResources';

function formatDateSeparator(date: Date): string {
  if (isToday(date)) return 'Today';
  if (isYesterday(date)) return 'Yesterday';
  if (differenceInDays(new Date(), date) < 7) return format(date, 'EEEE');
  return format(date, 'd MMM yyyy');
}

interface ChatWindowProps {
  therapistClientId: string;
  otherPartyName?: string;
  /**
   * Pass `true` when the local user is the client and `false` when they are
   * the therapist. Defaults to client view (the safer one).
   */
  viewerRole?: 'client' | 'therapist';
}

export function ChatWindow({ therapistClientId, otherPartyName, viewerRole = 'client' }: ChatWindowProps) {
  const { user } = useAuth();
  const { messages, loading, sending, sendMessage, markAsRead, status } =
    useTherapistClientChat({ therapistClientId });
  const [newMessage, setNewMessage] = useState('');
  const [showCrisisModal, setShowCrisisModal] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const { country } = useCrisisCountry();
  const crisisCountry = findCrisisCountry(country);

  const isClient = viewerRole === 'client';
  // Only block when billing is paused (status.reason === 'billing_locked').
  // Therapist's per-client messaging toggle no longer blocks the UI.
  const messagingBlocked = isClient && !status.allowed && status.reason === 'billing_locked';

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  useEffect(() => {
    markAsRead();
  }, [messages, markAsRead]);

  const handleSend = async () => {
    if (!newMessage.trim() || sending) return;
    const messageToSend = newMessage;
    setNewMessage('');
    const result = await sendMessage(messageToSend);
    if (result.ok && result.riskFlagged) {
      setShowCrisisModal(true);
    }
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
      <ScrollArea ref={scrollRef} className="flex-1 p-4">
        <div className="space-y-3">
          {messages.length === 0 ? (
            <div className="flex items-center justify-center h-32 text-muted-foreground text-sm">
              No messages yet.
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
                  {message.risk_flagged && (
                    <div className="flex justify-center mb-1">
                      <span className="inline-flex items-center gap-1 text-[11px] font-medium text-destructive bg-destructive/10 border border-destructive/30 rounded-full px-2 py-0.5">
                        <ShieldAlert className="h-3 w-3" /> Safeguarding flag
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

      {/* Client-side crisis warning. persistent, not dismissible */}
      {isClient && !messagingBlocked && (
        <div className="border-t border-destructive/30 bg-destructive/5 px-4 py-2.5 text-[12px] leading-snug text-destructive">
          <div className="flex gap-2">
            <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
            <p>
              Theralink isn’t for urgent support. If you’re in crisis,{' '}
              {crisisCountry ? (
                <>
                  contact{' '}
                  {crisisCountry.lines[0]?.call && (
                    <>
                      <a className="underline font-medium" href={`tel:${crisisCountry.lines[0].call}`}>
                        {crisisCountry.lines[0].name} {crisisCountry.lines[0].call}
                      </a>{' '}
                      or{' '}
                    </>
                  )}
                  <a className="underline font-medium" href={`tel:${crisisCountry.emergencyNumber}`}>
                    {crisisCountry.emergencyNumber}
                  </a>
                </>
              ) : (
                <>
                  see{' '}
                  <Link to="/get-help" className="underline font-medium">crisis support for your country</Link>
                </>
              )}
              . Your therapist may not see your message until your next session.
            </p>
          </div>
        </div>
      )}

      {/* Input area. disabled when messaging is off */}
      <div className="border-t p-4">
        {messagingBlocked ? (
          <div className="rounded-lg border border-border bg-muted/40 p-4 text-sm text-muted-foreground">
            <p className="font-medium text-foreground mb-1">
              Messaging paused
            </p>
            <p>
              Your therapist's account is on hold. Existing chat history is still visible.
              For urgent support, see{' '}
              <Link to="/get-help" className="underline text-primary">Get help</Link>{' '}
              {crisisCountry && (
                <>
                  {' '}or call{' '}
                  <a className="underline" href={`tel:${crisisCountry.emergencyNumber}`}>
                    {crisisCountry.emergencyNumber}
                  </a>
                </>
              )}
              .
            </p>
          </div>
        ) : (
          <>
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
                aria-label="Send message"
                className="shrink-0"
              >
                {sending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Send className="h-4 w-4" />
                )}
              </Button>
            </div>
            {isClient && (
              <p className="mt-2 text-[11px] text-muted-foreground">
                Your therapist will see this when they next open Theralink, typically before your next session.
              </p>
            )}
          </>
        )}
      </div>

      <Dialog open={showCrisisModal} onOpenChange={setShowCrisisModal}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-destructive">
              <ShieldAlert className="h-5 w-5" /> If you’re in crisis
            </DialogTitle>
            <DialogDescription>
              Your message has been sent, but your therapist may not see it for a while. If you need help now, please reach a crisis service:
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            {crisisCountry ? (
              <>
                {crisisCountry.lines.map((line) => (
                  <a
                    key={line.name}
                    href={line.call ? `tel:${line.call}` : line.text ? `sms:${line.text}` : line.chatUrl}
                    className="flex items-center gap-3 rounded-md border border-border p-3 hover:bg-muted"
                  >
                    {line.call ? (
                      <Phone className="h-4 w-4 text-primary" />
                    ) : (
                      <MessageSquare className="h-4 w-4 text-primary" />
                    )}
                    <div className="text-sm">
                      <strong>{line.name}</strong>
                      {line.call ? ` · ${line.call}` : line.text ? ` · Text ${line.text}` : ''} · {line.hours}
                    </div>
                  </a>
                ))}
                <a
                  href={`tel:${crisisCountry.emergencyNumber}`}
                  className="flex items-center gap-3 rounded-md border border-destructive/30 bg-destructive/5 p-3 hover:bg-destructive/10"
                >
                  <Phone className="h-4 w-4 text-destructive" />
                  <div className="text-sm">
                    <strong>{crisisCountry.emergencyNumber}</strong> · {crisisCountry.emergencyLabel}
                  </div>
                </a>
              </>
            ) : (
              <p className="text-sm text-muted-foreground">
                Choose your country on the support page to see verified crisis lines where you are.
              </p>
            )}
          </div>
          <DialogFooter>
            <Button asChild variant="outline">
              <Link to="/get-help">More support options</Link>
            </Button>
            <Button onClick={() => setShowCrisisModal(false)}>Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
