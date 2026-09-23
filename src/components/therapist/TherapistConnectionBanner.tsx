import { useState, useEffect } from 'react';
import { channelId } from '@/lib/realtime';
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
  const { t } = useTranslation('common');
  const navigate = useNavigate();

  useEffect(() => {
    fetchPendingInvites();

    if (!userId) return;
    const channel = supabase
      .channel(`pending-invites-${userId}-${channelId()}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'therapist_clients',
          filter: `client_user_id=eq.${userId}`,
        },
        () => fetchPendingInvites()
      )
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [userId]);

  const fetchPendingInvites = async () => {
    try {
      const { data, error } = await supabase
        .from('therapist_clients')
        .select('id, therapist_user_id, invited_at')
        .eq('client_user_id', userId)
        .eq('status', 'pending');

      if (error) throw error;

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

      if (accept) {
        toast.success(t('myTherapist.connectionAccepted'));
        navigate('/my-therapist');
      } else {
        toast.success(t('myTherapist.inviteDeclined'));
        setPendingInvites(prev => prev.filter(invite => invite.id !== inviteId));
        onConnectionChange?.();
      }
    } catch (error) {
      console.error('Error responding to invite:', error);
      toast.error(t('errors.generic'));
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
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="p-2 rounded-full bg-primary/10 shrink-0">
                  <UserPlus className="h-5 w-5 text-primary" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1">
                    <p className="font-medium">{t('myTherapist.connectionRequest')}</p>
                    <FeatureInfo info="Connect with a licensed therapist for professional guidance alongside your self-help journey." />
                  </div>
                  <p className="text-sm text-muted-foreground truncate">
                    {t('myTherapist.wantsToConnect', {
                      name: invite.therapistNickname || t('myTherapist.aTherapist'),
                    })}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 self-start sm:self-auto shrink-0">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleResponse(invite.id, false)}
                  disabled={processingId === invite.id}
                >
                  <X className="h-4 w-4 mr-1" />
                  {t('myTherapist.decline')}
                </Button>
                <Button
                  size="sm"
                  onClick={() => handleResponse(invite.id, true)}
                  disabled={processingId === invite.id}
                >
                  <Check className="h-4 w-4 mr-1" />
                  {t('myTherapist.accept')}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};
