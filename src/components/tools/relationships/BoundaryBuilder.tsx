import { notifySaveFailed } from '@/lib/notifySaveFailed';
import { notifySaved } from '@/lib/notifySaved';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { fade } from '@/lib/motion';
import { Shield, Plus, Check, X, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { supabase } from '@/integrations/supabase/client';
import { saveToolEntry } from '@/lib/toolEntry';
import { useAuth } from '@/lib/auth';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { useTranslation } from 'react-i18next';
import { ToolHowToCard } from '@/components/tools/ToolHowToCard';
import { SaveAsMomentButton } from '@/components/tools/SaveAsMomentButton';
import { StuckIdeas } from '@/components/tools/StuckIdeas';

type Boundary = {
  id: string;
  area: string;
  boundary: string;
  response_script: string;
  times_used: number;
  created_at: string;
};

// Canonical (English) area identifiers used for data storage/matching; do not translate these values.
const BOUNDARY_AREAS = [
  'Work', 'Family', 'Friends', 'Partner', 'Self-care',
  'Time', 'Money', 'Emotional', 'Physical', 'Digital'
];

const AREA_LABEL_KEYS: Record<string, string> = {
  'Work': 'work',
  'Family': 'family',
  'Friends': 'friends',
  'Partner': 'partner',
  'Self-care': 'selfCare',
  'Time': 'time',
  'Money': 'money',
  'Emotional': 'emotional',
  'Physical': 'physical',
  'Digital': 'digital',
};

export function BoundaryBuilder() {
  const { t } = useTranslation('tools');
  const areaLabel = (area: string) => t(`boundaryBuilder.areas.${AREA_LABEL_KEYS[area] ?? area}`, { defaultValue: area });
  const EXAMPLE_BOUNDARIES = t('boundaryBuilder.examples', { returnObjects: true }) as { area: string; boundary: string; response: string }[];
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [isAdding, setIsAdding] = useState(false);
  const [selectedArea, setSelectedArea] = useState('');
  const [boundary, setBoundary] = useState('');
  const [responseScript, setResponseScript] = useState('');
  // The exercise's own examples, the one for the chosen area first.
  const examplesFirst = [...EXAMPLE_BOUNDARIES].sort((a, b) => Number(b.area === selectedArea) - Number(a.area === selectedArea));

  // Fetch boundaries
  const { data: boundaries = [], isLoading } = useQuery({
    queryKey: ['boundaries', user?.id],
    queryFn: async () => {
      if (!user) return [];
      
      const { data, error } = await supabase
        .from('user_tool_entries')
        .select('*')
        .eq('user_id', user.id)
        .eq('tool_type', 'boundary_builder')
        .order('created_at', { ascending: false });

      if (error) throw error;
      
      return data.map(entry => ({
        id: entry.id,
        created_at: entry.created_at,
        ...(entry.entry_data as any)
      })) as Boundary[];
    },
    enabled: !!user
  });

  // Add boundary mutation
  const addBoundary = useMutation({
    mutationFn: async () => {
      if (!user) throw new Error('Must be logged in');
      
      const { error } = await saveToolEntry({
        userId: user.id,
        toolType: 'boundary_builder',
        entryData: {
          area: selectedArea,
          boundary,
          response_script: responseScript,
          times_used: 0
        },
        completedAt: new Date().toISOString(),
      });

      if (error) throw error;
      const text = `In ${selectedArea}: ${boundary.trim()}${responseScript.trim() ? ` — ${responseScript.trim()}` : ''}`;
      import('@/lib/memory').then(({ rememberFromText }) => rememberFromText({ text, source_type: 'tool_entry' }));
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['boundaries'] });
      setIsAdding(false);
      setSelectedArea('');
      setBoundary('');
      setResponseScript('');
      notifySaved(t('boundaryBuilder.boundaryAdded'));
    },
    onError: () => notifySaveFailed(),
  });

  // Track usage mutation
  const trackUsage = useMutation({
    mutationFn: async (boundaryEntry: Boundary) => {
      const { error } = await supabase
        .from('user_tool_entries')
        .update({
          entry_data: {
            ...boundaryEntry,
            times_used: (boundaryEntry.times_used || 0) + 1
          }
        })
        .eq('id', boundaryEntry.id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['boundaries'] });
      notifySaved(t('boundaryBuilder.enforced'));
    },
    onError: () => notifySaveFailed(),
  });

  const groupedBoundaries = BOUNDARY_AREAS.reduce((acc, area) => {
    acc[area] = boundaries.filter(b => b.area === area);
    return acc;
  }, {} as Record<string, Boundary[]>);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <Shield className="w-5 h-5" />
          {t('boundaryBuilder.title')}
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          {t('boundaryBuilder.subtitle')}
        </p>
      </CardHeader>
      <CardContent className="space-y-4">
        <ToolHowToCard howTo={{
          summary: t('boundaryBuilder.howToSummary'),
          steps: t('boundaryBuilder.howToSteps', { returnObjects: true }) as string[],
        }} />
        {/* Add new boundary */}
        {isAdding ? (
          <div className="space-y-4 p-4 bg-muted/30 rounded-lg">
            <div>
              <label className="text-sm font-medium mb-2 block">{t('boundaryBuilder.area')}</label>
              <div className="flex flex-wrap gap-1.5" role="group" aria-label={t('boundaryBuilder.area')}>
                {BOUNDARY_AREAS.map(area => (
                  <button
                    key={area}
                    type="button"
                    aria-pressed={selectedArea === area}
                    onClick={() => setSelectedArea(area)}
                    className={`min-h-11 rounded-full border px-4 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${selectedArea === area ? 'border-forest bg-forest text-forest-foreground' : 'border-border bg-card text-foreground hover:bg-muted/60'}`}
                  >
                    {areaLabel(area)}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-sm font-medium mb-2 block">{t('boundaryBuilder.myBoundaryLabel')}</label>
              <Input
                value={boundary}
                onChange={(e) => setBoundary(e.target.value)}
                placeholder={t('boundaryBuilder.boundaryPlaceholder')}
              />
              <StuckIdeas answer={boundary} question="My boundary" about={`boundary ${selectedArea}`}
                examples={examplesFirst.map((ex) => ex.boundary)}
                onUse={(text) => {
                  const ex = EXAMPLE_BOUNDARIES.find((e) => e.boundary === text);
                  setBoundary(text);
                  if (ex && !selectedArea) setSelectedArea(ex.area);
                }} />
            </div>

            <div>
              <label className="text-sm font-medium mb-2 block">{t('boundaryBuilder.responseScriptLabel')}</label>
              <Textarea
                value={responseScript}
                onChange={(e) => setResponseScript(e.target.value)}
                placeholder={t('boundaryBuilder.responsePlaceholder')}
                rows={2}
              />
              <StuckIdeas answer={responseScript} question="What I will say" about={`boundary ${selectedArea} ${boundary}`}
                examples={[...EXAMPLE_BOUNDARIES].sort((a, b) => Number(b.boundary === boundary) - Number(a.boundary === boundary) || Number(b.area === selectedArea) - Number(a.area === selectedArea)).map((ex) => ex.response)}
                onUse={setResponseScript} />
            </div>

            <div className="flex gap-2">
              <Button 
                onClick={() => addBoundary.mutate()}
                disabled={!selectedArea || !boundary.trim() || addBoundary.isPending}
              >
                {t('boundaryBuilder.saveBoundaryBtn')}
              </Button>
              <Button
                variant="ghost"
                // Back keeps what was typed, so reopening picks up where they left off.
                onClick={() => setIsAdding(false)}
              >
                {t('common.back', 'Back')}
              </Button>
            </div>

            {selectedArea && boundary.trim() && (
              <div className="flex justify-center">
                <SaveAsMomentButton text={`${selectedArea}: ${boundary.trim()}${responseScript.trim() ? ` — ${responseScript.trim()}` : ''}`} />
              </div>
            )}

            {/* Examples */}
            <div className="pt-2 border-t border-border">
              <p className="text-xs text-muted-foreground mb-2">{t('boundaryBuilder.examplesLabel')}</p>
              <div className="space-y-2">
                {EXAMPLE_BOUNDARIES.map((ex, i) => (
                  <div
                    key={i}
                    className="text-xs p-2 rounded bg-background cursor-pointer hover:bg-muted"
                    onClick={() => {
                      setSelectedArea(ex.area);
                      setBoundary(ex.boundary);
                      setResponseScript(ex.response);
                    }}
                  >
                    <span className="font-medium">{ex.area}:</span> {ex.boundary}
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <Button 
            variant="outline" 
            className="w-full"
            onClick={() => setIsAdding(true)}
          >
            <Plus className="w-4 h-4 mr-2" />
            {t('boundaryBuilder.defineNewBoundaryBtn')}
          </Button>
        )}

        {/* Existing boundaries */}
        {boundaries.length > 0 && (
          <div className="space-y-3">
            <h4 className="text-sm font-medium">{t('boundaryBuilder.yourBoundariesHeading')}</h4>
            {boundaries.map((b) => (
              <motion.div
                key={b.id}
                {...fade}
                className="p-3 rounded-lg border border-border"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <Badge variant="outline" className="text-xs">{areaLabel(b.area)}</Badge>
                      {b.times_used > 0 && (
                        <span className="text-xs text-green-600">
                          {t('boundaryBuilder.usedCount', { count: b.times_used })}
                        </span>
                      )}
                    </div>
                    <p className="text-sm font-medium">{b.boundary}</p>
                    {b.response_script && (
                      <p className="text-xs text-muted-foreground mt-1 italic">
                        "{b.response_script}"
                      </p>
                    )}
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => trackUsage.mutate(b)}
                  >
                    <Check className="w-4 h-4 mr-1" />
                    {t('boundaryBuilder.usedBtn')}
                  </Button>
                </div>
              </motion.div>
            ))}
          </div>
        )}

        {boundaries.length === 0 && !isAdding && (
          <div className="text-center py-6 text-muted-foreground text-sm">
            <AlertCircle className="w-8 h-8 mx-auto mb-2 opacity-50" />
            <p>{t('boundaryBuilder.emptyTitle')}</p>
            <p className="text-xs">{t('boundaryBuilder.emptySubtitle')}</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
