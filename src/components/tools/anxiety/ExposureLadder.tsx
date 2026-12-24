import { notifySaved } from '@/lib/notifySaved';
import { useState, useEffect } from 'react';
import { Plus, Trash2, Check, ChevronUp, ChevronDown, Target, TrendingUp } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Slider } from '@/components/ui/slider';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { toast } from '@/hooks/use-toast';
import { useTranslation } from 'react-i18next';
import { useEntryIdHighlight } from '@/hooks/useEntryIdHighlight';
import { ToolHowToCard } from '@/components/tools/ToolHowToCard';
import { useSay } from '@/i18n/plain';

interface LadderItem {
  id: string;
  fear_description: string;
  intensity_level: number;
  order_index: number;
  attempts: number;
  successful_attempts: number;
  last_attempt_at: string | null;
  notes: string | null;
}

export function ExposureLadder() {
  const say = useSay();
  const { t } = useTranslation('tools');
  const { user } = useAuth();
  const [items, setItems] = useState<LadderItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [newFear, setNewFear] = useState('');
  const [newIntensity, setNewIntensity] = useState([5]);
  const [isAdding, setIsAdding] = useState(false);
  const { register, tryHighlight } = useEntryIdHighlight();

  const fetchItems = async () => {
    if (!user) return;

    const { data, error } = await supabase
      .from('exposure_ladder_items')
      .select('*')
      .eq('user_id', user.id)
      .order('intensity_level', { ascending: true });

    if (error) {
      console.error('Error fetching exposure ladder:', error);
    } else {
      setItems(data || []);
    }
    setLoading(false);
  };

  useEffect(() => {
    if (user) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- async fetch-on-mount; setState runs after the awaited call resolves, not synchronously in the effect
      fetchItems();
    }
  }, [user]);

  useEffect(() => {
    tryHighlight();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items]);

  const addItem = async () => {
    if (!user || !newFear.trim()) return;

    const { error } = await supabase
      .from('exposure_ladder_items')
      .insert({
        user_id: user.id,
        fear_description: newFear.trim(),
        intensity_level: newIntensity[0],
        order_index: items.length,
      });

    if (error) {
      toast({ title: t('exposureLadder.toastAddFailedTitle'), variant: 'destructive' });
    } else {
      notifySaved(t('exposureLadder.added'));
      setNewFear('');
      setNewIntensity([5]);
      setIsAdding(false);
      fetchItems();
    }
  };

  const recordAttempt = async (itemId: string, successful: boolean) => {
    const item = items.find(i => i.id === itemId);
    if (!item) return;

    const { error } = await supabase
      .from('exposure_ladder_items')
      .update({
        attempts: item.attempts + 1,
        successful_attempts: successful ? item.successful_attempts + 1 : item.successful_attempts,
        last_attempt_at: new Date().toISOString(),
      })
      .eq('id', itemId);

    if (error) {
      toast({ title: t('exposureLadder.toastRecordFailedTitle'), variant: 'destructive' });
    } else {
      notifySaved(successful ? t('exposureLadder.greatProgress') : t('exposureLadder.everyAttempt'));
      fetchItems();
    }
  };

  const deleteItem = async (itemId: string) => {
    const { error } = await supabase
      .from('exposure_ladder_items')
      .delete()
      .eq('id', itemId);

    if (error) {
      toast({ title: t('exposureLadder.toastDeleteFailedTitle'), variant: 'destructive' });
    } else {
      fetchItems();
    }
  };

  const getIntensityColor = (level: number) => {
    if (level <= 3) return 'bg-emerald-500';
    if (level <= 6) return 'bg-amber-500';
    return 'bg-rose-500';
  };

  const getIntensityLabel = (level: number) => {
    if (level <= 3) return 'Low';
    if (level <= 6) return 'Moderate';
    return 'High';
  };

  const overallProgress = items.length > 0
    ? Math.round((items.reduce((acc, i) => acc + (i.successful_attempts > 0 ? 1 : 0), 0) / items.length) * 100)
    : 0;

  if (loading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="animate-pulse space-y-4">
            <div className="h-4 bg-muted rounded w-1/3" />
            <div className="h-20 bg-muted rounded" />
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-primary/20">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Target className="h-5 w-5 text-primary" />
          {t('exposureLadder.title')}
        </CardTitle>
        <CardDescription>
          {t('exposureLadder.description')}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <ToolHowToCard foldSummary howTo={{
          summary: t('exposureLadder.howToSummary'),
          steps: t('exposureLadder.howToSteps', { returnObjects: true }) as string[],
        }} />

        {/* Progress overview */}
        {items.length > 0 && (
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">{t('exposureLadder.overallProgress')}</span>
              <span className="font-medium">{overallProgress}%</span>
            </div>
            <Progress value={overallProgress} className="h-2" aria-label={t('exposureLadder.overallProgress')} />
          </div>
        )}

        {/* Ladder items */}
        <div className="space-y-3">
          {items.length === 0 && !isAdding && (
            <div className="text-center py-8 text-muted-foreground">
              <Target className="h-12 w-12 mx-auto mb-3 opacity-30" />
              <p>{t('exposureLadder.emptyState')}</p>
            </div>
          )}

          {items.map((item, index) => (
            <div
              key={item.id}
              ref={register(item.id)}
              className="p-4 rounded-lg border bg-card hover:bg-accent/50 transition-colors"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1 space-y-2">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-muted-foreground">
                      #{index + 1}
                    </span>
                    <Badge 
                      variant="outline" 
                      className={`${getIntensityColor(item.intensity_level)} text-cream border-0 text-xs`}
                    >
                      {getIntensityLabel(item.intensity_level)} ({item.intensity_level}/10)
                    </Badge>
                  </div>
                  <p className="font-medium text-foreground">{item.fear_description}</p>
                  
                  {/* Attempt stats */}
                  <div className="flex items-center gap-4 text-sm text-muted-foreground">
                    <span>{say('{{attempts}} attempts', { attempts: item.attempts })}</span>
                    <span>{say('{{successful_attempts}} successful', { successful_attempts: item.successful_attempts })}</span>
                    {item.successful_attempts > 0 && (
                      <TrendingUp className="h-4 w-4 text-emerald-500" />
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-1">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-emerald-600 hover:text-emerald-700 hover:bg-emerald-100"
                    onClick={() => recordAttempt(item.id, true)}
                    title={t('exposureLadder.markSuccess')}
                  >
                    <Check className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8"
                    onClick={() => recordAttempt(item.id, false)}
                    title={t('exposureLadder.recordAttempt')}
                  >
                    <ChevronUp className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-destructive hover:text-destructive"
                    onClick={() => deleteItem(item.id)}
                    title={t('common:actions.delete')}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Add new item form */}
        {isAdding ? (
          <div className="p-4 rounded-lg border-2 border-dashed border-primary/30 space-y-4">
            <Input
              placeholder={t('exposureLadder.placeholder')}
              value={newFear}
              onChange={(e) => setNewFear(e.target.value)}
              autoFocus
            />
            
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">{t('exposureLadder.intensityLabel')}</span>
                <Badge variant="outline">{newIntensity[0]}/10</Badge>
              </div>
              <Slider
                value={newIntensity}
                onValueChange={setNewIntensity}
                min={1}
                max={10}
                step={1}
                aria-label={t('exposureLadder.intensityLabel')}
              />
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>{t('exposureLadder.leastScary')}</span>
                <span>{t('exposureLadder.mostScary')}</span>
              </div>
            </div>

            <div className="flex gap-2">
              <Button onClick={addItem} disabled={!newFear.trim()}>
                {say('Add to Ladder')}
              </Button>
              <Button variant="ghost" onClick={() => setIsAdding(false)}>
                {say('Cancel')}
              </Button>
            </div>
          </div>
        ) : (
          <Button
            variant="outline"
            className="w-full gap-2"
            onClick={() => setIsAdding(true)}
          >
            <Plus className="h-4 w-4" />
            {say('Add Item to Ladder')}
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
