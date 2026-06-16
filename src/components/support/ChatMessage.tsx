import { useState } from 'react';
import { motion } from 'framer-motion';
import { User, Copy, Check } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import ReactMarkdown from 'react-markdown';
import type { Message } from '@/hooks/useSupportChat';
import { ConversationInsightCard } from './ConversationInsightCard';
import type { ConversationAnalysis } from '@/hooks/useSupportChat';
import theralinkLogo from '@/assets/theralink-logo.webp';
import { useTranslation } from 'react-i18next';

interface ChatMessageProps {
  message: Message;
  analysis?: ConversationAnalysis | null;
  onChipClick?: (chip: string) => void;
}

export function ChatMessage({ message, analysis, onChipClick }: ChatMessageProps) {
  const { t } = useTranslation('support');
  const isUser = message.role === 'user';
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(message.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className={cn(
        "group py-4 px-4 -mx-4 rounded-lg"
      )}
    >
      <div className="flex gap-3 max-w-2xl mx-auto">
        {/* Avatar */}
        <div 
          className={cn(
            "flex-shrink-0 w-7 h-7 rounded-full flex items-center justify-center mt-0.5",
            isUser 
              ? "bg-primary text-primary-foreground" 
              : "bg-gradient-to-br from-primary/20 to-accent/20 border border-primary/20"
          )}
        >
          {isUser ? (
            <User className="w-3 h-3" />
          ) : (
            <img src={theralinkLogo} alt="Theralink" width={16} height={16} decoding="async" loading="lazy" className="w-4 h-4 object-contain" />
          )}
        </div>

        {/* Message content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-sm font-semibold text-foreground">
              {isUser ? 'You' : 'Theralink'}
            </span>
          </div>
          
          {isUser ? (
            <p className="text-sm leading-relaxed text-foreground whitespace-pre-wrap">
              {message.content}
            </p>
          ) : (
            <div className="prose prose-sm dark:prose-invert max-w-none text-foreground">
              <ReactMarkdown
                components={{
                  p: ({ children }) => <p className="mb-3 last:mb-0 leading-relaxed">{children}</p>,
                  ul: ({ children }) => <ul className="mb-3 ml-4 list-disc space-y-1">{children}</ul>,
                  ol: ({ children }) => <ol className="mb-3 ml-4 list-decimal space-y-1">{children}</ol>,
                  li: ({ children }) => <li className="leading-relaxed">{children}</li>,
                  strong: ({ children }) => <strong className="font-semibold text-foreground">{children}</strong>,
                  h1: ({ children }) => <h1 className="text-lg font-bold mb-2 mt-4 first:mt-0">{children}</h1>,
                  h2: ({ children }) => <h2 className="text-base font-bold mb-2 mt-3 first:mt-0">{children}</h2>,
                  h3: ({ children }) => <h3 className="text-sm font-bold mb-1 mt-2 first:mt-0">{children}</h3>,
                  code: ({ children, className }) => {
                    const isBlock = className?.includes('language-');
                    if (isBlock) {
                      return (
                        <code className="block bg-muted p-3 rounded-lg text-xs overflow-x-auto my-2">
                          {children}
                        </code>
                      );
                    }
                    return (
                      <code className="bg-muted px-1.5 py-0.5 rounded text-xs">
                        {children}
                      </code>
                    );
                  },
                  pre: ({ children }) => <>{children}</>,
                  blockquote: ({ children }) => (
                    <blockquote className="border-l-2 border-primary/30 pl-4 italic my-2 text-muted-foreground">
                      {children}
                    </blockquote>
                  ),
                }}
              >
                {message.content}
              </ReactMarkdown>
            </div>
          )}

          {/* Copy button for AI messages */}
          {!isUser && (
            <div className="mt-2 opacity-60 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
              <Button
                variant="ghost"
                size="sm"
                onClick={handleCopy}
                className="h-7 px-2 text-xs text-muted-foreground hover:text-foreground"
              >
                {copied ? (
                  <>
                    <Check className="w-3 h-3 mr-1" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="w-3 h-3 mr-1" />
                    Copy
                  </>
                )}
              </Button>
            </div>
          )}

          {/* Suggestion chips */}
          {!isUser && message.chips && message.chips.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-2">
              {message.chips.map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => onChipClick?.(chip)}
                  className="text-xs px-3 py-1.5 rounded-full border border-border bg-background hover:bg-muted text-foreground/80 hover:text-foreground transition-colors"
                >
                  {chip}
                </button>
              ))}
            </div>
          )}

          {/* Conversation analysis card — only on last AI message */}
          {!isUser && analysis && (
            <ConversationInsightCard analysis={analysis} />
          )}
        </div>
      </div>
    </motion.div>
  );
}
