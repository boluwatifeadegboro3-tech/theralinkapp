import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { 
  Building2, Users, BarChart3, UserPlus, Settings, 
  ArrowLeft, TrendingUp, TrendingDown, Minus, Copy, Check,
  Mail, Download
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
import { OrgDashboard, OrgMemberList, OrgInviteManager, OrgAnalytics } from '@/components/enterprise';
import { useEnterprise } from '@/hooks/useEnterprise';
import { PageLoader } from '@/components/ui/page-loader';

export default function Enterprise() {
  const { user, userRole, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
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

  // Redirect if no organization
  useEffect(() => {
    if (!loading && !organization) {
      navigate('/enterprise/setup');
    }
  }, [loading, organization, navigate]);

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
    <div className="min-h-screen flex flex-col bg-background pb-20 md:pb-0">
      {/* Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-40">
        <div className="container mx-auto px-3 sm:px-4 py-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 sm:gap-4 min-w-0">
            <Link to="/dashboard" className="flex items-center gap-2 shrink-0">
              <TheralinkLogo size="lg" />
              <span className="text-xl font-bold text-foreground hidden sm:inline">THERALINK</span>
            </Link>
            <Badge variant="secondary" className="bg-primary/10 text-primary text-xs sm:text-sm shrink-0">
              <span className="hidden sm:inline">Enterprise Portal</span>
              <span className="sm:hidden">Enterprise</span>
            </Badge>
          </div>
          <Link to="/dashboard" className="shrink-0">
            <Button variant="ghost" size="sm" className="h-8 px-2 sm:px-3">
              <ArrowLeft className="h-4 w-4" />
              <span className="hidden sm:inline ml-2">Dashboard</span>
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
                className="w-12 h-12 rounded-lg object-cover"
              />
            ) : (
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
                <Building2 className="w-6 h-6 text-primary" />
              </div>
            )}
            <div>
              <h1 className="text-2xl font-bold text-foreground">{organization.name}</h1>
              <p className="text-muted-foreground capitalize">{organization.type} Account</p>
            </div>
          </div>
        </div>

        {/* License Status */}
        {license && (
          <Card className="mb-6">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-success/10 flex items-center justify-center">
                    <Check className="w-5 h-5 text-success" />
                  </div>
                  <div>
                    <p className="font-medium text-foreground">
                      {license.license_type.charAt(0).toUpperCase() + license.license_type.slice(1)} License
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {license.used_seats} / {license.seat_count} seats used
                    </p>
                  </div>
                </div>
                <div className="w-32">
                  <Progress 
                    value={(license.used_seats / license.seat_count) * 100} 
                    className="h-2"
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        <Tabs defaultValue="dashboard" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4 lg:w-auto lg:inline-grid">
            <TabsTrigger value="dashboard" className="gap-2">
              <BarChart3 className="h-4 w-4" />
              <span className="hidden sm:inline">Dashboard</span>
            </TabsTrigger>
            <TabsTrigger value="members" className="gap-2">
              <Users className="h-4 w-4" />
              <span className="hidden sm:inline">Members</span>
            </TabsTrigger>
            <TabsTrigger value="invite" className="gap-2">
              <UserPlus className="h-4 w-4" />
              <span className="hidden sm:inline">Invite</span>
            </TabsTrigger>
            <TabsTrigger value="analytics" className="gap-2">
              <TrendingUp className="h-4 w-4" />
              <span className="hidden sm:inline">Analytics</span>
            </TabsTrigger>
          </TabsList>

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

          <TabsContent value="invite">
            <OrgInviteManager 
              organizationId={organization.id}
              isAdmin={isOrgAdmin}
              availableSeats={license ? license.seat_count - license.used_seats : 0}
            />
          </TabsContent>

          <TabsContent value="analytics">
            <OrgAnalytics analytics={analytics} memberCount={members.length} />
          </TabsContent>
        </Tabs>
      </main>

      <MobileBottomNav />
    </div>
  );
}
