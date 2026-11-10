import { useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';
import { AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Card, CardContent } from '@/components/ui/card';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { useToast } from '@/hooks/use-toast';
import { useQueryClient } from '@tanstack/react-query';

export function TherapistDeleteAccountCard() {
  const { t } = useTranslation('therapist');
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
      if (!token) throw new Error(t('therapistDeleteAccountCard.notAuthenticated'));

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
      toast({ title: t('therapistDeleteAccountCard.accountDeletedTitle'), description: t('therapistDeleteAccountCard.accountDeletedDesc') });
      window.location.replace('/auth?mode=signup');
    } catch (e: any) {
      toast({ title: t('therapistDeleteAccountCard.errorTitle'), description: e.message ?? t('therapistDeleteAccountCard.somethingWentWrong'), variant: 'destructive' });
    } finally {
      setBusy(false);
    }
  };

  return (
    <Card className="border-destructive/30">
    <CardContent className="p-5 space-y-4">
      <h3 className="text-sm font-semibold text-destructive flex items-center gap-2">
        <AlertTriangle className="h-4 w-4" /> {t('therapistDeleteAccountCard.deleteAccount')}
      </h3>
      <p className="text-xs text-muted-foreground">
        {t('therapistDeleteAccountCard.description')}
      </p>
      <Dialog open={open} onOpenChange={(v) => { setOpen(v); if (!v) setConfirmText(''); }}>
        <DialogTrigger asChild>
          <Button variant="destructive" size="sm">{t('therapistDeleteAccountCard.deleteMyAccount')}</Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t('therapistDeleteAccountCard.permanentTitle')}</DialogTitle>
            <DialogDescription>
              <Trans
                i18nKey="therapistDeleteAccountCard.confirmDesc"
                t={t}
                components={{ strong: <span className="font-semibold text-foreground" /> }}
              />
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2 py-2">
            <Label htmlFor="confirm-delete" className="text-xs">{t('therapistDeleteAccountCard.confirmationLabel')}</Label>
            <Input
              id="confirm-delete"
              value={confirmText}
              onChange={(e) => setConfirmText(e.target.value)}
              placeholder={t('therapistDeleteAccountCard.typeDeletePlaceholder')}
              autoComplete="off"
            />
          </div>
          <div className="flex gap-3 justify-end">
            <Button variant="outline" onClick={() => setOpen(false)} disabled={busy}>{t('therapistDeleteAccountCard.cancel')}</Button>
            <Button variant="destructive" onClick={handleDelete} disabled={!canDelete || busy}>
              {busy ? t('therapistDeleteAccountCard.deleting') : t('therapistDeleteAccountCard.deletePermanently')}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </CardContent>
    </Card>
  );
}
