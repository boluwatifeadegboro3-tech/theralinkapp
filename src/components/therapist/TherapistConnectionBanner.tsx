import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { UserPlus, Check, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { FeatureInfo } from '@/components/ui/feature-info';
import { Card, CardContent } from '@/components/ui/card';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface PendingInvite {
  id: string;
  therapist_user_id: string;
  invited_at: string;
  therapistNickname?: string;
}

interface TherapistConnectionBannerProps {
  userId: string;
  onConnectionChange?: () => void;
}

export const TherapistConnectionBanner = ({ userId, onConnectionChange }: TherapistConnectionBannerProps) => {
  const [pendingInvites, setPendingInvites] = useState<PendingInvite[]>([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState<string | null>(null);

  useEffect(() => {
    fetchPendingInvites();
  }, [userId]);

  const fetchPendingInvites = async () => {
    try {
      const { data, error } = await supabase
        .from('therapist_clients')
        .select('id, therapist_user_id, invited_at')
        .eq('client_user_id', userId)
        .eq('status', 'pending');

      if (error) throw error;

      // Fetch therapist profiles using secure view (no email exposure)
      if (data && data.length > 0) {
        const therapistIds = data.map(invite => invite.therapist_user_id);
        const { data: profiles } = await supabase
          .from('therapist_profiles_public')
          .select('id, nickname')
          .in('id', therapistIds);

        const enrichedInvites = data.map(invite => {
          const profile = profiles?.find(p => p.id === invite.therapist_user_id);
          return {
            ...invite,
            // Email removed for privacy - therapist nicknames are sufficient for connection display
            therapistNickname: profile?.nickname,
          };
        });

        setPendingInvites(enrichedInvites);
      } else {
        setPendingInvites([]);
      }
    } catch (error) {
      console.error('Error fetching pending invites:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleResponse = async (inviteId: string, accept: boolean) => {
    setProcessingId(inviteId);
    try {
      const { error } = await supabase
        .from('therapist_clients')
        .update({
          status: accept ? 'active' : 'ended',
          connected_at: accept ? new Date().toISOString() : null,
        })
        .eq('id', inviteId);

      if (error) throw error;

      // Notify therapist about the response
      try {
        const invite = pendingInvites.find(i => i.id === inviteId);
        await supabase.functions.invoke('send-connection-notification', {
          body: {
            therapistId: invite?.therapist_user_id,
            clientNickname: null,
            type: accept ? 'accepted' : 'declined',
          },
        });
      } catch (notifyErr) {
        console.warn('Failed to send connection notification:', notifyErr);
      }

      toast.success(accept ? 'Therapist connection accepted!' : 'Invitation declined');
      setPendingInvites(prev => prev.filter(invite => invite.id !== inviteId));
      onConnectionChange?.();
    } catch (error) {
      console.error('Error responding to invite:', error);
      toast.error('Failed to respond to invitation');
    } finally {
      setProcessingId(null);
    }
  };

  if (loading || pendingInvites.length === 0) return null;

  return (
    <div className="space-y-3">
      {pendingInvites.map(invite => (
        <Card key={invite.id} className="border-primary/30 bg-primary/5">
          <CardContent className="p-4">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-full bg-primary/10">
                  <UserPlus className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <div className="flex items-center gap-1">
                    <p className="font-medium">Therapist Connection Request</p>
                    <FeatureInfo info="Connect with a licensed therapist for professional guidance alongside your self-help journey." />
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {invite.therapistNickname || 'A therapist'} wants to connect with you
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleResponse(invite.id, false)}
                  disabled={processingId === invite.id}
                >
                  <X className="h-4 w-4 mr-1" />
                  Decline
                </Button>
                <Button
                  size="sm"
                  onClick={() => handleResponse(invite.id, true)}
                  disabled={processingId === invite.id}
                >
                  <Check className="h-4 w-4 mr-1" />
                  Accept
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};
