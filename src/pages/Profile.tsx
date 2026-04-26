import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, Save, Shield, Users, Stethoscope, Heart, Building2, LogOut, BookOpen, ChevronDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { TheralinkLogo } from '@/components/TheralinkLogo';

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
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { usePageMeta } from '@/hooks/usePageMeta';
import { PAGE_META } from '@/config/pageMeta';

import { FeedbackCard } from '@/components/FeedbackButton';
import { cn } from '@/lib/utils';

interface UserPreferences {
  theme: string;
  checkin_reminder_enabled: boolean;
  email_circle_reminders: boolean;
  email_weekly_summary: boolean;
  email_progress_milestones: boolean;
  daily_quote_enabled: boolean;
  default_capacity_level: string;
  morning_stabilization_enabled: boolean;
  midday_reset_enabled: boolean;
  night_intercept_enabled: boolean;
}

const defaultPreferences: UserPreferences = {
  theme: 'system',
  checkin_reminder_enabled: true,
  email_circle_reminders: true,
  email_weekly_summary: true,
  email_progress_milestones: true,
  daily_quote_enabled: true,
  default_capacity_level: 'moderate',
  morning_stabilization_enabled: true,
  midday_reset_enabled: false,
  night_intercept_enabled: true,
};

// Reusable collapsible section wrapper
function CollapsibleSection({
  title,
  icon,
  children,
  defaultOpen = false,
}: {
  title: string;
  icon: React.ReactNode;
  children: React.ReactNode;
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <Collapsible open={open} onOpenChange={setOpen}>
      <Card>
        <CollapsibleTrigger asChild>
          <button className="w-full text-left">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg flex items-center gap-2">
                  {icon}
                  {title}
                </CardTitle>
                <ChevronDown
                  className={cn(
                    'h-4 w-4 text-muted-foreground transition-transform duration-200',
                    open && 'rotate-180'
                  )}
                />
              </div>
            </CardHeader>
          </button>
        </CollapsibleTrigger>
        <CollapsibleContent>
          <CardContent className="pt-0 pb-4">
            {children}
          </CardContent>
        </CollapsibleContent>
      </Card>
    </Collapsible>
  );
}

