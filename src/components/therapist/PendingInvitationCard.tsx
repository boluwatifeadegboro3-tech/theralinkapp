import { useState } from 'react';
import { Mail, X, Send } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { isPast } from 'date-fns';
import { format } from '@/lib/dateFormat';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

export interface PendingInvitationRow {
  id: string;
  invited_email: string;
  status: string;
  expires_at: string;
  created_at: string;
  message: string | null;
}

interface Props {
  invitation: PendingInvitationRow;
  onChanged?: () => void;
}

export function PendingInvitationCard({ invitation, onChanged }: Props) {
  const [busy, setBusy] = useState<'cancel' | 'resend' | null>(null);
  const expired = isPast(new Date(invitation.expires_at));
  const effectiveStatus = invitation.status === 'pending' && expired ? 'expired' : invitation.status;
  const statusLabel: Record<string, string> = {
    pending: 'Awaiting response',
    accepted: 'Accepted',
    declined: 'Declined',
    expired: 'Expired',
    cancelled: 'Cancelled',
  };

  const handleCancel = async () => {
    setBusy('cancel');
    try {
      const { error } = await supabase
        .from('client_invitations')
        .update({ status: 'cancelled', responded_at: new Date().toISOString() })
        .eq('id', invitation.id);
      if (error) throw error;
      toast.success('Invitation cancelled');
      onChanged?.();
    } catch (e: any) {
      toast.error(e?.message || 'Could not cancel invitation');
    } finally {
      setBusy(null);
    }
  };

  const handleResend = async () => {
    setBusy('resend');
    try {
      const { data: sessionData } = await supabase.auth.getSession();
      const token = sessionData?.session?.access_token;
      const { error } = await supabase.functions.invoke('send-client-invitation', {
        body: {
          email: invitation.invited_email,
          message: invitation.message ?? undefined,
          resendInvitationId: invitation.id,
        },
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });
      if (error) throw error;
      toast.success('Invitation resent');
      onChanged?.();
    } catch (e: any) {
      toast.error(e?.message || 'Could not resend invitation');
    } finally {
      setBusy(null);
    }
  };

  return (
    <Card className="bg-muted/30">
      <CardContent className="p-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center shrink-0">
              <Mail className="h-5 w-5 text-muted-foreground" />
            </div>
            <div className="min-w-0">
              <p className="font-medium truncate">{invitation.invited_email}</p>
              <p className="text-sm text-muted-foreground">
                Sent {format(new Date(invitation.created_at), 'MMM d, yyyy')}
                {expired ? ' · expired' : ` · expires ${format(new Date(invitation.expires_at), 'MMM d')}`}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1 shrink-0">
            <Badge variant={effectiveStatus === 'expired' ? 'destructive' : effectiveStatus === 'accepted' ? 'default' : 'secondary'}>
              {statusLabel[effectiveStatus] || effectiveStatus}
            </Badge>
            {invitation.status === 'pending' && (
              <>
                <Button
                  size="sm"
                  variant="ghost"
                  className="h-7 w-7 p-0"
                  disabled={busy !== null}
                  onClick={handleResend}
                  title="Resend invitation"
                >
                  <Send className="h-4 w-4" />
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  className="h-7 w-7 p-0 text-muted-foreground hover:text-destructive"
                  disabled={busy !== null}
                  onClick={handleCancel}
                  title="Cancel invitation"
                >
                  <X className="h-4 w-4" />
                </Button>
              </>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
