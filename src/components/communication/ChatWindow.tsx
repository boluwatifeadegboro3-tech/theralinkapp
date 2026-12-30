import { keepPhoneOrder } from '@/lib/phoneDirection';
import { BrandLoader } from '@/components/BrandLoader';
import { useState, useRef, useEffect, useCallback, type ReactNode } from 'react';
import { Send, ShieldAlert, Phone, MessageSquare } from 'lucide-react';
import { useTranslation, Trans } from 'react-i18next';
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
import { telHref } from '@/lib/crisisDirectory';

// Must match the DB trigger's cap (enforce_message_length in
// 20261016123000_cap_message_length.sql) — this is UX only, not enforcement.
const MAX_MESSAGE_LENGTH = 2000;

function formatDateSeparator(date: Date, t: (key: string) => string): string {
  if (isToday(date)) return t('chatWindow.dateToday');
  if (isYesterday(date)) return t('chatWindow.dateYesterday');
  if (differenceInDays(new Date(), date) < 7) return format(date, 'EEEE');
  return format(date, 'd MMM yyyy');
}

// "HH:MM" (24h, as stored) -> locale-formatted clock time for display.
function formatClockTime(hhmm: string): string {
  const [h, m] = hhmm.split(':').map(Number);
  if (Number.isNaN(h) || Number.isNaN(m)) return hhmm;
  const d = new Date();
  d.setHours(h, m, 0, 0);
  return format(d, 'h:mm a');
}

interface ChatWindowProps {
  therapistClientId: string;
  otherPartyName?: string;
  /**
   * Pass `true` when the local user is the client and `false` when they are
   * the therapist. Defaults to client view (the safer one).
   */
  viewerRole?: 'client' | 'therapist';
  /** Shown just above the message box; `fill` puts text into the box to edit. */
  renderAboveInput?: (fill: (text: string) => void) => ReactNode;
}

