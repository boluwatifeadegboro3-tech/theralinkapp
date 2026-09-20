import { useState } from 'react';
import { Shield, Trash2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

interface PrivacySettingsProps {
  userId: string;
  userEmail: string;
}

export function PrivacySettings({ userId, userEmail }: PrivacySettingsProps) {
  const { t } = useTranslation(['settings', 'common']);
  const [clearDialogOpen, setClearDialogOpen] = useState(false);
  const [clearing, setClearing] = useState(false);
  const { toast } = useToast();

  const handleClearCheckIns = async () => {
    setClearing(true);
    try {
      const { error } = await supabase
        .from('check_ins')
        .delete()
        .eq('user_id', userId);

      if (error) throw error;

      toast({
        title: t('privacySettingsCard.toasts.clearedTitle'),
        description: t('privacySettingsCard.toasts.clearedDescription'),
      });
      setClearDialogOpen(false);
    } catch (error) {
      toast({
        title: t('privacySettingsCard.toasts.errorTitle'),
        description: t('privacySettingsCard.toasts.errorDescription'),
        variant: 'destructive',
      });
    } finally {
      setClearing(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between p-3 rounded-lg bg-muted/30">
        <div>
          <p className="font-medium text-foreground">{t('privacySettingsCard.clearHistoryTitle')}</p>
          <p className="text-sm text-muted-foreground">
            {t('privacySettingsCard.clearHistoryDescription')}
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          className="text-destructive hover:text-destructive"
          onClick={() => setClearDialogOpen(true)}
        >
          <Trash2 className="h-4 w-4" />
          {t('privacySettingsCard.clearButton')}
        </Button>
      </div>

      <p className="text-xs text-muted-foreground pt-2">
        {t('privacySettingsCard.retentionNotice')}
      </p>

      <Dialog open={clearDialogOpen} onOpenChange={setClearDialogOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>{t('privacySettingsCard.dialog.title')}</DialogTitle>
            <DialogDescription>
              {t('privacySettingsCard.dialog.description')}
            </DialogDescription>
          </DialogHeader>
          <div className="flex gap-3 justify-end">
            <Button variant="outline" onClick={() => setClearDialogOpen(false)}>
              {t('common:actions.cancel')}
            </Button>
            <Button
              variant="destructive"
              onClick={handleClearCheckIns}
              disabled={clearing}
            >
              {clearing ? t('privacySettingsCard.dialog.clearing') : t('privacySettingsCard.dialog.confirm')}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
