import { useRef, useState, useLayoutEffect, useEffect, useCallback, forwardRef, useImperativeHandle } from 'react';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { TheralinkLogo } from '@/components/TheralinkLogo';
import { AlertTriangle, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTitle } from '@/components/ui/sheet';
import { ChatMessage } from './ChatMessage';
import { ChatInput } from './ChatInput';
import { TheraPlusUpgradeCard } from './TheraPlusUpgradeCard';
import { ConversationList } from './ConversationList';
import { TypingIndicator } from './TypingIndicator';
import { useSupportChat } from '@/hooks/useSupportChat';
import { useAIChatUsage } from '@/hooks/useAIChatUsage';
import { usePersonalizedGreeting } from '@/hooks/usePersonalizedGreeting';
import { UsageLimitBanner } from '@/components/subscription/UsageLimitBanner';
import { useToast } from '@/hooks/use-toast';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { momentReturnRoute, withMomentReturn } from '@/lib/momentContinuity';
import { parseToolChip, resolveToolkitToolRoute } from '@/lib/toolkitTools';
import { parseMomentChip } from '@/lib/momentChip';
import { TheraCrisisDialog } from './TheraCrisisDialog';
import { TheraUnavailable } from './TheraUnavailable';
import { TheraModePicker } from './TheraModePicker';
import { RememberedMomentCard } from './RememberedMomentCard';
import { useLinkedTherapist } from '@/hooks/useLinkedTherapist';
import { scanLatestTurn } from '@/lib/riskDetection';
import { useSay } from '@/i18n/plain';

export interface SupportChatHandle {
  newChat: () => void;
}

interface SupportChatContainerProps {
  historyOpen: boolean;
  onHistoryOpenChange: (open: boolean) => void;
}