export function ChatWindow({ therapistClientId, otherPartyName, viewerRole = 'client', renderAboveInput }: ChatWindowProps) {
  const { t } = useTranslation('communication');
  const { user } = useAuth();
  const { messages, loading, sending, sendMessage, markAsRead, status } =
    useTherapistClientChat({ therapistClientId, viewerRole });
  const [newMessage, setNewMessage] = useState('');
  const [focusAsk, setFocusAsk] = useState(0);
  const fillMessage = useCallback((text: string) => {
    setNewMessage(text.slice(0, MAX_MESSAGE_LENGTH));
    setFocusAsk((n) => n + 1);
  }, []);
  const [showCrisisModal, setShowCrisisModal] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  useEffect(() => { if (focusAsk) inputRef.current?.focus(); }, [focusAsk]);

  const { country } = useCrisisCountry();
  const crisisCountry = findCrisisCountry(country);

  const isClient = viewerRole === 'client';
  const messagingBlocked = isClient && !status.allowed;
  const billingBlocked = status.reason === 'billing_locked';
  const quietHoursBlocked = status.reason === 'quiet_hours';
  // Shown proactively even outside the window, so a client knows the
  // schedule in advance rather than only discovering it when blocked.
  const quietHoursNotice = isClient && status.quietHours?.enabled && !messagingBlocked
    ? status.quietHours
    : null;

  // The ref sits on the scroll area's outer frame, which never scrolls; the
  // inner viewport does. Scroll that to the newest message.
  useEffect(() => {
    const viewport = scrollRef.current?.querySelector<HTMLElement>('[data-radix-scroll-area-viewport]') ?? scrollRef.current;
    if (viewport) viewport.scrollTop = viewport.scrollHeight;
  }, [messages, loading]);

  useEffect(() => {
    markAsRead();
  }, [messages, markAsRead]);

  const handleSend = async () => {
    if (!newMessage.trim() || sending) return;
    const messageToSend = newMessage;
    setNewMessage('');
    const result = await sendMessage(messageToSend);
    if (!result.ok) {
      // Give the typed text back instead of leaving the sender to retype it
      // from memory — sendMessage already shows its own error toast.
      setNewMessage(messageToSend);
    } else if (result.riskFlagged) {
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
              {t('chatWindow.noMessagesYet')}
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
                      <span className="text-xs text-muted-foreground px-3 py-1">
                        {formatDateSeparator(currentDate, t)}
                      </span>
                    </div>
                  )}
                  {message.risk_flagged && (
                    <div className="flex justify-center mb-1">
                      <span className="inline-flex items-center gap-1 text-[11px] font-medium text-destructive bg-destructive/10 border border-destructive/30 rounded-full px-2 py-0.5">
                        <ShieldAlert className="h-3 w-3" /> {t('chatWindow.safeguardingFlag')}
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
        <div className="px-6 pb-1 pt-2 text-center text-[12px] leading-snug text-muted-foreground">
          <div>
            <p>
              {crisisCountry ? (
                crisisCountry.lines[0]?.call ? (
                  <Trans
                    i18nKey="chatWindow.crisisWarningWithCall"
                    ns="communication"
                    values={{ lineName: crisisCountry.lines[0].name, lineNumber: crisisCountry.lines[0].call, emergencyNumber: crisisCountry.emergencyNumber }}
                    components={{
                      call: <a className="font-semibold text-foreground underline underline-offset-2" href={telHref(crisisCountry.lines[0].call)} />,
                      emergency: <a className="font-semibold text-foreground underline underline-offset-2" href={`tel:${crisisCountry.emergencyNumber}`} />,
                    }}
                  />
                ) : (
                  <Trans
                    i18nKey="chatWindow.crisisWarningNoCall"
                    ns="communication"
                    values={{ emergencyNumber: crisisCountry.emergencyNumber }}
                    components={{
                      emergency: <a className="font-semibold text-foreground underline underline-offset-2" href={`tel:${crisisCountry.emergencyNumber}`} />,
                    }}
                  />
                )
              ) : (
                <Trans
                  i18nKey="chatWindow.crisisWarningNoCountry"
                  ns="communication"
                  components={{
                    helpLink: <Link to="/get-help" className="font-semibold text-foreground underline underline-offset-2" />,
                  }}
                />
              )}
            </p>
          </div>
        </div>
      )}

      {/* Input area. disabled when messaging is off */}
      <div className="px-4 pb-4 pt-2">
        {messagingBlocked ? (
          <div className="rounded-lg border border-border bg-muted/40 p-4 text-sm text-muted-foreground">
            {billingBlocked ? (
              <>
                <p className="font-medium text-foreground mb-1">
                  {t('chatWindow.messagingPaused')}
                </p>
                <p>
                  {crisisCountry ? (
                    <Trans
                      i18nKey="chatWindow.messagingPausedBodyWithNumber"
                      ns="communication"
                      values={{ emergencyNumber: crisisCountry.emergencyNumber }}
                      components={{
                        helpLink: <Link to="/get-help" className="underline text-primary" />,
                        emergency: <a className="underline" href={`tel:${crisisCountry.emergencyNumber}`} />,
                      }}
                    />
                  ) : (
                    <Trans
                      i18nKey="chatWindow.messagingPausedBodyNoNumber"
                      ns="communication"
                      components={{
                        helpLink: <Link to="/get-help" className="underline text-primary" />,
                      }}
                    />
                  )}
                </p>
              </>
            ) : quietHoursBlocked && status.quietHours ? (
              <>
                <p className="font-medium text-foreground mb-1">
                  {t('chatWindow.quietHoursTitle')}
                </p>
                <p>
                  {t('chatWindow.quietHoursBody', {
                    start: formatClockTime(status.quietHours.start_time),
                    end: formatClockTime(status.quietHours.end_time),
                  })}
                </p>
              </>
            ) : (
              <>
                <p className="font-medium text-foreground mb-1">
                  {t('chatWindow.messagingDisabledTitle')}
                </p>
                <p>{t('chatWindow.messagingDisabledBody')}</p>
              </>
            )}
          </div>
        ) : (
          <>
            {renderAboveInput?.(fillMessage)}
            {quietHoursNotice && (
              <p className="text-xs text-muted-foreground mb-2">
                {t('chatWindow.quietHoursNotice', {
                  start: formatClockTime(quietHoursNotice.start_time),
                  end: formatClockTime(quietHoursNotice.end_time),
                })}
              </p>
            )}
            <div className="flex gap-2 items-end">
              <Textarea
                ref={inputRef}
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value.slice(0, MAX_MESSAGE_LENGTH))}
                onKeyDown={handleKeyDown}
                placeholder={t('chatWindow.messageName', 'Message {{name}}', { name: otherPartyName })}
                className="min-h-[48px] max-h-[120px] resize-none rounded-3xl border-card-border/70 bg-card px-5 py-3"
                rows={1}
                maxLength={MAX_MESSAGE_LENGTH}
              />
              <Button
                onClick={handleSend}
                disabled={!newMessage.trim() || sending}
                size="icon"
                aria-label={t('chatWindow.sendMessageAria')}
                className="h-12 w-12 shrink-0 rounded-full bg-forest text-forest-foreground hover:bg-forest/90"
              >
                {sending ? (
                  <BrandLoader className="h-4 w-4 animate-spin" />
                ) : (
                  <Send className="h-4 w-4" />
                )}
              </Button>
            </div>
            {newMessage.length > MAX_MESSAGE_LENGTH * 0.9 && (
              <p className="mt-1 text-right text-[11px] text-muted-foreground">
                {newMessage.length}/{MAX_MESSAGE_LENGTH}
              </p>
            )}
          </>
        )}
      </div>

      <Dialog open={showCrisisModal} onOpenChange={setShowCrisisModal}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-destructive">
              <ShieldAlert className="h-5 w-5" /> {t('chatWindow.crisisModalTitle')}
            </DialogTitle>
            <DialogDescription>
              {t('chatWindow.crisisModalDescription')}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            {crisisCountry ? (
              <>
                {crisisCountry.lines.map((line) => (
                  <a
                    key={line.name}
                    href={line.call ? telHref(line.call) : line.text ? `sms:${line.text}` : line.chatUrl}
                    className="flex items-center gap-3 rounded-md border border-border p-3 hover:bg-muted"
                  >
                    {line.call ? (
                      <Phone className="h-4 w-4 text-primary" />
                    ) : (
                      <MessageSquare className="h-4 w-4 text-primary" />
                    )}
                    <div className="text-sm">
                      <strong>{line.name}</strong>
                      {line.call ? ` · ${keepPhoneOrder(line.call)}` : line.text ? ` · ${t('chatWindow.textNumber', { number: line.text })}` : ''} · {t('chatWindow.hours24_7', line.hours)}
                    </div>
                  </a>
                ))}
                <a
                  href={`tel:${crisisCountry.emergencyNumber}`}
                  className="flex items-center gap-3 rounded-md border border-destructive/30 bg-destructive/5 p-3 hover:bg-destructive/10"
                >
                  <Phone className="h-4 w-4 text-destructive" />
                  <div className="text-sm">
                    <strong>{crisisCountry.emergencyNumber}</strong> · {t('chatWindow.emergencyLabel', crisisCountry.emergencyLabel)}
                  </div>
                </a>
              </>
            ) : (
              <p className="text-sm text-muted-foreground">
                {t('chatWindow.chooseCountryPrompt')}
              </p>
            )}
          </div>
          <DialogFooter>
            <Button asChild variant="outline">
              <Link to="/get-help">{t('chatWindow.moreSupportOptions')}</Link>
            </Button>
            <Button onClick={() => setShowCrisisModal(false)}>{t('chatWindow.close')}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
