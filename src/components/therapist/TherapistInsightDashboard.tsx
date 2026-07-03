import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { supabase } from '@/integrations/supabase/client';
import { formatFeelingTagWithEmoji } from '@/lib/checkin/tagLabels';
import { useAuth } from '@/lib/auth';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, Legend
} from 'recharts';
import { TrendingUp, AlertTriangle, Activity, Brain, Calendar, Download, Loader2, Wrench, Clock } from 'lucide-react';
import { format, subDays } from 'date-fns';
import { useToast } from '@/hooks/use-toast';
import { exportClientProgressPDF } from '@/lib/exportClientProgressPDF';
import type { Client } from './types';

const TOOL_LABELS: Record<string, string> = {
  tipp_skill: 'TIPP Skill',
  urge_surfing: 'Urge Surfing',
  focus_block: 'Focus Block',
  change_readiness: 'Change Readiness',
  social_confidence: 'Social Confidence',
  thought_challenge: 'Thought Challenger',
  worry_time: 'Worry Time',
  exposure_ladder: 'Exposure Ladder',
  burnout_diagnostic: 'Burnout Diagnostic',
  energy_audit: 'Energy Audit',
  behavioral_activation: 'Behavioral Activation',
  rumination_timer: 'Rumination Timer',
  worry_tree: 'Worry Tree',
  boundary_builder: 'Boundary Builder',
  communication_templates: 'Communication Templates',
  inner_critic: 'Inner Critic Translator',
};

interface CheckIn {
  id: string;
  mood_int: number;
  stress_int: number;
  created_at: string;
  feeling_tags?: string[] | null;
}

interface ToolUsageRow {
  tool_type: string;
  usage_count: number;
  last_used: string;
}

interface InsightDashboardProps {
  activeClients: Client[];
}

