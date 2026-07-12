import { useState, useEffect } from 'react';
import { Settings, User, MessageCircle, Lock, CalendarDays, Bell, Puzzle, Download, HelpCircle, Trash2, Globe } from 'lucide-react';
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
import { ProfileCompletenessCard } from './settings/ProfileCompletenessCard';
import { TherapistAvailabilityManager } from './TherapistAvailabilityManager';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import type { Client } from './types';

function SettingsSection({ value, icon: Icon, title, children }: { value: string; icon: any; title: string; children: React.ReactNode }) {
  return (
    <AccordionItem value={value} className="rounded-xl border border-border bg-card px-4">
      <AccordionTrigger className="py-4 hover:no-underline">
        <span className="text-sm font-semibold text-foreground flex items-center gap-2">
          <Icon className="h-4 w-4 text-primary" /> {title}
        </span>
      </AccordionTrigger>
      <AccordionContent className="pb-4">
        {children}
      </AccordionContent>
    </AccordionItem>
  );
}

export function TherapistSettingsView({ activeClients = [] }: { activeClients?: Client[] }) {
  const { user } = useAuth();
  const { toast } = useToast();

  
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
      toast({ title: 'Error', description: 'Failed to update messaging setting.', variant: 'destructive' });
      setAllowMessaging(!value);
    } else {
      toast({
        title: value ? 'Between-session messaging on' : 'Between-session messaging off',
        description: value
          ? 'Clients can now message you between sessions. Messages appear when you open Theralink. no in real time notifications.'
          : 'Clients see a notice that you communicate inside sessions only.',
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
      toast({ title: 'Error', description: 'Failed to save profile.', variant: 'destructive' });
    } else {
      toast({ title: 'Saved', description: 'Profile updated successfully.' });
    }
    setSaving(false);
  };

  return (
    <div className="p-4 sm:p-6 space-y-6 max-w-3xl">
      <div>
        <h2 className="text-lg font-semibold text-foreground flex items-center gap-2">
          <Settings className="h-5 w-5 text-primary" /> Settings
        </h2>
        <p className="text-sm text-muted-foreground mt-1">Manage your profile, availability, and notification preferences.</p>
      </div>

      <Accordion type="multiple" defaultValue={["completeness", "availability"]} className="space-y-3">
        <SettingsSection value="completeness" icon={User} title="Profile completeness">
          <ProfileCompletenessCard />
        </SettingsSection>

        <SettingsSection value="availability" icon={CalendarDays} title="Weekly availability">
          <TherapistAvailabilityManager activeClients={activeClients} />
        </SettingsSection>

        <SettingsSection value="profile" icon={User} title="Practice profile">
          <div className="space-y-3">
            <div className="space-y-1.5">
              <Label htmlFor="bio" className="text-xs">Bio</Label>
              <Textarea id="bio" value={bio} onChange={(e) => setBio(e.target.value)} placeholder="A short bio about your practice..." rows={3} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="specialties" className="text-xs">Specialties</Label>
              <Input id="specialties" value={specialties} onChange={(e) => setSpecialties(e.target.value)} placeholder="e.g. Anxiety, CBT, Trauma" />
              <p className="text-[11px] text-muted-foreground">Separate with commas</p>
            </div>
            <Button onClick={handleSaveProfile} disabled={saving} size="sm">
              {saving ? 'Saving...' : 'Save Profile'}
            </Button>
          </div>
        </SettingsSection>

        <SettingsSection value="discoverability" icon={Globe} title="Public profile and discoverability">
          <DiscoverabilitySection />
        </SettingsSection>

        <SettingsSection value="messaging" icon={MessageCircle} title="Messaging and boundaries">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-4 rounded-lg border border-border p-3">
              <div>
                <Label className="text-sm">Allow clients to message me between sessions</Label>
                <p className="text-xs text-muted-foreground">
                  Messages appear when you open Theralink. Crisis-language alerts always break through.
                </p>
              </div>
              <Switch checked={allowMessaging} onCheckedChange={handleToggleMessaging} />
            </div>
            <BoundariesCard />
            <QuietModeCard />
          </div>
        </SettingsSection>

        <SettingsSection value="notifications" icon={Bell} title="Notifications">
          <TherapistNotificationPreferencesCard />
        </SettingsSection>

        <SettingsSection value="integrations" icon={Puzzle} title="Integrations">
          <TherapistIntegrationsCard />
        </SettingsSection>

        <SettingsSection value="security" icon={Lock} title="Account security">
          <SecuritySettings />
        </SettingsSection>

        <SettingsSection value="data" icon={Download} title="Data and privacy">
          <TherapistDataExportCard />
        </SettingsSection>

        <SettingsSection value="support" icon={HelpCircle} title="Help and support">
          <TherapistHelpSupportCard />
        </SettingsSection>

        <SettingsSection value="danger" icon={Trash2} title="Danger zone">
          <TherapistDeleteAccountCard />
        </SettingsSection>
      </Accordion>
    </div>
  );
}