export const SupportChatContainer = forwardRef<SupportChatHandle, SupportChatContainerProps>(
  function SupportChatContainer({ historyOpen, onHistoryOpenChange }, ref) {
  const say = useSay();
  const { t } = useTranslation(['support', 'common']);
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const {
    dailyLimitReached,
    undelivered,
    messages,
    isLoading,
    isPriming,
    sendMessage,
    startNewChat,
    conversations,
    currentConversationId,
    isLoadingConversations,
    loadConversation,
    deleteConversation,
    primeFromCheckIn,
    primeFromContext,
    setPausedMoment,
    mode,
    setMode,
  } = useSupportChat();

  // Stepped out of a Moment partway: keep its place and offer the way back.
  const pausedReturn = momentReturnRoute(searchParams.get('returnTo'));
  const pausedTitle = pausedReturn ? searchParams.get('paused') : null;
  const pausedStep = pausedTitle ? searchParams.get('pausedStep') ?? '' : '';
  useEffect(() => {
    setPausedMoment(pausedTitle ? `${pausedTitle}${pausedStep ? say(' (step: {{pausedStep}})', { pausedStep }) : ''}` : null);
  }, [pausedTitle, pausedStep, setPausedMoment]);

  const { incrementUsage } = useAIChatUsage();
  const { greeting, isLoading: greetingLoading } = usePersonalizedGreeting();
  const { toast } = useToast();
  const scrollRef = useRef<HTMLDivElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  // When the keyboard opens the message area gets shorter; if the person was
  // reading the latest messages, keep those in view instead of hiding them.
  useEffect(() => {
    const el = scrollRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    let lastHeight = el.clientHeight;
    const ro = new ResizeObserver(() => {
      const shrank = el.clientHeight < lastHeight;
      const nearBottom = el.scrollHeight - el.scrollTop - lastHeight < 80;
      if (shrank && nearBottom) el.scrollTop = el.scrollHeight;
      lastHeight = el.clientHeight;
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const [crisisDialogOpen, setCrisisDialogOpen] = useState(false);
  const { hasTherapist } = useLinkedTherapist();
  const [pendingMessage, setPendingMessage] = useState<string | null>(null);

  const scrollModeRef = useRef<'bottom' | 'top'>('bottom');

  const displayGreeting = greetingLoading ? t('support:chat.defaultGreeting', "Hey. What's on your mind?") : greeting;

  useEffect(() => {
    let cancelled = false;
    const context = searchParams.get('context') || '';
    const from = searchParams.get('from') || '';
    const ref = searchParams.get('ref');

    if (context.startsWith('checkin:')) {
      const checkInId = context.replace('checkin:', '').trim();
      if (!checkInId) return;
      void primeFromCheckIn(checkInId).then((done) => {
        if (!done || cancelled) return;
        const next = new URLSearchParams(searchParams);
        next.delete('context');
        setSearchParams(next, { replace: true });
      });
    } else if (from) {
      const paused = searchParams.get('paused');
      void primeFromContext(from, ref, paused ? { title: paused, step: searchParams.get('pausedStep') ?? '' } : null).then((done) => {
        if (!done || cancelled) return;
        const next = new URLSearchParams(searchParams);
        next.delete('from');
        next.delete('ref');
        setSearchParams(next, { replace: true });
      });
    }
    return () => { cancelled = true; };
  }, [searchParams, setSearchParams, primeFromCheckIn, primeFromContext]);

  // Back from Stripe after starting Thera Plus (create-thera-plus-checkout).
  useEffect(() => {
    const plus = searchParams.get('plus');
    if (plus !== 'success' && plus !== 'cancelled') return;
    toast(plus === 'success'
      ? { title: t('support:theraPlus.onTitle', 'Thera Plus is on'), description: t('support:theraPlus.onBody', 'You can now have up to 1,000 Thera replies a day. It can take a minute to start. See your plan in Settings.') }
      : { title: t('support:theraPlus.cancelledTitle', 'No payment was taken'), description: t('support:theraPlus.cancelledBody', 'You can get Thera Plus any time from Settings.') });
    const next = new URLSearchParams(searchParams);
    next.delete('plus');
    setSearchParams(next, { replace: true });
  }, [searchParams, setSearchParams, toast, t]);

  useLayoutEffect(() => {
    if (scrollModeRef.current === 'top' && scrollRef.current) {
      requestAnimationFrame(() => {
        if (scrollRef.current) scrollRef.current.scrollTop = 0;
      });
      scrollModeRef.current = 'bottom';
    } else if (scrollModeRef.current === 'bottom') {
      bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages]);

  const doSend = async (message: string) => {
    const allowed = await incrementUsage();
    if (!allowed) {
      toast({
        title: t('support:messages.limitReached', 'Daily limit reached'),
        description: t('support:messages.upgradePlus', 'Your free replies start again tomorrow, or get Thera Plus for up to 1,000 a day.'),
        variant: 'destructive',
      });
      return;
    }
    scrollModeRef.current = 'bottom';
    // Activation funnel: first Thera chat message ever.
    void Promise.all([
      import('@/lib/activationAnalytics'),
      import('@/integrations/supabase/client'),
    ]).then(async ([{ fireActivation }, { supabase }]) => {
      const { data } = await supabase.auth.getUser();
      if (data.user?.id) void fireActivation('first_thera_chat', data.user.id, {});
    }).catch(() => {/* non-critical: never blocks sending the message */});
    sendMessage(message);
  };

  const handleSendMessage = async (message: string) => {
    // Same shared keyword list as the server, and the previous message too, so
    // a phrase split across two messages still brings up the crisis routes.
    const previousUserMessage = [...messages].reverse().find((m) => m.role === 'user')?.content ?? null;
    if (scanLatestTurn(previousUserMessage, message).flagged) {
      setPendingMessage(message);
      setCrisisDialogOpen(true);
      return;
    }
    await doSend(message);
  };

  const handleCrisisContinue = async () => {
    setCrisisDialogOpen(false);
    if (pendingMessage) await doSend(pendingMessage);
    setPendingMessage(null);
  };

  const handleCrisisGetHelp = () => {
    setCrisisDialogOpen(false);
    setPendingMessage(null);
    navigate('/get-help');
  };

  const handleSelectConversation = async (id: string) => {
    scrollModeRef.current = 'top';
    onHistoryOpenChange(false);
    await loadConversation(id);
  };

  const handleNewChat = useCallback(() => {
    startNewChat();
    onHistoryOpenChange(false);
  }, [startNewChat, onHistoryOpenChange]);

  const handleChipClick = (chip: string) => {
    // A chip Thera generated as a Toolkit deep link carries a trailing
    // "::tool:<id>" marker (see support-chat/index.ts's "## Suggestion
    // chips" prompt). Anything without the marker — including every chip
    // already sitting in existing conversation history — falls straight
    // through to the unchanged handling below.
    const moment = parseMomentChip(chip);
    if (moment.route) {
      navigate(moment.route);
      return;
    }
    if (moment.label !== chip) {
      // An unknown Moment: never follow it, just send the words.
      void doSend(moment.label);
      return;
    }
    const { label, toolId } = parseToolChip(chip);
    if (toolId) {
      const route = resolveToolkitToolRoute(toolId);
      if (route) {
        navigate(route);
      } else {
        // The id doesn't resolve to a real Toolkit exercise (e.g. Thera
        // hallucinated or misspelled one) — never follow it as a link;
        // fall back to sending the clean label as a normal reply instead.
        void doSend(label);
      }
      return;
    }
    const c = chip.toLowerCase();
    if (c.includes('get help') || c.includes('crisis')) {
      navigate('/get-help');
      return;
    }
    if (c.includes('safe') && c.includes('struggling')) {
      void doSend("I'm safe, just struggling. Can you stay with me?");
      return;
    }
    if (c.includes('journal')) {
      const returnTo = momentReturnRoute(searchParams.get('returnTo'));
      navigate(returnTo ? withMomentReturn('/journal/new', returnTo) : '/journal/new');
      return;
    }
    if (pausedReturn && c.includes('back to')) {
      navigate(pausedReturn, { replace: true });
      return;
    }
    if (c.includes('moment') || c.includes('reset')) {
      navigate(momentReturnRoute(searchParams.get('returnTo')) ?? '/dashboard');
      return;
    }
    if (c.includes('not now') || c.includes('dismiss')) {
      return;
    }
    // Default: treat as a quick user reply.
    void doSend(chip);
  };

  useImperativeHandle(ref, () => ({ newChat: handleNewChat }), [handleNewChat]);

  const lastMessage = messages[messages.length - 1];
  const lastUserIndex = messages.map((m) => m.role).lastIndexOf('user');

  return (
    <>
      <TheraCrisisDialog
        open={crisisDialogOpen}
        onOpenChange={setCrisisDialogOpen}
        hasTherapist={hasTherapist}
        onGetHelp={handleCrisisGetHelp}
        onContinue={handleCrisisContinue}
      />

      {/* Conversation history overlay. full-screen on mobile, side sheet on desktop */}
      <Sheet open={historyOpen} onOpenChange={onHistoryOpenChange}>
        <SheetContent
          side="left"
          className="w-full sm:max-w-md p-0 flex flex-col"
        >
          <div className="px-5 py-4 border-b border-border/60">
            <SheetTitle className="text-lg font-serif tracking-tight">{t('support:chat.conversations')}</SheetTitle>
            <p className="text-xs text-muted-foreground mt-0.5">{t('support:chatContainer.history.subtitle', 'Here for you, always.')}</p>
          </div>

          <div className="flex-1 min-h-0">
            <ConversationList
              conversations={conversations}
              currentConversationId={currentConversationId}
              isLoading={isLoadingConversations}
              onSelectConversation={handleSelectConversation}
              onDeleteConversation={deleteConversation}
              onNewChat={handleNewChat}
            />
          </div>
        </SheetContent>
      </Sheet>

      <div className="flex h-full min-h-0 bg-background overflow-hidden">
        <div className="flex-1 flex flex-col min-h-0">
          <UsageLimitBanner />
          {pausedReturn && pausedTitle && (
            <div className="shrink-0 border-b border-border/50 bg-card">
              <div className="mx-auto flex max-w-2xl items-center gap-3 px-5 py-2.5 sm:px-8">
                <p className="min-w-0 flex-1 truncate text-[13px] text-muted-foreground">
                  {t('support:chatContainer.pausedMoment', { title: pausedTitle, defaultValue: 'Your place in {{title}} is saved' })}
                </p>
                <Button size="sm" variant="outline" className="min-h-9 shrink-0 rounded-full" onClick={() => navigate(pausedReturn, { replace: true })}>
                  {t('support:chatContainer.backToMoment', 'Go back')}
                </Button>
              </div>
            </div>
          )}

          {/* Messages */}
          <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain" ref={scrollRef} style={{ WebkitOverflowScrolling: 'touch' }}>
            {messages.length === 0 ? (
              // Whether or not a moment/check-in opening is still being
              // composed, the title and greeting show immediately — a
              // moment/check-in opener used to hide them behind a bare
              // logo-and-dots screen for up to 4 seconds (longer on a weak
              // connection), which read as broken rather than loading.
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, ease: [0.22, 0.61, 0.36, 1] }}
                className="mx-auto w-full max-w-2xl px-5 sm:px-8 pt-4 pb-10"
              >
                {/* A short hello: who Thera is, in one small card. */}
                <div className="flex items-start gap-3 rounded-2xl border border-border/60 bg-card p-4">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-sage-pale text-forest">
                    <TheralinkLogo size="sm" />
                  </div>
                  <div className="min-w-0">
                    <h2 className="font-display text-xl leading-tight text-foreground">
                      {t('support:chatConcept.welcome', "Hi, I'm Thera.")}
                    </h2>
                    <p className="mt-1 text-[14px] leading-snug text-muted-foreground">
                      {t('support:chatConcept.introductionShort', "I'm here to listen and help with whatever's on your mind.")}
                    </p>
                  </div>
                </div>

                {isPriming ? (
                  <div className="mt-5">
                    <TypingIndicator />
                  </div>
                ) : (
                  <>
                    {!pausedTitle && (
                      <div className="mt-6 empty:hidden">
                        <RememberedMomentCard onAnswer={(m) => void doSend(m)} disabled={isLoading} />
                      </div>
                    )}
                    <div className="mt-6">
                      <TheraModePicker value={mode} onChange={setMode} disabled={isLoading} />
                    </div>
                  </>
                )}

                <div className="mt-6 flex items-center gap-2.5 rounded-xl border border-safety/25 bg-safety/5 px-3 py-2">
                  <AlertTriangle className="h-4 w-4 shrink-0 text-safety" aria-hidden="true" />
                  <div className="flex-1 min-w-0">
                    <h2 className="text-sm font-medium text-foreground">
                      {t('support:chatConcept.urgentTitle', 'Need urgent support?')}
                    </h2>
                    <p className="sr-only">
                      {t('support:chatConcept.urgentDescription', "If you're in crisis or feeling unsafe, please reach out for immediate help.")}
                    </p>
                  </div>
                  <Button asChild variant="outline" size="sm" className="min-h-11 shrink-0 rounded-full border-safety/40 text-foreground">
                    <Link to="/get-help">
                      {t('support:chatConcept.getHelp', 'Get Help Now')}
                      <ArrowRight className="ml-2 h-4 w-4" aria-hidden="true" />
                    </Link>
                  </Button>
                </div>
              </motion.div>

            ) : (
              <div className="flex flex-col min-h-full justify-start">
                <div className="w-full max-w-2xl mx-auto px-1 py-6 space-y-3">
                  {messages.map((message, index) => (
                    <ChatMessage
                      key={message.id || index}
                      message={message}
                      analysis={null}
                      onChipClick={index === messages.length - 1 ? handleChipClick : undefined}
                      offerSessionTopic={!isLoading && message.role === 'user' && index === lastUserIndex}
                    />
                  ))}
                  {isLoading && lastMessage?.role === 'user' && <TypingIndicator />}
                </div>
                <div ref={bottomRef} />
              </div>
            )}
          </div>

          <div className="shrink-0 w-full border-t border-border/60 bg-background">
            {dailyLimitReached && <div className="px-4 pt-3"><TheraPlusUpgradeCard /></div>}
            {undelivered?.serviceDown && <TheraUnavailable hasTherapist={hasTherapist} />}
            <ChatInput
              onSend={handleSendMessage}
              isLoading={isLoading}
              placeholder={t('support:chatConcept.placeholder', "Share what's on your mind...")}
              returned={undelivered}
              initialInput={searchParams.get('prompt') ?? undefined}
            />
          </div>
        </div>
      </div>
    </>
  );
  },
);
