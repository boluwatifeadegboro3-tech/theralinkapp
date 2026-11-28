import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ClipboardList, UserRound, ChevronRight } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { assignmentRoute, externalAssignmentUrl, opensExternally, type AssignmentDestination } from '@/lib/assignmentRoutes';
import { NextSessionPill } from '@/components/client';
import { Skeleton } from '@/components/ui/skeleton';

type Homework = AssignmentDestination & { id: string; status: string; due_date: string | null };

/** Between-sessions card: real open homework from the person's therapist and
 * their next session. With nothing assigned it says so plainly. */
export function FromTherapistCard({ therapistUserId }: { therapistUserId?: string } = {}) {
  const { t } = useTranslation('dashboard');
  const { user } = useAuth();
  const [items, setItems] = useState<Homework[] | null>(null);

  useEffect(() => {
    if (!user) return;
    let alive = true;
    let query = supabase
      .from('therapist_assignments')
      .select('id, title, instructions, assignment_type, assignment_id, suggestion_type, suggestion_target, resource_url, status, due_date')
      .eq('client_id', user.id)
      .neq('status', 'completed')
      .order('created_at', { ascending: false })
      .limit(2);
    if (therapistUserId) query = query.eq('therapist_id', therapistUserId);
    query.then(({ data }) => { if (alive) setItems((data as Homework[]) ?? []); });
    return () => { alive = false; };
  }, [user, therapistUserId]);

  return (
    <section data-tour="between-sessions" className="h-full rounded-3xl border border-border/70 bg-card p-5 md:p-6">
      <div className="flex items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 text-[17px] font-semibold text-foreground">
          <UserRound className="h-5 w-5 text-forest" aria-hidden="true" /> {t('premiumHome.fromTherapist', { defaultValue: 'From your therapist' })}
        </h2>
        <Link to="/my-therapist?tab=exercises" className="text-[13px] font-medium text-forest hover:underline underline-offset-4">
          {t('premiumHome.viewAll', { defaultValue: 'View all' })}
        </Link>
      </div>
      <div className="mt-4 space-y-2">
        {items === null ? (
          <Skeleton className="h-16 w-full rounded-2xl" />
        ) : items.length === 0 ? (
          <div className="rounded-2xl bg-muted/50 p-4">
            <p className="text-[14px] text-muted-foreground">{t('premiumHome.noHomework', { defaultValue: 'No homework right now. When your therapist shares something, it will appear here.' })}</p>
            <Link to="/therapists" className="mt-2 inline-block text-[13px] font-medium text-forest hover:underline underline-offset-4">
              {t('premiumHome.findTherapist', { defaultValue: 'Find a therapist' })}
            </Link>
          </div>
        ) : (
          items.map((a) => {
            const external = opensExternally(a) ? externalAssignmentUrl(a) : null;
            const cls = "flex items-center gap-3 rounded-2xl bg-muted/50 p-4 transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest";
            const inner = (<>
              <ClipboardList className="h-5 w-5 shrink-0 text-forest" aria-hidden="true" />
              <span className="min-w-0 flex-1">
                <span className="block text-[11px] font-medium uppercase tracking-[0.14em] text-muted-foreground">{t('premiumHome.homework', { defaultValue: 'Homework' })}</span>
                <span className="block truncate text-[15px] font-medium text-foreground">{a.title}</span>
                {a.instructions && <span className="block truncate text-[13px] text-muted-foreground">{a.instructions}</span>}
              </span>
              <ChevronRight className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
            </>);
            return external
              ? <a key={a.id} href={external} target="_blank" rel="noopener noreferrer" className={cls}>{inner}</a>
              : <Link key={a.id} to={assignmentRoute(a)} className={cls}>{inner}</Link>;
          })
        )}
        <NextSessionPill className="w-full" />
      </div>
    </section>
  );
}
