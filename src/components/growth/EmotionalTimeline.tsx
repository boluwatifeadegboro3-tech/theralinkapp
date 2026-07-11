import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Activity, Zap, Shield, Tag } from 'lucide-react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts';

interface EmotionalTimelineProps {
  moodChartData: { date: string; mood: number; stress: number }[];
  totalSpiralsInterrupted: number;
  longestCalmStreak: number;
  topTrigger: string | null;
  days?: number;
}

export function EmotionalTimeline({ moodChartData, totalSpiralsInterrupted, longestCalmStreak, topTrigger, days = 30 }: EmotionalTimelineProps) {
  return (
    <div className="space-y-4">
      <h2 className="text-lg font-bold text-foreground">Your Journey</h2>

      {/* Mood trend chart */}
      {moodChartData.length > 0 && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center gap-2">
              <Activity className="h-4 w-4 text-primary" />
              {days}-Day Mood Trend
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[160px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={moodChartData} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="growthMoodGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.5} />
                  <XAxis dataKey="date" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 10 }} tickLine={false} axisLine={false} />
                  <YAxis domain={[0, 10]} tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 10 }} tickLine={false} axisLine={false} />
                  <Tooltip
                    contentStyle={{ background: 'hsl(var(--popover))', border: '1px solid hsl(var(--border))', borderRadius: '8px', fontSize: '12px' }}
                  />
                  <Area type="monotone" dataKey="mood" stroke="hsl(var(--primary))" strokeWidth={2} fill="url(#growthMoodGrad)" connectNulls />
                  <Area type="monotone" dataKey="stress" stroke="hsl(var(--destructive))" strokeWidth={1.5} strokeDasharray="4 4" fill="none" connectNulls />
                </AreaChart>
              </ResponsiveContainer>
            </div>
            <div className="flex items-center justify-center gap-4 mt-2 text-xs text-muted-foreground">
              <span className="flex items-center gap-1"><div className="w-3 h-0.5 bg-primary rounded" /> Mood</span>
              <span className="flex items-center gap-1"><div className="w-3 h-0.5 bg-destructive/70 rounded" /> Stress</span>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Journey stats */}
      <div className="grid grid-cols-3 gap-3">
        <Card>
          <CardContent className="p-3 text-center">
            <Zap className="h-4 w-4 mx-auto text-warning mb-1" />
            <p className="text-lg font-bold text-foreground">{totalSpiralsInterrupted}</p>
            <p className="text-xs text-muted-foreground">Spirals Handled</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-3 text-center">
            <Shield className="h-4 w-4 mx-auto text-success mb-1" />
            <p className="text-lg font-bold text-foreground">{longestCalmStreak}d</p>
            <p className="text-xs text-muted-foreground">Longest Calm</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-3 text-center">
            <Tag className="h-4 w-4 mx-auto text-primary mb-1" />
            <p className="text-lg font-bold text-foreground truncate">{topTrigger || '.'}</p>
            <p className="text-xs text-muted-foreground">Top Trigger</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
