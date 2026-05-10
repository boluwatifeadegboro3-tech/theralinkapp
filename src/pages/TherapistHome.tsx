import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { format, parseISO, startOfDay, endOfDay } from 'date-fns';
import { ArrowRight, Video, ShieldCheck, AlertTriangle, MessageSquare, NotebookPen, Settings } from 'lucide-react';

import { useAuth } from '@/lib/auth';
import { supabase } from '@/integrations/supabase/client';
import { useTherapistAlertsCount } from '@/hooks/useTherapistAlertsCount';
import { Button } from '@/components/ui/button';
import { SplashScreen } from '@/components/SplashScreen';
import { usePageMeta } from '@/hooks/usePageMeta';

interface SessionRow {
  id: string;
  scheduled_for: string;
  duration_minutes: number | null;
  therapist_client_id: string;
  client_name?: string;
}

interface QuietMode {
  suppress_all_notifications?: boolean;
  session_prep_only?: boolean;
  risk_flag_override?: boolean;
  availability_windows?: unknown[];
}

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 18) return 'Good afternoon';
  return 'Good evening';
}

function quietModeLabel(q: QuietMode | null): string {
  if (!q) return 'Quiet Mode · default';
  const parts: string[] = [];
  if (q.suppress_all_notifications) parts.push('notifications off');
  if (q.session_prep_only) parts.push('session-prep only');
  if (q.risk_flag_override) parts.push('safety overrides on');
  if (parts.length === 0) return 'Quiet Mode · standard alerts';
  return `Quiet Mode · ${parts.join(' · ')}`;
}

