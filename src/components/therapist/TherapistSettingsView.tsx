import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Settings, User, MessageCircle, Lock, CalendarDays, Bell, Puzzle, Download, HelpCircle, Trash2, Globe, Bug, Compass } from 'lucide-react';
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
import { DiscoverabilitySection } from '@/components/settings/DiscoverabilitySection';
import { SecuritySettings } from '@/components/settings/SecuritySettings';
import { TherapistNotificationPreferencesCard } from './settings/TherapistNotificationPreferencesCard';
import { TherapistDataExportCard } from './settings/TherapistDataExportCard';
import { TherapistIntegrationsCard } from './settings/TherapistIntegrationsCard';
import { TherapistHelpSupportCard } from './settings/TherapistHelpSupportCard';
import { TherapistDeleteAccountCard } from './settings/TherapistDeleteAccountCard';
import { BugReportCard } from '@/components/settings/BugReportCard';
import { useNavigate } from 'react-router-dom';

import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import type { Client } from './types';
import type { TherapistView } from './TherapistSidebar';

function SettingsSection({ value, icon: Icon, title, children }: { value: string; icon: any; title: string; children: React.ReactNode }) {
  return (
    <AccordionItem value={value} className="rounded-[18px] border-[1.5px] border-card-border bg-card px-4">
      <AccordionTrigger className="py-4 hover:no-underline">
        <span className="text-sm font-medium text-foreground flex items-center gap-3">
          <span className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
            <Icon className="h-4 w-4 text-primary" strokeWidth={1.6} />
          </span>
          {title}
        </span>
      </AccordionTrigger>
      <AccordionContent className="pb-4">
        {children}
      </AccordionContent>
    </AccordionItem>
  );
}

export function TherapistSettingsView({
  activeClients = [],
  onNavigate,
}: {
  activeClients?: Client[];
  onNavigate?: (view: TherapistView) => void;
}) {
  const { t } = useTranslation('therapist');
  const { user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();


  const [allowMessaging, setAllowMessaging] = useState(false);
  const [bio, setBio] = useState('');
  const [specialties, setSpecialties] = useState('');
  const [loaded, setLoaded] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!user) return;
    supabase.from('profiles').select('therapist_available, therapist_bio, therapist_specialties, allow_client_messaging').eq('id', user.id).single().then(({ data }) => {
      if (data) {

        setAllowMessaging((data as any).allow_client_messaging ?? false);
        setBio((data as any).therapist_bio ?? '');
        setSpecialties(((data as any).therapist_specialties ?? []).join(', '));
      }
      setLoaded(true);
    });
  }, [user]);

  const handleToggleMessaging = async (value: boolean) => {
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


  const handleSaveProfile = async () => {
    if (!user) return;
    setSaving(true);
    const { error } = await supabase.from('profiles').update({
      therapist_bio: bio.trim() || null,
      therapist_specialties: specialties.split(',').map(s => s.trim()).filter(Boolean),
    }).eq('id', user.id);
    if (error) {
      toast({ title: t('therapistSettingsView.saveFailedTitle'), description: t('therapistSettingsView.saveFailedDesc'), variant: 'destructive' });
    } else {
      toast({ title: t('therapistSettingsView.savedTitle'), description: t('therapistSettingsView.savedDesc') });
    }
    setSaving(false);
  };
  void handleSaveProfile;

  return (
    <div className="p-4 sm:p-6 space-y-6 max-w-3xl">
      <div className="flex items-center gap-3">
        <span className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
          <Settings className="h-5 w-5 text-primary" strokeWidth={1.6} />
        </span>
        <div>
          <h2 className="font-display font-light text-xl text-foreground">{t('therapistSettingsView.title')}</h2>
          <p className="text-sm text-muted-foreground mt-0.5">{t('therapistSettingsView.subtitle')}</p>
        </div>
      </div>

      <Accordion type="multiple" defaultValue={['danger']} className="space-y-3">


        <SettingsSection value="availability" icon={CalendarDays} title={t('therapistSettingsView.sections.availability')}>
          <p className="text-sm text-muted-foreground mb-3">
            {t('therapistSettingsView.availabilityDesc')}
          </p>
          <Button size="sm" variant="outline" onClick={() => onNavigate?.('profile')} disabled={!onNavigate}>
            {t('therapistSettingsView.manageAvailabilityInProfile')}
          </Button>
        </SettingsSection>

        {/* Practice profile now lives in the dedicated Profile view — availability lives there too. */}

        <SettingsSection value="discoverability" icon={Globe} title={t('therapistSettingsView.sections.discoverability')}>
          <DiscoverabilitySection />
        </SettingsSection>

        <SettingsSection value="messaging" icon={MessageCircle} title={t('therapistSettingsView.sections.messaging')}>
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-4 rounded-xl border-[1.5px] border-card-border p-3">
              <div>
                <Label className="text-sm">{t('therapistSettingsView.allowMessagingLabel')}</Label>
                <p className="text-xs text-muted-foreground">
                  {t('therapistSettingsView.allowMessagingDesc')}
                </p>
              </div>
              <Switch checked={allowMessaging} onCheckedChange={handleToggleMessaging} />
            </div>
            <BoundariesCard />
            <QuietModeCard />
          </div>
        </SettingsSection>

        <SettingsSection value="notifications" icon={Bell} title={t('therapistSettingsView.sections.notifications')}>
          <TherapistNotificationPreferencesCard />
        </SettingsSection>

        <SettingsSection value="integrations" icon={Puzzle} title={t('therapistSettingsView.sections.integrations')}>
          <TherapistIntegrationsCard />
        </SettingsSection>

        <SettingsSection value="security" icon={Lock} title={t('therapistSettingsView.sections.security')}>
          <SecuritySettings />
        </SettingsSection>

        <SettingsSection value="data" icon={Download} title={t('therapistSettingsView.sections.data')}>
          <TherapistDataExportCard />
        </SettingsSection>

        <SettingsSection value="tour" icon={Compass} title={t('therapistSettingsView.sections.tour')}>
          <div className="flex flex-col sm:flex-row sm:items-center gap-3">
            <p className="text-sm text-muted-foreground flex-1">{t('therapistSettingsView.tourDesc')}</p>
            <Button variant="outline" onClick={() => navigate('/therapist?tour=1')}>{t('therapistSettingsView.takeTourAgain')}</Button>
          </div>
        </SettingsSection>

        <SettingsSection value="support" icon={HelpCircle} title={t('therapistSettingsView.sections.support')}>
          <TherapistHelpSupportCard />
        </SettingsSection>

        <SettingsSection value="bug" icon={Bug} title={t('therapistSettingsView.sections.bug')}>
          <BugReportCard />
        </SettingsSection>

        <SettingsSection value="danger" icon={Trash2} title={t('therapistSettingsView.sections.danger')}>
          <TherapistDeleteAccountCard />
        </SettingsSection>
      </Accordion>
    </div>
  );
}
