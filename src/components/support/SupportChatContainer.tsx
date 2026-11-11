import { useRef, useState, useLayoutEffect, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { History, PenSquare, AlertTriangle, PhoneCall } from 'lucide-react';
import theralinkLogo from '@/assets/theralink-logo.webp';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTitle } from '@/components/ui/sheet';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { ChatMessage } from './ChatMessage';
import { ChatInput } from './ChatInput';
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

const CRISIS_KEYWORDS = [
  'suicid', 'kill myself', 'end my life', 'self-harm', 'self harm',
  'hurt myself', 'cutting', 'overdose', 'not want to live', "don't want to live",
  'want to die', 'harm myself', 'no reason to live', 'take my own life',
];

function containsCrisisKeyword(text: string): boolean {
  const lower = text.toLowerCase();
  return CRISIS_KEYWORDS.some((kw) => lower.includes(kw));
}

export function SupportChatContainer() {
  const { t } = useTranslation(['support', 'common']);
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const {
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
  } = useSupportChat();

  const { incrementUsage } = useAIChatUsage();
  const { greeting, isLoading: greetingLoading } = usePersonalizedGreeting();
  const { toast } = useToast();
  const scrollRef = useRef<HTMLDivElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [crisisDialogOpen, setCrisisDialogOpen] = useState(false);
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
      void primeFromContext(from, ref).then((done) => {
        if (!done || cancelled) return;
        const next = new URLSearchParams(searchParams);
        next.delete('from');
        next.delete('ref');
        setSearchParams(next, { replace: true });
      });
    }
    return () => { cancelled = true; };
  }, [searchParams, setSearchParams, primeFromCheckIn, primeFromContext]);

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
        description: t('support:messages.upgradePrompt', 'Upgrade to Premium for unlimited AI conversations.'),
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
    if (containsCrisisKeyword(message)) {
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
    setHistoryOpen(false);
    await loadConversation(id);
  };

  const handleNewChat = () => {
    startNewChat();
    setHistoryOpen(false);
  };

  const handleChipClick = (chip: string) => {
    // A chip Thera generated as a Toolkit deep link carries a trailing
    // "::tool:<id>" marker (see support-chat/index.ts's "## Suggestion
    // chips" prompt). Anything without the marker — including every chip
    // already sitting in existing conversation history — falls straight
    // through to the unchanged handling below.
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

  const lastMessage = messages[messages.length - 1];

  return (
    <>
      {/* Crisis dialog */}
      <Dialog open={crisisDialogOpen} onOpenChange={setCrisisDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <div className="w-12 h-12 rounded-full bg-destructive/10 flex items-center justify-center mx-auto mb-2">
              <AlertTriangle className="h-6 w-6 text-destructive" />
            </div>
            <DialogTitle className="text-center">{t('support:chatContainer.crisisDialog.title', 'Your safety matters most')}</DialogTitle>
            <DialogDescription className="text-center">
              {t('support:chatContainer.crisisDialog.description', "It sounds like you may be going through something serious. Thera isn't equipped for crisis support. please reach out for immediate professional help.")}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3 pt-2">
            <div className="p-3 bg-muted rounded-lg text-sm text-muted-foreground space-y-1">
              <p className="font-medium text-foreground">{t('support:chatContainer.crisisDialog.resourcesLabel', 'Crisis resources:')}</p>
              <p>{t('support:chatContainer.crisisDialog.samaritans', '🇬🇧 Samaritans: 116 123 (free, 24/7)')}</p>
              <p>{t('support:chatContainer.crisisDialog.shout', '📱 Shout: Text HELLO to 85258')}</p>
              <p>{t('support:chatContainer.crisisDialog.international', '🌍 International: visit /get-help')}</p>
            </div>
            <Button variant="destructive" className="w-full gap-2" onClick={handleCrisisGetHelp}>
              <PhoneCall className="h-4 w-4" />
              {t('support:chatContainer.crisisDialog.viewAllResources', 'View All Crisis Resources')}
            </Button>
            <Button
              variant="outline"
              className="w-full text-muted-foreground text-sm"
              onClick={handleCrisisContinue}
            >
              {t('support:chatContainer.crisisDialog.continueAnyway', 'Continue chatting with Thera anyway')}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Conversation history overlay. full-screen on mobile, side sheet on desktop */}
      <Sheet open={historyOpen} onOpenChange={setHistoryOpen}>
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
          {/* Clean header */}
          <div className="flex items-center justify-between w-full max-w-2xl mx-auto px-5 py-3 shrink-0">
            <div className="flex items-center gap-2.5">
              <img
                src={theralinkLogo}
                alt={t('support:chatContainer.brandName', 'Thera')}
                width={22}
                height={22}
                className="w-5 h-5 object-contain opacity-80"

              />
              <div className="leading-tight">
                <p className="text-sm font-medium tracking-tight text-foreground">{t('support:chatContainer.brandName', 'Thera')}</p>
                <p className="text-[11px] text-muted-foreground">{t('support:chatContainer.subtitle', 'Private to you')}</p>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <Button
                variant="ghost"
                size="sm"
                onClick={handleNewChat}
                className="h-8 px-2.5 text-muted-foreground hover:text-foreground"
                aria-label={t('support:chatContainer.startNewChatAriaLabel')}
              >
                <PenSquare className="w-4 h-4" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setHistoryOpen(true)}
                className="h-8 px-2.5 text-muted-foreground hover:text-foreground"
                aria-label={t('support:chatContainer.openHistoryAriaLabel')}
              >
                <History className="w-4 h-4" />
              </Button>
            </div>
          </div>

          <UsageLimitBanner />

          {/* Messages */}
          <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain" ref={scrollRef} style={{ WebkitOverflowScrolling: 'touch' }}>
            {messages.length === 0 ? (
              // Whether or not a moment/check-in opening is still being
              // composed, the title and greeting show immediately — a
              // moment/check-in opener used to hide them behind a bare
              // logo-and-dots screen for up to 4 seconds (longer on a weak
              // connection), which read as broken rather than loading.
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex flex-col items-center justify-start text-center px-6 pt-6 pb-12"
              >
                <img
                  src={theralinkLogo}
                  alt={t('support:chatContainer.emptyState.logoAlt', 'Theralink')}
                  width={48}
                  height={48}
                  className="w-11 h-11 object-contain mb-8 opacity-90"
                />
                <h2 className="text-3xl sm:text-4xl font-serif text-foreground mb-3 tracking-tight leading-snug max-w-md">
                  {t('support:chatContainer.emptyState.title', "Talk it through. I'll listen.")}
                </h2>
                <p className="text-sm text-muted-foreground max-w-sm">
                  {displayGreeting}
                </p>
                {isPriming ? (
                  <div className="mt-5">
                    <TypingIndicator />
                  </div>
                ) : (
                  <p className="text-xs text-muted-foreground/90 max-w-sm mt-5">
                    <Link to="/settings#tone" className="text-primary underline underline-offset-4">
                      {t('support:chatContainer.emptyState.adjustTone', 'Adjust tone and pronouns')}
                    </Link>
                  </p>
                )}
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
                    />
                  ))}
                  {isLoading && lastMessage?.role === 'user' && <TypingIndicator />}
                </div>
                <div ref={bottomRef} />
              </div>
            )}
          </div>

          <div className="shrink-0 w-full border-t border-border bg-background">
            <ChatInput
              onSend={handleSendMessage}
              isLoading={isLoading}
              placeholder={t('support:chat.placeholder', 'Message Thera...')}
              initialInput={searchParams.get('prompt') ?? undefined}
            />
          </div>
        </div>
      </div>
    </>
  );
}
