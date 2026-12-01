import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Activity, AlertTriangle, BarChart3, ChevronDown, ShieldCheck } from 'lucide-react';
import { format, formatDistanceToNow } from '@/lib/dateFormat';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';

// Reuses the exact same queries ClientDetailSheet.tsx already runs for
// this data (get_client_checkins_for_therapist /
// get_client_risk_flags_for_therapist RPCs + a direct clinical_assessments
// select) rather than writing new ones, so a therapist writing a note in
// the Workspace's clinical tab doesn't have to leave it and reopen
// ClientDetailSheet just to see the same context. Pure read — no write
// path of any kind lives here.

interface CheckInRow {
  id: string;
  mood_int: number | null;
  stress_int: number | null;
  sleep_quality_int?: number | null;
  energy_level_int?: number | null;
  feeling_tags?: string[] | null;
  reflection_text?: string | null;
  created_at: string;
}

interface AssessmentScoreRow {
  id: string;
  assessment_type: string;
  total_score: number;
  severity: string;
  created_at: string;
}

interface RiskFlagRow {
  id: string;
  reason: string;
  resolved: boolean;
  created_at: string;
}

interface WorkspaceClinicalContextProps {
  clientUserId: string;
  clientName?: string;
}

export function WorkspaceClinicalContext({ clientUserId, clientName }: WorkspaceClinicalContextProps) {
  const { user } = useAuth();
  const { t } = useTranslation('therapist');
  const [open, setOpen] = useState(true);
  const [loading, setLoading] = useState(true);
  const [checkIns, setCheckIns] = useState<CheckInRow[]>([]);
  const [assessments, setAssessments] = useState<AssessmentScoreRow[]>([]);
  const [riskFlags, setRiskFlags] = useState<RiskFlagRow[]>([]);

  useEffect(() => {
    if (!user || !clientUserId) return;
    let cancelled = false;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- must show the loading state immediately on client switch, before the async fetch below starts
    setLoading(true);

    const fetchAll = async () => {
      const [checkInsRes, assessRes, flagsRes] = await Promise.all([
        supabase.rpc('get_client_checkins_for_therapist', {
          p_therapist_id: user.id,
          p_client_id: clientUserId,
          p_limit: 10,
        }),
        supabase
          .from('clinical_assessments')
          .select('id, assessment_type, total_score, severity, created_at')
          .eq('user_id', clientUserId)
          .order('created_at', { ascending: false })
          .limit(20),
        supabase.rpc('get_client_risk_flags_for_therapist', {
          p_therapist_id: user.id,
          p_client_id: clientUserId,
        }),
      ]);
      if (cancelled) return;
      setCheckIns((checkInsRes.data as CheckInRow[]) || []);
      setAssessments((assessRes.data as AssessmentScoreRow[]) || []);
      setRiskFlags(((flagsRes.data as RiskFlagRow[]) || []).slice(0, 10));
      setLoading(false);
    };

    fetchAll();
    return () => { cancelled = true; };
  }, [user, clientUserId]);

  // Latest score per assessment type, newest first.
  const latestByType: AssessmentScoreRow[] = (() => {
    const seen = new Set<string>();
    const out: AssessmentScoreRow[] = [];
    for (const a of assessments) {
      if (!seen.has(a.assessment_type)) {
        seen.add(a.assessment_type);
        out.push(a);
      }
    }
    return out;
  })();

  const openFlags = riskFlags.filter((f) => !f.resolved);
  const recentResolvedFlags = riskFlags.filter((f) => f.resolved).slice(0, 3);

  return (
    <Card className="border-border">
      <Collapsible open={open} onOpenChange={setOpen}>
        <CollapsibleTrigger asChild>
          <button type="button" className="w-full text-left">
            <CardHeader className="pb-3 flex flex-row items-center justify-between gap-2">
              <div>
                <CardTitle className="text-sm flex items-center gap-2">
                  <Activity className="h-4 w-4 text-primary" />
                  {t('workspace.clinicalContext.title')}
                </CardTitle>
                <p className="text-xs text-muted-foreground mt-1">
                  {t('workspace.clinicalContext.description', { name: clientName || t('clientDetail.clientFallback') })}
                </p>
              </div>
              <ChevronDown className={`h-4 w-4 text-muted-foreground shrink-0 transition-transform ${open ? 'rotate-180' : ''}`} />
            </CardHeader>
          </button>
        </CollapsibleTrigger>
        <CollapsibleContent>
          <CardContent className="pt-0 space-y-4">
            {loading ? (
              <div className="space-y-2" aria-label={t('workspace.clinicalContext.loading')}>
                {[1, 2, 3].map((i) => <Skeleton key={i} className="h-10 w-full" />)}
              </div>
            ) : (
              <div className="flex flex-col gap-5 divide-y divide-border [&>div]:pt-4 [&>div:first-child]:pt-0">
                {/* Recent check-ins */}
                <div className="space-y-2 min-w-0">
                  <h4 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground flex items-center gap-1.5">
                    <Activity className="h-3.5 w-3.5" />
                    {t('workspace.clinicalContext.recentCheckIns')}
                  </h4>
                  {checkIns.length === 0 ? (
                    <p className="text-xs text-muted-foreground">{t('workspace.clinicalContext.noCheckIns')}</p>
                  ) : (
                    <div className="space-y-2">
                      {checkIns.map((ci) => (
                        <div key={ci.id} className="text-xs">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-muted-foreground">{format(new Date(ci.created_at), 'MMM d')}</span>
                            {ci.mood_int != null ? (
                              <span className={`font-medium ${ci.mood_int <= 3 ? 'text-destructive' : 'text-foreground'}`}>
                                {t('insights.mood')} {ci.mood_int}/10
                              </span>
                            ) : null}
                          </div>
                          {(ci.stress_int != null || ci.sleep_quality_int != null || ci.energy_level_int != null) && (
                            <p className="text-[11px] text-muted-foreground">
                              {[
                                ci.stress_int != null ? t('workspace.clinicalContext.stress', 'Stress {{n}}', { n: ci.stress_int }) : null,
                                ci.sleep_quality_int != null ? t('workspace.clinicalContext.sleep', 'Sleep {{n}}/5', { n: ci.sleep_quality_int }) : null,
                                ci.energy_level_int != null ? t('workspace.clinicalContext.energy', 'Energy {{n}}/5', { n: ci.energy_level_int }) : null,
                              ].filter(Boolean).join(' · ')}
                            </p>
                          )}
                          {(ci.feeling_tags?.length ?? 0) > 0 && (
                            <p className="text-[11px] text-muted-foreground capitalize">{ci.feeling_tags!.map((x) => x.replace(/[_-]+/g, ' ')).join(', ')}</p>
                          )}
                          {ci.reflection_text?.trim() && (
                            <p className="mt-1 whitespace-pre-wrap rounded-md bg-muted/50 p-2 text-xs leading-relaxed text-foreground">{ci.reflection_text}</p>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Assessment trend */}
                <div className="space-y-2 min-w-0">
                  <h4 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground flex items-center gap-1.5">
                    <BarChart3 className="h-3.5 w-3.5" />
                    {t('workspace.clinicalContext.assessmentTrend')}
                  </h4>
                  {latestByType.length === 0 ? (
                    <p className="text-xs text-muted-foreground">{t('workspace.clinicalContext.noAssessments')}</p>
                  ) : (
                    <div className="space-y-1.5">
                      {latestByType.map((a) => (
                        <div key={a.assessment_type} className="flex items-center justify-between text-xs">
                          <span className="uppercase font-medium">{a.assessment_type.replace(/_/g, '-')}</span>
                          <Badge
                            variant={a.severity === 'severe' || a.severity === 'extremely_severe' ? 'destructive' : 'secondary'}
                            className="text-[10px]"
                          >
                            {a.total_score} · {a.severity.replace(/_/g, ' ')}
                          </Badge>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Risk flag history */}
                <div className="space-y-2 min-w-0">
                  <h4 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground flex items-center gap-1.5">
                    <AlertTriangle className="h-3.5 w-3.5" />
                    {t('workspace.clinicalContext.riskFlags')}
                  </h4>
                  {riskFlags.length === 0 ? (
                    <p className="text-xs text-muted-foreground">{t('workspace.clinicalContext.noRiskFlags')}</p>
                  ) : (
                    <div className="space-y-1.5">
                      {[...openFlags, ...recentResolvedFlags].slice(0, 5).map((f) => (
                        <div key={f.id} className="text-xs">
                          <div className="flex items-start justify-between gap-2">
                            <span className={`line-clamp-2 ${f.resolved ? 'text-muted-foreground' : 'text-destructive font-medium'}`}>
                              {f.reason}
                            </span>
                            <Badge variant={f.resolved ? 'outline' : 'destructive'} className="text-[9px] shrink-0 gap-0.5">
                              {f.resolved ? <ShieldCheck className="h-2.5 w-2.5" /> : <AlertTriangle className="h-2.5 w-2.5" />}
                              {f.resolved ? t('workspace.clinicalContext.resolvedFlag') : t('workspace.clinicalContext.openFlag')}
                            </Badge>
                          </div>
                          <span className="text-[10px] text-muted-foreground">
                            {formatDistanceToNow(new Date(f.created_at), { addSuffix: true })}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </CardContent>
        </CollapsibleContent>
      </Collapsible>
    </Card>
  );
}
