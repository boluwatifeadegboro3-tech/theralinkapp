import { InviteMyTherapistCard } from '@/components/invite/InviteMyTherapistCard';
import { PersonalisedSuggestionsSetting } from '@/components/settings/PersonalisedSuggestionsSetting';
import { useState, useEffect, useMemo } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useTheme } from 'next-themes';
import { ArrowLeft, Save, Shield, Users, Stethoscope, Heart, Building2, LogOut, ChevronDown, Compass, Bug, MessageSquarePlus, LifeBuoy, MapPin, Bell, MessageCircle, Palette, Globe } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { TheralinkLogo } from '@/components/TheralinkLogo';

import { useAuth } from '@/lib/auth';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { useSmartBack } from '@/hooks/useSmartBack';

import {
  ProfileSection,
  LocationSection,
  NotificationSettings,
  AppearanceSettings,
  PrivacySettings,
  SecuritySettings,
  DangerZone,
  ToneSettings,
  AiConsentSettings,
  ClientDataExportCard
} from '@/components/settings';
import { LanguageSettings } from '@/components/settings/LanguageSettings';
import { NudgeTimeCard } from '@/components/settings/NudgeTimeCard';
import { ConnectTherapistCard } from '@/components/settings/ConnectTherapistCard';
import { JoinOrganisationSection } from '@/components/settings/JoinOrganisationSection';

import { AchievementsList } from '@/components/achievements/AchievementsList';
import { ProfileOverview } from '@/components/profile/ProfileOverview';
import { MobileBottomNav } from '@/components/MobileBottomNav';
import { DesktopShell } from '@/components/layout/DesktopShell';
import { Card, CardContent, CardDescription, CardHeader } from '@/components/ui/card';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { usePageMeta } from '@/hooks/usePageMeta';
import { PAGE_META } from '@/config/pageMeta';
import { FOUNDER_EMAIL } from '@/config/founder';

import { FeedbackCard } from '@/components/FeedbackButton';
import { BugReportCard } from '@/components/settings/BugReportCard';
import { ClientHelpSupportCard } from '@/components/settings/ClientHelpSupportCard';
import { cn } from '@/lib/utils';
import { useTextSize, type TextSize } from '@/hooks/useTextSize';

// Cross-device theme sync (below) must run once per app session, not on
// every Profile mount — see the guard where it's checked for why.
let themeSyncedFromServerThisSession = false;

