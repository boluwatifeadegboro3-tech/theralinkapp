import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { subDays } from 'date-fns';
import { format } from '@/lib/dateFormat';
import { Activity, Brain, TrendingDown, Tag, Zap, Moon, Battery } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { Badge } from '@/components/ui/badge';
import { formatFeelingTagWithEmoji } from '@/lib/checkin/tagLabels';

interface CheckIn {
  id: string;
  mood_int: number;
  stress_int: number;
  sleep_quality_int?: number | null;
  energy_level_int?: number | null;
  created_at: string;
  feeling_tags?: string[] | null;
}

interface SessionSnapshotStripProps {
  clientId: string;
  /** 'dark' draws plain glass tiles for use on the deep green brief card. */
  tone?: 'light' | 'dark';
}

interface SnapshotData {
  avgMood: number | null;
  avgStress: number | null;
  avgSleep: number | null;
  avgEnergy: number | null;
  checkInsThisWeek: number;
  spikeCount: number;
  topTags: string[];
}

export function SessionSnapshotStrip({ clientId, tone = 'light' }: SessionSnapshotStripProps) {
  const { t } = useTranslation('therapist');
  const { user } = useAuth();
  const [snapshot, setSnapshot] = useState<SnapshotData | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!clientId || !user) return;
    const fetch = async () => {
      setLoading(true);
      const { data } = await supabase.rpc('get_client_checkins_for_therapist', {
        p_therapist_id: user.id,
        p_client_id: clientId,
        p_limit: 14,
      });

      const checkIns = (data as CheckIn[]) || [];
      const sevenDaysAgo = subDays(new Date(), 7);
      const thisWeek = checkIns.filter(c => new Date(c.created_at) >= sevenDaysAgo);

      const avgMood = thisWeek.length
        ? +(thisWeek.reduce((s, c) => s + c.mood_int, 0) / thisWeek.length).toFixed(1)
        : null;
      const avgStress = thisWeek.length
        ? +(thisWeek.reduce((s, c) => s + c.stress_int, 0) / thisWeek.length).toFixed(1)
        : null;
      const spikeCount = thisWeek.filter(c => c.mood_int <= 2 || c.stress_int >= 8).length;

      const sleeps = thisWeek.map(c => c.sleep_quality_int).filter((v): v is number => v != null);
      const energies = thisWeek.map(c => c.energy_level_int).filter((v): v is number => v != null);
      const avgSleep = sleeps.length ? +(sleeps.reduce((s, n) => s + n, 0) / sleeps.length).toFixed(1) : null;
      const avgEnergy = energies.length ? +(energies.reduce((s, n) => s + n, 0) / energies.length).toFixed(1) : null;

      const tagCounts: Record<string, number> = {};
      checkIns.forEach(ci =>
        (ci.feeling_tags || []).forEach(t => { tagCounts[t] = (tagCounts[t] || 0) + 1; })
      );
      const topTags = Object.entries(tagCounts)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 4)
        .map(([tag]) => tag);

      setSnapshot({ avgMood, avgStress, avgSleep, avgEnergy, checkInsThisWeek: thisWeek.length, spikeCount, topTags });
      setLoading(false);
    };
    fetch();
  }, [clientId, user]);

  if (loading) {
    return (
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 animate-pulse">
        {[...Array(4)].map((_, i) => (
          <div key={i} className={`h-16 rounded-xl ${tone === 'dark' ? 'bg-white/10' : 'bg-muted'}`} />
        ))}
      </div>
    );
  }

  if (!snapshot) return null;
  if (snapshot.checkInsThisWeek === 0 && snapshot.avgMood === null && snapshot.avgStress === null) {
    return <p className={`text-sm ${tone === 'dark' ? 'text-white/80' : 'text-muted-foreground'}`}>{t('sessionSnapshotStrip.noCheckInsWeek', 'No check-ins in the last 7 days.')}</p>;
  }

  // On the dark brief card: one calm summary line, the detail lives in the brief.
  if (tone === 'dark') {
    const parts = [
      t('sessionSnapshotStrip.lineCheckIns', { count: snapshot.checkInsThisWeek, defaultValue: '{{count}} check-ins' }),
      snapshot.avgMood !== null ? t('sessionSnapshotStrip.lineMood', 'mood {{n}}/10', { n: snapshot.avgMood }) : null,
      snapshot.avgSleep !== null ? t('sessionSnapshotStrip.lineSleep', 'sleep {{n}}/5', { n: snapshot.avgSleep }) : null,
    ].filter(Boolean);
    return <p className="text-[13.5px] text-white/85">{t('sessionSnapshotStrip.lineLead', 'This week:')} {parts.join(' · ')}</p>;
  }

  const moodColor = snapshot.avgMood === null ? 'text-muted-foreground'
    : snapshot.avgMood >= 7 ? 'text-green-600'
    : snapshot.avgMood >= 4 ? 'text-amber-500'
    : 'text-red-500';

  const stressColor = snapshot.avgStress === null ? 'text-muted-foreground'
    : snapshot.avgStress <= 3 ? 'text-green-600'
    : snapshot.avgStress <= 6 ? 'text-amber-500'
    : 'text-red-500';

  const cards = [
    {
      icon: Activity,
      label: t('sessionSnapshotStrip.avgMood'),
      value: snapshot.avgMood !== null ? `${snapshot.avgMood}/10` : t('sessionSnapshotStrip.noData'),
      sub: t('sessionSnapshotStrip.last7Days'),
      color: moodColor,
      bg: 'bg-primary/5',
    },
    {
      icon: Brain,
      label: t('sessionSnapshotStrip.avgStress'),
      value: snapshot.avgStress !== null ? `${snapshot.avgStress}/10` : t('sessionSnapshotStrip.noData'),
      sub: t('sessionSnapshotStrip.last7Days'),
      color: stressColor,
      bg: 'bg-orange-500/5',
    },
    {
      icon: TrendingDown,
      label: t('sessionSnapshotStrip.checkIns'),
      value: snapshot.checkInsThisWeek,
      sub: t('sessionSnapshotStrip.thisWeek'),
      color: snapshot.checkInsThisWeek >= 3 ? 'text-green-600' : 'text-amber-500',
      bg: 'bg-blue-500/5',
    },
    {
      icon: Zap,
      label: t('sessionSnapshotStrip.distressSpikes'),
      value: snapshot.spikeCount,
      sub: t('sessionSnapshotStrip.spikesSub'),
      color: snapshot.spikeCount > 0 ? 'text-red-500' : 'text-green-600',
      bg: snapshot.spikeCount > 0 ? 'bg-red-500/5' : 'bg-green-500/5',
    },
    {
      icon: Moon,
      label: t('sessionSnapshotStrip.avgSleep'),
      value: snapshot.avgSleep !== null ? `${snapshot.avgSleep}/5` : t('sessionSnapshotStrip.noData'),
      sub: t('sessionSnapshotStrip.last7Days'),
      color: snapshot.avgSleep === null ? 'text-muted-foreground'
        : snapshot.avgSleep >= 4 ? 'text-green-600'
        : snapshot.avgSleep >= 2.5 ? 'text-amber-500'
        : 'text-red-500',
      bg: 'bg-indigo-500/5',
    },
    {
      icon: Battery,
      label: t('sessionSnapshotStrip.avgEnergy'),
      value: snapshot.avgEnergy !== null ? `${snapshot.avgEnergy}/5` : t('sessionSnapshotStrip.noData'),
      sub: t('sessionSnapshotStrip.last7Days'),
      color: snapshot.avgEnergy === null ? 'text-muted-foreground'
        : snapshot.avgEnergy >= 4 ? 'text-green-600'
        : snapshot.avgEnergy >= 2.5 ? 'text-amber-500'
        : 'text-red-500',
      bg: 'bg-emerald-500/5',
    },
  ];

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {cards.map((card) => (
          <div key={card.label} className={`rounded-xl border border-border/60 ${card.bg} p-3`}>
            <div className="flex items-center gap-1.5 mb-1">
              <card.icon className={`h-3.5 w-3.5 ${card.color}`} />
              <span className="text-[11px] text-muted-foreground font-medium">{card.label}</span>
            </div>
            <p className={`${card.value === t('sessionSnapshotStrip.noData') ? 'text-sm font-medium' : 'text-xl font-bold'} ${card.color}`}>{card.value}</p>
            <p className="text-[10px] text-muted-foreground mt-0.5">{card.sub}</p>
          </div>
        ))}
      </div>

      {snapshot.topTags.length > 0 && (
        <div className="flex items-center gap-2 flex-wrap">
          <div className="flex items-center gap-1 text-xs text-muted-foreground">
            <Tag className="h-3 w-3" />
            <span>{t('sessionSnapshotStrip.topFeelings')}</span>
          </div>
          {snapshot.topTags.map(tag => (
            <Badge key={tag} variant="secondary" className="text-[11px] px-2 py-0 h-5">{formatFeelingTagWithEmoji(t, tag)}</Badge>
          ))}
        </div>
      )}
    </div>
  );
}
