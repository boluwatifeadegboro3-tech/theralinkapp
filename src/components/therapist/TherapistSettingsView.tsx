import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Settings, MessageCircle, Lock, CalendarDays, Bell, Puzzle, Download, HelpCircle, Trash2, Globe, Bug } from 'lucide-react';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { QuietModeCard } from './QuietModeCard';
import { BoundariesCard } from './BoundariesCard';
import { DiscoverabilitySection, prefetchDiscoverability } from '@/components/settings/DiscoverabilitySection';
import { SecuritySettings } from '@/components/settings/SecuritySettings';
import { TherapistNotificationPreferencesCard } from './settings/TherapistNotificationPreferencesCard';
import { TherapistDataExportCard } from './settings/TherapistDataExportCard';
import { TherapistIntegrationsCard } from './settings/TherapistIntegrationsCard';
import { CalendarFeedCard } from './settings/CalendarFeedCard';
import { CardPaymentsCard } from './settings/CardPaymentsCard';
import { TherapistHelpSupportCard } from './settings/TherapistHelpSupportCard';
import { TherapistDeleteAccountCard } from './settings/TherapistDeleteAccountCard';
import { BugReportCard } from '@/components/settings/BugReportCard';

import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { PhotoHeader } from '@/components/layout/PhotoHeader';
import settingsPhoto from '@/assets/landing-forest.webp';
import { ChevronRight } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import type { Client } from './types';
import type { TherapistView } from './TherapistSidebar';

type Panel = 'discoverability' | 'messaging' | 'notifications' | 'integrations' | 'security' | 'data' | 'support' | 'bug' | 'danger';
const PANELS: Panel[] = ['discoverability', 'messaging', 'notifications', 'integrations', 'security', 'data', 'support', 'bug', 'danger'];

function Row({ icon: Icon, title, value, onClick }: { icon: typeof Settings; title: string; value?: string; onClick: () => void }) {
  return (
    <li>
      <button
        type="button"
        onClick={onClick}
        className="flex w-full items-center gap-3 px-4 py-3.5 text-left transition-colors hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
      >
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-sage-pale text-forest" aria-hidden="true">
          <Icon className="h-4 w-4" strokeWidth={1.8} />
        </span>
        <span className="min-w-0 flex-1 text-[15px] font-medium text-foreground">{title}</span>
        {value && <span className="shrink-0 text-[13px] text-muted-foreground">{value}</span>}
        <ChevronRight className="h-5 w-5 shrink-0 text-muted-foreground/60" aria-hidden="true" />
      </button>
    </li>
  );
}

function Group({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section aria-labelledby={id}>
      <h2 id={id} className="mb-2 mt-2 px-1 text-[13px] font-semibold uppercase tracking-wide text-muted-foreground">{title}</h2>
      <ul className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card">{children}</ul>
    </section>
  );
}

