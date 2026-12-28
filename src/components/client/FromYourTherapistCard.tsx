import { TherapistPhotoImg } from '@/components/common/TherapistPhoto';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarClock, ChevronRight, ExternalLink, MessageCircle, NotebookPen } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { format } from '@/lib/dateFormat';
import { assignmentRoute, externalAssignmentUrl, opensExternally, type AssignmentDestination } from '@/lib/assignmentRoutes';
import { useSay, withParts } from '@/i18n/plain';

interface Homework extends AssignmentDestination {
  id: string;
  due_date: string | null;
}

interface CardData {
  name: string;
  avatar: string | null;
  nextSession: string | null;
  homework: Homework[];
}

/**
 * The top of Home for anyone connected to a therapist: who they are, when
 * the next session is, and the work they set, so the app feels like an
 * extension of their practice rather than a separate wellbeing app.
 * Renders nothing without an active connection.
 */
export function FromYourTherapistCard() {
  const say = useSay();
  const { user } = useAuth();
  const [data, setData] = useState<CardData | null>(null);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    (async () => {
      try {
        const { data: conn } = await supabase
          .from('therapist_clients')
          .select('id, therapist_user_id')
          .eq('client_user_id', user.id)
          .eq('status', 'active')
          .order('connected_at', { ascending: true })
          .limit(1)
          .maybeSingle();
        if (!conn || cancelled) return;
        const [display, session, homework] = await Promise.all([
          (supabase.rpc as any)('get_connected_therapist_display', { p_therapist_user_id: conn.therapist_user_id }).maybeSingle(),
          (supabase as any)
            .from('therapist_client_video_sessions')
            .select('scheduled_for')
            .eq('therapist_client_id', conn.id)
            .eq('status', 'scheduled')
            .gte('scheduled_for', new Date().toISOString())
            .order('scheduled_for', { ascending: true })
            .limit(1),
          supabase
            .from('therapist_assignments')
            .select('id, title, assignment_type, assignment_id, suggestion_type, suggestion_target, instructions, resource_url, due_date')
            .eq('client_id', user.id)
            .eq('therapist_id', conn.therapist_user_id)
            .is('suggestion_type', null)
            .in('status', ['pending', 'in_progress'])
            .order('due_date', { ascending: true, nullsFirst: false })
            .limit(3),
        ]);
        if (cancelled) return;
        setData({
          name: display?.data?.display_name || say('Your therapist'),
          avatar: display?.data?.avatar_url || null,
          nextSession: session?.data?.[0]?.scheduled_for ?? null,
          homework: (homework?.data ?? []) as Homework[],
        });
      } catch {
        // Home still works without this card.
      }
    })();
    return () => { cancelled = true; };
  }, [user]);

  if (!data) return null;
  const initial = (data.name.trim()[0] || 'T').toUpperCase();

  return (
    <section aria-labelledby="from-therapist-heading" className="rounded-3xl border border-card-border bg-card p-5 shadow-soft">
      <div className="flex items-center gap-3">
        <TherapistPhotoImg
          src={data.avatar}
          alt=""
          className="h-12 w-12 shrink-0 rounded-full object-cover"
          fallback={<span aria-hidden="true" className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-primary/10 font-display text-lg text-primary">{initial}</span>}
        />
        <div className="min-w-0 flex-1">
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{say('From your therapist')}</p>
          <h2 id="from-therapist-heading" className="truncate font-display text-xl text-foreground">{data.name}</h2>
        </div>
        <Link to="/my-therapist?tab=messages" aria-label={say('Message {{name}}', { name: data.name })} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-card-border text-primary hover:bg-muted">
          <MessageCircle className="h-5 w-5" aria-hidden="true" />
        </Link>
      </div>

      <ul className="mt-4 divide-y divide-card-border border-t border-card-border">
        <li className="flex items-center gap-3 py-3">
          <CalendarClock className="h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
          <span className="min-w-0 flex-1 text-sm text-foreground">
            {data.nextSession
              ? <>{withParts(say('Next session <strong>{{when}}</strong>', { when: format(new Date(data.nextSession), 'EEE d MMM, h:mm a') }), { strong: (words) => <strong className="font-semibold">{words}</strong> })}</>
              : say('No session booked yet')}
          </span>
          {!data.nextSession && <Link to="/my-therapist" className="shrink-0 text-sm font-semibold text-primary hover:underline">{say('Book')}</Link>}
        </li>
        {data.homework.map((item) => {
          const external = opensExternally(item) ? externalAssignmentUrl(item) : null;
          const label = (
            <>
              <NotebookPen className="h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium text-foreground">{item.title}</span>
                <span className="block text-xs text-muted-foreground">{item.due_date ? say('Due {{date}}', { date: format(new Date(item.due_date), 'EEE d MMM') }) : say('Set by your therapist')}</span>
              </span>
              {external ? <ExternalLink className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" /> : <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />}
            </>
          );
          return (
            <li key={item.id}>
              {external ? (
                <a href={external} target="_blank" rel="noopener noreferrer" className="flex min-h-14 items-center gap-3 py-2 hover:bg-muted/40">{label}<span className="sr-only">{say('(opens in a new tab)')}</span></a>
              ) : (
                <Link to={assignmentRoute(item)} className="flex min-h-14 items-center gap-3 py-2 hover:bg-muted/40">{label}</Link>
              )}
            </li>
          );
        })}
      </ul>
      {data.homework.length === 0 && <p className="text-sm text-muted-foreground">{say('Nothing set for this week. Anything you write or practise can be shared with them.')}</p>}
      <Link to="/my-therapist" className="mt-3 inline-flex min-h-9 items-center gap-1 text-sm font-semibold text-primary hover:underline">
        {say('Everything from {{name}}', { name: data.name })}<ChevronRight className="h-4 w-4" aria-hidden="true" />
      </Link>
    </section>
  );
}
