import { notifySaveFailed } from '@/lib/notifySaveFailed';
import { notifySaved } from '@/lib/notifySaved';
import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { slideDown } from '@/lib/motion';
import { SoftTransition } from '@/components/transitions/SoftTransition';
import { Heart, ArrowRight, Save, Book, Trash2 } from 'lucide-react';
import { TheralinkMark } from '@/components/TheralinkMark';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/integrations/supabase/client';
import { saveToolEntry } from '@/lib/toolEntry';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from '@/hooks/use-toast';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useTranslation } from 'react-i18next';
import { useEntryIdHighlight } from '@/hooks/useEntryIdHighlight';
import { ToolHowToCard } from '@/components/tools/ToolHowToCard';
import { SaveAsMomentButton } from '@/components/tools/SaveAsMomentButton';
import { useSay } from '@/i18n/plain';
import { StuckIdeas } from '@/components/tools/StuckIdeas';
import { kinderExampleOrder } from '@/lib/stuckAnswer';

interface Translation {
  id: string;
  critic_statement: string;
  compassionate_translation: string;
  created_at: string;
}

export function InnerCriticTranslator() {
  const say = useSay();
  const { t } = useTranslation('tools');
  const translationPrompts = t('innerCriticTranslator.guidingPrompts', { returnObjects: true }) as string[];
  const exampleTranslations = t('innerCriticTranslator.examples', { returnObjects: true }) as { critic: string; compassionate: string }[];
  const { user } = useAuth();
  const queryClient = useQueryClient();
  
  const [criticStatement, setCriticStatement] = useState('');
  const [translation, setTranslation] = useState('');
  const [showLibrary, setShowLibrary] = useState(false);
  const [currentPromptIndex, setCurrentPromptIndex] = useState(0);
  const { entryId, register, tryHighlight } = useEntryIdHighlight();

  const { data: savedTranslations = [] } = useQuery({
    queryKey: ['inner-critic-translations', user?.id],
    queryFn: async () => {
      if (!user) return [];
      const { data, error } = await supabase
        .from('user_tool_entries')
        .select('*')
        .eq('user_id', user.id)
        .eq('tool_type', 'inner_critic_translator')
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      return (data || []).map(entry => ({
        id: entry.id,
        critic_statement: (entry.entry_data as any)?.critic_statement || '',
        compassionate_translation: (entry.entry_data as any)?.compassionate_translation || '',
        created_at: entry.created_at,
      })) as Translation[];
    },
    enabled: !!user,
  });

  useEffect(() => {
    if (entryId && savedTranslations.some((item) => item.id === entryId)) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- reacts to savedTranslations arriving asynchronously from react-query, not a simple render-derivable value
      setShowLibrary(true);
    }
  }, [entryId, savedTranslations]);

  useEffect(() => {
    if (showLibrary) tryHighlight();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [showLibrary, savedTranslations]);

  const saveTranslation = useMutation({
    mutationFn: async () => {
      if (!user) throw new Error('Not authenticated');

      const { error } = await saveToolEntry({
        userId: user.id,
        toolType: 'inner_critic_translator',
        entryData: {
          critic_statement: criticStatement,
          compassionate_translation: translation,
        },
        completedAt: new Date().toISOString(),
      });

      if (error) throw error;
      import('@/lib/memory').then(({ rememberFromText }) =>
        rememberFromText({ text: `Inner critic said "${criticStatement.trim()}" — reframed as "${translation.trim()}"`, source_type: 'tool_entry' })
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['inner-critic-translations'] });
      notifySaved(t('innerCriticTranslator.toastSavedTitle'));
      setCriticStatement('');
      setTranslation('');
      setCurrentPromptIndex(0);
    },
    onError: () => notifySaveFailed(),
  });

  const deleteTranslation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('user_tool_entries')
        .delete()
        .eq('id', id);
      
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['inner-critic-translations'] });
      toast({ title: t('innerCriticTranslator.toastDeletedTitle'), description: t('innerCriticTranslator.toastDeletedDescription') });
    },
    onError: () => notifySaveFailed(),
  });

  const cyclePrompt = () => {
    setCurrentPromptIndex((prev) => (prev + 1) % translationPrompts.length);
  };

  const applyExample = (example: { critic: string; compassionate: string }) => {
    setCriticStatement(example.critic);
    setTranslation(example.compassionate);
  };

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Heart className="w-5 h-5 text-primary" />
              {t('innerCriticTranslator.title')}
            </CardTitle>
            <CardDescription>
              {t('innerCriticTranslator.description')}
            </CardDescription>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setShowLibrary(!showLibrary)}
            className="gap-1"
            aria-label={showLibrary ? t('innerCriticTranslator.backToTranslator') : t('innerCriticTranslator.yourKinderVocabulary')}
          >
            <Book className="w-4 h-4" />
            <span className="text-xs">{showLibrary ? t('innerCriticTranslator.backToTranslator') : say('Saved ({{number}})', { number: savedTranslations.length })}</span>
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="mb-4">
          <ToolHowToCard foldSummary howTo={{
            summary: t('innerCriticTranslator.howToSummary'),
            steps: t('innerCriticTranslator.howToSteps', { returnObjects: true }) as string[],
          }} />
        </div>
        <AnimatePresence mode="wait">
          {showLibrary ? (
            <SoftTransition key="library">
              <h3 className="font-medium mb-3">{t('innerCriticTranslator.yourKinderVocabulary')}</h3>
              {savedTranslations.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <Heart className="w-8 h-8 mx-auto mb-2 opacity-50" />
                  <p className="text-sm">{t('innerCriticTranslator.noTranslationsSaved')}</p>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setShowLibrary(false)}
                    className="mt-2"
                  >
                    {t('innerCriticTranslator.startTranslating')}
                  </Button>
                </div>
              ) : (
                <ScrollArea className="h-[300px]">
                  <div className="space-y-3 pr-2">
                    {savedTranslations.map((t) => (
                      <div
                        key={t.id}
                        ref={register(t.id)}
                        className="p-3 rounded-lg border bg-card hover:bg-accent/50 transition-colors group"
                      >
                        <div className="flex justify-between items-start gap-2">
                          <div className="flex-1 space-y-2">
                            <p className="text-sm text-muted-foreground line-through">
                              "{t.critic_statement}"
                            </p>
                            <p className="text-sm font-medium text-primary">
                              → "{t.compassionate_translation}"
                            </p>
                          </div>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="opacity-0 group-hover:opacity-100 h-8 w-8"
                            onClick={() => deleteTranslation.mutate(t.id)}
                          >
                            <Trash2 className="w-4 h-4 text-destructive" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              )}
            </SoftTransition>
          ) : (
            <SoftTransition key="translator" className="space-y-4">
              {/* Inner Critic Statement */}
              <div className="space-y-2">
                <label className="text-sm font-medium flex items-center gap-2">
                  <span className="text-destructive">{t('innerCriticTranslator.innerCriticSays')}</span>
                </label>
                <Textarea
                  placeholder={t('innerCriticTranslator.criticPlaceholder')}
                  value={criticStatement}
                  onChange={(e) => setCriticStatement(e.target.value)}
                  className="resize-none min-h-[80px]"
                />
                <StuckIdeas answer={criticStatement} question="Inner critic says" about="inner critic"
                  examples={exampleTranslations.map((ex) => ex.critic)} onUse={setCriticStatement} />
              </div>

              {/* Translation prompt */}
              {criticStatement.trim() && (
                <motion.div
                  {...slideDown}
                  className="p-3 bg-primary/5 rounded-lg border border-primary/20"
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-medium text-primary">{t('innerCriticTranslator.tryThis')}</span>
                    <Button variant="ghost" size="sm" onClick={cyclePrompt} className="h-6 text-xs">
                      <TheralinkMark className="w-3 h-3 mr-1" /> {t('innerCriticTranslator.nextTip')}
                    </Button>
                  </div>
                  <p className="text-sm italic">{translationPrompts[currentPromptIndex]}</p>
                </motion.div>
              )}

              {/* Compassionate Translation */}
              <div className="space-y-2">
                <label className="text-sm font-medium flex items-center gap-2">
                  <span className="text-primary">{t('innerCriticTranslator.compassionateTranslationLabel')}</span>
                </label>
                <Textarea
                  placeholder={t('innerCriticTranslator.compassionatePlaceholder')}
                  value={translation}
                  onChange={(e) => setTranslation(e.target.value)}
                  className="resize-none min-h-[80px]"
                />
                <StuckIdeas answer={translation} question="Compassionate translation" about={criticStatement}
                  examples={(() => {
                    // The kinder line for the harsh words they wrote comes first.
                    const same = exampleTranslations.find((ex) => ex.critic.trim() === criticStatement.trim());
                    if (same) return [same.compassionate];
                    return kinderExampleOrder(criticStatement).map((i) => exampleTranslations[i]?.compassionate).filter(Boolean);
                  })()}
                  onUse={setTranslation} />
              </div>

              <Button
                onClick={() => saveTranslation.mutate()}
                disabled={!criticStatement.trim() || !translation.trim() || saveTranslation.isPending}
                className="w-full"
              >
                <Save className="w-4 h-4 mr-2" />
                {t('innerCriticTranslator.saveToLibrary')}
              </Button>

              {criticStatement.trim() && translation.trim() && (
                <div className="flex justify-center">
                  <SaveAsMomentButton text={say('Inner critic said "{{criticStatement}}" — reframed as "{{translation}}"', { criticStatement: criticStatement.trim(), translation: translation.trim() })} />
                </div>
              )}

              {/* Example translations */}
              <div className="pt-4 border-t">
                <p className="text-xs text-muted-foreground mb-2">{t('innerCriticTranslator.needInspiration')}</p>
                <div className="flex flex-wrap gap-2">
                  {exampleTranslations.map((ex, i) => (
                    <Button
                      key={i}
                      variant="outline"
                      size="sm"
                      onClick={() => applyExample(ex)}
                      className="text-xs h-7"
                    >
                      "{ex.critic.slice(0, 15)}..."
                    </Button>
                  ))}
                </div>
              </div>
            </SoftTransition>
          )}
        </AnimatePresence>
      </CardContent>
    </Card>
  );
}
