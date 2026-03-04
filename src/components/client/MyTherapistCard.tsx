import { useState, useEffect } from 'react';
import { UserCheck, UserX, MessageCircle, Clock, CheckCircle2, XCircle } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { useToast } from '@/hooks/use-toast';
import { ChatDrawer } from '@/components/communication';

interface TherapistInfo {
  connectionId: string;
  therapistUserId: string;
  therapistName: string;
  therapistAvatar: string | null;
  therapistBio: string | null;
  status: 'pending' | 'active';
}

export function MyTherapistCard() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [therapist, setTherapist] = useState<TherapistInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [acting, setActing] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);

  const fetchTherapist = async () => {
    if (!user) return;
    const { data } = await supabase
      .from('therapist_clients')
      .select('id, therapist_user_id, status')
      .eq('client_user_id', user.id)
      .in('status', ['pending', 'active'])
      .order('status', { ascending: false }) // active first
      .limit(1)
      .maybeSingle();

    if (data) {
      const { data: profile } = await supabase
        .from('profiles')
        .select('nickname, email, therapist_avatar_url, therapist_bio')
        .eq('id', data.therapist_user_id)
        .single();

      setTherapist({
        connectionId: data.id,
        therapistUserId: data.therapist_user_id,
        therapistName: profile?.nickname || profile?.email || 'Your Therapist',
        therapistAvatar: profile?.therapist_avatar_url || null,
        therapistBio: profile?.therapist_bio || null,
        status: data.status as 'pending' | 'active',
      });
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchTherapist();
  }, [user]);

  const handleAccept = async () => {
    if (!therapist) return;
    setActing(true);
    const { error } = await supabase
      .from('therapist_clients')
      .update({ status: 'active', connected_at: new Date().toISOString() })
      .eq('id', therapist.connectionId);

    if (error) {
      toast({ title: 'Error', description: 'Failed to accept invitation.', variant: 'destructive' });
    } else {
      toast({ title: 'Connected!', description: `You are now connected with ${therapist.therapistName}.` });
      // Trigger notification edge function
      await supabase.functions.invoke('send-connection-notification', {
        body: { therapistClientId: therapist.connectionId, action: 'accepted' },
      }).catch(() => {}); // fire-and-forget
      fetchTherapist();
    }
    setActing(false);
  };

  const handleDecline = async () => {
    if (!therapist) return;
    setActing(true);
    const { error } = await supabase
      .from('therapist_clients')
      .update({ status: 'ended' })
      .eq('id', therapist.connectionId);

    if (error) {
      toast({ title: 'Error', description: 'Failed to decline invitation.', variant: 'destructive' });
    } else {
      toast({ title: 'Invitation declined', description: 'The therapist invite has been declined.' });
      await supabase.functions.invoke('send-connection-notification', {
        body: { therapistClientId: therapist.connectionId, action: 'declined' },
      }).catch(() => {});
      setTherapist(null);
    }
    setActing(false);
  };

  if (loading || !therapist) return null;

  const initials = therapist.therapistName.slice(0, 2).toUpperCase();

  return (
    <>
      <Card className="border-primary/20">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-base">
            <UserCheck className="h-5 w-5 text-primary" />
            My Therapist
            {therapist.status === 'pending' && (
              <Badge variant="outline" className="ml-auto border-border text-muted-foreground">
                <Clock className="h-3 w-3 mr-1" />
                Invite Pending
              </Badge>
            )}
            {therapist.status === 'active' && (
              <Badge variant="outline" className="ml-auto border-primary text-primary">
                <CheckCircle2 className="h-3 w-3 mr-1" />
                Connected
              </Badge>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-3">
            <Avatar className="h-12 w-12">
              {therapist.therapistAvatar && <AvatarImage src={therapist.therapistAvatar} />}
              <AvatarFallback className="bg-primary/10 text-primary font-semibold">{initials}</AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <p className="font-semibold truncate">{therapist.therapistName}</p>
              {therapist.therapistBio && (
                <p className="text-sm text-muted-foreground line-clamp-2">{therapist.therapistBio}</p>
              )}
              {!therapist.therapistBio && (
                <p className="text-sm text-muted-foreground">Licensed Therapist</p>
              )}
            </div>
          </div>

          {therapist.status === 'pending' && (
            <div className="rounded-lg bg-muted border border-border p-3">
              <p className="text-sm text-foreground font-medium mb-1">
                Therapist invite received
              </p>
              <p className="text-xs text-muted-foreground">
                {therapist.therapistName} has invited you to connect. Accept to start your therapy journey.
              </p>
            </div>
          )}

          <div className="flex gap-2">
            {therapist.status === 'pending' && (
              <>
                <Button
                  onClick={handleAccept}
                  disabled={acting}
                  className="flex-1 gap-2"
                  size="sm"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  Accept Invite
                </Button>
                <Button
                  onClick={handleDecline}
                  disabled={acting}
                  variant="outline"
                  className="flex-1 gap-2 border-destructive/50 text-destructive hover:bg-destructive/10"
                  size="sm"
                >
                  <XCircle className="h-4 w-4" />
                  Decline
                </Button>
              </>
            )}

            {therapist.status === 'active' && (
              <Button
                onClick={() => setChatOpen(true)}
                className="flex-1 gap-2"
                size="sm"
              >
                <MessageCircle className="h-4 w-4" />
                Message Therapist
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {therapist.status === 'active' && (
        <ChatDrawer
          open={chatOpen}
          onOpenChange={setChatOpen}
          therapistClientId={therapist.connectionId}
          otherPartyName={therapist.therapistName}
        />
      )}
    </>
  );
}
