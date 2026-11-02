import { useEffect, useState } from 'react';
import { Lock, TrendingUp } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { BrandLoader } from '@/components/ui/brand-loader';
import { supabase } from '@/integrations/supabase/client';
import { format } from '@/lib/dateFormat';

interface WeekRow {
  week_start: string;
  active_members: number;
  check_ins: number;
  avg_mood: number | null;
  avg_stress: number | null;
  avg_sleep: number | null;
  tools_completed: number;
}

/** Week-by-week organisation progress. Aggregates only, computed on the
 * server; averages stay hidden for any week with fewer than 5 contributors. */
export function OrgProgressTab({ organizationId, isAdmin }: { organizationId: string; isAdmin: boolean }) {
  const [rows, setRows] = useState<WeekRow[] | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!isAdmin) return;
    (supabase as any).rpc('org_wellbeing_trend', { p_org_id: organizationId, p_weeks: 8 }).then(({ data, error }: any) => {
      if (error) setError(true);
      setRows((data as WeekRow[]) ?? []);
    });
  }, [organizationId, isAdmin]);

  if (!isAdmin) {
    return (
      <Card><CardContent className="p-6 flex items-center gap-3 text-sm text-muted-foreground">
        <Lock className="h-4 w-4" /> Only organisation admins can view group progress.
      </CardContent></Card>
    );
  }
  if (!rows) return <div className="py-12 flex justify-center"><BrandLoader /></div>;
  if (error) return <Card><CardContent className="p-6 text-sm text-muted-foreground">Progress couldn't load. Please try again.</CardContent></Card>;

  const maxCheckIns = Math.max(1, ...rows.map((r) => r.check_ins));
  const Metric = ({ v }: { v: number | null }) => v === null ? <span className="text-muted-foreground">–</span> : <span>{v}<span className="text-muted-foreground">/10</span></span>;

  return (
    <div className="space-y-4">
      <Card>
        <CardContent className="p-5">
          <div className="flex items-center gap-2 mb-1">
            <TrendingUp className="h-4 w-4 text-primary" />
            <h3 className="text-sm font-semibold text-foreground">Last 8 weeks</h3>
          </div>
          <p className="text-xs text-muted-foreground mb-4">Group totals only. Averages appear for weeks where at least 5 members checked in, so no one can be identified.</p>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-[11px] uppercase tracking-wider text-muted-foreground">
                  <th className="py-2 pr-3 font-medium">Week of</th>
                  <th className="py-2 pr-3 font-medium">Active</th>
                  <th className="py-2 pr-3 font-medium min-w-[8rem]">Check-ins</th>
                  <th className="py-2 pr-3 font-medium">Mood</th>
                  <th className="py-2 pr-3 font-medium">Stress</th>
                  <th className="py-2 pr-3 font-medium">Sleep</th>
                  <th className="py-2 font-medium">Tools used</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.week_start} className="border-t border-border">
                    <td className="py-2.5 pr-3 text-foreground">{format(new Date(r.week_start), 'd MMM')}</td>
                    <td className="py-2.5 pr-3">{r.active_members}</td>
                    <td className="py-2.5 pr-3">
                      <div className="flex items-center gap-2">
                        <div className="h-1.5 flex-1 rounded-full bg-muted"><div className="h-1.5 rounded-full bg-primary" style={{ width: `${(r.check_ins / maxCheckIns) * 100}%` }} /></div>
                        <span className="text-xs w-6 text-right">{r.check_ins}</span>
                      </div>
                    </td>
                    <td className="py-2.5 pr-3"><Metric v={r.avg_mood} /></td>
                    <td className="py-2.5 pr-3"><Metric v={r.avg_stress} /></td>
                    <td className="py-2.5 pr-3"><Metric v={r.avg_sleep} /></td>
                    <td className="py-2.5">{r.tools_completed}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
