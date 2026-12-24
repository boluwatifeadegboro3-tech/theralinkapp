import { notifySaved } from '@/lib/notifySaved';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { Battery, BatteryLow, BatteryMedium, BatteryFull, Plus, Minus, Zap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { useTranslation } from 'react-i18next';
import { ToolHowToCard } from '@/components/tools/ToolHowToCard';
import { useSay } from '@/i18n/plain';

type EnergyEntry = {
  type: 'drain' | 'gain';
  label: string;
  impact: number; // 1-3
};

const PRESET_DRAINS = [
  'Meetings', 'Emails', 'Decisions', 'Conflict', 'Multitasking', 
  'Interruptions', 'Deadlines', 'Commute', 'Social obligations'
];

const PRESET_GAINS = [
  'Sleep', 'Exercise', 'Nature', 'Music', 'Reading', 
  'Meditation', 'Creative work', 'Social connection', 'Rest'
];

export function EnergyAudit() {
  const say = useSay();
  const { t } = useTranslation('tools');
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [entries, setEntries] = useState<EnergyEntry[]>([]);
  const [customLabel, setCustomLabel] = useState('');
  const [addingType, setAddingType] = useState<'drain' | 'gain' | null>(null);

  // Calculate energy balance
  const balance = entries.reduce((acc, entry) => {
    return acc + (entry.type === 'gain' ? entry.impact : -entry.impact);
  }, 0);

  const drains = entries.filter(e => e.type === 'drain');
  const gains = entries.filter(e => e.type === 'gain');

  const addEntry = (type: 'drain' | 'gain', label: string, impact: number = 2) => {
    setEntries(prev => [...prev, { type, label, impact }]);
  };

  const removeEntry = (index: number) => {
    setEntries(prev => prev.filter((_, i) => i !== index));
  };

  // Save audit
  const saveAudit = useMutation({
    mutationFn: async () => {
      if (!user) throw new Error('Must be logged in');

      // cognitive_load is a 1-10 DB constraint. It must never derive from the
      // net balance (gains - drains), which is 0 or positive on the common,
      // good-outcome day — that used to compute 0 and get silently rejected
      // by the CHECK constraint. Base it on total drain load instead, which
      // is always >= 0 and only 0 when there are no drains at all.
      const totalDrainLoad = drains.reduce((sum, d) => sum + d.impact, 0);
      const { error } = await supabase
        .from('energy_audit_entries')
        .insert({
          user_id: user.id,
          entry_date: new Date().toISOString().split('T')[0],
          energy_drains: drains,
          energy_gains: gains,
          cognitive_load: Math.min(10, Math.max(1, totalDrainLoad)),
          notes: say('Balance: {{number}}', { number: `${balance > 0 ? '+' : ''}${balance}` })
        });

      if (error) throw error;
    },
    onSuccess: () => {
      notifySaved(t('energyAudit.saved'));
      setEntries([]);
    },
    onError: (error: Error) => {
      toast({ title: t('energyAudit.toastSaveFailedTitle'), description: error.message, variant: 'destructive' });
    },
  });

  const getBatteryIcon = () => {
    if (balance < -3) return <BatteryLow className="w-6 h-6 text-red-500" />;
    if (balance < 0) return <BatteryMedium className="w-6 h-6 text-amber-500" />;
    return <BatteryFull className="w-6 h-6 text-green-500" />;
  };

  // A number and a battery icon don't say what today's balance actually
  // means — same gap the burnout and clinical-assessment results used to
  // have. One sentence tied to the same thresholds above.
  const getBalanceDesc = () => {
    if (balance < -3) {
      return t(
        'energyAudit.balanceDescLow',
        "Today's drains clearly outweigh your gains — this looks like a day that needs real recovery, not just a quieter hour between tasks.",
      );
    }
    if (balance < 0) {
      return t(
        'energyAudit.balanceDescDeficit',
        "You're running a mild deficit today — a couple more small gains could bring things back into balance before tomorrow.",
      );
    }
    return t(
      'energyAudit.balanceDescGood',
      "Your gains are matching or outweighing your drains today — a sign this pace is sustainable.",
    );
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <Battery className="w-5 h-5" />
          {t('energyAudit.title')}
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          {t('energyAudit.description')}
        </p>
      </CardHeader>
      <CardContent className="space-y-4">
        <ToolHowToCard foldSummary howTo={{
          summary: t('energyAudit.howToSummary'),
          steps: t('energyAudit.howToSteps', { returnObjects: true }) as string[],
        }} />

        {/* Energy balance display */}
        <div className="flex items-center justify-center gap-4 p-4 rounded-lg bg-muted/30">
          {getBatteryIcon()}
          <div className="text-center">
            <div className={cn(
              "text-2xl font-bold",
              balance > 0 ? "text-green-600" : balance < 0 ? "text-red-500" : "text-muted-foreground"
            )}>
              {balance > 0 ? '+' : ''}{balance}
            </div>
            <div className="text-xs text-muted-foreground">{t('energyAudit.energyBalance')}</div>
          </div>
        </div>
        {entries.length > 0 && (
          <p className="text-sm text-foreground leading-relaxed text-center">{getBalanceDesc()}</p>
        )}

        {/* Drains section */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-medium flex items-center gap-2">
              <Minus className="w-4 h-4 text-red-500" />
              {say('Energy Drains ({{number}})', { number: drains.length })}
            </h4>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setAddingType(addingType === 'drain' ? null : 'drain')}
              aria-label={t('energyAudit.addDrainAriaLabel', 'Add energy drain')}
            >
              <Plus className="w-4 h-4" />
            </Button>
          </div>
          
          {addingType === 'drain' && (
            <div className="space-y-2 p-3 bg-red-500/5 rounded-lg">
              <div className="flex flex-wrap gap-1">
                {PRESET_DRAINS.map(label => (
                  <Badge
                    key={label}
                    variant="outline"
                    className="cursor-pointer hover:bg-red-500/10"
                    onClick={() => addEntry('drain', label)}
                  >
                    {label}
                  </Badge>
                ))}
              </div>
              <div className="flex gap-2">
                <Input
                  placeholder={t('energyAudit.customDrainPlaceholder')}
                  value={customLabel}
                  onChange={(e) => setCustomLabel(e.target.value)}
                  className="text-sm"
                />
                <Button 
                  size="sm"
                  disabled={!customLabel.trim()}
                  onClick={() => {
                    addEntry('drain', customLabel);
                    setCustomLabel('');
                  }}
                >
                  {say('Add')}
                </Button>
              </div>
            </div>
          )}

          <div className="flex flex-wrap gap-1">
            {drains.map((entry, i) => (
              <Badge
                key={i}
                variant="secondary"
                className="bg-red-500/10 text-red-600 cursor-pointer hover:bg-red-500/20"
                onClick={() => removeEntry(entries.indexOf(entry))}
              >
                {entry.label} ×
              </Badge>
            ))}
          </div>
        </div>

        {/* Gains section */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-medium flex items-center gap-2">
              <Plus className="w-4 h-4 text-green-500" />
              {say('Energy Gains ({{number}})', { number: gains.length })}
            </h4>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setAddingType(addingType === 'gain' ? null : 'gain')}
              aria-label={t('energyAudit.addGainAriaLabel', 'Add energy gain')}
            >
              <Plus className="w-4 h-4" />
            </Button>
          </div>
          
          {addingType === 'gain' && (
            <div className="space-y-2 p-3 bg-green-500/5 rounded-lg">
              <div className="flex flex-wrap gap-1">
                {PRESET_GAINS.map(label => (
                  <Badge
                    key={label}
                    variant="outline"
                    className="cursor-pointer hover:bg-green-500/10"
                    onClick={() => addEntry('gain', label)}
                  >
                    {label}
                  </Badge>
                ))}
              </div>
              <div className="flex gap-2">
                <Input
                  placeholder={t('energyAudit.customGainPlaceholder')}
                  value={customLabel}
                  onChange={(e) => setCustomLabel(e.target.value)}
                  className="text-sm"
                />
                <Button 
                  size="sm"
                  disabled={!customLabel.trim()}
                  onClick={() => {
                    addEntry('gain', customLabel);
                    setCustomLabel('');
                  }}
                >
                  {say('Add')}
                </Button>
              </div>
            </div>
          )}

          <div className="flex flex-wrap gap-1">
            {gains.map((entry, i) => (
              <Badge
                key={i}
                variant="secondary"
                className="bg-green-500/10 text-green-600 cursor-pointer hover:bg-green-500/20"
                onClick={() => removeEntry(entries.indexOf(entry))}
              >
                {entry.label} ×
              </Badge>
            ))}
          </div>
        </div>

        {/* Save button */}
        {entries.length > 0 && (
          <Button 
            className="w-full"
            onClick={() => saveAudit.mutate()}
            disabled={saveAudit.isPending}
          >
            <Zap className="w-4 h-4 mr-2" />
            {say("Save Today's Audit")}
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
