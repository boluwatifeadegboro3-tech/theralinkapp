import { useState } from 'react';
import { motion } from 'framer-motion';
import { Copy, Check } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import ReactMarkdown from 'react-markdown';
import type { Message } from '@/hooks/useSupportChat';
import { ConversationInsightCard } from './ConversationInsightCard';
import type { ConversationAnalysis } from '@/hooks/useSupportChat';
import { parseToolChip } from '@/lib/toolkitTools';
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
      className="group px-1"
    >
      {/* Turn row: the whole column stays centered, but the turn itself
          aligns left (AI) or right (you) within it — that alignment, plus
          the bubble fill below, is what now signals who's speaking, so the
          old "Theralink" / "You" name label is gone. */}
      <div className={cn("flex w-full max-w-2xl mx-auto", isUser ? "justify-end" : "justify-start")}>
        <div className={cn("flex gap-2 max-w-[88%]", isUser && "flex-row-reverse")}>
          {/* Avatar: AI only — a right-aligned bubble flush with the edge
              doesn't need a second "this is you" signal. */}
          {!isUser && (
            <div className="shrink-0 w-7 h-7 rounded-full flex items-center justify-center mt-0.5 bg-gradient-to-br from-primary/20 to-accent/20 border border-primary/20">
              <img src={theralinkLogo} alt="Theralink" width={16} height={16} decoding="async" loading="lazy" className="w-4 h-4 object-contain" />
            </div>
          )}

          <div className="min-w-0">
            <div className="relative">
              {isUser ? (
                <p className="text-sm leading-relaxed whitespace-pre-wrap rounded-2xl rounded-tr-md bg-primary text-primary-foreground px-3.5 py-2.5">
                  {message.content}
                </p>
              ) : (
                <div className="prose prose-sm dark:prose-invert max-w-none text-foreground rounded-2xl rounded-tl-md bg-card border border-border px-3.5 py-2.5">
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

              {/* Copy button for AI messages — sits at the bubble's corner
                  instead of a full-width row below it. */}
              {!isUser && (
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={handleCopy}
                  aria-label={copied ? 'Copied' : 'Copy'}
                  className="absolute -top-2 -right-2 h-6 w-6 rounded-full bg-card border border-border shadow-sm text-muted-foreground hover:text-foreground opacity-60 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity"
                >
                  {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                </Button>
              )}
            </div>

            {/* Suggestion chips — grouped with the bubble they belong to. */}
            {!isUser && message.chips && message.chips.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1.5 px-0.5">
                {message.chips.map((chip) => (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => onChipClick?.(chip)}
                    className="text-xs font-medium px-3 py-1.5 rounded-full border border-accent/60 bg-accent text-accent-foreground hover:bg-accent/80 transition-colors"
                  >
                    {/* A tool-linked chip carries a "::tool:<id>" marker for
                        onChipClick to parse — never shown to the user. */}
                    {parseToolChip(chip).label}
                  </button>
                ))}
              </div>
            )}

            {/* Conversation analysis card. only on last AI message */}
            {!isUser && analysis && (
              <ConversationInsightCard analysis={analysis} />
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
