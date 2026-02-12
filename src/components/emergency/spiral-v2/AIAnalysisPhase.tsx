import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Sparkles, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';

interface AIAnalysisPhaseProps {
  thoughtDump: string;
  triggerTags: string[];
  customTrigger: string | null;
  onContinue: () => void;
}

const FALLBACK_MESSAGE = `Here are some things that might help right now:

• **Ground yourself** — Feel your feet on the floor. Name 3 things you can see.
• **Move gently** — A short walk, stretching, or even just standing up can shift your state.
• **Reach out** — Text someone you trust, even just to say hi.

You've already done the hardest part by pausing and reflecting. That takes real courage.`;

export function AIAnalysisPhase({ thoughtDump, triggerTags, customTrigger, onContinue }: AIAnalysisPhaseProps) {
  const [response, setResponse] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    const fetchAnalysis = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (!session?.access_token) {
          setError(true);
          setResponse(FALLBACK_MESSAGE);
          setLoading(false);
          return;
        }

        const analysisPrompt = `I just went through a spiral. Here's what was on my mind:\n\n"${thoughtDump}"\n\nTriggers: ${[...triggerTags, customTrigger].filter(Boolean).join(', ') || 'not specified'}.\n\nPlease give me 2-3 concrete, immediate steps I can take right now to feel better.`;

        const res = await supabase.functions.invoke('spiral-chat', {
          body: { message: analysisPrompt, history: [], mode: 'analysis' },
          headers: { Authorization: `Bearer ${session.access_token}` },
        });

        if (res.error || !res.data?.response) {
          throw new Error('Failed');
        }

        setResponse(res.data.response);
      } catch (err) {
        console.error('AI analysis failed:', err);
        setError(true);
        setResponse(FALLBACK_MESSAGE);
      } finally {
        setLoading(false);
      }
    };

    fetchAnalysis();
  }, [thoughtDump, triggerTags, customTrigger]);

  return (
    <div className="flex flex-col h-full px-6 py-8">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="flex items-center gap-2 mb-4"
      >
        <Sparkles className="h-5 w-5 text-primary" />
        <span className="text-lg text-foreground font-light">
          {loading ? 'Thera is thinking...' : "Here's what might help"}
        </span>
      </motion.div>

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
          {error && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex items-center gap-2 text-xs text-muted-foreground mb-3"
            >
              <AlertCircle className="h-3.5 w-3.5" />
              <span>Couldn't reach Thera — here are some general steps</span>
            </motion.div>
          )}

          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="flex-1 overflow-y-auto"
          >
            <div className="text-sm text-foreground/90 leading-relaxed whitespace-pre-wrap">
              {response}
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="mt-4"
          >
            <Button onClick={onContinue} className="w-full">
              Continue
            </Button>
          </motion.div>
        </>
      )}
    </div>
  );
}
