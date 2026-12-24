import { InviteMyTherapistCard } from '@/components/invite/InviteMyTherapistCard';
import { PersonalisedSuggestionsSetting } from '@/components/settings/PersonalisedSuggestionsSetting';
import { useState, useEffect, useMemo, type ReactNode } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useTheme } from 'next-themes';
import { Shield, Stethoscope, Building2, ChevronRight, Bug, MessageSquarePlus, LifeBuoy, MapPin, Bell, Palette, Globe, Lock, Type, type LucideIcon, MessageCircleHeart, Lightbulb, HeartHandshake, UserCog, LayoutDashboard, MessageCirclePlus } from 'lucide-react';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { PhotoHeader } from '@/components/layout/PhotoHeader';
import SETTINGS_HERO from '@/assets/moments/feeling-stuck.webp';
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
import { TheraPlusSettings } from '@/components/settings/TheraPlusSettings';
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
export default function Profile() {
  usePageMeta(PAGE_META.profile);
  const { t, i18n } = useTranslation(['settings', 'common']);
  const [nickname, setNickname] = useState('');
  // Thera Plus is no longer offered; the row only appears for people who
  // still pay for it, so they can cancel.
  const [hasPlusSubscription, setHasPlusSubscription] = useState(false);
  useEffect(() => {
    let live = true;
    supabase.functions.invoke('thera-plus-manage', { body: { action: 'status' } })
      .then(({ data, error }) => { if (live && !error && data?.plan === 'plus') setHasPlusSubscription(true); })
      .catch(() => {});
    return () => { live = false; };
  }, []);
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

  // Old links such as /settings#tone or #notifications open that section directly.
  const [chosenPanel, setChosenPanel] = useState<SettingsPanel | null>(null);
  const [dismissedKey, setDismissedKey] = useState<string | null>(null);
  const hashPanel = location.hash.replace('#', '') as SettingsPanel;
  const panel: SettingsPanel | null = chosenPanel ?? (HASH_PANELS.includes(hashPanel) && dismissedKey !== location.key ? hashPanel : null);
  const setPanel = (next: SettingsPanel | null) => {
    if (next === null) setDismissedKey(location.key);
    setChosenPanel(next);
  };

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

  const isPro = userRole === 'therapist' || userRole === 'moderator' || userRole === 'admin';
  const themeLabel = preferences.theme === 'dark' ? t('settings:list.dark', 'Dark') : preferences.theme === 'system' ? t('settings:list.system', 'Automatic') : t('settings:list.light', 'Light');
  const sizeLabel = preferences.text_size === 'large' ? t('settings:list.large', 'Large') : preferences.text_size === 'small' ? t('settings:list.small', 'Small') : t('settings:list.normal', 'Normal');
  const languageLabel = (() => { try { return new Intl.DisplayNames([i18n.language], { type: 'language' }).of(i18n.language.split('-')[0]) ?? i18n.language; } catch { return i18n.language; } })();

  const panels: Record<SettingsPanel, { title: string; body: ReactNode }> = {
    notifications: { title: t('settings:notifications.title', 'Notifications'), body: (
      <>
        <NotificationSettings
          preferences={preferences}
          onPreferenceChange={(key, value) => handlePreferenceChange(key, value)}
          showCheckInReminder={userRole !== 'therapist' && userRole !== 'admin'}
        />
        <div className="mt-4"><NudgeTimeCard /></div>
      </>
    ) },
    appearance: { title: t('settings:list.appearance', 'Appearance and text size'), body: (
      <AppearanceSettings
        theme={preferences.theme}
        onThemeChange={(value) => handlePreferenceChange('theme', value)}
        textSize={preferences.text_size}
        onTextSizeChange={(value) => { setTextSize(value); handlePreferenceChange('text_size', value); }}
      />
    ) },
    language: { title: t('settings:language.title', 'Language'), body: <LanguageSettings /> },
    tone: { title: t('settings:list.tone', 'How Thera speaks'), body: <ToneSettings /> },
    suggestions: { title: t('settings:list.suggestions', 'Personalised suggestions'), body: <PersonalisedSuggestionsSetting /> },
    therapist: { title: t('settings:list.therapist', 'Therapist'), body: (
      <div className="space-y-6"><ConnectTherapistCard /><InviteMyTherapistCard compact /></div>
    ) },
    organisation: { title: t('settings:list.organisation', 'Organisation'), body: <JoinOrganisationSection /> },
    privacy: { title: t('settings:list.privacy', 'Privacy and data'), body: (
      <div className="space-y-6">
        <AiConsentSettings />
        <Link to="/memory" className="block rounded-xl border border-border bg-card p-4 hover:border-primary/50 transition-colors">
          <div className="text-[15px] font-medium text-foreground">{t('settings:profilePage.memoryLinkTitle', 'What Thera remembers')}</div>
          <div className="text-sm text-muted-foreground mt-1">{t('settings:profilePage.memoryLinkDescription', 'See and manage the things Thera has remembered about you.')}</div>
        </Link>
        <ClientDataExportCard />
        <PrivacySettings userId={user.id} userEmail={profile.email} />
      </div>
    ) },
    security: { title: t('settings:security.title', 'Security'), body: <SecuritySettings /> },
    theraPlus: { title: t('settings:theraPlus.name', 'Thera Plus'), body: <TheraPlusSettings /> },
    location: { title: t('settings:list.location', 'Location and time zone'), body: (
      <LocationSection
        country={country}
        timezone={timezone}
        onCountryChange={(value) => { setCountry(value); setHasChanges(true); }}
        onTimezoneChange={(value) => { setTimezone(value); setHasChanges(true); }}
      />
    ) },
    help: { title: t('settings:clientHelpSupportCard.title'), body: <ClientHelpSupportCard /> },
    feedback: { title: t('dashboard:feedback.sendFeedback', 'Send feedback'), body: <FeedbackCard /> },
    bug: { title: t('settings:list.bug', 'Report a problem'), body: <BugReportCard /> },
    delete: { title: t('settings:list.delete', 'Delete account'), body: <DangerZone userId={user.id} /> },
  };

  return (
    <div className="min-h-screen flex flex-col bg-background pb-28 md:pb-0">
      <DesktopShell className="flex flex-col flex-1">
      <main className="mx-auto w-full max-w-2xl px-5 sm:px-6 pb-10 pt-4">
        <PhotoHeader
          image={SETTINGS_HERO}
          title={t('settings:title')}
          subtitle={t('settings:list.subtitle', 'Make Theralink work your way.')}
          back={{ label: t('common:nav.back') }}
        />

        <SettingsGroup title={t('settings:list.yourApp', 'Your app')}>
          <SettingsRow icon={Bell} title={t('settings:notifications.title', 'Notifications')} onClick={() => setPanel('notifications')} />
          <SettingsRow icon={Palette} title={t('settings:list.appearanceShort', 'Appearance')} value={themeLabel} onClick={() => setPanel('appearance')} />
          <SettingsRow icon={Type} title={t('settings:list.textSize', 'Text size')} value={sizeLabel} onClick={() => setPanel('appearance')} />
          <SettingsRow icon={Globe} title={t('settings:language.title', 'Language')} value={languageLabel} onClick={() => setPanel('language')} />
          <SettingsRow icon={MessageCircleHeart} title={t('settings:list.tone', 'How Thera speaks')} onClick={() => setPanel('tone')} />
          <SettingsRow icon={Lightbulb} title={t('settings:list.suggestions', 'Personalised suggestions')} onClick={() => setPanel('suggestions')} />
        </SettingsGroup>

        {hasPlusSubscription && (
          <SettingsGroup title={t('settings:theraPlus.subscription', 'Subscription')}>
            <SettingsRow icon={MessageCirclePlus} title={t('settings:theraPlus.name', 'Thera Plus')} value={t('settings:theraPlus.manage', 'Manage or cancel')} onClick={() => setPanel('theraPlus')} />
          </SettingsGroup>
        )}

        <SettingsGroup title={t('settings:list.yourCare', 'Your care')}>
          <SettingsRow icon={HeartHandshake} title={t('settings:list.therapist', 'Therapist')} value={t('settings:list.therapistValue', 'Connect or invite')} onClick={() => setPanel('therapist')} />
          <SettingsRow icon={Building2} title={t('settings:list.organisation', 'Organisation')} value={t('settings:list.organisationValue', 'Join with a code')} onClick={() => setPanel('organisation')} />
        </SettingsGroup>

        <SettingsGroup title={t('settings:list.privacySafety', 'Privacy and safety')}>
          <SettingsRow icon={Shield} title={t('settings:list.privacy', 'Privacy and data')} onClick={() => setPanel('privacy')} />
          <SettingsRow icon={Lock} title={t('settings:security.title', 'Security')} onClick={() => setPanel('security')} />
          <SettingsRow icon={MapPin} title={t('settings:list.location', 'Location and time zone')} value={country || undefined} onClick={() => setPanel('location')} />
        </SettingsGroup>

        <SettingsGroup title={t('settings:list.helpGroup', 'Help')}>
          <SettingsRow icon={LifeBuoy} title={t('settings:list.help', 'Help and support')} onClick={() => setPanel('help')} />
          <SettingsRow icon={MessageSquarePlus} title={t('settings:list.feedback', 'Send feedback')} onClick={() => setPanel('feedback')} />
          <SettingsRow icon={Bug} title={t('settings:list.bug', 'Report a problem')} onClick={() => setPanel('bug')} />
        </SettingsGroup>

        {isPro && (
          <SettingsGroup title={t('settings:consoleAccess.title', 'Console access')}>
            {(userRole === 'therapist' || userRole === 'admin') && <SettingsRow icon={Stethoscope} title={t('common:nav.therapistPortal')} to="/therapist" />}
            {(userRole === 'moderator' || userRole === 'admin') && <SettingsRow icon={UserCog} title={t('settings:consoleAccess.moderatorConsole', 'Moderator Console')} to="/moderator" />}
            {userRole === 'admin' && <SettingsRow icon={LayoutDashboard} title={t('settings:consoleAccess.adminConsole', 'Admin Console')} to="/admin" />}
          </SettingsGroup>
        )}

        <div className="mt-6 text-center">
          <Button variant="ghost" onClick={() => setPanel('delete')} className="text-[14px] font-semibold text-destructive hover:bg-destructive/10 hover:text-destructive">
            {t('settings:list.delete', 'Delete account')}
          </Button>
        </div>

        {user.email?.toLowerCase() === FOUNDER_EMAIL && (
          <div className="pt-2 text-center">
            <Link to="/founder" className="text-xs text-muted-foreground/50 hover:text-muted-foreground transition-colors">
              {t('settings:profilePage.founderView')}
            </Link>
          </div>
        )}
      </main>
      </DesktopShell>

      <Sheet open={panel !== null} onOpenChange={(open) => { if (!open) setPanel(null); }}>
        <SheetContent side="bottom" className="max-h-[88vh] overflow-y-auto rounded-t-3xl">
          {panel && (
            <>
              <SheetHeader className="mb-4 text-left">
                <SheetTitle className="font-display text-2xl font-normal">{panels[panel].title}</SheetTitle>
              </SheetHeader>
              {panels[panel].body}
            </>
          )}
        </SheetContent>
      </Sheet>

      <MobileBottomNav />
    </div>
  );
}