interface UserPreferences {
  theme: string;
  text_size: TextSize;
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
  theme: 'light',
  text_size: 'medium',
  checkin_reminder_enabled: false,
  email_circle_reminders: true,
  email_weekly_summary: true,
  email_progress_milestones: true,
  daily_quote_enabled: false,
  default_capacity_level: 'moderate',
  morning_stabilization_enabled: false,
  midday_reset_enabled: false,
  night_intercept_enabled: false,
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
          <Button variant="ghost" className="h-auto w-full block whitespace-normal p-0 text-left">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <h2 className="font-display font-light leading-tight tracking-tight text-foreground text-lg flex items-center gap-2">
                  {icon}
                  {title}
                </h2>
                <ChevronDown
                  className={cn(
                    'h-4 w-4 text-muted-foreground transition-transform duration-200',
                    open && 'rotate-180'
                  )}
                />
              </div>
            </CardHeader>
          </Button>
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
  const [preferences, setPreferences] = useState<UserPreferences>(defaultPreferences);
  const [loading, setLoading] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);

  const { user, profile, userRole, refreshProfile, loading: authLoading, signOut } = useAuth();
  const navigate = useNavigate();
  const { goBack } = useSmartBack('/dashboard');
  const location = useLocation();
  const { toast } = useToast();
  const { theme, setTheme } = useTheme();
  const { textSize, setTextSize } = useTextSize();
  const isSettingsPage = location.pathname === '/settings';

  // What the Focus Areas screen actually saves: chosen experiences plus any
  // typed in by hand. The old count read onboarding goals and always said 1.
  const focusAreaCount = useMemo(() => {
    const groups = (profile as any)?.life_experiences;
    let n = 0;
    if (Array.isArray(groups)) {
      for (const g of groups) {
        if (typeof g === 'string') n += 1;
        else if (Array.isArray(g?.items)) n += g.items.length;
      }
    }
    const custom = (profile as any)?.custom_focus_areas;
    if (Array.isArray(custom)) n += custom.filter(Boolean).length;
    return n;
  }, [profile]);

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/auth');
    }
  }, [user, authLoading, navigate]);

  // Scroll to hash target (e.g. /settings#tone). Sections render after the
  // profile loads, so retry briefly until the anchor actually exists.
  useEffect(() => {
    if (!location.hash) return;
    const id = location.hash.replace('#', '');
    let attempts = 0;
    let timer: number | undefined;
    const tryScroll = () => {
      const el = document.getElementById(id);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
      }
      if (attempts++ < 40) timer = window.setTimeout(tryScroll, 100);
    };
    tryScroll();
    return () => { if (timer) window.clearTimeout(timer); };
  }, [location.hash]);

  useEffect(() => {
    if (profile) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- initializes editable form fields once the async-fetched profile arrives; not available at first render to use as a lazy initializer
      setNickname(profile.nickname || '');
      setCountry(profile.country || '');
      setTimezone(profile.timezone || Intl.DateTimeFormat().resolvedOptions().timeZone);
    }
  }, [profile]);

  // Autosave nickname (debounced) so users don't need a Save button.
  useEffect(() => {
    if (!user || !profile) return;
    if ((profile.nickname || '') === nickname) return;
    const sanitized = nickname.trim().slice(0, 50) || null;
    if (sanitized && !/^[\p{L}\p{N}\s\-_]+$/u.test(sanitized)) return;
    const timeoutId = setTimeout(async () => {
      const { error } = await supabase
        .from('profiles')
        .update({ nickname: sanitized } as any)
        .eq('id', user.id);
      if (error) {
        toast({ title: t('settings:profilePage.couldNotSaveNickname'), description: error.message, variant: 'destructive' });
      } else {
        refreshProfile();
      }
    }, 600);
    return () => clearTimeout(timeoutId);
  }, [nickname, user, profile, toast, refreshProfile, t]);

  // Autosave country/timezone — like nickname, there is no Save button on
  // this page for client settings; these previously only ever wrote via the
  // now-unused handleSave, so edits here looked applied but were never
  // persisted, including the timezone used to route crisis resources.
  useEffect(() => {
    if (!user || !profile) return;
    const profileCountry = profile.country || '';
    const profileTimezone = profile.timezone || Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (profileCountry === country && profileTimezone === timezone) return;
    const timeoutId = setTimeout(async () => {
      const { error } = await supabase
        .from('profiles')
        .update({ country, timezone })
        .eq('id', user.id);
      if (error) {
        toast({ title: t('settings:profilePage.couldNotSaveLocation'), description: error.message, variant: 'destructive' });
      } else {
        refreshProfile();
      }
    }, 600);
    return () => clearTimeout(timeoutId);
  }, [country, timezone, user, profile, toast, refreshProfile, t]);

  useEffect(() => {
    const fetchPreferences = async () => {
      if (!user) return;

      const { data } = await supabase
        .from('user_preferences')
        .select('*')
        .eq('user_id', user.id)
        .single();

      if (data) {
        const nextTheme = data.theme === 'dark' ? 'dark' : 'light';
        const rawTextSize = (data as Record<string, unknown>).text_size;
        const nextTextSize: TextSize = rawTextSize === 'small' || rawTextSize === 'large' ? rawTextSize : 'medium';
        setPreferences({
          theme: nextTheme,
          text_size: nextTextSize,
          checkin_reminder_enabled: data.checkin_reminder_enabled ?? false,
          email_circle_reminders: data.email_circle_reminders ?? true,
          email_weekly_summary: data.email_weekly_summary ?? true,
          email_progress_milestones: data.email_progress_milestones ?? true,
          daily_quote_enabled: data.daily_quote_enabled ?? false,
          default_capacity_level: data.default_capacity_level || 'moderate',
          morning_stabilization_enabled: (data as any).morning_stabilization_enabled ?? false,
          midday_reset_enabled: (data as any).midday_reset_enabled ?? false,
          night_intercept_enabled: (data as any).night_intercept_enabled ?? false,
        });
        // Sync DB-stored theme into next-themes once per session (not on
        // every Profile visit — next-themes already persists the live theme
        // to localStorage for this device, so this is purely for a fresh
        // device/browser that has no local value yet). Previously this ran
        // on every mount, so simply tapping the Profile tab again could
        // silently flip the live theme back to whatever was last saved in
        // the database, even if the person had toggled it since. Only sync
        // an explicit choice — a never-set preference (data.theme null)
        // must not push 'system' over the app's light default (App.tsx's
        // ThemeProvider). Only an explicit Dark choice may switch the app to
        // dark; 'system' or unset must never follow the device into dark mode.
        if (!themeSyncedFromServerThisSession) {
          themeSyncedFromServerThisSession = true;
          let hasLocal = false;
          try { hasLocal = !!localStorage.getItem('theme'); } catch { /* ignore */ }
          // A choice already made on this device wins; the saved value only
          // fills in a brand-new device, so the theme never flips back by itself.
          if (!hasLocal && nextTheme !== theme) setTheme(nextTheme);
        }
        // Same idea for text size: sync the server-stored value into the
        // localStorage-backed hook so it persists across devices, without
        // overriding a choice already applied from this device's cache.
        if (rawTextSize && rawTextSize !== textSize) setTextSize(nextTextSize);
      }
    };

    fetchPreferences();
  }, [user]);

  const handlePreferenceChange = (key: keyof UserPreferences, value: boolean | string) => {
    setPreferences(prev => ({ ...prev, [key]: value }));
    setHasChanges(true);
    // Autosave: no explicit Save button in client settings anymore.
    if (!user) return;
    const patch: Record<string, any> = { user_id: user.id, [key]: value };
    supabase
      .from('user_preferences')
      .upsert(patch as any, { onConflict: 'user_id' })
      .then(({ error }) => {
        if (error) {
          toast({ title: t('settings:profilePage.couldNotSave'), description: error.message, variant: 'destructive' });
        }
      });
  };

  const handleSave = async () => {
    if (!user) return;

    const sanitizedNickname = nickname.trim().slice(0, 50) || null;
    
    if (sanitizedNickname && !/^[\p{L}\p{N}\s\-_]+$/u.test(sanitizedNickname)) {
      toast({
        title: t('settings:profilePage.invalidNickname'),
        description: t('settings:profilePage.invalidNicknameDescription'),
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
        title: t('settings:profilePage.settingsSaved'),
        description: t('settings:profilePage.settingsSavedDescription'),
      });
    } catch (error: any) {
      toast({
        title: t('settings:profilePage.genericError'),
        description: error.message || t('settings:profilePage.genericErrorDescription'),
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

  if (!isSettingsPage) {
    return (
      <div className="min-h-screen flex flex-col bg-background pb-28 md:pb-0">
        <DesktopShell className="flex flex-col flex-1">
          <ProfileOverview
            userId={user.id}
            profile={profile as never}
            refreshProfile={refreshProfile}
            onSignOut={async () => { await signOut(); navigate('/auth'); }}
          />
        </DesktopShell>
        <MobileBottomNav />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-background pb-28 md:pb-0">
      <DesktopShell className="flex flex-col flex-1">
      <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-40 md:hidden">
        <div className="w-full max-w-screen-2xl mx-auto px-3 sm:px-4 lg:px-8 py-3 flex items-center justify-between gap-2">
          <Link to="/dashboard" className="flex items-center gap-2 shrink-0">
            <TheralinkLogo size="lg" />
            <span className="text-base font-bold text-foreground hidden sm:inline">Theralink</span>
          </Link>
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              className="h-8 px-2 sm:px-3 shrink-0"
              onClick={() => goBack()}
            >
              <ArrowLeft className="h-4 w-4" />
              <span className="hidden sm:inline ml-2">{t('common:nav.back')}</span>
            </Button>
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

      <main className="flex-1 w-full max-w-screen-2xl mx-auto px-4 lg:px-8 py-8">
        <div className="w-full max-w-3xl mx-auto space-y-6">
          <div>
            <h1 className="font-display font-light text-3xl md:text-4xl text-foreground leading-tight tracking-tight mb-1">
              {isSettingsPage ? t('settings:title') : t('settings:profilePage.title')}
            </h1>
            <p className="font-sans text-muted-foreground">
              {isSettingsPage ? t('settings:profile.description', 'Manage your account and preferences.') : t('settings:profilePage.description')}
            </p>
          </div>


          <div className="space-y-4">
            {isSettingsPage && <JoinOrganisationSection />}
            {/* Focus Areas. Profile only — this is identity, not a preference. */}
            {!isSettingsPage && (
              <button
                type="button"
                onClick={() => window.location.assign('/profile/focus-areas')}
                className="w-full text-left rounded-xl border border-border bg-card p-4 hover:border-primary/50 transition-colors"
              >
                <div className="font-display italic text-lg text-foreground">{t('settings:profilePage.focusAreas')}</div>
                <div className="text-sm text-muted-foreground mt-1">
                  {focusAreaCount > 0
                    ? t('settings:profilePage.focusAreasSelected', { count: focusAreaCount })
                    : t('settings:profilePage.focusAreasEmpty')}
                </div>
              </button>
            )}

            {/* Profile. only shown on the /profile page — Settings has its own scope. */}
            {!isSettingsPage && (
              <ProfileSection
                profile={{ email: profile.email, nickname: profile.nickname, created_at: profile.created_at }}
                nickname={nickname}
                onNicknameChange={(value) => { setNickname(value); setHasChanges(true); }}
                userId={user.id}
              />
            )}


            {/* Settings entry. only on the Profile page (settings lives on its own route). */}
            {!isSettingsPage && (
              <Link
                to="/settings"
                className="w-full text-left rounded-xl border border-border bg-card p-4 hover:border-primary/50 transition-colors flex items-center justify-between"
              >
                <div>
                  <div className="font-display italic text-lg text-foreground">{t('settings:profilePage.settingsLinkTitle')}</div>
                  <div className="text-sm text-muted-foreground mt-1">
                    {t('settings:profilePage.settingsLinkDescription')}
                  </div>
                </div>
                <span className="text-muted-foreground">→</span>
              </Link>
            )}

            {isSettingsPage && (
              <>
                {/* Location & Timezone. collapsible */}
                <CollapsibleSection
                  title={t('settings:location.title', 'Location & Timezone')}
                  icon={<MapPin className="h-5 w-5 text-primary" strokeWidth={1.6} />}
                >
                  <LocationSection
                    country={country}
                    timezone={timezone}
                    onCountryChange={(value) => { setCountry(value); setHasChanges(true); }}
                    onTimezoneChange={(value) => { setTimezone(value); setHasChanges(true); }}
                  />
                </CollapsibleSection>

                <div id="notifications" style={{ scrollMarginTop: '80px' }}>
                <CollapsibleSection
                  title={t('settings:notifications.title', 'Notifications')}
                  icon={<Bell className="h-5 w-5 text-primary" strokeWidth={1.6} />}
                  defaultOpen={typeof window !== 'undefined' && window.location.hash === '#notifications'}
                >
                  <NotificationSettings
                    preferences={preferences}
                    onPreferenceChange={(key, value) => handlePreferenceChange(key, value)}
                    showCheckInReminder={userRole !== 'therapist' && userRole !== 'admin'}
                  />
                  <div className="mt-4">
                    <NudgeTimeCard />
                  </div>
                </CollapsibleSection>
                </div>

                {/* Connect to a therapist. collapsible */}
                <CollapsibleSection
                  title={t('settings:profilePage.connectTherapist')}
                  icon={<Users className="h-5 w-5 text-primary" strokeWidth={1.6} />}
                >
                  <ConnectTherapistCard />
                </CollapsibleSection>

                <CollapsibleSection
                  title="Invite your own therapist"
                  icon={<Users className="h-5 w-5 text-primary" strokeWidth={1.6} />}
                >
                  <InviteMyTherapistCard compact />
                </CollapsibleSection>

                {/* How Thera speaks to you. collapsible */}
                <div id="tone" style={{ scrollMarginTop: '80px' }}>
                  <CollapsibleSection
                    title={t('settings:profilePage.theraTone')}
                    icon={<MessageCircle className="h-5 w-5 text-primary" strokeWidth={1.6} />}
                    defaultOpen={typeof window !== 'undefined' && window.location.hash === '#tone'}
                  >
                    <ToneSettings />
                  </CollapsibleSection>
                </div>


                {/* Theme & Voice. collapsible */}
                <CollapsibleSection
                  title={t('settings:appearance.title', 'Theme & Voice')}
                  icon={<Palette className="h-5 w-5 text-primary" strokeWidth={1.6} />}
                >
                  <AppearanceSettings
                    theme={preferences.theme}
                    onThemeChange={(value) => handlePreferenceChange('theme', value)}
                    textSize={preferences.text_size}
                    onTextSizeChange={(value) => {
                      setTextSize(value);
                      handlePreferenceChange('text_size', value);
                    }}
                  />
                </CollapsibleSection>

                <CollapsibleSection
                  title="Personalised suggestions"
                  icon={<Compass className="h-5 w-5 text-primary" strokeWidth={1.6} />}
                >
                  <PersonalisedSuggestionsSetting />
                </CollapsibleSection>

                {/* Language. collapsible */}
                <CollapsibleSection
                  title={t('settings:language.title', 'Language')}
                  icon={<Globe className="h-5 w-5 text-primary" strokeWidth={1.6} />}
                >
                  <LanguageSettings />
                </CollapsibleSection>

                {/* Privacy & Data. collapsible */}
                <CollapsibleSection
                  title={t('settings:privacy.title', 'Privacy & Data')}
                  icon={<Shield className="h-5 w-5 text-primary" />}
                >
                  <div className="space-y-6">
                    <AiConsentSettings />
                    <Link
                      to="/memory"
                      className="block rounded-xl border border-border bg-card p-4 hover:border-primary/50 transition-colors"
                    >
                      <div className="font-display italic text-base text-foreground">
                        {t('settings:profilePage.memoryLinkTitle', 'What Thera remembers')}
                      </div>
                      <div className="text-sm text-muted-foreground mt-1">
                        {t('settings:profilePage.memoryLinkDescription', 'See and manage the things Thera has remembered about you.')}
                      </div>
                    </Link>
                    <ClientDataExportCard />
                    <PrivacySettings userId={user.id} userEmail={profile.email} />
                  </div>
                </CollapsibleSection>

                {/* Security. folded like the rest */}
                <CollapsibleSection
                  title={t('settings:security.title', 'Security')}
                  icon={<Shield className="h-5 w-5 text-primary" />}
                >
                  <SecuritySettings />
                </CollapsibleSection>
              </>
            )}
          </div>

          {/* More Features. collapsible */}
          {isSettingsPage && <Collapsible>
            <Card>
              <CollapsibleTrigger asChild>
                <button className="w-full text-left">
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <h2 className="font-display font-light leading-tight tracking-tight text-foreground text-lg flex items-center gap-2">
                        <Heart className="h-5 w-5 text-primary" />
                        {t('settings:moreFeatures.title', 'More Features')}
                      </h2>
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
                  <Link to="/enterprise" className="block">
                    <Button variant="outline" className="w-full justify-start">
                      <Building2 className="h-4 w-4 mr-2" />
                      {t('settings:moreFeatures.enterprisePortal', 'Enterprise Portal')}
                    </Button>
                  </Link>
                </CardContent>
              </CollapsibleContent>
            </Card>
          </Collapsible>}

          {/* Console Access. collapsible, role-gated */}
          {isSettingsPage && (userRole === 'therapist' || userRole === 'moderator' || userRole === 'admin') && (
            <Collapsible>
              <Card className="border-primary/20 bg-primary/5">
                <CollapsibleTrigger asChild>
                  <button className="w-full text-left">
                    <CardHeader className="pb-3">
                      <div className="flex items-center justify-between">
                        <h2 className="font-display font-light leading-tight tracking-tight text-foreground text-lg flex items-center gap-2">
                          <Shield className="h-5 w-5 text-primary" />
                          {t('settings:consoleAccess.title', 'Console Access')}
                        </h2>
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

          {/* Help & Support Section. folded like the rest */}
          {isSettingsPage && (
            <div id="help" style={{ scrollMarginTop: '80px' }}>
            <CollapsibleSection
              title={t('settings:clientHelpSupportCard.title')}
              icon={<LifeBuoy className="h-5 w-5 text-primary" />}
            >
              <ClientHelpSupportCard />
            </CollapsibleSection>
            </div>
          )}

          {/* Feedback Section. folded like the rest */}
          {isSettingsPage && (
            <CollapsibleSection
              title={t('dashboard:feedback.sendFeedback', 'Send Feedback')}
              icon={<MessageSquarePlus className="h-5 w-5 text-primary" />}
            >
              <FeedbackCard />
            </CollapsibleSection>
          )}
          {isSettingsPage && (
            <CollapsibleSection title={t('bugReportCard.title')} icon={<Bug className="h-5 w-5 text-primary" />}>
              <BugReportCard />
            </CollapsibleSection>
          )}

          {/* Save button removed — client settings autosave on change. */}

          {/* Achievements Section — Profile only (progress belongs with identity). */}
          {!isSettingsPage && <AchievementsList showAll={true} />}

          {/* Danger Zone */}
          {isSettingsPage && <DangerZone userId={user.id} />}

          {/* Founder-only private link */}
          {user.email?.toLowerCase() === FOUNDER_EMAIL && (
            <div className="pt-4 text-center">
              <Link
                to="/founder"
                className="text-xs text-muted-foreground/50 hover:text-muted-foreground transition-colors"
              >
                {t('settings:profilePage.founderView')}
              </Link>
            </div>
          )}
        </div>
      </main>
      </DesktopShell>

      <MobileBottomNav />
    </div>
  );
}
