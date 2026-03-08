import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, Legend
} from 'recharts';
import { TrendingUp, AlertTriangle, Activity, Brain, Calendar } from 'lucide-react';
import { format, subDays } from 'date-fns';
import type { Client } from './types';

interface CheckIn {
  id: string;
  mood_int: number;
  stress_int: number;
  created_at: string;
  feeling_tags?: string[] | null;
}

interface InsightDashboardProps {
  activeClients: Client[];
}

export function TherapistInsightDashboard({ activeClients }: InsightDashboardProps) {
  const { user } = useAuth();
  const [selectedClientId, setSelectedClientId] = useState<string>(activeClients[0]?.client_user_id || '');
  const [checkIns, setCheckIns] = useState<CheckIn[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const validIds = activeClients.map(c => c.client_user_id);
    if (activeClients.length > 0 && !validIds.includes(selectedClientId)) {
      setSelectedClientId(activeClients[0].client_user_id);
    }
  }, [activeClients, selectedClientId]);

  useEffect(() => {
    if (!selectedClientId || !user) return;
    const fetch = async () => {
      setLoading(true);
      const { data } = await supabase.rpc('get_client_checkins_for_therapist', {
        p_therapist_id: user.id,
        p_client_id: selectedClientId,
        p_limit: 30,
      });
      setCheckIns((data as CheckIn[]) || []);
      setLoading(false);
    };
    fetch();
  }, [selectedClientId, user]);

  const selectedClient = activeClients.find(c => c.client_user_id === selectedClientId);

  // Build chart data (last 14 days)
  const chartData = checkIns
    .slice(0, 14)
    .reverse()
    .map((ci) => ({
      date: format(new Date(ci.created_at), 'MMM d'),
      mood: ci.mood_int,
      stress: ci.stress_int,
    }));

  // Trigger frequency
  const tagCounts: Record<string, number> = {};
  checkIns.forEach((ci) => {
    (ci.feeling_tags || []).forEach((tag) => {
      tagCounts[tag] = (tagCounts[tag] || 0) + 1;
    });
  });
  const triggerData = Object.entries(tagCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([name, count]) => ({ name, count }));

  // Stats
  const avgMood = checkIns.length
    ? (checkIns.reduce((s, c) => s + c.mood_int, 0) / checkIns.length).toFixed(1)
    : '-';
  const avgStress = checkIns.length
    ? (checkIns.reduce((s, c) => s + c.stress_int, 0) / checkIns.length).toFixed(1)
    : '-';
  const riskCount = checkIns.filter(c => c.mood_int <= 2 || c.stress_int >= 8).length;
  const checkInsThisWeek = checkIns.filter(c =>
    new Date(c.created_at) >= subDays(new Date(), 7)
  ).length;

  if (activeClients.length === 0) {
    return (
      <Card>
        <CardContent className="p-12 text-center">
          <TrendingUp className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-semibold mb-2">No active clients</h3>
          <p className="text-muted-foreground">Connect with clients to view their emotional insights.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Client selector */}
      <div className="flex items-center gap-4 flex-wrap">
        <div className="flex items-center gap-2">
          <TrendingUp className="h-5 w-5 text-primary" />
          <h3 className="font-semibold text-foreground">Client Insights</h3>
        </div>
        <Select value={selectedClientId} onValueChange={setSelectedClientId}>
          <SelectTrigger className="w-52">
            <SelectValue placeholder="Select client" />
          </SelectTrigger>
          <SelectContent>
            {activeClients.map((c) => (
              <SelectItem key={c.client_user_id} value={c.client_user_id}>
                {c.profile.nickname || 'Client'}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {selectedClient?.hasRiskFlag && (
          <Badge variant="destructive" className="gap-1">
            <AlertTriangle className="h-3 w-3" />
            Risk Flag Active
          </Badge>
        )}
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Avg. Mood', value: avgMood, sub: 'out of 10', icon: Activity, color: 'text-green-500' },
          { label: 'Avg. Stress', value: avgStress, sub: 'out of 10', icon: Brain, color: 'text-orange-500' },
          { label: 'Check-ins (7d)', value: checkInsThisWeek, sub: 'this week', icon: Calendar, color: 'text-blue-500' },
          { label: 'Distress Events', value: riskCount, sub: 'last 30 days', icon: AlertTriangle, color: 'text-red-500' },
        ].map((stat) => (
          <Card key={stat.label}>
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-1">
                <stat.icon className={`h-4 w-4 ${stat.color}`} />
                <span className="text-xs text-muted-foreground">{stat.label}</span>
              </div>
              <div className="text-2xl font-bold text-foreground">{loading ? '—' : stat.value}</div>
              <div className="text-xs text-muted-foreground">{stat.sub}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Mood & Stress Trend */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-semibold flex items-center gap-2">
            <Activity className="h-4 w-4 text-primary" />
            Mood & Stress Trend (Last 14 Check-ins)
          </CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="h-48 flex items-center justify-center">
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary" />
            </div>
          ) : chartData.length === 0 ? (
            <div className="h-48 flex items-center justify-center text-muted-foreground text-sm">
              No check-in data available yet.
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                <YAxis domain={[0, 10]} tick={{ fontSize: 11 }} />
                <Tooltip contentStyle={{ fontSize: 12 }} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Line type="monotone" dataKey="mood" stroke="hsl(var(--primary))" strokeWidth={2} dot={{ r: 3 }} name="Mood" />
                <Line type="monotone" dataKey="stress" stroke="hsl(var(--destructive))" strokeWidth={2} dot={{ r: 3 }} name="Stress" strokeDasharray="4 2" />
              </LineChart>
            </ResponsiveContainer>
          )}
        </CardContent>
      </Card>

      {/* Trigger Frequency */}
      {triggerData.length > 0 && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <Brain className="h-4 w-4 text-primary" />
              Most Common Emotional Tags
            </CardTitle>
            <CardDescription className="text-xs">Recurring feelings logged by this client</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={triggerData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                <XAxis type="number" tick={{ fontSize: 11 }} />
                <YAxis dataKey="name" type="category" tick={{ fontSize: 11 }} width={90} />
                <Tooltip contentStyle={{ fontSize: 12 }} />
                <Bar dataKey="count" fill="hsl(var(--primary))" radius={[0, 4, 4, 0]} name="Occurrences" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}

      {/* Recent Check-in Summary */}
      {checkIns.length > 0 && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold">Recent Check-ins</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {checkIns.slice(0, 5).map((ci) => (
                <div key={ci.id} className="flex items-center gap-3 py-2 border-b border-border last:border-0">
                  <div className="text-xs text-muted-foreground w-20 shrink-0">
                    {format(new Date(ci.created_at), 'MMM d, HH:mm')}
                  </div>
                  <div className="flex gap-3 text-xs">
                    <span className={`font-medium ${ci.mood_int >= 7 ? 'text-green-600' : ci.mood_int <= 3 ? 'text-red-500' : 'text-foreground'}`}>
                      Mood {ci.mood_int}/10
                    </span>
                    <span className={`font-medium ${ci.stress_int >= 8 ? 'text-red-500' : ci.stress_int >= 5 ? 'text-orange-500' : 'text-green-600'}`}>
                      Stress {ci.stress_int}/10
                    </span>
                  </div>
                  {ci.feeling_tags && ci.feeling_tags.length > 0 && (
                    <div className="flex flex-wrap gap-1 ml-auto">
                      {ci.feeling_tags.slice(0, 3).map((tag) => (
                        <Badge key={tag} variant="secondary" className="text-[10px] px-1.5 py-0">{tag}</Badge>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
