import { useState, useRef, useEffect } from 'react';
import { Send, Loader2, AlertTriangle, ShieldAlert, Phone, MessageSquare } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';
import { ChatBubble } from './ChatBubble';
import { useTherapistClientChat } from '@/hooks/useTherapistClientChat';
import { useAuth } from '@/lib/auth';
import { Skeleton } from '@/components/ui/skeleton';
import { isSameDay, isToday, isYesterday, format, differenceInDays } from 'date-fns';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter,
} from '@/components/ui/dialog';
import { Link } from 'react-router-dom';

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

      {/* Client-side crisis warning — persistent, not dismissible */}
      {isClient && !messagingBlocked && (
        <div className="border-t border-destructive/30 bg-destructive/5 px-4 py-2.5 text-[12px] leading-snug text-destructive">
          <div className="flex gap-2">
            <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
            <p>
              Theralink isn’t for urgent support. If you’re in crisis, contact{' '}
              <a className="underline font-medium" href="tel:116123">Samaritans 116 123</a>,{' '}
              <a className="underline font-medium" href="sms:85258&body=SHOUT">Shout (text 85258)</a>, or{' '}
              <a className="underline font-medium" href="tel:999">999</a>. Your therapist may not see your message until your next session.
            </p>
          </div>
        </div>
      )}

      {/* Input area — disabled when messaging is off */}
      <div className="border-t p-4">
        {messagingBlocked ? (
          <div className="rounded-lg border border-border bg-muted/40 p-4 text-sm text-muted-foreground">
            <p className="font-medium text-foreground mb-1">
              Messaging paused
            </p>
            <p>
              Your therapist's account is on hold. Existing chat history is still visible.
              For urgent support, see{' '}
              <Link to="/get-help" className="underline text-primary">Get help</Link>{' '