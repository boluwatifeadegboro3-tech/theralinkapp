import { useRef, useEffect, useState, useLayoutEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { History, PhoneCall, AlertTriangle } from 'lucide-react';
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
import { useIsMobile } from '@/hooks/use-mobile';
import { useAIChatUsage } from '@/hooks/useAIChatUsage';
import { usePersonalizedGreeting } from '@/hooks/usePersonalizedGreeting';
import { UsageLimitBanner } from '@/components/subscription/UsageLimitBanner';
import { useToast } from '@/hooks/use-toast';
import { useNavigate } from 'react-router-dom';

/** Crisis keywords that trigger an immediate warning modal */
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

  const WELCOME_SUGGESTIONS = [
    t('support:suggestions.anxiety', "I'm feeling anxious about an upcoming situation"),
    t('support:suggestions.moodPatterns', "Help me understand my mood patterns"),
    t('support:suggestions.groundingTechniques', "What are some grounding techniques?"),
    t('support:suggestions.stressManagement', "How can I manage stress better?")
  ];

  const { 
    messages, 
    isLoading, 
    lastAnalysis,
    sendMessage, 
    startNewChat,
    conversations,
    currentConversationId,
    isLoadingConversations,
    loadConversation,
    deleteConversation
  } = useSupportChat();
  
  const { canSend, incrementUsage } = useAIChatUsage();
  const { greeting, isLoading: greetingLoading } = usePersonalizedGreeting();
  const { toast } = useToast();
  const scrollRef = useRef<HTMLDivElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const isMobile = useIsMobile();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [crisisDialogOpen, setCrisisDialogOpen] = useState(false);
  const [pendingMessage, setPendingMessage] = useState<string | null>(null);

  // Ref-based scroll mode: "bottom" for new messages, "top" for history loads
  const scrollModeRef = useRef<'bottom' | 'top'>('bottom');

  const displayGreeting = greetingLoading ? "Hey. How can I help you today?" : greeting;

  // After messages render, apply the pending scroll mode
  useLayoutEffect(() => {
    if (scrollModeRef.current === 'top' && scrollRef.current) {
      // Use rAF to ensure DOM has painted
      requestAnimationFrame(() => {
        if (scrollRef.current) {
          scrollRef.current.scrollTop = 0;
        }
      });
      scrollModeRef.current = 'bottom'; // reset for future new messages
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
        variant: "destructive",
      });
      return;
    }
    scrollModeRef.current = 'bottom';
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
    if (pendingMessage) {
      await doSend(pendingMessage);
    }
    setPendingMessage(null);
  };

  const handleCrisisGetHelp = () => {
    setCrisisDialogOpen(false);
    setPendingMessage(null);
    navigate('/get-help');
  };

  const handleSuggestionClick = (suggestion: string) => {
    handleSendMessage(suggestion);
  };

  const handleSelectConversation = async (id: string) => {
    scrollModeRef.current = 'top';
    setSidebarOpen(false);
    await loadConversation(id);
  };

  const handleNewChat = () => {
    startNewChat();
    setSidebarOpen(false);
  };

  const lastMessage = messages[messages.length - 1];

  const conversationSidebar = (
    <ConversationList
      conversations={conversations}
      currentConversationId={currentConversationId}
      isLoading={isLoadingConversations}
      onSelectConversation={handleSelectConversation}
      onDeleteConversation={deleteConversation}
      onNewChat={handleNewChat}
    />
  );

  return (
    <>
      {/* Crisis interception dialog */}
      <Dialog open={crisisDialogOpen} onOpenChange={setCrisisDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <div className="w-12 h-12 rounded-full bg-destructive/10 flex items-center justify-center mx-auto mb-2">
              <AlertTriangle className="h-6 w-6 text-destructive" />
            </div>
            <DialogTitle className="text-center">Your safety matters most</DialogTitle>
            <DialogDescription className="text-center">
              It sounds like you may be going through something serious. 
              TheraLink's AI is not equipped for crisis support. 
              Please consider reaching out for immediate professional help.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3 pt-2">
            <div className="p-3 bg-muted rounded-lg text-sm text-muted-foreground space-y-1">
              <p className="font-medium text-foreground">Crisis resources:</p>
              <p>🇬🇧 Samaritans: 116 123 (free, 24/7)</p>
              <p>📱 Shout: Text HELLO to 85258</p>
              <p>🌍 International: visit /get-help</p>
            </div>
            <Button
              variant="destructive"
              className="w-full gap-2"
              onClick={handleCrisisGetHelp}
            >
              <PhoneCall className="h-4 w-4" />
              View All Crisis Resources
            </Button>
            <Button
              variant="outline"
              className="w-full text-muted-foreground text-sm"
              onClick={handleCrisisContinue}
            >
              Continue chatting with Thera anyway
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <div className="flex h-full min-h-0 bg-background overflow-hidden">
        {/* Desktop sidebar */}
        {!isMobile && (
          <div className="w-64 border-r border-border bg-card/50 hidden md:block">
            {conversationSidebar}
          </div>
        )}

        {/* Main chat area */}
        <div className="flex-1 flex flex-col min-h-0">
          {/* Minimal header */}
          <div className="flex items-center justify-between px-4 py-2 border-b border-border/50 shrink-0">
            <div className="flex items-center gap-2">
              {isMobile && (
                <>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="md:hidden h-9 w-9"
                    onClick={() => setSidebarOpen(true)}
                  >
                    <History className="w-4 h-4" />
                  </Button>
                  <Sheet open={sidebarOpen} onOpenChange={setSidebarOpen}>
                    <SheetContent side="left" className="w-72 p-0">
                      <SheetTitle className="sr-only">Chat History</SheetTitle>
                      {conversationSidebar}
                    </SheetContent>
                  </Sheet>
                </>
              )}
              <span className="text-sm font-medium">Thera</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => navigate('/get-help')}
                className="text-xs text-destructive/70 hover:text-destructive transition-colors hidden sm:flex items-center gap-1"
              >
                <PhoneCall className="h-3 w-3" />
                In crisis? Get help
              </button>
            </div>
          </div>

          {/* Usage limit banner */}
          <UsageLimitBanner />

          {/* Messages area — ChatGPT-style */}
          <div className="flex-1 min-h-0 overflow-y-auto scroll-smooth" ref={scrollRef}>
            {messages.length === 0 ? (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex flex-col items-center justify-center h-full min-h-[400px] text-center px-4"
              >
                <div className="mb-6">
                  <div className="w-14 h-14 rounded-full bg-gradient-to-br from-primary/10 to-accent/10 flex items-center justify-center mx-auto">
                    <img src={theralinkLogo} alt="Thera" width={36} height={36} decoding="async" loading="lazy" className="w-9 h-9 object-contain" />
                  </div>
                </div>
                
                <h2 className="text-xl font-medium mb-6 text-foreground">
                  {displayGreeting}
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-xl w-full">
                  {WELCOME_SUGGESTIONS.map((suggestion) => (
                    <button
                      key={suggestion}
                      onClick={() => handleSuggestionClick(suggestion)}
                      className="text-left p-4 rounded-xl border border-border bg-card hover:bg-accent/50 transition-colors text-sm text-foreground"
                    >
                      {suggestion}
                    </button>
                  ))}
                </div>
              </motion.div>
            ) : (
              <div className="flex flex-col min-h-full justify-end">
                <div className="py-4">
                  {messages.map((message, index) => {
                    const isLastAssistant = message.role === 'assistant' && index === messages.length - 1;
                    return (
                      <ChatMessage 
                        key={message.id || index} 
                        message={message} 
                        analysis={isLastAssistant && !isLoading ? lastAnalysis : null}
                      />
                    );
                  })}
                  
                  {isLoading && lastMessage?.role === 'user' && (
                    <TypingIndicator />
                  )}
                </div>
                <div ref={bottomRef} />
              </div>
            )}
          </div>

          {/* Input area — pinned to bottom */}
          <div className="shrink-0">
            <ChatInput 
              onSend={handleSendMessage} 
              isLoading={isLoading}
              placeholder={t('support:chat.placeholder', 'Message TheraLink...')}
            />
          </div>
        </div>
      </div>
    </>
  );
}
