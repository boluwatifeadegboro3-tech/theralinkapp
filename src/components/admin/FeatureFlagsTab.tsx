import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { Flag, Plus } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogTrigger } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { PAUSE_FLAG_PREFIX } from '@/config/pausedAreas';

interface FeatureFlagRow {
  id: string;
  key: string;
  name: string;
  description: string | null;
  enabled: boolean;
  rollout_percentage: number;
}

function useAdminFeatureFlags() {
  return useQuery({
    queryKey: ['admin-feature-flags'],
    queryFn: async () => {
      const { data, error } = await (supabase as any)
        .from('feature_flags')
        .select('id, key, name, description, enabled, rollout_percentage')
        .order('created_at', { ascending: false });
      if (error) throw error;
      // Pause switches have their own card (PausePartsCard), where on means paused.
      return ((data ?? []) as FeatureFlagRow[]).filter((flag) => !flag.key.startsWith(PAUSE_FLAG_PREFIX));
    },
    staleTime: 10_000,
  });
}

/**
 * In-house feature flag management — no LaunchDarkly/GrowthBook key exists
 * in this environment, so this is the lighter alternative: a toggle +
 * percentage rollout per flag, read client-side via useFeatureFlag(key).
 */
export function FeatureFlagsTab() {
  const { t } = useTranslation('admin');
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { data: flags, isLoading } = useAdminFeatureFlags();
  const [createOpen, setCreateOpen] = useState(false);
  const [newKey, setNewKey] = useState('');
  const [newName, setNewName] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [creating, setCreating] = useState(false);

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ['admin-feature-flags'] });
    queryClient.invalidateQueries({ queryKey: ['feature-flags'] });
  };

  const toggleEnabled = async (flag: FeatureFlagRow, enabled: boolean) => {
    const { error } = await (supabase as any)
      .from('feature_flags')
      .update({ enabled, updated_at: new Date().toISOString() })
      .eq('id', flag.id);
    if (error) {
      toast({ title: t('featureFlagsTab.updateErrorTitle'), variant: 'destructive' });
      return;
    }
    invalidate();
  };

  const updateRollout = async (flag: FeatureFlagRow, value: number) => {
    const clamped = Math.min(100, Math.max(0, value));
    const { error } = await (supabase as any)
      .from('feature_flags')
      .update({ rollout_percentage: clamped, updated_at: new Date().toISOString() })
      .eq('id', flag.id);
    if (error) {
      toast({ title: t('featureFlagsTab.updateErrorTitle'), variant: 'destructive' });
      return;
    }
    invalidate();
  };

  const handleCreate = async () => {
    const key = newKey.trim();
    if (!key || !newName.trim()) return;
    setCreating(true);
    try {
      const { error } = await (supabase as any)
        .from('feature_flags')
        .insert({ key, name: newName.trim(), description: newDescription.trim() || null });
      if (error) throw error;
      setNewKey('');
      setNewName('');
      setNewDescription('');
      setCreateOpen(false);
      invalidate();
      toast({ title: t('featureFlagsTab.createdTitle') });
    } catch (error: any) {
      toast({ title: t('featureFlagsTab.createErrorTitle'), description: error.message, variant: 'destructive' });
    } finally {
      setCreating(false);
    }
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-start justify-between gap-3">
        <div>
          <CardTitle className="flex items-center gap-2">
            <Flag className="h-4 w-4 text-primary" />
            {t('featureFlagsTab.title')}
          </CardTitle>
          <CardDescription>{t('featureFlagsTab.description')}</CardDescription>
        </div>
        <Dialog open={createOpen} onOpenChange={setCreateOpen}>
          <DialogTrigger asChild>
            <Button size="sm" className="shrink-0 gap-1.5">
              <Plus className="h-4 w-4" /> {t('featureFlagsTab.newFlag')}
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{t('featureFlagsTab.newFlag')}</DialogTitle>
            </DialogHeader>
            <div className="space-y-3">
              <div className="space-y-1.5">
                <Label htmlFor="flag-key">{t('featureFlagsTab.keyLabel')}</Label>
                <Input
                  id="flag-key"
                  value={newKey}
                  onChange={(e) => setNewKey(e.target.value.trim().replace(/\s+/g, '_').toLowerCase())}
                  placeholder="new_checkout_flow"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="flag-name">{t('featureFlagsTab.nameLabel')}</Label>
                <Input id="flag-name" value={newName} onChange={(e) => setNewName(e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="flag-description">{t('featureFlagsTab.descriptionLabel')}</Label>
                <Textarea id="flag-description" value={newDescription} onChange={(e) => setNewDescription(e.target.value)} rows={2} />
              </div>
            </div>
            <DialogFooter>
              <Button onClick={handleCreate} disabled={creating || !newKey.trim() || !newName.trim()}>
                {creating ? t('featureFlagsTab.creating') : t('featureFlagsTab.create')}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </CardHeader>
      <CardContent>
        {isLoading && <p className="text-center text-muted-foreground py-8">{t('featureFlagsTab.loading')}</p>}
        {!isLoading && (!flags || flags.length === 0) && (
          <p className="text-center text-muted-foreground py-8">{t('featureFlagsTab.none')}</p>
        )}
        {!isLoading && flags && flags.length > 0 && (
          <div className="space-y-3">
            {flags.map((flag) => (
              <div key={flag.id} className="p-3 border rounded-lg flex items-center justify-between gap-3 flex-wrap">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-medium text-foreground">{flag.name}</p>
                    <code className="text-xs text-muted-foreground bg-muted px-1.5 py-0.5 rounded">{flag.key}</code>
                  </div>
                  {flag.description && <p className="text-xs text-muted-foreground mt-0.5">{flag.description}</p>}
                </div>
                <div className="flex items-center gap-4 shrink-0">
                  <div className="flex items-center gap-1.5">
                    <Label htmlFor={`rollout-${flag.id}`} className="text-xs text-muted-foreground whitespace-nowrap">
                      {t('featureFlagsTab.rolloutLabel')}
                    </Label>
                    <Input
                      id={`rollout-${flag.id}`}
                      type="number"
                      min={0}
                      max={100}
                      value={flag.rollout_percentage}
                      onChange={(e) => updateRollout(flag, Number(e.target.value))}
                      className="w-16 h-8 text-xs"
                      disabled={!flag.enabled}
                    />
                    <span className="text-xs text-muted-foreground">%</span>
                  </div>
                  <Switch checked={flag.enabled} onCheckedChange={(checked) => toggleEnabled(flag, checked)} />
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
