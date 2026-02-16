import { useState, useEffect, useRef, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Sparkles, Send, Loader2, AlertCircle, Heart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';

import { supabase } from '@/integrations/supabase/client';

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

interface AIAnalysisPhaseProps {
  thoughtDump: string;
  triggerTags: string[];
  customTrigger: string | null;
  onContinue: () => void;
}

const FALLBACK_OPENING = `I hear you. It takes courage to share what's going on inside. Let's work through this together — what feels most overwhelming right now?`;

export function AIAnalysisPhase({ thoughtDump, triggerTags, customTrigger, onContinue }: AIAnalysisPhaseProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState(false);
  const scrollEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const historyRef = useRef<ChatMessage[]>([]);

  // Auto-scroll to bottom
  useEffect(() => {
    scrollEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Generate initial opening message
  useEffect(() => {
    const fetchOpening = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (!session?.access_token) {
          setError(true);
          setMessages([{ role: 'assistant', content: FALLBACK_OPENING }]);
          historyRef.current = [{ role: 'assistant', content: FALLBACK_OPENING }];
          setLoading(false);
          return;
        }

        const triggers = [...triggerTags, customTrigger].filter(Boolean).join(', ');
        const contextMessage = `The user just went through a spiral and shared this with you:\n\n"${thoughtDump}"\n\nTriggers they identified: ${triggers || 'not specified'}.\n\nOpen with a warm, personalized message that acknowledges what they're going through and invites them to talk more. Don't give advice yet — just connect and ask what feels most pressing.`;

        const res = await supabase.functions.invoke('spiral-chat', {
          body: { message: contextMessage, history: [], mode: 'chat' },
          headers: { Authorization: `Bearer ${session.access_token}` },
        });

        if (res.error || !res.data?.response) throw new Error('Failed');

        const opening: ChatMessage = { role: 'assistant', content: res.data.response };
        setMessages([opening]);
        historyRef.current = [opening];
      } catch (err) {
        console.error('AI opening failed:', err);
        setError(true);
        const fallback: ChatMessage = { role: 'assistant', content: FALLBACK_OPENING };
        setMessages([fallback]);
        historyRef.current = [fallback];
      } finally {
        setLoading(false);
      }
    };

    fetchOpening();
  }, [thoughtDump, triggerTags, customTrigger]);

  const sendMessage = useCallback(async () => {
    if (!input.trim() || sending) return;

    const userMsg: ChatMessage = { role: 'user', content: input.trim() };
    const updatedMessages = [...historyRef.current, userMsg];
    setMessages(updatedMessages);
    historyRef.current = updatedMessages;
    setInput('');
    setSending(true);

    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.access_token) throw new Error('No session');

      const res = await supabase.functions.invoke('spiral-chat', {
        body: { message: input.trim(), history: historyRef.current.slice(0, -1), mode: 'chat' },
        headers: { Authorization: `Bearer ${session.access_token}` },
      });

      if (res.error || !res.data?.response) throw new Error('Failed');

      const assistantMsg: ChatMessage = { role: 'assistant', content: res.data.response };
      const withResponse = [...historyRef.current, assistantMsg];
      setMessages(withResponse);
      historyRef.current = withResponse;
    } catch (err) {
      console.error('Chat send failed:', err);
      const fallbacks = [
        "That sounds really heavy. When you're ready, I'd like to hear more about that.",
        "I hear you. What part of that feels the hardest right now?",
        "Thank you for sharing that. What would feel most helpful — just being heard, or some ideas?",
        "That takes courage to say out loud. What's sitting with you the most right now?",
      ];
      const fallbackText = fallbacks[Math.floor(Math.random() * fallbacks.length)];
      const fallbackMsg: ChatMessage = { role: 'assistant', content: fallbackText };
      const withFallback = [...historyRef.current, fallbackMsg];
      setMessages(withFallback);
      historyRef.current = withFallback;
    } finally {
      setSending(false);
      inputRef.current?.focus();
    }
  }, [input, sending]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="px-6 pt-6 pb-3">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex items-center gap-2"
        >
          <Sparkles className="h-5 w-5 text-primary" />
          <span className="text-lg text-foreground font-light">Talk with Thera</span>
        </motion.div>
        {error && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex items-center gap-2 text-xs text-muted-foreground mt-2"
          >
            <AlertCircle className="h-3.5 w-3.5" />
            <span>Connection issues — responses may be limited</span>
          </motion.div>
        )}
      </div>

      {/* Messages */}
      {loading ? (
        <div className="flex-1 flex items-center justify-center">
          <motion.div
            animate={{ opacity: [0.4, 1, 0.4] }}
            transition={{ duration: 1.5, repeat: Infinity }}
            className="flex gap-1.5"
          >
            {[0, 1, 2].map(i => (
              <motion.div
                key={i}
                className="w-2 h-2 rounded-full bg-primary"
                animate={{ y: [0, -6, 0] }}
                transition={{ duration: 0.6, delay: i * 0.15, repeat: Infinity }}
              />
            ))}
          </motion.div>
        </div>
      ) : (
        <>
          <div className="flex-1 overflow-y-auto px-6 min-h-0 overscroll-contain" style={{ WebkitOverflowScrolling: 'touch' }}>
            <div className="space-y-3 pb-2">
              {messages.map((msg, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i === 0 ? 0.2 : 0 }}
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                      msg.role === 'user'
                        ? 'bg-primary text-primary-foreground rounded-br-md'
                        : 'bg-muted text-foreground rounded-bl-md'
                    }`}
                  >
                    <p className="whitespace-pre-wrap">{msg.content}</p>
                  </div>
                </motion.div>
              ))}
              {sending && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex justify-start"
                >
                  <div className="bg-muted rounded-2xl rounded-bl-md px-4 py-2.5 flex gap-1.5">
                    {[0, 1, 2].map(i => (
                      <motion.div
                        key={i}
                        className="w-1.5 h-1.5 rounded-full bg-muted-foreground/50"
                        animate={{ y: [0, -4, 0] }}
                        transition={{ duration: 0.5, delay: i * 0.12, repeat: Infinity }}
                      />
                    ))}
                  </div>
                </motion.div>
              )}
              <div ref={scrollEndRef} />
            </div>
          </div>

          {/* "I'm okay now" button */}
          <div className="px-6 pt-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={onContinue}
              className="w-full text-muted-foreground hover:text-foreground gap-2"
            >
              <Heart className="h-4 w-4" />
              I'm feeling better now
            </Button>
          </div>

          {/* Input area */}
          <div className="px-6 pb-6 pt-2">
            <div className="flex gap-2 items-end">
              <Textarea
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Type a message..."
                className="min-h-[44px] max-h-[100px] resize-none text-sm"
                rows={1}
              />
              <Button
                onClick={sendMessage}
                disabled={!input.trim() || sending}
                size="icon"
                className="shrink-0"
              >
                {sending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Send className="h-4 w-4" />
                )}
              </Button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
