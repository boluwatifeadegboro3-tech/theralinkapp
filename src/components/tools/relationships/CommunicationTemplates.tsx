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
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from '@/hooks/use-toast';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { useTranslation } from 'react-i18next';
import { ToolHowToCard } from '@/components/tools/ToolHowToCard';

interface Template {
  id: string;
  category: string;
  title: string;
  script: string;
  placeholders: string[];
  isFavorite?: boolean;
}

const BUILT_IN_TEMPLATES: Omit<Template, 'id' | 'isFavorite'>[] = [
  {
    category: 'boundaries',
    title: 'Setting a Boundary',
    script: 'I care about our relationship, and I need to be honest with you. When [situation], I feel [emotion]. Going forward, I need [specific boundary]. I hope you can understand this is about taking care of myself, not rejecting you.',
    placeholders: ['situation', 'emotion', 'specific boundary'],
  },
  {
    category: 'boundaries',
    title: 'Saying No',
    script: "Thank you for thinking of me. I'm not able to [request] right now. I appreciate you understanding.",
    placeholders: ['request'],
  },
  {
    category: 'help',
    title: 'Asking for Help',
    script: "I'm struggling with [situation] and could really use some support. Would you be able to help me with [specific ask]? It would mean a lot to me.",
    placeholders: ['situation', 'specific ask'],
  },
  {
    category: 'feelings',
    title: 'Expressing Disappointment',
    script: 'I want to share something that\'s been on my mind. When [event happened], I felt disappointed because I was hoping for [expectation]. I\'m not blaming you.I just wanted you to know how it affected me.',
    placeholders: ['event happened', 'expectation'],
  },
  {
    category: 'feedback',
    title: 'Giving Constructive Feedback',
    script: "I've noticed [specific behavior] and I wanted to share my perspective. I think [observation/impact]. What's your take on this? I'm open to hearing your side.",
    placeholders: ['specific behavior', 'observation/impact'],
  },
  {
    category: 'repair',
    title: 'Apologizing Sincerely',
    script: "I want to apologize for [specific action]. I can see how that affected you, and I take responsibility for my part. I'm committed to [specific change]. Can we talk about how to move forward?",
    placeholders: ['specific action', 'specific change'],
  },
  {
    category: 'needs',
    title: 'Expressing a Need',
    script: "There's something I've been meaning to bring up. I've been feeling [emotion] because I need more [need]. Would you be open to [specific request]?",
    placeholders: ['emotion', 'need', 'specific request'],
  },
];

const CATEGORIES = [
  { id: 'boundaries', label: 'Boundaries', color: 'bg-blue-500/10 text-blue-700 dark:text-blue-400' },
  { id: 'help', label: 'Asking for Help', color: 'bg-green-500/10 text-green-700 dark:text-green-400' },
  { id: 'feelings', label: 'Expressing Feelings', color: 'bg-purple-500/10 text-purple-700 dark:text-purple-400' },
  { id: 'feedback', label: 'Giving Feedback', color: 'bg-amber-500/10 text-amber-700 dark:text-amber-400' },
  { id: 'repair', label: 'Repair & Apology', color: 'bg-rose-500/10 text-rose-700 dark:text-rose-400' },
  { id: 'needs', label: 'Expressing Needs', color: 'bg-teal-500/10 text-teal-700 dark:text-teal-400' },
];

export function CommunicationTemplates() {
  const { t } = useTranslation('tools');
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
        const { error } = await supabase
          .from('user_tool_entries')
          .insert({
            user_id: user.id,
            tool_type: 'communication_template_favorite',
            entry_data: { template_id: templateId },
          });
        
        if (error) throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['template-favorites'] });
    },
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

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2">
          <MessageSquare className="w-5 h-5 text-primary" />
          Communication Templates
        </CardTitle>
        <CardDescription>
          Pre-written scripts for difficult conversations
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

              <div className="flex gap-2">
                <Button
                  variant="outline"
                  onClick={() => toggleFavorite.mutate(selectedTemplate.id)}
                  className="gap-1"
                >
                  {selectedTemplate.isFavorite ? (
                    <>
                      <Star className="w-4 h-4 fill-amber-500 text-amber-500" />
                      Saved
                    </>
                  ) : (
                    <>
                      <StarOff className="w-4 h-4" />
                      Save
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
                      Copied!
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" />
                      Copy to Clipboard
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
              <ToolHowToCard howTo={{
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
                  All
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
                        Your Favorites ({favoriteTemplates.length})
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
}: {
  template: Template;
  onSelect: (t: Template) => void;
  onCopy: (text: string, id: string) => void;
  copiedId: string | null;
  getCategoryStyle: (id: string) => string;
}) {
  return (
    <div
      className="p-3 rounded-lg border bg-card hover:bg-accent/50 transition-colors cursor-pointer group"
      onClick={() => onSelect(template)}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <Badge className={`${getCategoryStyle(template.category)} text-xs`}>
              {template.category}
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
        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            onClick={(e) => {
              e.stopPropagation();
              onCopy(template.script, template.id);
            }}
          >
            {copiedId === template.id ? (
              <Check className="w-4 h-4 text-green-500" />
            ) : (
              <Copy className="w-4 h-4" />
            )}
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            onClick={(e) => {
              e.stopPropagation();
              onSelect(template);
            }}
          >
            <Edit3 className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
