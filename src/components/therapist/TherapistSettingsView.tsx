import { useState, useEffect } from 'react';
import { Settings, User, Clock, MessageCircle, Lock } from 'lucide-react';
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

export function TherapistSettingsView() {
  const { user } = useAuth();
  const { toast } = useToast();

  const [available, setAvailable] = useState(true);
  const [allowMessaging, setAllowMessaging] = useState(false);
  const [bio, setBio] = useState('');
  const [specialties, setSpecialties] = useState('');
  const [loaded, setLoaded] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!user) return;
    supabase.from('profiles').select('therapist_available, therapist_bio, therapist_specialties, allow_client_messaging').eq('id', user.id).single().then(({ data }) => {
      if (data) {
        setAvailable((data as any).therapist_available ?? true);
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
          ? 'Clients can now message you between sessions. Messages appear when you open Theralink — no in real time notifications.'
          : 'Clients see a notice that you communicate inside sessions only.',
      });
    }
  };

  const handleToggleAvailability = async (value: boolean) => {
    setAvailable(value);
    if (!user) return;
    const { error } = await supabase.from('profiles').update({ therapist_available: value }).eq('id', user.id);
    if (error) {
      toast({ title: 'Error', description: 'Failed to update availability.', variant: 'destructive' });
      setAvailable(!value);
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
    <div className="p-4 sm:p-6 space-y-6 max-w-2xl">
      <div>
        <h2 className="text-lg font-semibold text-foreground flex items-center gap-2">
          <Settings className="h-5 w-5 text-primary" /> Settings
        </h2>
        <p className="text-sm text-muted-foreground mt-1">Manage your profile, availability, and notification preferences.</p>
      </div>

      {/* Availability */}
      <div className="rounded-2xl border border-border bg-card p-5 space-y-4">
        <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
          <Clock className="h-4 w-4 text-primary" /> Availability
        </h3>
        <div className="flex items-center justify-between">
          <div>
            <Label className="text-sm">Accepting new clients</Label>
            <p className="text-xs text-muted-foreground">When off, you won't appear in the therapist directory.</p>
          </div>
          <Switch checked={available} onCheckedChange={handleToggleAvailability} />
        </div>
      </div>

      {/* Between-session messaging */}
      <div className="rounded-2xl border border-border bg-card p-5 space-y-4">
        <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
          <MessageCircle className="h-4 w-4 text-primary" /> Between-session messaging
        </h3>
        <div className="flex items-center justify-between gap-4">
          <div>
            <Label className="text-sm">Allow clients to message me between sessions</Label>
            <p className="text-xs text-muted-foreground">
              Default off. When off, clients see a notice that you only communicate inside sessions. When on, messages appear when you open Theralink — no in real time notifications. Crisis-language alerts always break through.
            </p>
          </div>
          <Switch checked={allowMessaging} onCheckedChange={handleToggleMessaging} />
        </div>
      </div>

      {/* Profile */}
      <div className="rounded-2xl border border-border bg-card p-5 space-y-4">
        <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
          <User className="h-4 w-4 text-primary" /> Profile
        </h3>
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
      </div>

      {/* Boundaries — how the therapist uses Theralink between sessions */}
      <BoundariesCard />

      {/* Notification preferences (per category) */}
      <TherapistNotificationPreferencesCard />

      {/* Quiet Mode */}
      <QuietModeCard />

      {/* Discoverability — public Find a therapist listing */}
      <DiscoverabilitySection />

      {/* Account security — password + 2FA */}
      <section className="space-y-4">
        <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
          <Lock className="h-4 w-4 text-primary" /> Account security
        </h3>
        <SecuritySettings />
      </section>

      {/* Data & privacy */}
      <TherapistDataExportCard />

      {/* Connected integrations */}
      <TherapistIntegrationsCard />

      {/* Help & support + sign out */}
      <TherapistHelpSupportCard />

      {/* Danger zone — delete account with typed DELETE */}
      <TherapistDeleteAccountCard />
    </div>
  );
}
