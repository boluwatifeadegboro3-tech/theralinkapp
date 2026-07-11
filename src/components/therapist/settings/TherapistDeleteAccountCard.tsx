import { useState } from 'react';
import { AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { useToast } from '@/hooks/use-toast';
import { useQueryClient } from '@tanstack/react-query';

export function TherapistDeleteAccountCard() {
  const { signOut } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [confirmText, setConfirmText] = useState('');
  const [busy, setBusy] = useState(false);

  const canDelete = confirmText.trim().toUpperCase() === 'DELETE';

  const handleDelete = async () => {
    setBusy(true);
    try {
      const { data: sessionData } = await supabase.auth.getSession();
      const token = sessionData?.session?.access_token;
      if (!token) throw new Error('Not authenticated');

      const { data, error } = await supabase.functions.invoke('self-delete-account', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (error) throw error;
      if ((data as any)?.error) throw new Error((data as any).error);

      try {
        queryClient.clear();
        Object.keys(localStorage).filter((k) => k.startsWith('theralink:')).forEach((k) => localStorage.removeItem(k));
      } catch { /* ignore */ }

      await signOut();
      toast({ title: 'Account deleted', description: 'Your therapist account has been permanently deleted.' });
      window.location.replace('/auth?mode=signup');
    } catch (e: any) {
      toast({ title: 'Error', description: e.message ?? 'Something went wrong.', variant: 'destructive' });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="rounded-2xl border border-destructive/30 bg-card p-5 space-y-4">
      <h3 className="text-sm font-semibold text-destructive flex items-center gap-2">
        <AlertTriangle className="h-4 w-4" /> Delete account
      </h3>
      <p className="text-xs text-muted-foreground">
        Permanently delete your therapist account, application, credentials, and client records. Active clients will be notified. Safety-related logs may be retained for compliance. This cannot be undone.
      </p>
      <Dialog open={open} onOpenChange={(v) => { setOpen(v); if (!v) setConfirmText(''); }}>
        <DialogTrigger asChild>
          <Button variant="destructive" size="sm">Delete my account</Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>This is permanent</DialogTitle>
            <DialogDescription>
              Type <span className="font-semibold text-foreground">DELETE</span> below to confirm. Your account and all associated therapist data will be removed immediately.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2 py-2">
            <Label htmlFor="confirm-delete" className="text-xs">Confirmation</Label>
            <Input
              id="confirm-delete"
              value={confirmText}
              onChange={(e) => setConfirmText(e.target.value)}
              placeholder="Type DELETE"
              autoComplete="off"
            />
          </div>
          <div className="flex gap-3 justify-end">
            <Button variant="outline" onClick={() => setOpen(false)} disabled={busy}>Cancel</Button>
            <Button variant="destructive" onClick={handleDelete} disabled={!canDelete || busy}>
              {busy ? 'Deleting…' : 'Delete permanently'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
