import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Cell } from 'recharts';
import { BookOpen } from 'lucide-react';
import type { TrackStats } from '@/hooks/useAdminAnalytics';
import { useTranslation } from 'react-i18next';

interface TrackPopularityChartProps {
  trackStats: TrackStats[];
  totalModulesCompleted: number;
  avgModulesPerUser: number;
}

const COLORS = [
  'hsl(var(--primary))',
  'hsl(var(--secondary))',
  'hsl(var(--accent-foreground))',
  'hsl(var(--muted-foreground))',
];

export function TrackPopularityChart({
  trackStats,
  totalModulesCompleted,
  avgModulesPerUser,
}: TrackPopularityChartProps) {
  const { t } = useTranslation('admin');

  // Take top 5 tracks
  const topTracks = trackStats.slice(0, 5);

  const chartConfig = {
    enrollments: {
      label: t('trackPopularityChart.chartLabelEnrollments'),
      color: 'hsl(var(--primary))',
    },
  };

  const topName = topTracks[0]?.name;
  const insight = topName
    ? t('trackPopularityChart.insightWithTrack', { name: topName, total: totalModulesCompleted, avg: avgModulesPerUser.toFixed(1) })
    : t('trackPopularityChart.noTracksStarted');

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-base font-medium flex items-center gap-2">
          <BookOpen className="h-4 w-4" />
          {t('trackPopularityChart.title')}
        </CardTitle>
        <CardDescription className="font-serif italic text-foreground/80">{insight}</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex items-center justify-between mb-4">
          <div>
            <div className="text-2xl font-bold">{totalModulesCompleted}</div>
            <div className="text-sm text-muted-foreground">{t('trackPopularityChart.lessonsFinished')}</div>
          </div>
          <div className="text-right">
            <div className="text-lg font-medium">{avgModulesPerUser.toFixed(1)}</div>
            <div className="text-sm text-muted-foreground">{t('trackPopularityChart.perPerson')}</div>
          </div>
        </div>

        {topTracks.length > 0 ? (
          <ChartContainer config={chartConfig} className="h-[200px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart 
                data={topTracks} 
                layout="vertical"
                margin={{ top: 5, right: 5, bottom: 5, left: 5 }}
              >
                <XAxis type="number" tick={{ fontSize: 10 }} tickLine={false} axisLine={false} />
                <YAxis 
                  dataKey="name" 
                  type="category" 
                  tick={{ fontSize: 10 }}
                  tickLine={false}
                  axisLine={false}
                  width={100}
                />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Bar dataKey="enrollments" radius={[0, 4, 4, 0]}>
                  {topTracks.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </ChartContainer>
        ) : (
          <div className="h-[200px] flex items-center justify-center text-muted-foreground">
            {t('trackPopularityChart.noTrackData')}
          </div>
        )}

        {/* Completion rates */}
        <div className="mt-4 space-y-2">
          {topTracks.slice(0, 3).map(track => (
            <div key={track.trackId} className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground truncate flex-1">{track.name}</span>
              <span className="font-medium ml-2">
                {t('trackPopularityChart.activePercent', { pct: track.completionRate.toFixed(0) })}
              </span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
