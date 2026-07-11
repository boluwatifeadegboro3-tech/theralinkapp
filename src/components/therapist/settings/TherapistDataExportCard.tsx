import { useState } from 'react';
import { Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

export function TherapistDataExportCard() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [busy, setBusy] = useState(false);

  const handleExport = async () => {
    if (!user) return;
    setBusy(true);
    try {
      const [profile, application, credentials, clients, invitations, notes, sessions, availability, subscription] = await Promise.all([
        supabase.from('profiles').select('*').eq('id', user.id).maybeSingle(),
        supabase.from('therapist_applications').select('*').eq('user_id', user.id).maybeSingle(),
        supabase.from('therapist_credentials').select('*').eq('user_id', user.id),
        supabase.from('therapist_clients').select('*').eq('therapist_user_id', user.id),
        supabase.from('client_invitations').select('*').eq('therapist_user_id', user.id),
        supabase.from('therapist_session_notes').select('*').eq('therapist_user_id', user.id),
        supabase.from('therapist_client_video_sessions').select('*').eq('therapist_user_id', user.id),
        supabase.from('therapist_availability_slots').select('*').eq('therapist_user_id', user.id),
        supabase.from('therapist_subscriptions').select('*').eq('user_id', user.id).maybeSingle(),
      ]);

      const payload = {
        exported_at: new Date().toISOString(),
        user_id: user.id,
        email: user.email,
        profile: profile.data,
        application: application.data,
        credentials: credentials.data,
        clients: clients.data,
        invitations: invitations.data,
        session_notes: notes.data,
        video_sessions: sessions.data,
        availability_slots: availability.data,
        subscription: subscription.data,
      };

      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `theralink-data-${new Date().toISOString().split('T')[0]}.json`;
      a.click();
      URL.revokeObjectURL(url);

      toast({ title: 'Export ready', description: 'Your data has been downloaded as JSON.' });
    } catch (e: any) {
      toast({ title: 'Export failed', description: e.message ?? 'Please try again.', variant: 'destructive' });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="rounded-2xl border border-border bg-card p-5 space-y-4">
      <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
        <Download className="h-4 w-4 text-primary" /> Download my data
      </h3>
      <p className="text-xs text-muted-foreground">
        A machine-readable JSON export of your profile, credentials, clients, invitations, session notes, video sessions, availability, and subscription.
      </p>
      <Button size="sm" variant="outline" onClick={handleExport} disabled={busy}>
        {busy ? 'Preparing…' : 'Download JSON'}
      </Button>
    </div>
  );
}
