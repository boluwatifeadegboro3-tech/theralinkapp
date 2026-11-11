import { useEffect, useRef } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  Building2, Users, BarChart3, UserPlus, Settings, 
  ArrowLeft, TrendingUp, TrendingDown, Minus, Copy, Check,
  Mail, Download, CreditCard, FolderKanban
} from 'lucide-react';
import { TheralinkLogo } from '@/components/TheralinkLogo';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { MobileBottomNav } from '@/components/MobileBottomNav';
import { DesktopShell } from '@/components/layout/DesktopShell';
import { 
  OrgDashboard, OrgMemberList, OrgInviteManager, OrgAnalytics,
  OrgWellnessDashboard, OrgSettingsTab, OrgBillingTab, OrgDepartmentsTab, OrgProgressTab 
} from '@/components/enterprise';
import { useEnterprise } from '@/hooks/useEnterprise';
import { PageLoader } from '@/components/ui/page-loader';

export default function Enterprise() {
  const { t } = useTranslation('enterprise');
  const { user, userRole, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const { toast } = useToast();
  const justCreated = (location.state as { justCreated?: boolean })?.justCreated;
  const didClearJustCreatedRef = useRef(false);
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

  return (
    <div className="min-h-screen flex flex-col bg-background pb-28 md:pb-0">
      <DesktopShell className="flex flex-col flex-1">
      {/* Header */}
      <header className="bg-background">
        <div className="container mx-auto px-3 sm:px-4 py-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 sm:gap-4 min-w-0">
            <Link to="/dashboard" className="flex items-center gap-2 shrink-0">
              <TheralinkLogo size="lg" />
              <span className="font-display text-2xl tracking-tight text-forest hidden sm:inline">Theralink</span>
            </Link>
            <Badge variant="secondary" className="bg-primary/10 text-primary text-xs sm:text-sm shrink-0">
              <span className="hidden sm:inline">{t('header.title')}</span>
              <span className="sm:hidden">{t('enterprisePage.enterpriseShort')}</span>
            </Badge>
          </div>
          <Link to="/dashboard" className="shrink-0">
            <Button variant="ghost" size="sm" className="h-8 px-2 sm:px-3">
              <ArrowLeft className="h-4 w-4" />
              <span className="hidden sm:inline ml-2">{t('header.backToDashboard')}</span>
            </Button>
          </Link>
        </div>
      </header>

      <main className="flex-1 container mx-auto px-4 py-8">
        {/* Organization Header */}
        <div className="mb-8">
          <div className="flex items-center gap-4 mb-2">
            {organization.logo_url ? (
              <img 
                src={organization.logo_url} 
                alt={organization.name} 
                width={48}
                height={48}
                loading="lazy"
                decoding="async"
                referrerPolicy="no-referrer"
                className="w-12 h-12 rounded-lg object-cover"
              />
            ) : (
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
                <Building2 className="w-6 h-6 text-primary" />
              </div>
            )}
            <div>
              <h1 className="font-display text-[40px] md:text-[52px] leading-tight tracking-tight text-forest">{organization.name}</h1>
              <p className="text-muted-foreground capitalize">{t('enterprisePage.accountType', { type: organization.type })}</p>
            </div>
          </div>
        </div>

        {/* License Status */}
        {license && (
          <Card className="mb-6 rounded-3xl border-card-border/70 shadow-none">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-success/10 flex items-center justify-center">
                    <Check className="w-5 h-5 text-success" />
                  </div>
                  <div>
                    <p className="font-medium text-foreground">
                      {t('enterprisePage.licenseType', { type: license.license_type.charAt(0).toUpperCase() + license.license_type.slice(1) })}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {t('enterprisePage.seatsUsed', { used: license.used_seats, total: license.seat_count })}
                    </p>
                  </div>
                </div>
                <div className="w-32">
                  <Progress 
                    value={(license.used_seats / license.seat_count) * 100} 
                    className="h-2.5 bg-muted [&>div]:bg-forest"
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        <Tabs defaultValue="dashboard" className="space-y-6">
          <div className="relative">
            <div className="overflow-x-auto scrollbar-hide -mx-4 px-4 pb-2">
              <TabsList className="inline-flex h-12 items-center gap-1 rounded-full bg-muted p-1 w-max">
                <TabsTrigger value="dashboard" className="whitespace-nowrap gap-2 rounded-full px-4">
                  <BarChart3 className="h-4 w-4" />
                  <span className="hidden sm:inline">{t('tabs.dashboard')}</span>
                </TabsTrigger>
                <TabsTrigger value="members" className="whitespace-nowrap gap-2 rounded-full px-4">
                  <Users className="h-4 w-4" />
                  <span className="hidden sm:inline">{t('tabs.members')}</span>
                </TabsTrigger>
                <TabsTrigger value="departments" className="whitespace-nowrap gap-2 rounded-full px-4">
                  <FolderKanban className="h-4 w-4" />
                  <span className="hidden sm:inline">{t('tabs.departments')}</span>
                </TabsTrigger>
                <TabsTrigger value="invite" className="whitespace-nowrap gap-2 rounded-full px-4">
                  <UserPlus className="h-4 w-4" />
                  <span className="hidden sm:inline">{t('tabs.invite')}</span>
                </TabsTrigger>
                <TabsTrigger value="analytics" className="whitespace-nowrap gap-2 rounded-full px-4">
                  <TrendingUp className="h-4 w-4" />
                  <span className="hidden sm:inline">{t('tabs.analytics')}</span>
                </TabsTrigger>
                <TabsTrigger value="progress" className="whitespace-nowrap gap-2 rounded-full px-4">
                  <BarChart3 className="h-4 w-4" />
                  <span className="hidden sm:inline">Progress</span>
                </TabsTrigger>
                <TabsTrigger value="billing" className="whitespace-nowrap gap-2 rounded-full px-4">
                  <CreditCard className="h-4 w-4" />
                  <span className="hidden sm:inline">{t('tabs.billing')}</span>
                </TabsTrigger>
                <TabsTrigger value="settings" className="whitespace-nowrap gap-2 rounded-full px-4">
                  <Settings className="h-4 w-4" />
                  <span className="hidden sm:inline">{t('tabs.settings')}</span>
                </TabsTrigger>
              </TabsList>
            </div>
            <div className="absolute right-0 top-0 bottom-2 w-8 bg-gradient-to-l from-background to-transparent pointer-events-none sm:hidden" />
          </div>

          <TabsContent value="dashboard">
            <OrgDashboard 
              organization={organization} 
              analytics={analytics} 
              memberCount={members.length}
              license={license}
            />
          </TabsContent>

          <TabsContent value="members">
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

          <TabsContent value="invite">
            <OrgInviteManager 
              organizationId={organization.id}
              isAdmin={isOrgAdmin}
              availableSeats={license ? license.seat_count - license.used_seats : 0}
            />
          </TabsContent>

          <TabsContent value="analytics">
            <OrgWellnessDashboard
              analytics={analytics}
              memberCount={members.length}
              organizationName={organization.name}
            />
          </TabsContent>

          <TabsContent value="progress">
            <OrgProgressTab organizationId={organization.id} isAdmin={isOrgAdmin} />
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
            />
          </TabsContent>
        </Tabs>
      </main>
      </DesktopShell>

      <MobileBottomNav />
    </div>
  );
}
