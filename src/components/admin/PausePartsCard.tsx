import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Lock } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { BrandLoader } from '@/components/BrandLoader';
import { LoadFailed } from '@/components/common/LoadFailed';
import { supabase } from '@/integrations/supabase/client';
import { useSay } from '@/i18n/plain';
import { notifyChangeFailed } from '@/lib/notifyChangeFailed';
import { PAUSABLE_AREAS, pausedAreaIds, type PausableArea } from '@/config/pausedAreas';

/**
 * Lets an admin pause a part of the app for everyone else. Each switch is a
 * feature flag that is on while the part is paused (src/config/pausedAreas.ts).
 */
export function PausePartsCard() {
  const say = useSay();
  const queryClient = useQueryClient();
  const [saving, setSaving] = useState<string | null>(null);
  const { data: pausedFlags, isLoading, isError, refetch } = useQuery({
    queryKey: ['admin-paused-parts'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('feature_flags')
        .select('key, enabled')
        .in('key', PAUSABLE_AREAS.map((a) => a.flag));
      if (error) throw error;
      const paused = pausedAreaIds(data ?? []);
      return new Set(PAUSABLE_AREAS.filter((area) => paused.has(area.id)).map((area) => area.flag));
    },
  });

  const setPaused = async (area: PausableArea, paused: boolean) => {
    setSaving(area.flag);
    const { error } = await supabase.from('feature_flags').upsert(
      {
        key: area.flag,
        name: `Pause: ${area.name}`,
        description: 'Switched from "Pause parts of the app". On means paused.',
        enabled: paused,
        rollout_percentage: 100,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'key' },
    );
    setSaving(null);
    if (error) {
      notifyChangeFailed();
      return;
    }
    queryClient.setQueryData<Set<string>>(['admin-paused-parts'], (before) => {
      const next = new Set(before ?? []);
      if (paused) next.add(area.flag); else next.delete(area.flag);
      return next;
    });
    queryClient.invalidateQueries({ queryKey: ['feature-flags'] });
    queryClient.invalidateQueries({ queryKey: ['pause-status'] });
    queryClient.invalidateQueries({ queryKey: ['admin-feature-flags'] });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Lock className="h-4 w-4 text-primary" aria-hidden="true" />
          {say('Pause parts of the app')}
        </CardTitle>
        <CardDescription>
          {say('A paused part stays in the menu, faded with a padlock, and opens a short notice instead. Nothing people saved is removed, and admins can still open it.')}
        </CardDescription>
      </CardHeader>
      <CardContent>
        {isLoading && <div className="flex justify-center py-8"><BrandLoader /></div>}
        {isError && <LoadFailed onRetry={() => { void refetch(); }} />}
        {pausedFlags && (
          <ul className="space-y-3">
            {PAUSABLE_AREAS.map((area) => {
              const paused = pausedFlags.has(area.flag);
              return (
                <li key={area.id} className="flex items-center justify-between gap-4 rounded-lg border p-4">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-foreground">{say(area.name)}</p>
                    <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">{say(area.hint)}</p>
                    <p className={`mt-1.5 text-xs font-medium ${paused ? 'text-foreground' : 'text-muted-foreground'}`}>
                      {paused ? say('Paused') : say('Open to everyone')}
                    </p>
                  </div>
                  <Switch
                    checked={paused}
                    disabled={saving === area.flag}
                    onCheckedChange={(checked) => { void setPaused(area, checked); }}
                    aria-label={say('Pause {{name}}', { name: say(area.name) })}
                  />
                </li>
              );
            })}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
