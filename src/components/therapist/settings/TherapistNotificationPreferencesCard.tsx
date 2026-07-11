import { useEffect, useState } from 'react';
import { Bell } from 'lucide-react';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

type Prefs = {
  push_session_request: boolean;
  push_new_connection: boolean;
  push_messages: boolean;
  push_pre_session_digest: boolean;
  push_system_updates: boolean;
};

const DEFAULTS: Prefs = {
  push_session_request: true,
  push_new_connection: true,
  push_messages: true,
  push_pre_session_digest: true,
  push_system_updates: true,
};

const ROWS: { key: keyof Prefs; label: string; desc: string }[] = [
  { key: 'push_session_request', label: 'Session requests', desc: 'New booking requests from clients or prospects.' },
  { key: 'push_new_connection', label: 'Client activity', desc: 'Invitation accepted/declined, new connections.' },
  { key: 'push_messages', label: 'Messages', desc: 'Between-session messages from active clients.' },
  { key: 'push_pre_session_digest', label: 'Pre-session digest', desc: 'Hourly summary of clients you have a session with soon.' },
  { key: 'push_system_updates', label: 'System updates', desc: 'Product changes, policy updates, maintenance notices.' },
];

export function TherapistNotificationPreferencesCard() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [prefs, setPrefs] = useState<Prefs>(DEFAULTS);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (!user) return;
    supabase
      .from('notification_preferences')
      .select('push_session_request, push_new_connection, push_messages, push_pre_session_digest, push_system_updates')
      .eq('user_id', user.id)
      .maybeSingle()
      .then(({ data }) => {
        if (data) setPrefs({ ...DEFAULTS, ...(data as Prefs) });
        setLoaded(true);
      });
  }, [user]);

  const update = async (key: keyof Prefs, value: boolean) => {
    if (!user) return;
    const next = { ...prefs, [key]: value };
    setPrefs(next);
    const { error } = await supabase
      .from('notification_preferences')
      .upsert({ user_id: user.id, ...next }, { onConflict: 'user_id' });
    if (error) {
      setPrefs(prefs);
      toast({ title: 'Could not save', description: error.message, variant: 'destructive' });
    }
  };

  return (
    <div id="notifications" className="rounded-2xl border border-border bg-card p-5 space-y-4 scroll-mt-24">
      <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
        <Bell className="h-4 w-4 text-primary" /> Notification preferences
      </h3>
      <p className="text-xs text-muted-foreground -mt-2">
        Choose what you'd like to be pinged about. Crisis-language alerts always break through.
      </p>
      <div className="space-y-4">
        {ROWS.map((row) => (
          <div key={row.key} className="flex items-start justify-between gap-4">
            <div className="space-y-0.5">
              <Label className="text-sm">{row.label}</Label>
              <p className="text-xs text-muted-foreground">{row.desc}</p>
            </div>
            <Switch
              checked={prefs[row.key]}
              onCheckedChange={(v) => update(row.key, v)}
              disabled={!loaded}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
