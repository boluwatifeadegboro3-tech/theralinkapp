import { useEffect, useRef, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { UserPlus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { MobileBottomNav } from '@/components/MobileBottomNav';
import { DesktopShell } from '@/components/layout/DesktopShell';
import { 
  OrgDashboard, OrgMemberList, OrgInviteManager, OrgAnalytics,
  OrgSettingsTab, OrgBillingTab, OrgDepartmentsTab 
} from '@/components/enterprise';
import { useEnterprise } from '@/hooks/useEnterprise';
import { PhotoHeader } from '@/components/layout/PhotoHeader';
import { OrgInsightsTab } from '@/components/enterprise/OrgInsightsTab';
import orgPhoto from '@/assets/auth-misty-river.webp';
import { PageLoader } from '@/components/ui/page-loader';

export default function Enterprise() {
  const { t } = useTranslation('enterprise');
  const { user, userRole, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const { toast } = useToast();
  const justCreated = (location.state as { justCreated?: boolean })?.justCreated;
  const didClearJustCreatedRef = useRef(false);
  const [tab, setTab] = useState('dashboard');
  const { 
    organization, 
    members, 
    license, 
    analytics, 
    loading, 
    isOrgAdmin,
    refreshData 
  } = useEnterprise();

  useEffect(() => {
    if (!authLoading) {
      if (!user) {
        navigate('/auth');
        return;
      }
    }
  }, [user, authLoading, navigate]);

  // Redirect if no organization (skip if just created to allow data to load)
  useEffect(() => {
    // Clear the "justCreated" navigation state once to prevent redirect loops.
    // IMPORTANT: Using the native history API here can trigger a SecurityError if it runs repeatedly.
    if (justCreated && !didClearJustCreatedRef.current) {
      didClearJustCreatedRef.current = true;
      navigate('/enterprise', { replace: true, state: {} });
      return;
    }

    if (loading) return;
    if (!organization) navigate('/enterprise/setup', { replace: true });
  }, [loading, organization, navigate, justCreated]);

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-background p-4">
        <PageLoader variant="dashboard" />
      </div>
    );
  }

  if (!organization) {
    return null; // Will redirect
  }

  const freeSeats = license ? Math.max(0, license.seat_count - license.used_seats) : 0;
  const licenceName = license ? license.license_type.charAt(0).toUpperCase() + license.license_type.slice(1) : '';
  const openInvite = () => {
    setTab('members');
    requestAnimationFrame(() => document.getElementById('org-invite')?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
  };
  const tabItems: { value: string; label: string }[] = [
    { value: 'dashboard', label: t('tabs.overview', 'Overview') },
    { value: 'members', label: t('tabs.people', 'People') },
    { value: 'departments', label: t('tabs.teams', 'Teams') },
    { value: 'analytics', label: t('tabs.insights', 'Insights') },
    { value: 'billing', label: t('tabs.billing') },
    { value: 'settings', label: t('tabs.settings') },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-background pb-28 md:pb-0">
      <DesktopShell className="flex flex-col flex-1">
      <main className="mx-auto w-full max-w-5xl flex-1 px-3 pb-8 pt-3 sm:px-4">
        <PhotoHeader
          image={orgPhoto}
          back={{ label: t('header.backToDashboard'), fallback: '/dashboard' }}
          kicker={[organization.type ? organization.type.charAt(0).toUpperCase() + organization.type.slice(1) : null, license ? t('enterprisePage.licenceShort', '{{type}} licence', { type: licenceName }) : null].filter(Boolean).join(' · ')}
          title={organization.name}
          corner={organization.logo_url ? (
            <img src={organization.logo_url} alt="" width={40} height={40} loading="lazy" decoding="async" referrerPolicy="no-referrer" className="h-10 w-10 rounded-xl bg-card object-cover" />
          ) : undefined}
        />

        {license && (
          <section aria-label={t('enterprisePage.seatsLabel', 'Seats')} className="mt-3 rounded-[22px] bg-forest p-4 text-forest-foreground sm:p-5">
            <div className="flex items-baseline justify-between gap-3">
              <p><span className="font-display text-[30px] leading-none">{license.used_seats}</span> <span className="text-[13.5px] opacity-80">{t('enterprisePage.ofSeats', 'of {{total}} seats used', { total: license.seat_count })}</span></p>
              <p className="text-[13.5px] opacity-80">{t('enterprisePage.free', '{{count}} free', { count: freeSeats })}</p>
            </div>
            <div className="mt-2.5 h-2 overflow-hidden rounded-full bg-white/20" aria-hidden="true">
              <span className="block h-full rounded-full bg-white" style={{ width: `${Math.min(100, (license.used_seats / Math.max(1, license.seat_count)) * 100)}%` }} />
            </div>
            {isOrgAdmin && (
              <Button onClick={openInvite} className="mt-4 h-11 w-full gap-2 rounded-full bg-white text-forest hover:bg-white/90">
                <UserPlus className="h-4 w-4" aria-hidden="true" /> {t('enterprisePage.invitePeople', 'Invite people')}
              </Button>
            )}
          </section>
        )}

        <Tabs value={tab} onValueChange={setTab} className="mt-4 space-y-5">
          <div className="-mx-3 overflow-x-auto px-3 scrollbar-hide sm:mx-0 sm:px-0">
            <TabsList className="inline-flex h-auto w-max gap-2 bg-transparent p-0">
              {tabItems.map((it) => (
                <TabsTrigger
                  key={it.value}
                  value={it.value}
                  className="h-10 rounded-full border border-border/70 bg-card px-4 text-sm font-semibold text-muted-foreground data-[state=active]:border-forest data-[state=active]:bg-forest data-[state=active]:text-forest-foreground data-[state=active]:shadow-none"
                >
                  {it.label}
                </TabsTrigger>
              ))}
            </TabsList>
          </div>

          <TabsContent value="dashboard">
            <OrgDashboard 
              organization={organization} 
              analytics={analytics} 
              memberCount={members.length}
              license={license}
            />
          </TabsContent>

          <TabsContent value="members" className="space-y-5">
            {isOrgAdmin && (
              <div id="org-invite" className="scroll-mt-4">
                <OrgInviteManager
                  organizationId={organization.id}
                  isAdmin={isOrgAdmin}
                  availableSeats={freeSeats}
                />
              </div>
            )}
            <OrgMemberList 
              members={members} 
              isAdmin={isOrgAdmin}
              organizationId={organization.id}
              onRefresh={refreshData}
            />
          </TabsContent>

          <TabsContent value="departments">
            <OrgDepartmentsTab 
              organizationId={organization.id}
              members={members}
              isAdmin={isOrgAdmin}
              onRefresh={refreshData}
            />
          </TabsContent>

          <TabsContent value="analytics" className="space-y-6">
            <OrgInsightsTab
              organizationId={organization.id}
              organizationName={organization.name}
              isAdmin={isOrgAdmin}
              analytics={analytics}
              memberCount={members.length}
              seatCount={license?.seat_count}
              freeSeats={freeSeats}
              onInvite={openInvite}
            />
          </TabsContent>

          <TabsContent value="billing">
            <OrgBillingTab 
              license={license} 
              isAdmin={isOrgAdmin}
              organizationId={organization.id}
            />
          </TabsContent>

          <TabsContent value="settings">
            <OrgSettingsTab
              organization={organization}
              isAdmin={isOrgAdmin}
              onUpdate={refreshData}
              members={members}
              currentUserId={user?.id}
              onManagePeople={() => setTab('members')}
            />
          </TabsContent>
        </Tabs>
      </main>
      </DesktopShell>

      <MobileBottomNav />
    </div>
  );
}
