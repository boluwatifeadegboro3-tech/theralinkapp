import { useRef, useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { HandHeart, History, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { ChatMessage } from './ChatMessage';
import { ChatInput } from './ChatInput';
import { ConversationList } from './ConversationList';
import { TypingIndicator } from './TypingIndicator';
import { QuickReplies } from './QuickReplies';
import { useSupportChat } from '@/hooks/useSupportChat';
import { useIsMobile } from '@/hooks/use-mobile';

const WELCOME_SUGGESTIONS = [
  "I'm feeling anxious",
  "I'm overwhelmed",
  "I had a hard day",
  "I can't stop overthinking"
];

export function SupportChatContainer() {
  const { 
    messages, 
    isLoading, 
    sendMessage, 
    startNewChat,
    conversations,
    currentConversationId,
    isLoadingConversations,
    loadConversation,
    deleteConversation
  } = useSupportChat();
  
  const scrollRef = useRef<HTMLDivElement>(null);
  const isMobile = useIsMobile();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSuggestionClick = (suggestion: string) => {
    sendMessage(suggestion);
  };

  const handleSelectConversation = (id: string) => {
    loadConversation(id);
    setSidebarOpen(false);
  };

  const handleNewChat = () => {
    startNewChat();
    setSidebarOpen(false);
  };

  const lastMessage = messages[messages.length - 1];
  const showQuickReplies = !isLoading && lastMessage?.role === 'assistant' && messages.length > 0;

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
    <div className="flex h-full max-h-[calc(100vh-200px)] bg-background rounded-lg border border-border overflow-hidden">
      {/* Desktop sidebar */}
      {!isMobile && (
        <div className="w-64 border-r border-border bg-card hidden md:block">
          {conversationSidebar}
        </div>
      )}

      {/* Main chat area */}
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-border bg-card">
          <div className="flex items-center gap-2">
            {isMobile && (
              <Sheet open={sidebarOpen} onOpenChange={setSidebarOpen}>
                <SheetTrigger asChild>
                  <Button variant="ghost" size="icon" className="md:hidden">
                    <History className="w-4 h-4" />
                  </Button>
                </SheetTrigger>
                <SheetContent side="left" className="w-72 p-0">
                  <div className="flex items-center justify-between p-3 border-b border-border">
                    <h3 className="font-medium text-sm">Conversations</h3>
                    <Button variant="ghost" size="icon" onClick={() => setSidebarOpen(false)}>
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                  {conversationSidebar}
                </SheetContent>
              </Sheet>
            )}
            <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
              <HandHeart className="w-4 h-4 text-primary" />
            </div>
            <div>
              <h3 className="text-sm font-medium">Talk It Through</h3>
              <p className="text-xs text-muted-foreground">Here to listen & help</p>
            </div>
          </div>
          {messages.length > 0 && (
            <Button
              variant="ghost"
              size="sm"
              onClick={startNewChat}
              className="text-muted-foreground hover:text-foreground text-xs"
            >
              New Chat
            </Button>
          )}
        </div>

        {/* Messages area */}
        <ScrollArea className="flex-1 p-4" ref={scrollRef}>
          <AnimatePresence mode="popLayout">
            {messages.length === 0 ? (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex flex-col items-center justify-center h-full min-h-[300px] text-center px-4"
              >
                {/* Warm gradient background */}
                <div className="relative mb-6">
                  <div className="absolute inset-0 bg-gradient-to-br from-primary/20 via-accent/10 to-transparent rounded-full blur-2xl scale-150" />
                  <div className="relative w-20 h-20 rounded-full bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center border border-primary/10">
                    <HandHeart className="w-9 h-9 text-primary" />
                  </div>
                </div>
                
                <h3 className="text-xl font-medium mb-2 text-foreground">
                  I'm here for you
                </h3>
                <p className="text-sm text-muted-foreground mb-6 max-w-xs">
                  Share what you're going through. I'll listen first, then help you find what works.
                </p>
                
                <div className="flex flex-wrap gap-2 justify-center max-w-sm">
                  {WELCOME_SUGGESTIONS.map((suggestion) => (
                    <Button
                      key={suggestion}
                      variant="outline"
                      size="sm"
                      onClick={() => handleSuggestionClick(suggestion)}
                      className="text-xs rounded-full bg-background hover:bg-accent"
                    >
                      {suggestion}
                    </Button>
                  ))}
                </div>

                {conversations.length > 0 && (
                  <p className="text-[10px] text-muted-foreground mt-6">
                    {isMobile ? 'Tap history to see past conversations' : 'See past conversations in the sidebar'}
                  </p>
                )}

                <p className="text-[10px] text-muted-foreground mt-4 max-w-xs opacity-70">
                  A supportive tool, not therapy. In crisis? Call 988.
                </p>
              </motion.div>
            ) : (
              <div className="space-y-4">
                {messages.map((message, index) => (
                  <ChatMessage key={message.id || index} message={message} />
                ))}
                
                {isLoading && lastMessage?.role === 'user' && (
                  <TypingIndicator />
                )}

                {showQuickReplies && (
                  <QuickReplies 
                    onSelect={sendMessage} 
                    disabled={isLoading} 
                  />
                )}
              </div>
            )}
          </AnimatePresence>
        </ScrollArea>

        {/* Input area */}
        <ChatInput 
          onSend={sendMessage} 
          isLoading={isLoading}
          placeholder="Share what's on your mind..."
        />
      </div>
    </div>
  );
}
