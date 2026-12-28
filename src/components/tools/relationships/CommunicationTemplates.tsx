import { notifySaveFailed } from '@/lib/notifySaveFailed';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageSquare, Copy, Check, Star, StarOff, ChevronDown, ChevronUp, Edit3, X } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/integrations/supabase/client';
import { saveToolEntry } from '@/lib/toolEntry';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from '@/hooks/use-toast';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { useTranslation } from 'react-i18next';
import type { TFunction } from 'i18next';
import { ToolHowToCard } from '@/components/tools/ToolHowToCard';
import { useSay } from '@/i18n/plain';
import { StuckIdeas } from '@/components/tools/StuckIdeas';

interface Template {
  id: string;
  category: string;
  title: string;
  script: string;
  placeholders: string[];
  isFavorite?: boolean;
}

function getBuiltInTemplates(t: TFunction): Omit<Template, 'id' | 'isFavorite'>[] {
  return t('communicationTemplates.templates', { returnObjects: true }) as Omit<Template, 'id' | 'isFavorite'>[];
}

// Colors are presentation, not content — kept here rather than in i18n, keyed
// to the same category ids communicationTemplates.categories translates.
const CATEGORY_COLORS: Record<string, string> = {
  boundaries: 'bg-blue-500/10 text-blue-700 dark:text-blue-400',
  help: 'bg-green-500/10 text-green-700 dark:text-green-400',
  feelings: 'bg-purple-500/10 text-purple-700 dark:text-purple-400',
  feedback: 'bg-amber-500/10 text-amber-700 dark:text-amber-400',
  repair: 'bg-rose-500/10 text-rose-700 dark:text-rose-400',
  needs: 'bg-teal-500/10 text-teal-700 dark:text-teal-400',
};
function getCategories(t: TFunction): { id: string; label: string; color: string }[] {
  const labels = t('communicationTemplates.categories', { returnObjects: true }) as Record<string, string>;
  return Object.keys(CATEGORY_COLORS).map((id) => ({ id, label: labels[id], color: CATEGORY_COLORS[id] }));
}