export default function Profile() {
  usePageMeta(PAGE_META.profile);
  const { t } = useTranslation(['settings', 'common']);
  const [nickname, setNickname] = useState('');
  const [country, setCountry] = useState('');
  const [timezone, setTimezone] = useState('');
  const [ageRange, setAgeRange] = useState<string>('');
  const [therapyType, setTherapyType] = useState<string>('');
  const [currentGoals, setCurrentGoals] = useState<string[]>([]);
  const [preferences, setPreferences] = useState<UserPreferences>(defaultPreferences);
  const [loading, setLoading] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);

  const { user, profile, userRole, refreshProfile, loading: authLoading, signOut } = useAuth();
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
      setAgeRange(((profile as any).age_range as string) || '');
      setTherapyType(((profile as any).support_preference as string) || '');
    }
  }, [profile]);

  useEffect(() => {
    const fetchPreferences = async () => {
      if (!user) return;

      const { data } = await supabase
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
          daily_quote_enabled: data.daily_quote_enabled ?? true,
          default_capacity_level: data.default_capacity_level || 'moderate',
          morning_stabilization_enabled: (data as any).morning_stabilization_enabled ?? true,
          midday_reset_enabled: (data as any).midday_reset_enabled ?? false,
          night_intercept_enabled: (data as any).night_intercept_enabled ?? true,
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

    const sanitizedNickname = nickname.trim().slice(0, 50) || null;
    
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
      const { error: profileError } = await supabase
        .from('profiles')
        .update({
          nickname: sanitizedNickname,
          country,
          timezone,
          age_range: ageRange || null,
          support_preference: therapyType || null,
        } as any)
        .eq('id', user.id);

      if (profileError) throw profileError;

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
        <div className="animate-pulse text-muted-foreground">{t('common:actions.loading')}</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-background pb-28 md:pb-0">
      <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-40">
        <div className="container mx-auto px-3 sm:px-4 py-3 flex items-center justify-between gap-2">
          <Link to="/dashboard" className="flex items-center gap-2 shrink-0">
            <TheralinkLogo size="lg" />
            <span className="text-base font-bold text-foreground hidden sm:inline">THERALINK</span>
          </Link>
          <div className="flex items-center gap-2">
            <Link to="/dashboard" className="shrink-0">
              <Button variant="ghost" size="sm" className="h-8 px-2 sm:px-3">
                <ArrowLeft className="h-4 w-4" />
                <span className="hidden sm:inline ml-2">{t('common:nav.dashboard')}</span>
              </Button>
            </Link>
            <Button 
              variant="ghost" 
              size="sm" 
              className="h-8 px-2 sm:px-3 text-destructive hover:text-destructive hover:bg-destructive/10"
              onClick={async () => {
                await signOut();
                navigate('/auth');
              }}
            >
              <LogOut className="h-4 w-4" />
              <span className="hidden sm:inline ml-2">{t('common:nav.logout')}</span>
            </Button>
          </div>
        </div>
      </header>

      <main className="flex-1 container mx-auto px-4 py-8">
        <div className="max-w-lg mx-auto space-y-6">
          <div>
            <h1 className="font-display font-light text-3xl md:text-4xl text-foreground leading-tight tracking-tight mb-1">{t('settings:title')}</h1>
            <p className="font-sans text-muted-foreground">{t('settings:profile.description', 'Manage your account and preferences.')}</p>
          </div>


          <div className="space-y-4">
            {/* Focus Areas — always visible, inline editing */}
            <GoalSettings 
              userId={user.id}
              currentGoals={currentGoals}
              onGoalsUpdate={(goals) => {
                setCurrentGoals(goals);
                refreshProfile();
              }}
            />

            {/* Profile — always visible */}
            <ProfileSection
              profile={{ email: profile.email, nickname: profile.nickname, created_at: profile.created_at }}
              nickname={nickname}
              onNicknameChange={(value) => { setNickname(value); setHasChanges(true); }}
              userId={user.id}
            />

            {/* Location & Timezone — collapsible */}
            <CollapsibleSection
              title={t('settings:location.title', 'Location & Timezone')}
              icon={<span className="h-5 w-5 text-primary">🌍</span>}
            >
              <LocationSection
                country={country}
                timezone={timezone}
                onCountryChange={(value) => { setCountry(value); setHasChanges(true); }}
                onTimezoneChange={(value) => { setTimezone(value); setHasChanges(true); }}
              />
            </CollapsibleSection>

            {/* Demographics (optional, anonymized) */}
            <CollapsibleSection
              title="Demographics (optional)"
              icon={<Shield className="h-5 w-5 text-primary" />}
            >
              <div className="space-y-4">
                <p className="text-xs text-muted-foreground">
                  Used only for anonymized insights. Never shown with your name or linked to your identity outside your account.
                </p>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Age range</label>
                  <select
                    value={ageRange}
                    onChange={(e) => { setAgeRange(e.target.value); setHasChanges(true); }}
                    className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm"
                  >
                    <option value="">Prefer not to say</option>
                    <option value="under_18">Under 18</option>
                    <option value="18_24">18–24</option>
                    <option value="25_34">25–34</option>
                    <option value="35_44">35–44</option>
                    <option value="45_54">45–54</option>
                    <option value="55_plus">55+</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Therapy type</label>
                  <select
                    value={therapyType}
                    onChange={(e) => { setTherapyType(e.target.value); setHasChanges(true); }}
                    className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm"
                  >
                    <option value="">Prefer not to say</option>
                    <option value="self_guided">Self-guided</option>
                    <option value="with_therapist">Working with a therapist</option>
                    <option value="both">Both</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Region</label>
                  <select
                    value={country}
                    onChange={(e) => { setCountry(e.target.value); setHasChanges(true); }}
                    className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm"
                  >
                    <option value="">Prefer not to say</option>
                    <option value="UK_IE">United Kingdom &amp; Ireland</option>
                    <option value="US_CA">United States &amp; Canada</option>
                    <option value="EU">Europe (other)</option>
                    <option value="AF">Africa</option>
                    <option value="ME">Middle East</option>
                    <option value="AS">Asia</option>
                    <option value="OC">Oceania</option>
                    <option value="LATAM">Latin America</option>
                  </select>
                </div>
              </div>
            </CollapsibleSection>

            <CollapsibleSection
              title={t('settings:notifications.title', 'Notifications')}
              icon={<span className="h-5 w-5 text-primary">🔔</span>}
            >
              <NotificationSettings
                preferences={preferences}
                onPreferenceChange={(key, value) => handlePreferenceChange(key, value)}
              />
            </CollapsibleSection>

            {/* Theme & Voice — collapsible */}
            <CollapsibleSection
              title={t('settings:appearance.title', 'Theme & Voice')}
              icon={<span className="h-5 w-5 text-primary">🎨</span>}
            >
              <AppearanceSettings
                theme={preferences.theme}
                onThemeChange={(value) => handlePreferenceChange('theme', value)}
              />
            </CollapsibleSection>

            {/* Language — collapsible */}
            <CollapsibleSection
              title={t('settings:language.title', 'Language')}
              icon={<span className="h-5 w-5 text-primary">🌐</span>}
            >
              <LanguageSettings />
            </CollapsibleSection>

            {/* Privacy & Data — collapsible */}
            <CollapsibleSection
              title={t('settings:privacy.title', 'Privacy & Data')}
              icon={<Shield className="h-5 w-5 text-primary" />}
            >
              <PrivacySettings userId={user.id} userEmail={profile.email} />
            </CollapsibleSection>

            {/* Security — always visible */}
            <SecuritySettings />
          </div>

          {/* More Features — collapsible */}
          <Collapsible>
            <Card>
              <CollapsibleTrigger asChild>
                <button className="w-full text-left">
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-lg flex items-center gap-2">
                        <Heart className="h-5 w-5 text-primary" />
                        {t('settings:moreFeatures.title', 'More Features')}
                      </CardTitle>
                      <ChevronDown className="h-4 w-4 text-muted-foreground transition-transform duration-200 [[data-state=open]_&]:rotate-180" />
                    </div>
                    <CardDescription>
                      {t('settings:moreFeatures.description', 'Explore additional support options')}
                    </CardDescription>
                  </CardHeader>
                </button>
              </CollapsibleTrigger>
              <CollapsibleContent>
                <CardContent className="pt-0 pb-4 space-y-3">
                  <Link to="/therapists" className="block">
                    <Button variant="outline" className="w-full justify-start">
                      <Stethoscope className="h-4 w-4 mr-2" />
                      {t('common:nav.findTherapist')}
                    </Button>
                  </Link>
                  <Link to="/reflections" className="block">
                    <Button variant="outline" className="w-full justify-start">
                      <BookOpen className="h-4 w-4 mr-2" />
                      My Reflections
                    </Button>
                  </Link>
                  <Link to="/enterprise" className="block">
                    <Button variant="outline" className="w-full justify-start">
                      <Building2 className="h-4 w-4 mr-2" />
                      {t('settings:moreFeatures.enterprisePortal', 'Enterprise Portal')}
                    </Button>
                  </Link>
                </CardContent>
              </CollapsibleContent>
            </Card>
          </Collapsible>

          {/* Console Access — collapsible, role-gated */}
          {(userRole === 'therapist' || userRole === 'moderator' || userRole === 'admin') && (
            <Collapsible>
              <Card className="border-primary/20 bg-primary/5">
                <CollapsibleTrigger asChild>
                  <button className="w-full text-left">
                    <CardHeader className="pb-3">
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-lg flex items-center gap-2">
                          <Shield className="h-5 w-5 text-primary" />
                          {t('settings:consoleAccess.title', 'Console Access')}
                        </CardTitle>
                        <ChevronDown className="h-4 w-4 text-muted-foreground transition-transform duration-200 [[data-state=open]_&]:rotate-180" />
                      </div>
                      <CardDescription>
                        {t('settings:consoleAccess.description', 'You have professional access on this platform.')}
                      </CardDescription>
                    </CardHeader>
                  </button>
                </CollapsibleTrigger>
                <CollapsibleContent>
                  <CardContent className="pt-0 pb-4 space-y-3">
                    {(userRole === 'therapist' || userRole === 'admin') && (
                      <Link to="/therapist" className="block">
                        <Button variant="outline" className="w-full justify-start">
                          <Stethoscope className="h-4 w-4 mr-2" />
                          {t('common:nav.therapistPortal')}
                        </Button>
                      </Link>
                    )}
                    {(userRole === 'moderator' || userRole === 'admin') && (
                      <Link to="/moderator" className="block">
                        <Button variant="outline" className="w-full justify-start">
                          <Users className="h-4 w-4 mr-2" />
                          {t('settings:consoleAccess.moderatorConsole', 'Moderator Console')}
                        </Button>
                      </Link>
                    )}
                    {userRole === 'admin' && (
                      <Link to="/admin" className="block">
                        <Button variant="outline" className="w-full justify-start">
                          <Shield className="h-4 w-4 mr-2" />
                          {t('settings:consoleAccess.adminConsole', 'Admin Console')}
                        </Button>
                      </Link>
                    )}
                  </CardContent>
                </CollapsibleContent>
              </Card>
            </Collapsible>
          )}

          {/* Feedback Section */}
          <FeedbackCard />

          {/* Account Actions - Sign Out */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg flex items-center gap-2">
                <LogOut className="h-5 w-5 text-destructive" />
                {t('settings:account.title', 'Account')}
              </CardTitle>
              <CardDescription>
                {t('settings:account.description', 'Sign out of your account')}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button 
                variant="outline" 
                className="w-full justify-start text-destructive hover:text-destructive hover:bg-destructive/10"
                onClick={async () => {
                  await signOut();
                  navigate('/auth');
                }}
              >
                <LogOut className="h-4 w-4 mr-2" />
                {t('common:nav.logout')}
              </Button>
            </CardContent>
          </Card>

          {/* Save Button */}
          <Button 
            variant="hero" 
            className="w-full" 
            onClick={handleSave}
            disabled={loading || !hasChanges}
          >
            <Save className="h-4 w-4" />
            {loading ? t('settings:saving') : t('settings:save')}
          </Button>

          {/* Achievements Section */}
          <AchievementsList showAll={true} />

          {/* Danger Zone */}
          <DangerZone userId={user.id} />
        </div>
      </main>

      <MobileBottomNav />
    </div>
  );
}
