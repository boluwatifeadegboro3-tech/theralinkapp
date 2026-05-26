import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';
import { Users, UserCheck, Clock } from 'lucide-react';
import type { CircleStats } from '@/hooks/useAdminAnalytics';

interface CircleAnalyticsProps {
  circleStats: CircleStats[];
  totalCircleMembers: number;
  activeCircleMembers: number;
}

const COLORS = [
  'hsl(var(--primary))',
  'hsl(var(--secondary))',
  'hsl(var(--accent-foreground))',
  'hsl(var(--muted-foreground))',
  'hsl(var(--destructive))',
];

export function CircleAnalytics({
  circleStats,
  totalCircleMembers,
  activeCircleMembers,
}: CircleAnalyticsProps) {
  const waitlistMembers = totalCircleMembers - activeCircleMembers;

  const statusData = [
    { name: 'Active', value: activeCircleMembers, color: 'hsl(var(--success))' },
    { name: 'Waitlist', value: waitlistMembers, color: 'hsl(var(--muted-foreground))' },
  ].filter(d => d.value > 0);

  const chartConfig = {
    active: {
      label: 'Active',
      color: 'hsl(var(--success))',
    },
    waitlist: {
      label: 'Waitlist',
      color: 'hsl(var(--muted-foreground))',
    },
  };

  const insight = totalCircleMembers === 0
    ? `No one has joined a peer circle yet.`
    : `${activeCircleMembers} of ${totalCircleMembers} ${totalCircleMembers === 1 ? 'person is' : 'people are'} in an active circle. ${waitlistMembers} ${waitlistMembers === 1 ? 'is' : 'are'} still waiting for a spot.`;

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-base font-medium flex items-center gap-2">
          <Users className="h-4 w-4" />
          Peer circles
        </CardTitle>
        <CardDescription className="font-serif italic text-foreground/80">{insight}</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex items-center gap-6 mb-4">
          {/* Pie chart */}
          <div className="w-[100px] h-[100px]">
            {statusData.length > 0 ? (
              <ChartContainer config={chartConfig} className="h-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={statusData}
                      cx="50%"
                      cy="50%"
                      innerRadius={25}
                      outerRadius={45}
                      paddingAngle={2}
                      dataKey="value"
                    >
                      {statusData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <ChartTooltip content={<ChartTooltipContent />} />
                  </PieChart>
                </ResponsiveContainer>
              </ChartContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-muted-foreground text-sm">
                No data
              </div>
            )}
          </div>

          {/* Stats */}
          <div className="flex-1 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <UserCheck className="h-4 w-4 text-success" />
                <span className="text-sm">Active</span>
              </div>
              <span className="font-bold">{activeCircleMembers}</span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm">Waitlist</span>
              </div>
              <span className="font-bold">{waitlistMembers}</span>
            </div>
            <div className="flex items-center justify-between border-t border-border pt-2">
              <span className="text-sm text-muted-foreground">Total</span>
              <span className="font-bold">{totalCircleMembers}</span>
            </div>
          </div>
        </div>

        {/* Top circles */}
        <div className="space-y-2">
          <div className="text-sm font-medium">Top Circles</div>
          {circleStats.slice(0, 4).map((circle, index) => (
            <div key={circle.circleId} className="flex items-center gap-2">
              <div 
                className="w-2 h-2 rounded-full" 
                style={{ backgroundColor: COLORS[index % COLORS.length] }}
              />
              <span className="text-sm text-muted-foreground flex-1 truncate">
                {circle.title}
              </span>
              <span className="text-sm font-medium">{circle.memberCount}</span>
            </div>
          ))}
          {circleStats.length === 0 && (
            <div className="text-sm text-muted-foreground">No circles yet</div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
