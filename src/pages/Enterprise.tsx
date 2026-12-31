import { useEffect, useRef } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { LoadFailed } from '@/components/common/LoadFailed';
import { OrgFirstDay, OrgHome } from '@/components/enterprise/OrgHome';
import { OrgHeader } from '@/components/enterprise/OrgHeader';
import { OrgInsightsTab } from '@/components/enterprise/OrgInsightsTab';
import { OrgMore } from '@/components/enterprise/OrgMore';
import { ORG_PLACES, OrgBottomBar, OrgTopNav, useOrgPlaces, type OrgPlace } from '@/components/enterprise/OrgNav';
import { OrgPeople } from '@/components/enterprise/OrgPeople';
import { DesktopShell } from '@/components/layout/DesktopShell';
import { MobileBottomNav } from '@/components/MobileBottomNav';
import { SmartBackButton } from '@/components/navigation/SmartBackButton';
import { Button } from '@/components/ui/button';
import { PageLoader } from '@/components/ui/page-loader';
import { useEnterprise } from '@/hooks/useEnterprise';
import { useSay } from '@/i18n/plain';
import { useAuth } from '@/lib/auth';
import { useBackOverride } from '@/lib/backOverride';

/** Links and bookmarks to the earlier tabs still open the right place. */
const EARLIER: Record<string, OrgPlace> = { members: 'people', departments: 'people', analytics: 'insights', billing: 'more', settings: 'more' };

export default function Enterprise() {
  const { t } = useTranslation('enterprise');
  const say = useSay();
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [params, setParams] = useSearchParams();
  const justCreated = (location.state as { justCreated?: boolean })?.justCreated;
  const didClearJustCreatedRef = useRef(false);
  const { organization, members, license, loading, failed, isOrgAdmin, refreshData } = useEnterprise();
  const places = useOrgPlaces();

  const asked = params.get('tab') ?? '';
  const place: OrgPlace = ORG_PLACES.find((p) => p === asked) ?? EARLIER[asked] ?? 'home';
  const go = (p: OrgPlace, extra: Record<string, string> = {}) => {
    setParams(p === 'home' ? {} : { tab: p, ...extra }, { replace: true });
    window.scrollTo({ top: 0 });
  };
  useBackOverride(isOrgAdmin && place !== 'home' ? () => go('home') : undefined);

  useEffect(() => {
    if (!authLoading && !user) navigate('/auth');
  }, [user, authLoading, navigate]);

  // Someone without an organisation goes to set one up (skipped just after creating it, while it loads).
  useEffect(() => {
    // Clear the "justCreated" navigation state once to prevent redirect loops.
    if (justCreated && !didClearJustCreatedRef.current) {
      didClearJustCreatedRef.current = true;
      navigate('/enterprise', { replace: true, state: {} });
      return;
    }
    if (!loading && !failed && !organization) navigate('/enterprise/setup', { replace: true });
  }, [loading, failed, organization, navigate, justCreated]);

  if (authLoading || loading) {
    return <div className="min-h-screen bg-background p-4"><PageLoader variant="dashboard" /></div>;
  }
  if (!organization && !failed) return null; // Will redirect

  const joined = say('{{joined}} of {{total}} people have joined', { joined: license?.used_seats ?? 0, total: license?.seat_count ?? 0 });
  const freeSeats = license ? Math.max(0, license.seat_count - license.used_seats) : 0;
  const nobodyYet = members.length <= 1;
  const navLabel = say('Your organisation');
  const homeProps = organization && {
    organization,
    onPeople: (tab?: 'teams') => go('people', tab ? { view: tab } : {}),
    onMore: () => go('more', { edit: 'support' }),
  };

  return (
    <div className="flex min-h-screen flex-col bg-background pb-28 md:pb-0">
      <DesktopShell className="flex flex-1 flex-col">
        <main className="flex-1 px-4 pb-16 pt-3">
          <div>
            <div className="mx-auto w-full max-w-2xl">
              {isOrgAdmin && <OrgTopNav active={place} onSelect={(p) => go(p)} label={navLabel} />}
              {failed || !organization || !homeProps ? (
                <LoadFailed onRetry={() => void refreshData()} className="mt-10" />
              ) : !isOrgAdmin ? (
                <>
                  <OrgHeader title={organization.name || say('Your organisation')} logo={organization.logo_url} />
                  <p className="mt-8 text-[17px] leading-relaxed text-foreground">{say('Theralink is free for you through your organisation. Your organisation never sees what you write or answer.')}</p>
                  <Button className="mt-6 h-12 w-full rounded-full bg-forest text-[16px] text-forest-foreground hover:bg-forest/90" onClick={() => navigate('/get-help')}>{say('See the support they offer')}</Button>
                  <Button variant="ghost" className="mt-2 h-12 w-full rounded-full text-[15px]" onClick={() => navigate('/settings/privacy')}>{t('orgSettingsTab.privacy')}</Button>
                </>
              ) : place === 'home' ? (
                <>
                  <OrgHeader title={nobodyYet ? say('Welcome to Theralink') : organization.name} subtitle={nobodyYet ? organization.name : license ? joined : undefined} logo={organization.logo_url} />
                  <div className="mt-10">
                    {nobodyYet ? <OrgFirstDay {...homeProps} /> : <OrgHome {...homeProps} freeSeats={freeSeats} />}
                  </div>
                </>
              ) : (
                <>
                  <SmartBackButton label="" size="icon" ariaLabel={t('tabs.overview')} className="-ml-2 mb-2" />
                  <div className="mb-8 flex items-baseline justify-between gap-4">
                    <h1 className="font-display text-[36px] leading-tight text-foreground">{places.find((p) => p.key === place)?.label}</h1>
                    {place === 'people' && license && <span className="text-[15px] text-muted-foreground">{license.used_seats} / {license.seat_count}</span>}
                  </div>
                  {place === 'people' && (
                    <OrgPeople
                      organizationId={organization.id}
                      members={members}
                      freeSeats={freeSeats}
                      view={params.get('view') === 'teams' || asked === 'departments' ? 'teams' : 'everyone'}
                      onView={(v) => setParams(v === 'teams' ? { tab: 'people', view: 'teams' } : { tab: 'people' }, { replace: true })}
                      onRefresh={refreshData}
                    />
                  )}
                  {place === 'insights' && <OrgInsightsTab organizationId={organization.id} organizationName={organization.name} onInvite={() => go('people')} />}
                  {place === 'more' && <OrgMore organization={organization} license={license} members={members} startWith={params.get('edit') === 'support' ? 'support' : undefined} onRefresh={refreshData} />}
                </>
              )}
            </div>
          </div>
        </main>
      </DesktopShell>
      {isOrgAdmin ? <OrgBottomBar active={place} onSelect={(p) => go(p)} label={navLabel} /> : <MobileBottomNav />}
    </div>
  );
}
