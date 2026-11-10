import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Mail, X } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { format } from '@/lib/dateFormat';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';
import type { Client } from './types';

interface PendingClientCardProps {
  client: Client;
  onCancelled?: () => void;
}

export function PendingClientCard({ client, onCancelled }: PendingClientCardProps) {
  const { t } = useTranslation('therapist');
  const [cancelling, setCancelling] = useState(false);

  const handleCancel = async () => {
    setCancelling(true);
    try {
      const { error } = await supabase
        .from('therapist_clients')
        .update({ status: 'ended' })
        .eq('id', client.id);
      if (error) throw error;
      toast({ title: t('invite.cancelled') });
      onCancelled?.();
    } catch {
      toast({ title: t('invite.cancelFailed'), variant: 'destructive' });
    } finally {
      setCancelling(false);
    }
  };

  const displayName = client.profile?.nickname || t('invite.pendingClient');

  return (
    <Card className="bg-muted/30">
      <CardContent className="p-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center shrink-0">
              <Mail className="h-5 w-5 text-muted-foreground" />
            </div>
            <div className="min-w-0">
              <p className="font-medium truncate">{displayName}</p>
              <p className="text-sm text-muted-foreground">
                {t('invite.invitedOn', { date: format(new Date(client.invited_at), 'MMM d, yyyy') })}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <Badge variant="secondary">{t('invite.pending')}</Badge>
            <Button
              size="sm"
              variant="ghost"
              className="h-7 w-7 p-0 text-muted-foreground hover:text-destructive"
              disabled={cancelling}
              onClick={handleCancel}
              title={t('invite.cancelInvitation')}
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
