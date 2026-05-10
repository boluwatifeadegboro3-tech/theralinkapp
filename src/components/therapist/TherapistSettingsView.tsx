import { useState, useEffect } from 'react';
import { Settings, User, Clock } from 'lucide-react';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { QuietModeCard } from './QuietModeCard';

const NOTIF_KEY = 'therapist_notification_prefs';

interface NotifPrefs {
  missedCheckIns: boolean;
  newReflections: boolean;
  sessionReminders: boolean;
}

export function TherapistSettingsView() {
  const { user } = useAuth();
  const { toast } = useToast();

  const [available, setAvailable] = useState(true);
  const [bio, setBio] = useState('');
  const [specialties, setSpecialties] = useState('');
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (!user) return;
    supabase.from('profiles').select('therapist_available, therapist_bio, therapist_specialties').eq('id', user.id).single().then(({ data }) => {
      if (data) {
        setAvailable((data as any).therapist_available ?? true);
        setBio((data as any).therapist_bio ?? '');
        setSpecialties(((data as any).therapist_specialties ?? []).join(', '));
      }
      setLoaded(true);
    });
  }, [user]);
  const [saving, setSaving] = useState(false);

  const [notifs, setNotifs] = useState<NotifPrefs>(() => {
    try {
      const stored = localStorage.getItem(NOTIF_KEY);
      return stored ? JSON.parse(stored) : { missedCheckIns: true, newReflections: true, sessionReminders: true };
    } catch {
      return { missedCheckIns: true, newReflections: true, sessionReminders: true };
    }
  });

  useEffect(() => {
    localStorage.setItem(NOTIF_KEY, JSON.stringify(notifs));
  }, [notifs]);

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

      {/* Notifications */}
      <div className="rounded-2xl border border-border bg-card p-5 space-y-4">
        <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
          <Bell className="h-4 w-4 text-primary" /> Notifications
        </h3>
        <div className="space-y-3">
          {([
            { key: 'missedCheckIns' as const, label: 'Missed check-in alerts', desc: 'Get notified when a client misses their check-in' },
            { key: 'newReflections' as const, label: 'New reflection alerts', desc: 'Get notified when a client submits a reflection' },
            { key: 'sessionReminders' as const, label: 'Session reminders', desc: 'Reminder before upcoming sessions' },
          ]).map(item => (
            <div key={item.key} className="flex items-center justify-between">
              <div>
                <Label className="text-sm">{item.label}</Label>
                <p className="text-xs text-muted-foreground">{item.desc}</p>
              </div>
              <Switch
                checked={notifs[item.key]}
                onCheckedChange={(v) => setNotifs(prev => ({ ...prev, [item.key]: v }))}
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