export function CommunicationTemplates() {
  const { t } = useTranslation('tools');
  const BUILT_IN_TEMPLATES = getBuiltInTemplates(t);
  const CATEGORIES = getCategories(t);
  const { user } = useAuth();
  const queryClient = useQueryClient();
  
  const [selectedTemplate, setSelectedTemplate] = useState<Template | null>(null);
  const [customizedScript, setCustomizedScript] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [filterCategory, setFilterCategory] = useState<string | null>(null);

  // Fetch user's favorite templates
  const { data: userFavorites = [] } = useQuery({
    queryKey: ['template-favorites', user?.id],
    queryFn: async () => {
      if (!user) return [];
      const { data, error } = await supabase
        .from('user_tool_entries')
        .select('entry_data')
        .eq('user_id', user.id)
        .eq('tool_type', 'communication_template_favorite');
      
      if (error) throw error;
      return (data || []).map(d => (d.entry_data as any)?.template_id) as string[];
    },
    enabled: !!user,
  });

  const toggleFavorite = useMutation({
    mutationFn: async (templateId: string) => {
      if (!user) throw new Error('Not authenticated');
      
      const isFavorite = userFavorites.includes(templateId);
      
      if (isFavorite) {
        // Fetch entries to find the one to delete
        const { data: entries } = await supabase
          .from('user_tool_entries')
          .select('id, entry_data')
          .eq('user_id', user.id)
          .eq('tool_type', 'communication_template_favorite');
        
        const entryToDelete = entries?.find(e => (e.entry_data as any)?.template_id === templateId);
        if (entryToDelete) {
          const { error } = await supabase
            .from('user_tool_entries')
            .delete()
            .eq('id', entryToDelete.id);
          if (error) throw error;
        }
      } else {
        const { error } = await saveToolEntry({
          userId: user.id,
          toolType: 'communication_template_favorite',
          entryData: { template_id: templateId },
        });

        if (error) throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['template-favorites'] });
    },
    onError: () => notifySaveFailed(),
  });

  const templates: Template[] = BUILT_IN_TEMPLATES.map((t, i) => ({
    ...t,
    id: `builtin-${i}`,
    isFavorite: userFavorites.includes(`builtin-${i}`),
  }));

  const filteredTemplates = filterCategory
    ? templates.filter(t => t.category === filterCategory)
    : templates;

  const favoriteTemplates = templates.filter(t => t.isFavorite);

  const handleCopy = async (text: string, id: string) => {
    await navigator.clipboard.writeText(text);
    setCopiedId(id);
    toast({ title: t('communicationTemplates.toastCopiedTitle'), description: t('communicationTemplates.toastCopiedDescription') });
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleSelectTemplate = (template: Template) => {
    setSelectedTemplate(template);
    setCustomizedScript(template.script);
  };

  const getCategoryStyle = (categoryId: string) => {
    return CATEGORIES.find(c => c.id === categoryId)?.color || 'bg-muted';
  };

  const getCategoryLabel = (categoryId: string) => {
    return CATEGORIES.find(c => c.id === categoryId)?.label || categoryId;
  };

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2">
          <MessageSquare className="w-5 h-5 text-primary" />
          {t('communicationTemplates.title')}
        </CardTitle>
        <CardDescription>
          {t('communicationTemplates.description')}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <AnimatePresence mode="wait">
          {selectedTemplate ? (
            <motion.div
              key="editor"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-4"
            >
              <div className="flex items-center justify-between">
                <div>
                  <Badge className={getCategoryStyle(selectedTemplate.category)}>
                    {CATEGORIES.find(c => c.id === selectedTemplate.category)?.label}
                  </Badge>
                  <h3 className="font-medium mt-1">{selectedTemplate.title}</h3>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  aria-label={t('communicationTemplates.closeTemplate', 'Close template')}
                  onClick={() => setSelectedTemplate(null)}
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>

              {/* Placeholders reminder */}
              {selectedTemplate.placeholders.length > 0 && (
                <div className="p-3 bg-muted/50 rounded-lg">
                  <p className="text-xs font-medium mb-1">{t('communicationTemplates.fillInParts')}</p>
                  <div className="flex flex-wrap gap-1">
                    {selectedTemplate.placeholders.map((p) => (
                      <Badge key={p} variant="outline" className="text-xs">
                        [{p}]
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              <Textarea
                value={customizedScript}
                onChange={(e) => setCustomizedScript(e.target.value)}
                className="min-h-[150px] resize-none"
                placeholder={t('communicationTemplates.customizePlaceholder')}
              />
              <StuckIdeas answer={customizedScript} question="Customize your script" about={selectedTemplate.title}
                example={selectedTemplate.script} onUse={setCustomizedScript} />

              <div className="flex gap-2">
                <Button
                  variant="outline"
                  onClick={() => toggleFavorite.mutate(selectedTemplate.id)}
                  className="gap-1"
                >
                  {selectedTemplate.isFavorite ? (
                    <>
                      <Star className="w-4 h-4 fill-amber-500 text-amber-500" />
                      {t('communicationTemplates.savedButtonLabel')}
                    </>
                  ) : (
                    <>
                      <StarOff className="w-4 h-4" />
                      {t('communicationTemplates.saveButtonLabel')}
                    </>
                  )}
                </Button>
                <Button
                  onClick={() => handleCopy(customizedScript, selectedTemplate.id)}
                  className="flex-1 gap-2"
                >
                  {copiedId === selectedTemplate.id ? (
                    <>
                      <Check className="w-4 h-4" />
                      {t('communicationTemplates.copiedButtonLabel')}
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" aria-hidden="true" />
                      {t('communicationTemplates.copyToClipboardButtonLabel')}
                    </>
                  )}
                </Button>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="list"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-4"
            >
              <ToolHowToCard foldSummary howTo={{
                summary: t('communicationTemplates.howToSummary', 'Pre-written scripts for difficult conversations — pick one, fill in the blanks for your situation, and use it as-is or as a starting point.'),
                steps: t('communicationTemplates.howToSteps', { returnObjects: true, defaultValue: [
                  'Browse by category or look through all templates for the conversation you need.',
                  'Tap a template to open it and fill in the bracketed parts with your own details.',
                  'Edit the wording freely until it sounds like something you would actually say.',
                  'Copy it to use right away, or save it as a favorite for next time.',
                ] }) as string[],
              }} />
              {/* Category filters */}
              <div className="flex flex-wrap gap-1.5">
                <Button
                  variant={filterCategory === null ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setFilterCategory(null)}
                  className="h-7 text-xs"
                >
                  {t('communicationTemplates.allCategoriesFilter')}
                </Button>
                {CATEGORIES.map((cat) => (
                  <Button
                    key={cat.id}
                    variant={filterCategory === cat.id ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setFilterCategory(cat.id)}
                    className="h-7 text-xs"
                  >
                    {cat.label}
                  </Button>
                ))}
              </div>

              {/* Favorites section */}
              {favoriteTemplates.length > 0 && !filterCategory && (
                <Collapsible defaultOpen>
                  <CollapsibleTrigger asChild>
                    <Button variant="ghost" className="w-full justify-between h-8 px-2">
                      <span className="text-sm font-medium flex items-center gap-1">
                        <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                        {t('communicationTemplates.yourFavorites', { count: favoriteTemplates.length })}
                      </span>
                      <ChevronDown className="w-4 h-4" />
                    </Button>
                  </CollapsibleTrigger>
                  <CollapsibleContent>
                    <div className="space-y-2 mt-2">
                      {favoriteTemplates.map((template) => (
                        <TemplateCard
                          key={template.id}
                          template={template}
                          onSelect={handleSelectTemplate}
                          onCopy={handleCopy}
                          copiedId={copiedId}
                          getCategoryStyle={getCategoryStyle}
                          getCategoryLabel={getCategoryLabel}
                        />
                      ))}
                    </div>
                  </CollapsibleContent>
                </Collapsible>
              )}

              {/* All templates */}
              <ScrollArea className="h-[300px]">
                <div className="space-y-2 pr-2">
                  {filteredTemplates.map((template) => (
                    <TemplateCard
                      key={template.id}
                      template={template}
                      onSelect={handleSelectTemplate}
                      onCopy={handleCopy}
                      copiedId={copiedId}
                      getCategoryStyle={getCategoryStyle}
                      getCategoryLabel={getCategoryLabel}
                    />
                  ))}
                </div>
              </ScrollArea>
            </motion.div>
          )}
        </AnimatePresence>
      </CardContent>
    </Card>
  );
}

function TemplateCard({
  template,
  onSelect,
  onCopy,
  copiedId,
  getCategoryStyle,
  getCategoryLabel,
}: {
  template: Template;
  onSelect: (t: Template) => void;
  onCopy: (text: string, id: string) => void;
  copiedId: string | null;
  getCategoryStyle: (id: string) => string;
  getCategoryLabel: (id: string) => string;
}) {
  const say = useSay();
  return (
    <div
      className="p-3 rounded-lg border bg-card hover:bg-accent/50 transition-colors cursor-pointer group"
      onClick={() => onSelect(template)}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <Badge className={`${getCategoryStyle(template.category)} text-xs`}>
              {getCategoryLabel(template.category)}
            </Badge>
            {template.isFavorite && (
              <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
            )}
          </div>
          <h4 className="font-medium text-sm">{template.title}</h4>
          <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
            {template.script}
          </p>
        </div>
        <div className="flex gap-1">
          <Button
            variant="ghost"
            size="icon"
            className="h-9 w-9"
            aria-label={copiedId === template.id ? say('Copied: {{title}}', { title: template.title }) : say('Copy script: {{title}}', { title: template.title })}
            onClick={(e) => {
              e.stopPropagation();
              onCopy(template.script, template.id);
            }}
          >
            {copiedId === template.id ? (
              <Check className="w-4 h-4 text-green-600" aria-hidden="true" />
            ) : (
              <Copy className="w-4 h-4" aria-hidden="true" />
            )}
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-9 w-9"
            aria-label={say('Edit script: {{title}}', { title: template.title })}
            onClick={(e) => {
              e.stopPropagation();
              onSelect(template);
            }}
          >
            <Edit3 className="w-4 h-4" aria-hidden="true" />
          </Button>
        </div>
      </div>
    </div>
  );
}
