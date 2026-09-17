import { useState } from 'react';
import { Mail, Link2, Send, X } from 'lucide-react';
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
  token?: string | null;
}

interface Props {
  invitation: PendingInvitationRow;
  onChanged?: () => void;
}

/** Keeps the domain readable on narrow screens: sa…me@gmail.com */
function middleTruncate(email: string, max = 30) {
  if (email.length <= max) return email;
  const [local, domain = ''] = email.split('@');
  const keep = Math.max(3, max - domain.length - 4);
  return `${local.slice(0, keep)}…@${domain}`;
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

  const inviteUrl = invitation.token ? `https://theralinkapp.me/invite/${invitation.token}` : null;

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

  const handleCopy = async () => {
    if (!inviteUrl) return;
    try {
      await navigator.clipboard.writeText(inviteUrl);
      toast.success('Invite link copied');
    } catch {
      toast.error('Could not copy the link');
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
      const msg = String(e?.message || '');
      if (/email_send_failed|502|non-2xx/i.test(msg)) {
        toast.error('Invitation created, but the email could not be sent', {
          description: inviteUrl ? 'Copy the invite link and share it directly.' : undefined,
        });
      } else {
        toast.error(msg || 'Could not resend invitation');
      }
      onChanged?.();
    } finally {
      setBusy(null);
    }
  };

  return (
    <Card className="bg-muted/30">
      <CardContent className="p-4 space-y-2.5">
        <div className="flex items-center gap-2 min-w-0">
          <Mail className="h-4 w-4 text-muted-foreground shrink-0" />
          <p className="font-medium text-sm truncate min-w-0" title={invitation.invited_email}>
            {middleTruncate(invitation.invited_email)}
          </p>
          <Badge
            className="ml-auto shrink-0 whitespace-nowrap"
            variant={
              effectiveStatus === 'expired'
                ? 'destructive'
                : effectiveStatus === 'accepted'
                  ? 'default'
                  : 'secondary'
            }
          >
            {statusLabel[effectiveStatus] || effectiveStatus}
          </Badge>
        </div>

        <p className="text-xs text-muted-foreground">
          Sent {format(new Date(invitation.created_at), 'd MMM')}
          {expired ? ' · expired' : ` · expires ${format(new Date(invitation.expires_at), 'd MMM')}`}
        </p>

        {invitation.status === 'pending' && (
          <div className="flex flex-wrap items-center gap-1">
            <Button size="sm" variant="ghost" className="h-8 px-2 text-xs" disabled={busy !== null} onClick={handleResend}>
              <Send className="h-3.5 w-3.5 mr-1.5" />
              {busy === 'resend' ? 'Sending…' : 'Resend'}
            </Button>
            {inviteUrl && (
              <Button size="sm" variant="ghost" className="h-8 px-2 text-xs" onClick={handleCopy}>
                <Link2 className="h-3.5 w-3.5 mr-1.5" />
                Copy link
              </Button>
            )}
            <Button
              size="sm"
              variant="ghost"
              className="h-8 px-2 text-xs text-muted-foreground hover:text-destructive"
              disabled={busy !== null}
              onClick={handleCancel}
            >
              <X className="h-3.5 w-3.5 mr-1.5" />
              Cancel
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
