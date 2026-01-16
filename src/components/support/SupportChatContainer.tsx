import { useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, RefreshCw, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { ChatMessage } from './ChatMessage';
import { ChatInput } from './ChatInput';
import { useSupportChat } from '@/hooks/useSupportChat';

const WELCOME_SUGGESTIONS = [
  "I'm feeling anxious right now",
  "I need help calming down",
  "I'm having a difficult day",
  "Can you guide me through breathing?"
];

export function SupportChatContainer() {
  const { messages, isLoading, sendMessage, clearMessages } = useSupportChat();
  const scrollRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSuggestionClick = (suggestion: string) => {
    sendMessage(suggestion);
  };

  return (
    <div className="flex flex-col h-full max-h-[calc(100vh-200px)] bg-background rounded-lg border border-border overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-border bg-card">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-muted/50 flex items-center justify-center">
            <Heart className="w-4 h-4 text-muted-foreground" />
          </div>
          <div>
            <h3 className="text-sm font-medium">Talk It Through</h3>
            <p className="text-xs text-muted-foreground">Your supportive companion</p>
          </div>
        </div>
        {messages.length > 0 && (
          <Button
            variant="ghost"
            size="sm"
            onClick={clearMessages}
            className="text-muted-foreground hover:text-foreground"
          >
            <RefreshCw className="w-4 h-4 mr-1" />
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
              <div className="w-16 h-16 rounded-full bg-muted/30 flex items-center justify-center mb-4">
                <Sparkles className="w-8 h-8 text-muted-foreground" />
              </div>
              <h3 className="text-lg font-medium mb-2">
                What's on your mind?
              </h3>
              <p className="text-sm text-muted-foreground mb-6 max-w-sm">
                I'm here to help you process what you're feeling and practice coping skills in the moment.
              </p>
              
              <div className="flex flex-wrap gap-2 justify-center max-w-md">
                {WELCOME_SUGGESTIONS.map((suggestion) => (
                  <Button
                    key={suggestion}
                    variant="outline"
                    size="sm"
                    onClick={() => handleSuggestionClick(suggestion)}
                    className="text-xs rounded-full"
                  >
                    {suggestion}
                  </Button>
                ))}
              </div>

              <p className="text-[10px] text-muted-foreground mt-8 max-w-xs">
                This is a supportive tool, not therapy. If you're in crisis, please reach out to a professional or call 988.
              </p>
            </motion.div>
          ) : (
            <div className="space-y-4">
              {messages.map((message, index) => (
                <ChatMessage key={index} message={message} />
              ))}
              
              {isLoading && messages[messages.length - 1]?.role === 'user' && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex gap-3"
                >
                  <div className="w-8 h-8 rounded-full bg-muted/50 flex items-center justify-center">
                    <Heart className="w-4 h-4 text-muted-foreground" />
                  </div>
                  <div className="bg-card border border-border rounded-2xl rounded-tl-sm px-4 py-3">
                    <div className="flex gap-1">
                      <span className="w-2 h-2 rounded-full bg-muted-foreground/40 animate-pulse" />
                      <span className="w-2 h-2 rounded-full bg-muted-foreground/40 animate-pulse delay-100" />
                      <span className="w-2 h-2 rounded-full bg-muted-foreground/40 animate-pulse delay-200" />
                    </div>
                  </div>
                </motion.div>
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
  );
}