export function TherapistInsightDashboard({ activeClients }: InsightDashboardProps) {
  const { user } = useAuth();
  const { t } = useTranslation('therapist');
  const { toast } = useToast();
  const [selectedClientId, setSelectedClientId] = useState<string>(activeClients[0]?.client_user_id || '');
  const [checkIns, setCheckIns] = useState<CheckIn[]>([]);
  const [toolUsage, setToolUsage] = useState<ToolUsageRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    const validIds = activeClients.map(c => c.client_user_id);
    if (activeClients.length > 0 && !validIds.includes(selectedClientId)) {
      setSelectedClientId(activeClients[0].client_user_id);
    }
  }, [activeClients, selectedClientId]);

  useEffect(() => {
    if (!selectedClientId || !user) return;
    const fetchData = async () => {
      setLoading(true);
      const [checkInsResult, toolUsageResult] = await Promise.all([
        supabase.rpc('get_client_checkins_for_therapist', {
          p_therapist_id: user.id,
          p_client_id: selectedClientId,
          p_limit: 30,
        }),
        supabase.rpc('get_client_tool_usage_for_therapist', {
          p_therapist_id: user.id,
          p_client_id: selectedClientId,
        }),
      ]);
      setCheckIns((checkInsResult.data as CheckIn[]) || []);
      setToolUsage((toolUsageResult.data as ToolUsageRow[]) || []);
      setLoading(false);
    };
    fetchData();
  }, [selectedClientId, user]);

  const selectedClient = activeClients.find(c => c.client_user_id === selectedClientId);

  // Build chart data (last 14 days)
  const chartData = checkIns
    .slice(0, 14)
    .reverse()
    .map((ci) => ({
      date: format(new Date(ci.created_at), 'MMM d'),
      [t('insights.mood')]: ci.mood_int,
      [t('insights.stress')]: ci.stress_int,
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

  const handleGenerateReport = async () => {
    if (!selectedClient || !user) return;
    setExporting(true);
    try {
      // Fetch assignments for this client
      const { data: assignmentsData } = await supabase
        .from('therapist_assignments')
        .select('id, title, status, created_at')
        .eq('therapist_id', user.id)
        .eq('client_id', selectedClientId)
        .order('created_at', { ascending: false })
        .limit(50);

      // Count completed sessions (video sessions)
      const { count: sessionCount } = await (supabase as any)
        .from('therapist_client_video_sessions')
        .select('id', { count: 'exact', head: true })
        .eq('status', 'completed')
        .eq('therapist_client_id', selectedClient.therapistClientId);

      const periodLabel = format(new Date(), 'MMMM yyyy');

      exportClientProgressPDF({
        clientName: selectedClient.profile.nickname || 'Client',
        periodLabel,
        checkIns,
        assignments: (assignmentsData || []) as any,
        sessionCount: sessionCount || 0,
      });

      toast({ title: t('insights.reportExported'), description: t('insights.reportExportedDesc') });
    } catch {
      toast({ title: t('insights.exportFailed'), description: t('insights.exportFailedDesc'), variant: 'destructive' });
    } finally {
      setExporting(false);
    }
  };

  if (activeClients.length === 0) {
    return (
      <Card>
        <CardContent className="p-12 text-center">
          <TrendingUp className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-semibold mb-2">{t('insights.noActiveClients')}</h3>
          <p className="text-muted-foreground">{t('insights.noActiveClientsDesc')}</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Client selector + export */}
      <div className="flex items-center gap-4 flex-wrap justify-between">
        <div className="flex items-center gap-3 flex-wrap">
          <div className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-primary" />
            <h3 className="font-semibold text-foreground">{t('insights.title')}</h3>
          </div>
          <Select value={selectedClientId} onValueChange={setSelectedClientId}>
            <SelectTrigger className="w-52">
              <SelectValue placeholder={t('clients.selectClient')} />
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
              {t('clients.riskFlag')}
            </Badge>
          )}
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={handleGenerateReport}
          disabled={exporting || !selectedClientId}
          className="gap-2 shrink-0"
        >
          {exporting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
          {exporting ? t('insights.generatingReport') : t('insights.generateReport')}
        </Button>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: t('insights.avgMood'), value: avgMood, sub: t('insights.outOf10'), icon: Activity, color: 'text-green-500' },
          { label: t('insights.avgStress'), value: avgStress, sub: t('insights.outOf10'), icon: Brain, color: 'text-orange-500' },
          { label: t('insights.checkInsThisWeek'), value: checkInsThisWeek, sub: t('insights.thisWeek'), icon: Calendar, color: 'text-blue-500' },
          { label: t('insights.distressEvents'), value: riskCount, sub: t('insights.last30Days'), icon: AlertTriangle, color: 'text-red-500' },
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
            {t('insights.moodStressTrend')}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="h-48 flex items-center justify-center">
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary" />
            </div>
          ) : chartData.length === 0 ? (
            <div className="h-48 flex items-center justify-center text-muted-foreground text-sm">
              {t('insights.noCheckInData')}
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                <YAxis domain={[0, 10]} tick={{ fontSize: 11 }} />
                <Tooltip contentStyle={{ fontSize: 12 }} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Line type="monotone" dataKey={t('insights.mood')} stroke="hsl(var(--primary))" strokeWidth={2} dot={{ r: 3 }} />
                <Line type="monotone" dataKey={t('insights.stress')} stroke="hsl(var(--destructive))" strokeWidth={2} dot={{ r: 3 }} strokeDasharray="4 2" />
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
              {t('insights.commonTags')}
            </CardTitle>
            <CardDescription className="text-xs">{t('insights.recurringFeelings')}</CardDescription>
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
            <CardTitle className="text-sm font-semibold">{t('insights.recentCheckIns')}</CardTitle>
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
                      {t('insights.mood')} {ci.mood_int}/10
                    </span>
                    <span className={`font-medium ${ci.stress_int >= 8 ? 'text-red-500' : ci.stress_int >= 5 ? 'text-orange-500' : 'text-green-600'}`}>
                      {t('insights.stress')} {ci.stress_int}/10
                    </span>
                  </div>
                  {ci.feeling_tags && ci.feeling_tags.length > 0 && (
                    <div className="flex flex-wrap gap-1 ml-auto">
                      {ci.feeling_tags.slice(0, 3).map((tag) => (
                        <Badge key={tag} variant="secondary" className="text-[10px] px-1.5 py-0">{formatFeelingTagWithEmoji(tag)}</Badge>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Tool Engagement */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-semibold flex items-center gap-2">
            <Wrench className="h-4 w-4 text-primary" />
            Tool Engagement
          </CardTitle>
          <CardDescription className="text-xs">Self-help tools this client has used</CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="h-32 flex items-center justify-center">
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-primary" />
            </div>
          ) : toolUsage.length === 0 ? (
            <div className="py-6 text-center text-sm text-muted-foreground">
              No tool usage recorded yet for this client.
            </div>
          ) : (
            <>
              <ResponsiveContainer width="100%" height={Math.max(160, toolUsage.length * 36)}>
                <BarChart
                  data={toolUsage.map(row => ({
                    name: TOOL_LABELS[row.tool_type] || row.tool_type.replace(/_/g, ' '),
                    Sessions: row.usage_count,
                  }))}
                  layout="vertical"
                >
                  <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                  <XAxis type="number" tick={{ fontSize: 11 }} allowDecimals={false} />
                  <YAxis dataKey="name" type="category" tick={{ fontSize: 11 }} width={120} />
                  <Tooltip contentStyle={{ fontSize: 12 }} />
                  <Bar dataKey="Sessions" fill="hsl(var(--primary))" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
              <div className="mt-3 space-y-1.5">
                {toolUsage.map(row => (
                  <div key={row.tool_type} className="flex items-center justify-between text-xs">
                    <span className="text-muted-foreground">
                      {TOOL_LABELS[row.tool_type] || row.tool_type.replace(/_/g, ' ')}
                    </span>
                    <div className="flex items-center gap-3">
                      <Badge variant="secondary" className="text-xs">{row.usage_count}×</Badge>
                      <span className="text-muted-foreground flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {format(new Date(row.last_used), 'MMM d')}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
