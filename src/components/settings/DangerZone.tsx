import { useState } from 'react';
import { Trash2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { useToast } from '@/hooks/use-toast';
import { useQueryClient } from '@tanstack/react-query';

interface DangerZoneProps {
  userId: string;
}

export function DangerZone({ userId }: DangerZoneProps) {
  const { t } = useTranslation(['settings', 'common']);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const { signOut } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const handleDeleteAccount = async () => {
    setLoading(true);
    try {
      const { data: sessionData } = await supabase.auth.getSession();
      const token = sessionData?.session?.access_token;
      if (!token) throw new Error(t('dangerZoneCard.notAuthenticatedError'));

      const { data, error } = await supabase.functions.invoke('self-delete-account', {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (error) throw error;
      if (data?.error) throw new Error(data.error);

      // Clear client-side state so the SPA can't render a stale, blank shell
      // between sign-out and the sign-up screen mounting.
      try {
        queryClient.clear();
        sessionStorage.removeItem('theralink:active_checkin_plan');
        Object.keys(localStorage)
          .filter((k) => k.startsWith('theralink:'))
          .forEach((k) => localStorage.removeItem(k));
      } catch { /* ignore */ }

      await signOut();

      toast({
        title: t('dangerZoneCard.toasts.deletedTitle'),
        description: t('dangerZoneCard.toasts.deletedDescription'),
      });

      // Hard replace to sign-up so the user never lands on a blank frame.
      window.location.replace('/auth?mode=signup');
    } catch (error: any) {
      toast({
        title: t('dangerZoneCard.toasts.errorTitle'),
        description: error.message || t('dangerZoneCard.genericError'),
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="border-destructive/30">
      <CardHeader>
        <CardTitle className="text-destructive flex items-center gap-2">
          <Trash2 className="h-5 w-5" />
          {t('dangerZoneCard.title')}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-muted-foreground mb-4">
          {t('dangerZoneCard.description')}
        </p>
        <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
          <DialogTrigger asChild>
            <Button variant="destructive" size="sm">
              {t('dangerZoneCard.deleteAccount')}
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{t('dangerZoneCard.dialog.title')}</DialogTitle>
              <DialogDescription>
                {t('dangerZoneCard.dialog.description')}
              </DialogDescription>
            </DialogHeader>
            <div className="flex gap-3 justify-end">
              <Button variant="outline" onClick={() => setDeleteDialogOpen(false)}>
                {t('common:actions.cancel')}
              </Button>
              <Button
                variant="destructive"
                onClick={handleDeleteAccount}
                disabled={loading}
              >
                {loading ? t('dangerZoneCard.dialog.deleting') : t('dangerZoneCard.dialog.confirm')}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </CardContent>
    </Card>
  );
}