export function TherapistSettingsView({
  activeClients = [],
  onNavigate,
  onManageAvailability,
}: {
  activeClients?: Client[];
  onNavigate?: (view: TherapistView) => void;
  /** Jumps straight to the Availability section of Profile, open and scrolled into view. */
  onManageAvailability?: () => void;
}) {
  const { t } = useTranslation('therapist');
  const { user } = useAuth();
  const { toast } = useToast();


  // Messages are allowed unless switched off (the database default is on).
  // The switch stays disabled until the stored value is known, so it never
  // shows a state that isn't saved.
  const [allowMessaging, setAllowMessaging] = useState(true);
  const [messagingKnown, setMessagingKnown] = useState(false);

  useEffect(() => {
    if (!user) return;
    prefetchDiscoverability(user.id);
    supabase.from('profiles').select('allow_client_messaging').eq('id', user.id).single().then(({ data, error }) => {
      if (error) return;
      setAllowMessaging((data as any)?.allow_client_messaging ?? true);
      setMessagingKnown(true);
    });
  }, [user]);

  const handleToggleMessaging = async (value: boolean) => {
    if (!messagingKnown) return;
    setAllowMessaging(value);
    if (!user) return;
    const { error } = await supabase.from('profiles').update({ allow_client_messaging: value } as any).eq('id', user.id);
    if (error) {
      toast({ title: t('therapistSettingsView.messagingUpdateFailedTitle'), description: t('therapistSettingsView.messagingUpdateFailedDesc'), variant: 'destructive' });
      setAllowMessaging(!value);
    } else {
      toast({
        title: value ? t('therapistSettingsView.messagingOnTitle') : t('therapistSettingsView.messagingOffTitle'),
        description: value
          ? t('therapistSettingsView.messagingOnDesc')
          : t('therapistSettingsView.messagingOffDesc'),
      });
    }
  };


  const location = useLocation();
  const hashPanel = location.hash.replace('#', '') as Panel;
  const [panel, setPanel] = useState<Panel | null>(PANELS.includes(hashPanel) ? hashPanel : null);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- opening the section an incoming link names (e.g. #notifications)
    if (PANELS.includes(hashPanel)) setPanel(hashPanel);
  }, [hashPanel]);

  const titles: Record<Panel, string> = {
    discoverability: t('therapistSettingsView.sections.discoverability'),
    messaging: t('therapistSettingsView.sections.messaging'),
    notifications: t('therapistSettingsView.sections.notifications'),
    integrations: t('therapistSettingsView.sections.integrations'),
    security: t('therapistSettingsView.sections.security'),
    data: t('therapistSettingsView.sections.data'),
    support: t('therapistSettingsView.sections.support'),
    bug: t('therapistSettingsView.sections.bug'),
    danger: t('therapistSettingsView.deleteAccount', 'Delete account'),
  };

  const body: Record<Panel, React.ReactNode> = {
    discoverability: <DiscoverabilitySection />,
    messaging: (
      <div className="space-y-6">
        <p className="-mt-2 text-[13.5px] text-muted-foreground">{t('therapistSettingsView.messagingIntro', 'How clients can reach you, and what they can expect.')}</p>
        <BoundariesCard
          messagingToggle={
            <div className="flex items-center justify-between gap-4 px-4 py-3.5">
              <div>
                <Label htmlFor="allow-client-messaging" className="text-[15px] font-semibold">{t('therapistSettingsView.allowMessagingShort', 'Allow messages between sessions')}</Label>
                <p className="mt-0.5 text-[12.5px] text-muted-foreground">{t('therapistSettingsView.allowMessagingDescShort', 'Crisis-language alerts always reach you. This switch saves straight away.')}</p>
              </div>
              <Switch id="allow-client-messaging" checked={allowMessaging} onCheckedChange={handleToggleMessaging} disabled={!messagingKnown} />
            </div>
          }
        />
        <section className="space-y-2" aria-labelledby="mb-notifications">
          <h3 id="mb-notifications" className="px-1 text-[10.5px] font-bold uppercase tracking-[0.14em] text-muted-foreground">{t('therapistSettingsView.yourNotifications', 'Your notifications')}</h3>
          <QuietModeCard />
        </section>
      </div>
    ),
    notifications: <TherapistNotificationPreferencesCard />,
    integrations: (
      <div className="space-y-3">
        <CalendarFeedCard />
        <TherapistIntegrationsCard />
        <CardPaymentsCard />
      </div>
    ),
    security: <SecuritySettings />,
    data: <TherapistDataExportCard />,
    support: <TherapistHelpSupportCard />,
    bug: <BugReportCard />,
    danger: <TherapistDeleteAccountCard />,
  };

  const open = (p: Panel) => setPanel(p);

  return (
    <div className="mx-auto w-full max-w-3xl space-y-4 px-4 pb-10 pt-4 sm:px-8">
      <PhotoHeader
        image={settingsPhoto}
        title={t('therapistSettingsView.title')}
        subtitle={t('therapistSettingsView.subtitleShort', 'Make the console work your way.')}
      />

      <Group id="ts-practice" title={t('therapistSettingsView.groups.practice', 'Your practice')}>
        <Row icon={CalendarDays} title={t('therapistSettingsView.sections.availability')}
          onClick={() => (onManageAvailability ? onManageAvailability() : onNavigate?.('profile'))} />
        <Row icon={Globe} title={t('therapistSettingsView.sections.discoverability')} onClick={() => open('discoverability')} />
        <Row icon={MessageCircle} title={t('therapistSettingsView.sections.messaging')}
          value={allowMessaging ? t('therapistSettingsView.valueOn', 'On') : t('therapistSettingsView.valueOff', 'Off')}
          onClick={() => open('messaging')} />
      </Group>

      <Group id="ts-app" title={t('therapistSettingsView.groups.app', 'App')}>
        <Row icon={Bell} title={t('therapistSettingsView.sections.notifications')} onClick={() => open('notifications')} />
        <Row icon={Puzzle} title={t('therapistSettingsView.sections.integrationsLong', 'Calendar and payments')} onClick={() => open('integrations')} />
      </Group>

      <Group id="ts-privacy" title={t('therapistSettingsView.groups.privacy', 'Privacy and safety')}>
        <Row icon={Lock} title={t('therapistSettingsView.sections.security')} onClick={() => open('security')} />
        <Row icon={Download} title={t('therapistSettingsView.sections.data')} onClick={() => open('data')} />
      </Group>

      <Group id="ts-help" title={t('therapistSettingsView.groups.help', 'Help')}>
        <Row icon={HelpCircle} title={t('therapistSettingsView.sections.support')} onClick={() => open('support')} />
        <Row icon={Bug} title={t('therapistSettingsView.sections.bug')} onClick={() => open('bug')} />
      </Group>

      <div className="pt-4 text-center">
        <button type="button" onClick={() => open('danger')} className="inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-medium text-destructive hover:bg-destructive/5">
          <Trash2 className="h-4 w-4" aria-hidden="true" /> {t('therapistSettingsView.deleteAccount', 'Delete account')}
        </button>
      </div>

      <Sheet open={panel !== null} onOpenChange={(o) => { if (!o) setPanel(null); }}>
        <SheetContent side="bottom" className="max-h-[88vh] overflow-y-auto rounded-t-3xl">
          {panel && (
            <div className="mx-auto w-full max-w-2xl">
              <SheetHeader className="mb-4 text-left">
                <SheetTitle className="font-display text-2xl font-normal">{titles[panel]}</SheetTitle>
              </SheetHeader>
              {body[panel]}
            </div>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}
