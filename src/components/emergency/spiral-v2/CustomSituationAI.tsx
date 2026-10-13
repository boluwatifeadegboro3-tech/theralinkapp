import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { MessageCircle, ArrowRight } from 'lucide-react';
import { TheralinkMark } from '@/components/TheralinkMark';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import ReactMarkdown from 'react-markdown';
import { useCrisisCountry } from '@/hooks/useCrisisCountry';

interface CustomSituationAIProps {
  customSituation: string;
  onContinue: () => void;
  onTalkToThera: () => void;
}

export function CustomSituationAI({ customSituation, onContinue, onTalkToThera }: CustomSituationAIProps) {
  const { t, i18n } = useTranslation('emergency');
  const { country } = useCrisisCountry();
  const [analysis, setAnalysis] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const fetchedRef = useRef(false);

  useEffect(() => {
    if (fetchedRef.current) return;
    fetchedRef.current = true;

    const fetchAnalysis = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (!session?.access_token) throw new Error('No session');

        const res = await supabase.functions.invoke('spiral-chat', {
          body: {
            message: customSituation,
            history: [],
            mode: 'custom-analysis',
            language: i18n.language,
            country,
          },
          headers: { Authorization: `Bearer ${session.access_token}` },
        });

        if (res.error || !res.data?.response) throw new Error('Failed');
        setAnalysis(res.data.response);
      } catch (err) {
        console.error('Custom situation AI failed:', err);
        setError(true);
        setAnalysis(t('customSituationAI.fallbackAnalysis', "I can see you're going through something difficult. Here's what might help right now:\n\n1. **Ground yourself**. Place both feet flat on the floor, take three slow breaths\n2. **Name what you feel**. Say it out loud: \"I'm feeling...\"\n3. **One small action**. Drink water, step outside, or text someone you trust\n\nYou don't have to figure it all out right now."));
      } finally {
        setLoading(false);
      }
    };

    fetchAnalysis();
  }, [customSituation, t, i18n.language, country]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-full px-6 pb-8">
        <TheralinkMark className="h-6 w-6 text-primary mb-4" />
        <motion.div
          animate={{ opacity: [0.4, 1, 0.4] }}
          transition={{ duration: 1.5, repeat: Infinity }}
          className="flex gap-1.5 mb-3"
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
        <p className="text-sm text-muted-foreground">{t('customSituationAI.analysing', 'Analysing your situation...')}</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full overflow-y-auto px-6 py-8">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="flex items-center gap-2 mb-4"
      >
        <TheralinkMark className="h-5 w-5 text-primary" />
        <span className="text-lg text-foreground font-light">{t('customSituationAI.hereIsWhatISee', "Here's what I see")}</span>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="bg-muted rounded-xl p-4 mb-6"
      >
        <div className="prose prose-sm dark:prose-invert max-w-none text-sm leading-relaxed text-foreground/90">
          <ReactMarkdown>{analysis || ''}</ReactMarkdown>
        </div>
      </motion.div>

      <div className="mt-auto flex flex-col gap-2">
        <Button onClick={onTalkToThera} className="w-full gap-2">
          <MessageCircle className="h-4 w-4" />
          {t('customSituationAI.talkToThera', 'Talk it through now')}
        </Button>
        <Button variant="ghost" onClick={onContinue} className="w-full text-muted-foreground gap-2">
          <ArrowRight className="h-4 w-4" />
          {t('customSituationAI.continue', 'Continue')}
        </Button>
      </div>
    </div>
  );
}