export default function TherapistHome() {
  usePageMeta({ title: 'Home — TheraLink', description: 'Today at a glance.' });
  const { user, profile, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const { count: alertsCount } = useTherapistAlertsCount();

  const [sessions, setSessions] = useState<SessionRow[]>([]);
  const [quiet, setQuiet] = useState<QuietMode | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/auth');
    }
  }, [authLoading, user, navigate]);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    (async () => {
      const dayStart = startOfDay(new Date()).toISOString();
      const dayEnd = endOfDay(new Date()).toISOString();

      // Today's scheduled sessions for this therapist
      const { data: rawSessions } = await (supabase as any)
        .from('therapist_client_video_sessions')
        .select('id, scheduled_for, duration_minutes, therapist_client_id, therapist_clients!inner(therapist_id, client_user_id)')
        .eq('status', 'scheduled')
        .gte('scheduled_for', dayStart)
        .lte('scheduled_for', dayEnd)
        .eq('therapist_clients.therapist_id', user.id)
        .order('scheduled_for');

      const list: SessionRow[] = (rawSessions || []).map((r: any) => ({
        id: r.id,
        scheduled_for: r.scheduled_for,
        duration_minutes: r.duration_minutes,
        therapist_client_id: r.therapist_client_id,
        client_user_id: r.therapist_clients?.client_user_id,
      }));

      // Hydrate client nicknames
      const clientUserIds = Array.from(
        new Set(
          (rawSessions || [])
            .map((r: any) => r.therapist_clients?.client_user_id)
            .filter((v: any): v is string => typeof v === 'string')
        )
      ) as string[];
      let nameMap = new Map<string, string>();
      if (clientUserIds.length > 0) {
        const { data: profiles } = await supabase
          .from('profiles')
          .select('id, nickname')
          .in('id', clientUserIds);
        (profiles || []).forEach((p: any) => nameMap.set(p.id, p.nickname || 'Client'));
      }
      const hydrated = list.map((s: any) => ({
        ...s,
        client_name: nameMap.get(s.client_user_id) || 'Client',
      }));

      // Quiet Mode state
      const { data: prof } = await supabase
        .from('profiles')
        .select('therapist_quiet_mode')
        .eq('id', user.id)
        .maybeSingle();

      if (cancelled) return;
      setSessions(hydrated);
      setQuiet(((prof as any)?.therapist_quiet_mode as QuietMode) || null);
      setLoading(false);
    })();
    return () => { cancelled = true; };
  }, [user]);

  const todayLabel = useMemo(() => format(new Date(), 'EEEE, MMMM d'), []);

  if (authLoading || loading || !profile) return <SplashScreen />;

  const nickname = profile.nickname || 'there';

  return (
    <div className="min-h-screen bg-background pb-24 md:pb-12">
      <div className="md:ml-0 md:pl-12 max-w-2xl mx-auto md:mx-0 px-5 md:px-8 pt-8 space-y-6">
        {/* Greeting */}
        <header className="space-y-1">
          <p className="text-xs uppercase tracking-wider text-muted-foreground">{todayLabel}</p>
          <h1 className="font-display text-3xl md:text-4xl text-foreground">
            {greeting()}, {nickname}
          </h1>
          <p className="text-sm text-muted-foreground">Here's a calm overview. The full console is one click away.</p>
        </header>

        {/* Needs attention strip — only if any */}
        {alertsCount > 0 && (
          <button
            onClick={() => navigate('/therapist?tab=alerts')}
            className="w-full flex items-center gap-3 rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-left hover:bg-destructive/10 transition-colors"
          >
            <div className="h-9 w-9 shrink-0 rounded-full bg-destructive/15 flex items-center justify-center text-destructive">
              <AlertTriangle className="h-4 w-4" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-foreground">
                {alertsCount} client{alertsCount === 1 ? '' : 's'} need attention
              </p>
              <p className="text-xs text-muted-foreground">Active risk signals waiting in the console.</p>
            </div>
            <ArrowRight className="h-4 w-4 text-muted-foreground shrink-0" />
          </button>
        )}

        {/* Today's sessions */}
        <section className="rounded-2xl border border-border bg-card p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-foreground">Today's sessions</h2>
            <span className="text-xs text-muted-foreground">{sessions.length}</span>
          </div>

          {sessions.length === 0 ? (
            <p className="text-sm text-muted-foreground py-6 text-center">No sessions today. Enjoy the space.</p>
          ) : (
            <ul className="space-y-2">
              {sessions.map((s) => (
                <li key={s.id}>
                  <button
                    onClick={() => navigate(`/therapist?tab=clients&session=${s.id}`)}
                    className="w-full flex items-center gap-3 p-3 rounded-xl border border-border hover:border-primary/30 hover:bg-accent/40 transition-colors text-left"
                  >
                    <div className="h-9 w-9 rounded-full bg-primary/10 flex items-center justify-center text-primary shrink-0">
                      <Video className="h-4 w-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium truncate">{s.client_name}</p>
                      <p className="text-[11px] text-muted-foreground">
                        {format(parseISO(s.scheduled_for), 'h:mm a')} · {s.duration_minutes || 50} min
                      </p>
                    </div>
                    <span className="text-xs text-primary shrink-0">Open prep</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Quiet Mode pill */}
        <button
          onClick={() => navigate('/therapist?tab=settings')}
          className="w-full flex items-center gap-3 rounded-xl border border-border bg-muted/40 px-4 py-3 hover:bg-muted/70 transition-colors text-left"
        >
          <ShieldCheck className="h-4 w-4 text-primary shrink-0" />
          <span className="flex-1 text-xs text-foreground capitalize">{quietModeLabel(quiet)}</span>
          <Settings className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
        </button>

        {/* Quick actions */}
        <section className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <Button
            variant="default"
            className="h-auto py-4 flex flex-col items-center gap-1.5"
            onClick={() => navigate('/therapist')}
          >
            <span className="text-sm font-medium">Open Console</span>
            <span className="text-[11px] opacity-80">Full caseload &amp; tools</span>
          </Button>
          <Button
            variant="outline"
            className="h-auto py-4 flex flex-col items-center gap-1.5"
            onClick={() => navigate('/therapist?tab=clients')}
          >
            <NotebookPen className="h-4 w-4" />
            <span className="text-sm">Add session note</span>
          </Button>
          <Button
            variant="outline"
            className="h-auto py-4 flex flex-col items-center gap-1.5"
            onClick={() => navigate('/therapist?tab=messages')}
          >
            <MessageSquare className="h-4 w-4" />
            <span className="text-sm">Messages</span>
          </Button>
        </section>
      </div>
    </div>
  );
}
