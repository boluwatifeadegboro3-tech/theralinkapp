import { useRef, useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, History, X, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { ChatMessage } from './ChatMessage';
import { ChatInput } from './ChatInput';
import { ConversationList } from './ConversationList';
import { TypingIndicator } from './TypingIndicator';
import { useSupportChat } from '@/hooks/useSupportChat';
import { useIsMobile } from '@/hooks/use-mobile';

const WELCOME_SUGGESTIONS = [
  "Explain quantum computing in simple terms",
  "Help me brainstorm creative ideas",
  "What are some tips for better sleep?",
  "How can I manage stress better?"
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
    <div className="flex h-full max-h-[calc(100vh-180px)] bg-background overflow-hidden">
      {/* Desktop sidebar */}
      {!isMobile && (
        <div className="w-64 border-r border-border bg-card/50 hidden md:block">
          {conversationSidebar}
        </div>
      )}

      {/* Main chat area */}
      <div className="flex-1 flex flex-col">
        {/* Minimal header */}
        <div className="flex items-center justify-between px-4 py-2 border-b border-border/50">
          <div className="flex items-center gap-2">
            {isMobile && (
              <Sheet open={sidebarOpen} onOpenChange={setSidebarOpen}>
                <SheetTrigger asChild>
                  <Button variant="ghost" size="icon" className="md:hidden h-8 w-8">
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
            <span className="text-sm font-medium">TheraLink</span>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={startNewChat}
            className="h-8 w-8"
          >
            <Plus className="w-4 h-4" />
          </Button>
        </div>

        {/* Messages area */}
        <ScrollArea className="flex-1" ref={scrollRef}>
          <AnimatePresence mode="popLayout">
            {messages.length === 0 ? (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex flex-col items-center justify-center h-full min-h-[400px] text-center px-4"
              >
                {/* Large sparkle icon */}
                <div className="relative mb-8">
                  <div className="absolute inset-0 bg-gradient-to-br from-primary/20 via-accent/10 to-transparent rounded-full blur-3xl scale-150" />
                  <div className="relative w-16 h-16 rounded-full bg-gradient-to-br from-primary/10 to-accent/10 flex items-center justify-center">
                    <Sparkles className="w-8 h-8 text-primary" />
                  </div>
                </div>
                
                <h2 className="text-2xl font-medium mb-8 text-foreground">
                  How can I help you today?
                </h2>
                
                {/* Suggestion grid */}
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
              <div className="py-4">
                {messages.map((message, index) => (
                  <ChatMessage key={message.id || index} message={message} />
                ))}
                
                {isLoading && lastMessage?.role === 'user' && (
                  <TypingIndicator />
                )}
              </div>
            )}
          </AnimatePresence>
        </ScrollArea>

        {/* Input area */}
        <ChatInput 
          onSend={sendMessage} 
          isLoading={isLoading}
          placeholder="Message TheraLink..."
        />
      </div>
    </div>
  );
}
