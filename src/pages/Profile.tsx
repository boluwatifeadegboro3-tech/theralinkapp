import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Save, Shield, Users, Crown, Stethoscope, Heart, Building2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { TheralinkLogo } from '@/components/TheralinkLogo';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

import {
  ProfileSection,
  LocationSection,
  NotificationSettings,
  AppearanceSettings,
  CircleMemberships,
  PrivacySettings,
  SecuritySettings,
  DangerZone,
  GoalSettings
} from '@/components/settings';
import { LanguageSettings } from '@/components/settings/LanguageSettings';
import { AchievementsList } from '@/components/achievements/AchievementsList';
import { MobileBottomNav } from '@/components/MobileBottomNav';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { usePageMeta } from '@/hooks/usePageMeta';
import { PAGE_META } from '@/config/pageMeta';
import { ProgressReportGenerator } from '@/components/reports/ProgressReportGenerator';
import { SubscriptionCard } from '@/components/subscription/SubscriptionCard';
import { ReferralCard } from '@/components/referral/ReferralCard';

interface UserPreferences {
  theme: string;
  checkin_reminder_enabled: boolean;
  email_circle_reminders: boolean;
  email_weekly_summary: boolean;
  email_progress_milestones: boolean;
  default_capacity_level: string;
}

const defaultPreferences: UserPreferences = {
  theme: 'system',
  checkin_reminder_enabled: true,
  email_circle_reminders: true,
  email_weekly_summary: true,
  email_progress_milestones: true,
  default_capacity_level: 'moderate',
};

