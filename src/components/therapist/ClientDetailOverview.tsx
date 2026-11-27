import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { format, formatDistanceToNow } from '@/lib/dateFormat';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Progress } from '@/components/ui/progress';
import { Activity, ClipboardList, Calendar, AlertTriangle, ShieldCheck, TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';

import { useToast } from '@/hooks/use-toast';
import type { Client } from './types';
import { formatFeelingTagWithEmoji } from '@/lib/checkin/tagLabels';
import { ClientOverviewInsights } from './ClientOverviewInsights';
import { ClientNudgeCard } from './ClientNudgeCard';
import { SuggestResourceDialog } from './SuggestResourceDialog';
import { TheralinkMark } from '@/components/TheralinkMark';
import { SessionAgenda } from '@/components/session/SessionAgenda';
import { WellbeingPanel } from '@/components/wellbeing/WellbeingPanel';


interface CheckIn {
  id: string;
  mood_int: number;
  stress_int: number;
  sleep_quality_int?: number | null;
  energy_level_int?: number | null;
  feeling_tags: string[] | null;
  created_at: string;
  reflection_text?: string | null;
}

interface Assignment {
  id: string;
  title: string;
  status: string;
  due_date: string | null;
  assignment_type: string;
}

interface RiskFlag {
  id: string;
  reason: string;
  resolved: boolean;
  created_at: string;
  checkin_id: string | null;
}

interface ClientDetailOverviewProps {
  client: Client;
}

export function ClientDetailOverview({ client }: ClientDetailOverviewProps) {
  const { user } = useAuth();
  const { t } = useTranslation('therapist');
  const { toast } = useToast();
  const [checkIns, setCheckIns] = useState<CheckIn[]>([]);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [allAssignments, setAllAssignments] = useState<Assignment[]>([]);
  const [riskFlags, setRiskFlags] = useState<RiskFlag[]>([]);
  const [nextSession, setNextSession] = useState<{ scheduled_for: string } | null>(null);
  const [loading, setLoading] = useState(true);
  const [suggestOpen, setSuggestOpen] = useState(false);
  const clientName = client.profile.nickname || 'Client';
  const [markingFlagId, setMarkingFlagId] = useState<string | null>(null);
  const [focusAreas, setFocusAreas] = useState<string[]>([]);

  const effectiveClientId = client.client_user_id || client.external_client_id || client.id;
  const isExternal = client.is_external;

  useEffect(() => {
    if (!user) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- marks loading before fetchAll's awaited calls below resolve and call the matching setLoading(false)
    setLoading(true);

    const fetchAll = async () => {
      // For external clients, skip check ins and risk flags (they have no platform data)
      const checkInsPromise = isExternal
        ? Promise.resolve({ data: [] })
        : supabase.rpc('get_client_checkins_for_therapist', {
            p_therapist_id: user.id,
            p_client_id: effectiveClientId,
            p_limit: 180,
          });

      const assignmentsPromise = supabase
        .from('therapist_assignments' as any)
        .select('id, title, status, due_date, assignment_type')
        .eq('therapist_id', user.id)
        .eq('client_id', effectiveClientId)
        .neq('status', 'completed')
        .order('created_at', { ascending: false })
        .limit(5);

      const allAssignmentsPromise = supabase
        .from('therapist_assignments' as any)
        .select('id, status')
        .eq('therapist_id', user.id)
        .eq('client_id', effectiveClientId);

      const sessionsPromise = (supabase as any)
        .from('therapist_client_video_sessions')
        .select('id, scheduled_for, status')
        .eq('therapist_client_id', client.therapistClientId)
        .eq('status', 'scheduled')
        .gte('scheduled_for', new Date().toISOString())
        .order('scheduled_for', { ascending: true })
        .limit(1);

      const flagsPromise = isExternal
        ? Promise.resolve({ data: [] })
        : supabase.rpc('get_client_risk_flags_for_therapist', {
            p_therapist_id: user.id,
            p_client_id: effectiveClientId,
          });

      // Focus areas and life experiences, so a newly connected therapist sees
      // what the client is working on from the first visit.
      const profilePromise = isExternal
        ? Promise.resolve({ data: null })
        : supabase.rpc('get_client_profile_for_therapist', {
            p_therapist_id: user.id,
            p_client_id: effectiveClientId,
          });

      const [checkInsRes, assignmentsRes, allAssignmentsRes, sessionsRes, flagsRes, profileRes] = await Promise.all([
        checkInsPromise,
        assignmentsPromise,
        allAssignmentsPromise,
        sessionsPromise,
        flagsPromise,
        profilePromise,
      ]);

      const prof = (profileRes.data as any[])?.[0];
      if (prof) {
        const areas: string[] = [
          ...(Array.isArray(prof.custom_focus_areas) ? prof.custom_focus_areas : []),
          ...(Array.isArray(prof.support_goals) ? prof.support_goals : []),
          ...(Array.isArray(prof.life_experiences)
            ? prof.life_experiences.map((v: any) => (typeof v === 'string' ? v : v?.label ?? v?.id ?? ''))
            : []),
        ]
          .map((s) => String(s).replace(/[_-]+/g, ' ').trim())
          .filter(Boolean);
        setFocusAreas([...new Set(areas)].slice(0, 10));
      }

      setCheckIns((checkInsRes.data as CheckIn[]) || []);
      setAssignments((assignmentsRes.data as any[]) || []);
      setAllAssignments((allAssignmentsRes.data as any[]) || []);
      setNextSession(sessionsRes.data?.[0] || null);
      setRiskFlags(((flagsRes.data as any[]) || []).filter((f: any) => !f.resolved));
      setLoading(false);
    };

    fetchAll();
  }, [user, client, effectiveClientId, isExternal]);

  const handleMarkReviewed = async (flagId: string) => {
    setMarkingFlagId(flagId);
    try {
      const { error } = await (supabase as any)
        .from('risk_flags')
        .update({ resolved: true })
        .eq('id', flagId);
      if (error) throw error;
      setRiskFlags(prev => prev.filter(f => f.id !== flagId));
      toast({ title: t('insights.markReviewed') });
    } catch {
      toast({ title: t('common.error'), description: t('common.couldNotMarkReviewed'), variant: 'destructive' });
    } finally {
      setMarkingFlagId(null);
    }
  };

  const totalAssignments = allAssignments.length;
  const completedAssignments = allAssignments.filter(a => a.status === 'completed').length;
  const completionRate = totalAssignments > 0 ? Math.round((completedAssignments / totalAssignments) * 100) : 0;

  return (
    <div className="space-y-4">
      {/* Next session */}
      {nextSession && (
        <Card className="border-primary/20 bg-primary/5">
          <CardContent className="p-3 flex items-center gap-3">
            <Calendar className="h-4 w-4 text-primary shrink-0" />
            <div>
              <p className="text-xs font-medium text-foreground">Next Session</p>
              <p className="text-sm text-muted-foreground">
                {format(new Date(nextSession.scheduled_for), 'MMM d, yyyy · h:mm a')}
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Risk flags */}
      {riskFlags.length > 0 && (
        <Card className="border-destructive/30 bg-destructive/5">
          <CardHeader className="pb-2 pt-4 px-4">
            <CardTitle className="text-sm flex items-center gap-2 text-destructive">
              <AlertTriangle className="h-4 w-4" />
              Active Risk Flags
            </CardTitle>
          </CardHeader>
          <CardContent className="px-4 pb-4 space-y-2">
            {riskFlags.map(flag => {
              const triggerCi = flag.checkin_id ? checkIns.find(ci => ci.id === flag.checkin_id) : null;
              return (
                <div key={flag.id} className="rounded-lg border border-destructive/20 bg-card p-3 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-destructive">{flag.reason}</p>
                      <p className="text-[11px] text-muted-foreground mt-0.5">
                        {formatDistanceToNow(new Date(flag.created_at), { addSuffix: true })}
                      </p>
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      className="h-6 text-[10px] px-2 shrink-0 gap-1 border-destructive/30"
                      disabled={markingFlagId === flag.id}
                      onClick={() => handleMarkReviewed(flag.id)}
                    >
                      <ShieldCheck className="h-3 w-3" />
                      Reviewed
                    </Button>
                  </div>
                  {triggerCi && (
                    <div className="flex gap-3 text-xs pt-1 border-t border-destructive/10">
                      <span className={`font-medium ${triggerCi.mood_int <= 3 ? 'text-destructive' : 'text-foreground'}`}>
                        Mood {triggerCi.mood_int}/10
                      </span>
                      <span className={`font-medium ${triggerCi.stress_int >= 8 ? 'text-destructive' : 'text-foreground'}`}>
                        Stress {triggerCi.stress_int}/10
                      </span>
                    </div>
                  )}
                </div>
              );
            })}
          </CardContent>
        </Card>
      )}

      {/* Client Overview: sparklines, themes, risk/protective factors, range filter */}
      {isExternal ? (
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-muted-foreground">
              <Activity className="h-4 w-4" />
              <p className="text-sm">This client is not on Theralink. check-in data and wellbeing activity are not available.</p>
            </div>
          </CardContent>
        </Card>
      ) : (
        <ClientOverviewInsights clientId={effectiveClientId} />
      )}

      {/* What the client is working on */}
      {!isExternal && focusAreas.length > 0 && (
        <Card>
          <CardHeader className="pb-2 pt-4 px-4">
            <CardTitle className="text-sm flex items-center gap-2">
              <Activity className="h-4 w-4 text-primary" />
              What they're working on
            </CardTitle>
          </CardHeader>
          <CardContent className="px-4 pb-4">
            <div className="flex flex-wrap gap-1.5">
              {focusAreas.map((a) => (
                <Badge key={a} variant="secondary" className="text-[11px] capitalize">{a}</Badge>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      <ClientNudgeCard client={client} checkIns={checkIns} />
      {!isExternal && client.therapistClientId && <SessionAgenda key={client.therapistClientId} connectionId={client.therapistClientId} />}
      {!isExternal && <WellbeingPanel clientId={effectiveClientId} />}

      {/* Exercise sharing must be reachable for every connected client, not
          only the ones that surface on the console home. */}
      {!client.is_external && (
        <>
          <Card>
            <CardContent className="px-4 py-4 flex flex-wrap items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs uppercase tracking-wide text-muted-foreground">{t('suggestResourceDialog.eyebrow')}</p>
                <p className="text-sm text-foreground">{t('suggestResourceDialog.description')}</p>
              </div>
              <Button variant="outline" className="gap-2 shrink-0" onClick={() => setSuggestOpen(true)}>
                <TheralinkMark className="h-4 w-4" />
                {t('suggestResourceDialog.title', { name: clientName })}
              </Button>
            </CardContent>
          </Card>
          <SuggestResourceDialog
            open={suggestOpen}
            onOpenChange={setSuggestOpen}
            clientId={client.client_user_id}
            clientName={clientName}
          />
        </>
      )}




      {/* Assignment completion */}
      <Card>
        <CardHeader className="pb-2 pt-4 px-4">
          <CardTitle className="text-sm flex items-center gap-2">
            <ClipboardList className="h-4 w-4 text-primary" />
            Assignments ({assignments.length} active)
          </CardTitle>
        </CardHeader>
        <CardContent className="px-4 pb-4 space-y-3">
          {totalAssignments > 0 && (
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="text-muted-foreground">Completion rate</span>
                <span className="font-medium">{completionRate}%</span>
              </div>
              <Progress value={completionRate} className="h-1.5" />
            </div>
          )}
          {loading ? (
            <div className="space-y-2">{[1,2].map(i => <Skeleton key={i} className="h-8 w-full" />)}</div>
          ) : assignments.length === 0 ? (
            <p className="text-sm text-muted-foreground">No active assignments.</p>
          ) : (
            <div className="space-y-1.5">
              {assignments.map(a => (
                <div key={a.id} className="flex items-center gap-2 text-xs py-1 border-b border-border last:border-0">
                  <span className="flex-1 truncate">{a.title}</span>
                  <Badge variant="secondary" className="text-[10px] capitalize">{a.status}</Badge>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

    </div>
  );
}
