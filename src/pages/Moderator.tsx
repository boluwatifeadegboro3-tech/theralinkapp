import { SplashScreen } from '@/components/SplashScreen';
import { openExternal } from '@/lib/safeUrl';
import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { useBackOverride } from '@/lib/backOverride';
import { useSay } from '@/i18n/plain';
import { formatDistanceToNow } from '@/lib/dateFormat';
import { BrandLoader } from '@/components/BrandLoader';
import { LoadFailed } from '@/components/common/LoadFailed';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { AdminList, AdminRow, adminLabel } from '@/components/admin/AdminList';
import { ConsoleHeader, ConsoleTitle } from '@/components/admin/ConsoleHeader';
import type { CircleWithMembers, ModerationLog, ProfileWithStrikes, RiskFlag } from '@/components/moderator/types';

type Part = 'flags' | 'circles' | 'warnings' | 'notes';

const ago = (iso: string) => formatDistanceToNow(new Date(iso), { addSuffix: true });

export default function Moderator() {
  const { t } = useTranslation('moderator');
  const [riskFlags, setRiskFlags] = useState<RiskFlag[]>([]);
  const [failed, setFailed] = useState<Partial<Record<Part, boolean>>>({});
  const [loaded, setLoaded] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [logs, setLogs] = useState<ModerationLog[]>([]);
  const [circles, setCircles] = useState<CircleWithMembers[]>([]);
  const [usersWithStrikes, setUsersWithStrikes] = useState<ProfileWithStrikes[]>([]);
  const [resolveNotes, setResolveNotes] = useState('');
  const [addingStrikeUserId, setAddingStrikeUserId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [joiningCircleId, setJoiningCircleId] = useState<string | null>(null);
  const [leavingCircleId, setLeavingCircleId] = useState<string | null>(null);

  const { user, userRole, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const say = useSay();
  const [params, setParams] = useSearchParams();
  const view = params.get('view');
  const openId = params.get('id');
  const open = (next: string, id?: string) => setParams(id ? { view: next, id } : { view: next });
  const goHome = () => { setResolveNotes(''); setParams({}, { replace: true }); };
  useBackOverride(view ? goHome : null);

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/auth');
      return;
    }
    if (!authLoading && userRole !== 'moderator' && userRole !== 'admin') {
      navigate('/dashboard');
      return;
    }
  }, [user, userRole, authLoading, navigate]);

  const fetchData = async () => {
    setRefreshing(true);
    // Four independent queries — run them together instead of one after
    // another.
    const [
      { data: flagData, error: flagError },
      { data: logData, error: logError },
      { data: circleData, error: circleError },
      { data: strikeData, error: strikeError },
    ] = await Promise.all([
      // Only people in circles this moderator runs, without the matched words
      // and without therapists' private concerns; the function enforces it.
      (supabase.rpc as any)('get_moderator_risk_flags') as Promise<{ data: RiskFlag[] | null; error: unknown }>,
      supabase
        .from('moderation_logs')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(20),
      supabase.from('circles_public').select('id, title, topic, circle_label'),
      supabase.rpc('get_users_with_strikes'),
    ]);

    let circlesFailed = !!circleError;
    if (flagData) setRiskFlags(flagData);

    if (logData) setLogs(logData);

    if (circleData) {
      const [{ data: memberData, error: memberError }, { data: myObservations, error: observingError }] = await Promise.all([
        supabase
          .from('circle_members')
          .select('circle_id, status')
          .in('status', ['active', 'observer']),
        supabase
          .from('circle_members')
          .select('circle_id')
          .eq('user_id', user!.id)
          .eq('status', 'observer'),
      ]);

      circlesFailed = !!(memberError || observingError);
      const counts: Record<string, number> = {};
      memberData?.forEach((m) => {
        if (m.status === 'active') {
          counts[m.circle_id] = (counts[m.circle_id] || 0) + 1;
        }
      });

      const observerMap: Record<string, boolean> = {};
      myObservations?.forEach((o) => {
        observerMap[o.circle_id] = true;
      });

      setCircles(
        circleData.map((c) => ({
          ...c,
          member_count: counts[c.id!] || 0,
          is_observing: observerMap[c.id!] || false,
        }))
      );
    }

    if (strikeData) setUsersWithStrikes(strikeData);
    setFailed({ flags: !!flagError, notes: !!logError, circles: circlesFailed, warnings: !!strikeError });
    setLoaded(true);
    setRefreshing(false);
  };

  useEffect(() => {
    if (user && (userRole === 'moderator' || userRole === 'admin')) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- async fetch-on-mount; setState runs after the awaited call resolves, not synchronously in the effect
      fetchData();
    }
  }, [user, userRole]);

  const handleResolveFlag = async (flagId: string) => {
    setLoading(true);
    try {
      const { error } = await supabase.rpc('moderator_resolve_risk_flag', {
        p_flag_id: flagId,
        p_notes: resolveNotes.trim() || null,
      });
      if (error) throw error;

      setRiskFlags(prev => prev.filter(f => f.id !== flagId));
      goHome();
      toast({ title: t('moderatorPage.flagResolved'), description: t('moderatorPage.flagResolvedDescription') });
    } catch (error: any) {
      toast({ title: t('moderatorPage.genericError'), description: error.message || t('moderatorPage.failedToResolveFlag'), variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  const handleAddStrike = async (userId: string) => {
    setLoading(true);
    try {
      const { data: newCount, error } = await supabase.rpc('moderator_add_strike', {
        p_user_id: userId,
      });
      if (error) throw error;

      setAddingStrikeUserId(null);
      await fetchData();
      toast({ title: say('Warning given'), description: say('So far: {{number}}', { number: newCount }) });
    } catch (error: any) {
      toast({ title: t('moderatorPage.genericError'), description: error.message || t('moderatorPage.failedToAddStrike'), variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  const handleJoinAsObserver = async (circleId: string) => {
    setJoiningCircleId(circleId);
    try {
      const { data: existing } = await supabase
        .from('circle_members')
        .select('id, status')
        .eq('circle_id', circleId)
        .eq('user_id', user!.id)
        .maybeSingle();

      if (existing) {
        if (existing.status === 'observer') {
          toast({ title: t('moderatorPage.alreadyObserving'), description: t('moderatorPage.alreadyObservingDescription') });
          setJoiningCircleId(null);
          return;
        }
        const { error } = await supabase.from('circle_members').update({ status: 'observer' as any }).eq('id', existing.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from('circle_members').insert({
          circle_id: circleId,
          user_id: user!.id,
          status: 'observer' as any,
        });
        if (error) throw error;
      }

      await fetchData();
      toast({ title: t('moderatorPage.joinedAsObserver'), description: t('moderatorPage.joinedAsObserverDescription') });
    } catch (error: any) {
      toast({ title: t('moderatorPage.genericError'), description: error.message || t('moderatorPage.failedToJoinObserver'), variant: 'destructive' });
    } finally {
      setJoiningCircleId(null);
    }
  };

  const handleLeaveAsObserver = async (circleId: string) => {
    setLeavingCircleId(circleId);
    try {
      const { error } = await supabase
        .from('circle_members')
        .delete()
        .eq('circle_id', circleId)
        .eq('user_id', user!.id)
        .eq('status', 'observer');

      if (error) throw error;
      await fetchData();
      toast({ title: t('moderatorPage.leftCircle'), description: t('moderatorPage.leftCircleDescription') });
    } catch (error: any) {
      toast({ title: t('moderatorPage.genericError'), description: error.message || t('moderatorPage.failedToLeaveCircle'), variant: 'destructive' });
    } finally {
      setLeavingCircleId(null);
    }
  };

  const getMeetingLink = async (circleId: string) => {
    const { data } = await supabase.rpc('get_circle_meeting_link', { _circle_id: circleId });
    if (!openExternal(data as string | null)) {
      toast({ title: t('moderatorPage.noMeetingLink'), description: t('moderatorPage.noMeetingLinkDescription'), variant: 'destructive' });
    }
  };

  if (authLoading || !user || (userRole !== 'moderator' && userRole !== 'admin')) return <SplashScreen />;

  const retry = () => void fetchData();
  // A person with a therapist is looked after there; only the rest wait here.
  const mine = riskFlags.filter((f) => !f.has_therapist);
  const theirs = riskFlags.filter((f) => f.has_therapist);
  const nameOf = (p: ProfileWithStrikes) => p.nickname || t('strikeUserCard.defaultUser');
  const flag = view === 'flag' ? mine.find((f) => f.id === openId) : undefined;
  const circle = view === 'circle' ? circles.find((c) => c.id === openId) : undefined;
  const warned = usersWithStrikes.find((p) => p.id === addingStrikeUserId);

  const home = (
    <div className="space-y-9">
      <ConsoleTitle title={say('Your circles')} sub={failed.flags ? undefined : mine.length ? say('Waiting for you: {{number}}', { number: mine.length }) : say('Nothing needs you right now.')} />
      {(failed.flags || mine.length > 0) && (
        <section aria-labelledby="mod-needs">
          <h2 id="mod-needs" className={adminLabel}>{say('Needs you')}</h2>
          {failed.flags ? <LoadFailed onRetry={retry} /> : (
            <AdminList>
              {mine.map((f) => <AdminRow key={f.id} title={f.reason} sub={ago(f.created_at)} onClick={() => open('flag', f.id)} />)}
            </AdminList>
          )}
        </section>
      )}
      <section aria-labelledby="mod-circles">
        <h2 id="mod-circles" className={adminLabel}>{t('moderatorPage.circles')}</h2>
        {failed.circles ? <LoadFailed onRetry={retry} />
          : circles.length === 0 ? <p className="px-1 text-[16px] text-foreground">{t('moderatorCirclesTab.noCircles')}</p>
          : (
            <AdminList>
              {circles.map((c) => (
                <AdminRow key={c.id} title={c.title} sub={[c.topic, say('People: {{number}}', { number: c.member_count }), c.is_observing ? t('observableCircleCard.observing') : ''].filter(Boolean).join(' · ')} onClick={() => open('circle', c.id)} />
              ))}
            </AdminList>
          )}
      </section>
      <section aria-labelledby="mod-kind">
        <h2 id="mod-kind" className={adminLabel}>{say('Keeping circles kind')}</h2>
        <AdminList>
          <AdminRow title={say('Warnings given')} sub={failed.warnings ? undefined : usersWithStrikes.slice(0, 3).map(nameOf).join(', ')} onClick={() => open('warnings')} />
          <AdminRow title={say('Notes')} sub={!failed.notes && logs[0] ? ago(logs[0].created_at) : undefined} onClick={() => open('notes')} />
          {theirs.length > 0 && <AdminRow title={say('With their therapist')} sub={say('Safety flags: {{number}}', { number: theirs.length })} onClick={() => open('therapist')} />}
        </AdminList>
      </section>
    </div>
  );

  const flagPage = flag && (
    <div>
      <ConsoleTitle title={flag.reason} sub={ago(flag.created_at)} />
      <label htmlFor="flag-notes" className={`${adminLabel} block`}>{t('flags.resolveDialogDescription')}</label>
      <Textarea id="flag-notes" rows={4} className="rounded-[22px] text-[16px]" placeholder={t('flags.notesPlaceholder')} value={resolveNotes} onChange={(e) => setResolveNotes(e.target.value)} />
      <Button className="mt-5 h-12 w-full rounded-full bg-forest text-forest-foreground hover:bg-forest/90" disabled={loading} onClick={() => void handleResolveFlag(flag.id)}>
        {loading ? t('flags.resolving') : t('flags.markResolved')}
      </Button>
    </div>
  );

  const circlePage = circle && (
    <div>
      <ConsoleTitle title={circle.title} sub={[circle.topic, say('People: {{number}}', { number: circle.member_count })].filter(Boolean).join(' · ')} />
      {circle.is_observing ? (
        <div className="space-y-3">
          <Button className="h-12 w-full rounded-full bg-forest text-forest-foreground hover:bg-forest/90" onClick={() => void getMeetingLink(circle.id)}>{t('observableCircleCard.joinMeeting')}</Button>
          <Button variant="outline" className="h-12 w-full rounded-full" disabled={leavingCircleId === circle.id} onClick={() => void handleLeaveAsObserver(circle.id)}>
            {leavingCircleId === circle.id ? t('observableCircleCard.leaving') : t('observableCircleCard.leave')}
          </Button>
        </div>
      ) : (
        <Button className="h-12 w-full rounded-full bg-forest text-forest-foreground hover:bg-forest/90" disabled={joiningCircleId === circle.id} onClick={() => void handleJoinAsObserver(circle.id)}>
          {joiningCircleId === circle.id ? t('observableCircleCard.joining') : t('observableCircleCard.observe')}
        </Button>
      )}
    </div>
  );

  const warningsPage = (
    <div>
      <ConsoleTitle title={say('Warnings given')} />
      {failed.warnings ? <LoadFailed onRetry={retry} />
        : usersWithStrikes.length === 0 ? <p className="text-[16px] text-foreground">{say('No warnings yet.')}</p>
        : (
          <AdminList>
            {usersWithStrikes.map((p) => <AdminRow key={p.id} title={nameOf(p)} sub={say('So far: {{number}}', { number: p.strikes_count })} onClick={() => setAddingStrikeUserId(p.id)} />)}
          </AdminList>
        )}
    </div>
  );

  const notesPage = (
    <div>
      <ConsoleTitle title={say('Notes')} />
      {failed.notes ? <LoadFailed onRetry={retry} />
        : logs.length === 0 ? <p className="text-[16px] text-foreground">{t('moderationLogsTab.noLogs')}</p>
        : (
          <AdminList>
            {logs.map((l) => <AdminRow key={l.id} title={l.notes || l.incident_type.replace(/_/g, ' ')} sub={ago(l.created_at)} />)}
          </AdminList>
        )}
    </div>
  );

  const therapistPage = (
    <div>
      <ConsoleTitle title={say('With their therapist')} sub={say('Their therapist looks after these.')} />
      {failed.flags ? <LoadFailed onRetry={retry} /> : (
        <AdminList>{theirs.map((f) => <AdminRow key={f.id} title={f.reason} sub={ago(f.created_at)} />)}</AdminList>
      )}
    </div>
  );

  const page = flagPage || circlePage
    || (view === 'warnings' ? warningsPage : view === 'notes' ? notesPage : view === 'therapist' ? therapistPage : home);

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <ConsoleHeader loading={refreshing} onRefresh={retry} />
      <main className="w-full flex-1 px-5 pb-16 pt-4">
        <div>
          <div className="mx-auto max-w-2xl">
            {loaded ? page : <div className="flex justify-center py-16 text-sage"><BrandLoader size="md" /></div>}
          </div>
        </div>
      </main>

      <Dialog open={!!warned} onOpenChange={(isOpen) => { if (!isOpen) setAddingStrikeUserId(null); }}>
        <DialogContent className="max-w-sm">
          {warned && (
            <>
              <DialogHeader>
                <DialogTitle>{say('Give {{name}} another warning?', { name: nameOf(warned) })}</DialogTitle>
                <DialogDescription>{say('So far: {{number}}', { number: warned.strikes_count })}</DialogDescription>
              </DialogHeader>
              <DialogFooter>
                <Button variant="outline" onClick={() => setAddingStrikeUserId(null)}>{t('strikeUserCard.cancel')}</Button>
                <Button variant="destructive" disabled={loading} onClick={() => void handleAddStrike(warned.id)}>{loading ? t('strikeUserCard.adding') : say('Give the warning')}</Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
