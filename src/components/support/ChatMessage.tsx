import { BringToSessionButton } from '@/components/session/BringToSessionButton';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { Copy, Check, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import ReactMarkdown from 'react-markdown';
import type { Message } from '@/hooks/useSupportChat';
import { ConversationInsightCard } from './ConversationInsightCard';
import type { ConversationAnalysis } from '@/hooks/useSupportChat';
import { parseToolChip } from '@/lib/toolkitTools';
import { parseMomentChip } from '@/lib/momentChip';
import { momentImageForPath } from '@/lib/momentImages';
import theralinkLogo from '@/assets/theralink-logo.webp';
import { useTranslation } from 'react-i18next';
import { useSay } from '@/i18n/plain';

interface ChatMessageProps {
  message: Message;
  analysis?: ConversationAnalysis | null;
  onChipClick?: (chip: string) => void;
  /** Offer "Bring to my next session" under this (user) message. */
  offerSessionTopic?: boolean;
}

/** The two chips under Thera's fixed crisis reply arrive in English and are shown in the person's language. */
function crisisChipLabel(chip: string, t: (key: string) => string): string | null {
  if (chip === 'Get help now') return t('support:chatContainer.getHelpLink');
  if (chip === "I'm safe, just struggling") return t('support:chatContainer.crisisDialog.safeChip');
  return null;
}

export function ChatMessage({ message, analysis, onChipClick, offerSessionTopic }: ChatMessageProps) {
  const say = useSay();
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
        <div className={cn("flex gap-2.5 max-w-[90%] sm:max-w-[80%]", isUser && "flex-row-reverse")}>
          {/* Avatar: AI only — a right-aligned bubble flush with the edge
              doesn't need a second "this is you" signal. */}
          {!isUser && (
            <div className="shrink-0 w-8 h-8 rounded-full flex items-center justify-center mt-0.5 bg-card border border-border/70 shadow-sm">
              <img src={theralinkLogo} alt="Theralink" width={20} height={20} decoding="async" loading="lazy" className="w-5 h-5 object-contain" />
            </div>
          )}

          <div className="min-w-0">
            <div className="relative">
              {isUser ? (
                <p className="text-[15px] leading-7 whitespace-pre-wrap rounded-3xl rounded-tr-lg bg-primary text-primary-foreground px-4 py-3 shadow-sm">
                  {message.content}
                </p>
              ) : (
                <div className="prose dark:prose-invert max-w-none text-[15px] leading-7 text-foreground rounded-3xl rounded-tl-lg bg-card border border-border/60 px-4 py-3 shadow-[0_1px_2px_hsl(var(--foreground)/0.04)]">
                  <ReactMarkdown
                    components={{
                      p: ({ children }) => <p className="my-0 mb-3 last:mb-0 leading-7">{children}</p>,
                      ul: ({ children }) => <ul className="mb-3 ml-4 list-disc space-y-1">{children}</ul>,
                      ol: ({ children }) => <ol className="mb-3 ml-4 list-decimal space-y-1">{children}</ol>,
                      li: ({ children }) => <li className="leading-relaxed">{children}</li>,
                      strong: ({ children }) => <strong className="font-semibold text-foreground">{children}</strong>,
                      h1: ({ children }) => <h1 className="font-display text-lg font-normal mb-2 mt-4 first:mt-0">{children}</h1>,
                      h2: ({ children }) => <h2 className="font-display text-base font-normal mb-2 mt-3 first:mt-0">{children}</h2>,
                      h3: ({ children }) => <h3 className="text-[15px] font-semibold mb-1 mt-2 first:mt-0">{children}</h3>,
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
                  aria-label={copied ? say('Copied') : say('Copy')}
                  className="absolute -top-2 -right-2 h-6 w-6 rounded-full bg-card border border-border shadow-sm text-muted-foreground hover:text-foreground opacity-60 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity"
                >
                  {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                </Button>
              )}
            </div>

            {/* Save what they said for their therapist (hidden without one). */}
            {isUser && offerSessionTopic && (
              <div className="mt-2 flex justify-end">
                <BringToSessionButton text={say('From Thera: {{content}}', { content: message.content })} source="thera" />
              </div>
            )}

            {/* A Moment that helped before, offered as a card Thera links to. */}
            {!isUser && onChipClick && message.chips?.map((chip) => {
              const { label, route } = parseMomentChip(chip);
              if (!route) return null;
              const photo = momentImageForPath(route);
              return (
                <button
                  key={`moment-${chip}`}
                  type="button"
                  onClick={() => onChipClick(chip)}
                  className="mt-2 flex w-full max-w-sm items-center gap-3 rounded-2xl border border-border/70 bg-card p-2.5 pr-3 text-left hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <span className="h-11 w-11 shrink-0 overflow-hidden rounded-xl bg-sage-pale" aria-hidden="true">
                    {photo && <img src={photo} alt="" className="h-full w-full object-cover" loading="lazy" />}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[15px] font-semibold text-foreground">{label}</span>
                    <span className="block text-[12.5px] text-muted-foreground">{t('support:remembered.helpedBefore', 'Helped you before · Open it')}</span>
                  </span>
                  <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                </button>
              );
            })}

            {/* Suggestion chips — grouped with the bubble they belong to. */}
            {!isUser && message.chips && message.chips.some((chip) => !parseMomentChip(chip).route || !onChipClick) && (
              <div className="mt-2 flex flex-wrap gap-1.5 px-0.5">
                {message.chips.filter((chip) => !parseMomentChip(chip).route || !onChipClick).map((chip) => (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => onChipClick?.(chip)}
                    className="text-xs font-medium px-3 py-1.5 rounded-full border border-accent/60 bg-accent text-accent-foreground hover:bg-accent/80 transition-colors"
                  >
                    {/* A tool-linked chip carries a "::tool:<id>" marker (and a
                        Moment link a "::moment:<slug>" marker) for
                        onChipClick to parse — never shown to the user. */}
                    {crisisChipLabel(chip, t) ?? parseToolChip(parseMomentChip(chip).label).label}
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