type SettingsPanel = 'theraPlus' | 'notifications' | 'appearance' | 'language' | 'tone' | 'suggestions' | 'therapist' | 'organisation' | 'privacy' | 'security' | 'location' | 'help' | 'feedback' | 'bug' | 'delete';
const HASH_PANELS: SettingsPanel[] = ['theraPlus', 'notifications', 'tone', 'help', 'privacy', 'security', 'language'];

function SettingsGroup({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-8">
      <h2 className="mb-2 px-1 text-[13px] font-semibold text-muted-foreground">{title}</h2>
      <ul className="overflow-hidden rounded-3xl border border-card-border bg-card">{children}</ul>
    </section>
  );
}

function SettingsRow({ icon: Icon, title, value, onClick, to }: { icon: LucideIcon; title: string; value?: string; onClick?: () => void; to?: string }) {
  const inner = (
    <>
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-forest/[0.08] text-forest"><Icon className="h-[18px] w-[18px]" aria-hidden="true" /></span>
      <span className={cn('min-w-0 grow text-[15px] font-medium text-foreground', value && 'max-w-[62%] shrink-0')}>{title}</span>
      {value && <span className="ml-auto min-w-0 max-w-[45%] truncate text-[14px] text-muted-foreground">{value}</span>}
      <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
    </>
  );
  const cls = 'flex w-full items-center gap-3 px-4 py-3.5 text-left transition-colors hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-forest';
  return (
    <li className="border-t border-card-border first:border-t-0">
      {to ? <Link to={to} className={cls}>{inner}</Link> : <button type="button" onClick={onClick} className={cls}>{inner}</button>}
    </li>
  );
}