export default function Profile() {
  usePageMeta(PAGE_META.profile);
  const [nickname, setNickname] = useState('');
  const [country, setCountry] = useState('');
  const [timezone, setTimezone] = useState('');
  const [currentGoals, setCurrentGoals] = useState<string[]>([]);
  const [preferences, setPreferences] = useState<UserPreferences>(defaultPreferences);
  const [loading, setLoading] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);

  const { user, profile, userRole, refreshProfile, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/auth');
    }
  }, [user, authLoading, navigate]);

  useEffect(() => {
    if (profile) {
      setNickname(profile.nickname || '');
      setCountry(profile.country || '');
      setTimezone(profile.timezone || Intl.DateTimeFormat().resolvedOptions().timeZone);
      setCurrentGoals(profile.onboarding_goals || []);
    }
  }, [profile]);

  // Fetch user preferences
  useEffect(() => {
    const fetchPreferences = async () => {
      if (!user) return;

      const { data, error } = await supabase
        .from('user_preferences')
        .select('*')
        .eq('user_id', user.id)
        .single();

      if (data) {
        setPreferences({
          theme: data.theme || 'system',
          checkin_reminder_enabled: data.checkin_reminder_enabled ?? true,
          email_circle_reminders: data.email_circle_reminders ?? true,
          email_weekly_summary: data.email_weekly_summary ?? true,
          email_progress_milestones: data.email_progress_milestones ?? true,
          default_capacity_level: data.default_capacity_level || 'moderate',
        });
      }
    };

    fetchPreferences();
  }, [user]);

  const handlePreferenceChange = (key: keyof UserPreferences, value: boolean | string) => {
    setPreferences(prev => ({ ...prev, [key]: value }));
    setHasChanges(true);
  };

  const handleSave = async () => {
    if (!user) return;

    // Validate and sanitize nickname (limit to 50 characters, alphanumeric and spaces)
    const sanitizedNickname = nickname.trim().slice(0, 50) || null;
    
    // Validate nickname contains only safe characters (letters, numbers, spaces, hyphens, underscores)
    if (sanitizedNickname && !/^[\p{L}\p{N}\s\-_]+$/u.test(sanitizedNickname)) {
      toast({
        title: 'Invalid nickname',
        description: 'Nickname can only contain letters, numbers, spaces, hyphens, and underscores.',
        variant: 'destructive',
      });
      return;
    }

    setLoading(true);
    try {
      // Update profile
      const { error: profileError } = await supabase
        .from('profiles')
        .update({
          nickname: sanitizedNickname,
          country,
          timezone
        })
        .eq('id', user.id);

      if (profileError) throw profileError;

      // Upsert preferences
      const { error: prefError } = await supabase
        .from('user_preferences')
        .upsert({
          user_id: user.id,
          theme: preferences.theme,
          checkin_reminder_enabled: preferences.checkin_reminder_enabled,
          email_circle_reminders: preferences.email_circle_reminders,
          email_weekly_summary: preferences.email_weekly_summary,
          email_progress_milestones: preferences.email_progress_milestones,
          default_capacity_level: preferences.default_capacity_level,
        }, { onConflict: 'user_id' });

      if (prefError) throw prefError;

      await refreshProfile();
      setHasChanges(false);
      
      toast({
        title: 'Settings saved',
        description: 'Your changes have been saved.',
      });
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Something went wrong.',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  if (authLoading || !profile || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-pulse text-muted-foreground">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-background pb-28 md:pb-0">
      <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-40">
        <div className="container mx-auto px-3 sm:px-4 py-3 flex items-center justify-between gap-2">
          <Link to="/dashboard" className="flex items-center gap-2 shrink-0">
            <TheralinkLogo size="lg" />
            <span className="text-xl font-bold text-foreground hidden sm:inline">THERALINK</span>
          </Link>
          <Link to="/dashboard" className="shrink-0">
            <Button variant="ghost" size="sm" className="h-8 px-2 sm:px-3">
              <ArrowLeft className="h-4 w-4" />
              <span className="hidden sm:inline ml-2">Dashboard</span>
            </Button>
          </Link>
        </div>
      </header>

      <main className="flex-1 container mx-auto px-4 py-8">
        <div className="max-w-lg mx-auto space-y-6">
          <div>
            <h1 className="text-2xl font-bold text-foreground mb-1">Settings</h1>
            <p className="text-muted-foreground">Manage your account and preferences.</p>
          </div>

          {/* Subscription Section */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg flex items-center gap-2">
                <Crown className="h-5 w-5 text-primary" />
                Subscription
              </CardTitle>
              <CardDescription>
                Manage your Theralink subscription
              </CardDescription>
            </CardHeader>
            <CardContent>
              <SubscriptionCard />
            </CardContent>
          </Card>

          {/* Referral Section */}
          <ReferralCard />

          <Accordion type="multiple" defaultValue={['goals', 'profile', 'location']} className="space-y-4">
            {/* Goals Section - First */}
            <AccordionItem value="goals" className="border-none">
              <AccordionTrigger className="hover:no-underline p-0 [&>svg]:hidden">
                <div className="w-full">
                  <GoalSettings 
                    userId={user.id}
                    currentGoals={currentGoals}
                    onGoalsUpdate={(goals) => {
                      setCurrentGoals(goals);
                      refreshProfile();
                    }}
                  />
                </div>
              </AccordionTrigger>
            </AccordionItem>

            <AccordionItem value="profile" className="border-none">
              <AccordionTrigger className="hover:no-underline p-0 [&>svg]:hidden">
                <div className="w-full">
                  <ProfileSection
                    profile={{ email: profile.email, nickname: profile.nickname, created_at: profile.created_at }}
                    nickname={nickname}
                    onNicknameChange={(value) => { setNickname(value); setHasChanges(true); }}
                    userId={user.id}
                  />
                </div>
              </AccordionTrigger>
            </AccordionItem>

            <AccordionItem value="location" className="border-none">
              <AccordionTrigger className="hover:no-underline p-0 [&>svg]:hidden">
                <div className="w-full">
                  <LocationSection
                    country={country}
                    timezone={timezone}
                    onCountryChange={(value) => { setCountry(value); setHasChanges(true); }}
                    onTimezoneChange={(value) => { setTimezone(value); setHasChanges(true); }}
                  />
                </div>
              </AccordionTrigger>
            </AccordionItem>

            <AccordionItem value="notifications" className="border-none">
              <AccordionTrigger className="hover:no-underline p-0 [&>svg]:hidden">
                <div className="w-full">
                  <NotificationSettings
                    preferences={preferences}
                    onPreferenceChange={(key, value) => handlePreferenceChange(key, value)}
                  />
                </div>
              </AccordionTrigger>
            </AccordionItem>

            <AccordionItem value="appearance" className="border-none">
              <AccordionTrigger className="hover:no-underline p-0 [&>svg]:hidden">
                <div className="w-full">
                  <AppearanceSettings
                    theme={preferences.theme}
                    onThemeChange={(value) => handlePreferenceChange('theme', value)}
                  />
                </div>
              </AccordionTrigger>
            </AccordionItem>

            <AccordionItem value="language" className="border-none">
              <AccordionTrigger className="hover:no-underline p-0 [&>svg]:hidden">
                <div className="w-full">
                  <LanguageSettings />
                </div>
              </AccordionTrigger>
            </AccordionItem>

            <AccordionItem value="circles" className="border-none">
              <AccordionTrigger className="hover:no-underline p-0 [&>svg]:hidden">
                <div className="w-full">
                  <CircleMemberships userId={user.id} />
                </div>
              </AccordionTrigger>
            </AccordionItem>

            <AccordionItem value="privacy" className="border-none">
              <AccordionTrigger className="hover:no-underline p-0 [&>svg]:hidden">
                <div className="w-full">
                  <PrivacySettings userId={user.id} userEmail={profile.email} />
                </div>
              </AccordionTrigger>
            </AccordionItem>

            <AccordionItem value="security" className="border-none">
              <AccordionTrigger className="hover:no-underline p-0 [&>svg]:hidden">
                <div className="w-full">
                  <SecuritySettings />
                </div>
              </AccordionTrigger>
            </AccordionItem>
          </Accordion>

          {/* More Features Section */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg flex items-center gap-2">
                <Heart className="h-5 w-5 text-primary" />
                More Features
              </CardTitle>
              <CardDescription>
                Explore additional support options
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <Link to="/therapists" className="block">
                <Button variant="outline" className="w-full justify-start">
                  <Stethoscope className="h-4 w-4 mr-2" />
                  Find a Therapist
                </Button>
              </Link>
              {(userRole === 'admin' || profile?.organization_id) && (
                <Link to="/enterprise" className="block">
                  <Button variant="outline" className="w-full justify-start">
                    <Building2 className="h-4 w-4 mr-2" />
                    Enterprise Portal
                  </Button>
                </Link>
              )}
            </CardContent>
          </Card>

          {/* Console Access - For therapists, moderators, and admins */}
          {(userRole === 'therapist' || userRole === 'moderator' || userRole === 'admin') && (
            <Card className="border-primary/20 bg-primary/5">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg flex items-center gap-2">
                  <Shield className="h-5 w-5 text-primary" />
                  Console Access
                </CardTitle>
                <CardDescription>
                  You have professional access on this platform.
                </CardDescription>
              </CardHeader>
            <CardContent className="space-y-3">
                {userRole === 'admin' && profile?.organization_id && (
                  <Link to="/enterprise" className="block">
                    <Button variant="outline" className="w-full justify-start">
                      <Building2 className="h-4 w-4 mr-2" />
                      Enterprise Portal
                    </Button>
                  </Link>
                )}
                {(userRole === 'therapist' || userRole === 'admin') && (
                  <Link to="/therapist" className="block">
                    <Button variant="outline" className="w-full justify-start">
                      <Stethoscope className="h-4 w-4 mr-2" />
                      Therapist Portal
                    </Button>
                  </Link>
                )}
                {(userRole === 'moderator' || userRole === 'admin') && (
                  <Link to="/moderator" className="block">
                    <Button variant="outline" className="w-full justify-start">
                      <Users className="h-4 w-4 mr-2" />
                      Moderator Console
                    </Button>
                  </Link>
                )}
                {userRole === 'admin' && (
                  <Link to="/admin" className="block">
                    <Button variant="outline" className="w-full justify-start">
                      <Shield className="h-4 w-4 mr-2" />
                      Admin Console
                    </Button>
                  </Link>
                )}
              </CardContent>
            </Card>
          )}

          {/* Progress Report Generator */}
          <ProgressReportGenerator userName={nickname || 'User'} />

          {/* Save Button */}
          <Button 
            variant="hero" 
            className="w-full" 
            onClick={handleSave}
            disabled={loading || !hasChanges}
          >
            <Save className="h-4 w-4" />
            {loading ? 'Saving...' : 'Save Changes'}
          </Button>

          {/* Achievements Section */}
          <AchievementsList showAll={true} />

          {/* Danger Zone - Outside accordion */}
          <DangerZone userId={user.id} />
        </div>
      </main>

      <MobileBottomNav />
    </div>
  );
}
