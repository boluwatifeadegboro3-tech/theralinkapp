import { Card, CardContent } from '@/components/ui/card';
import { Flame, BookOpen, Zap, Shield } from 'lucide-react';
import { MoodTrendBadge } from './MoodTrendBadge';

interface GrowthStatsProps {
  totalCalmingSessions: number;
  totalJournalEntries: number;
  longestStreak: number;
  moodTrend: 'improving' | 'stable' | 'high_stress';
}

export function GrowthStats({ totalCalmingSessions, totalJournalEntries, longestStreak, moodTrend }: GrowthStatsProps) {
  const stats = [
    { icon: Shield, label: 'Calming Sessions', value: totalCalmingSessions, color: 'text-primary' },
    { icon: BookOpen, label: 'Journal Entries', value: totalJournalEntries, color: 'text-secondary' },
    { icon: Flame, label: 'Longest Streak', value: `${longestStreak}d`, color: 'text-warning' },
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-foreground">Your Stats</h2>
        <MoodTrendBadge trend={moodTrend} />
      </div>
      <div className="grid grid-cols-3 gap-3">
        {stats.map(({ icon: Icon, label, value, color }) => (
          <Card key={label}>
            <CardContent className="p-4 text-center space-y-1">
              <Icon className={`h-5 w-5 mx-auto ${color}`} />
              <p className="text-2xl font-bold text-foreground">{value}</p>
              <p className="text-xs text-muted-foreground">{label}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
