import { useState, useEffect } from 'react';
import { MessageCircle, Video, MoreVertical, UserX } from 'lucide-react';
import { FeatureInfo } from '@/components/ui/feature-info';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { ChatDrawer, VideoSessionCard } from '@/components/communication';
import { VideoSession, useVideoSessions } from '@/hooks/useVideoSessions';
import { useTherapistClientChat } from '@/hooks/useTherapistClientChat';
import { useToast } from '@/hooks/use-toast';
import { useTranslation } from 'react-i18next';

interface TherapistConnection {
  id: string;
  therapist_user_id: string;
  therapistName: string;
}

export function TherapistChatWidget() {
  const { t } = useTranslation('therapist');
  const { user } = useAuth();
  const [connection, setConnection] = useState<TherapistConnection | null>(null);
  const [loading, setLoading] = useState(true);
  const [chatOpen, setChatOpen] = useState(false);

  const fetchConnection = async () => {
    if (!user) return;
    const { data } = await supabase
      .from('therapist_clients')
      .select('id, therapist_user_id')
      .eq('client_user_id', user.id)
      .eq('status', 'active')
      .maybeSingle();

    if (data) {
      const { data: profileData } = await supabase
        .from('profiles')
        .select('nickname, email')
        .eq('id', data.therapist_user_id)
        .single();

      setConnection({
        id: data.id,
        therapist_user_id: data.therapist_user_id,
        therapistName: profileData?.nickname || profileData?.email || 'Your Therapist',
      });
    } else {
      setConnection(null);
    }
    setLoading(false);
  };

  useEffect(() => {
    if (!user) return;
    fetchConnection();

    const channel = supabase
      .channel(`therapist-chat-widget-${user.id}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'therapist_clients',
          filter: `client_user_id=eq.${user.id}`,
        },
        () => fetchConnection()
      )
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const handleDisconnect = () => {
    setConnection(null);
  };

  if (loading || !connection) {
    return null;
  }

  return (
    <>
      <TherapistChatCard 
        connection={connection} 
        onOpenChat={() => setChatOpen(true)} 
        onDisconnect={handleDisconnect}
      />
      <ChatDrawer
        open={chatOpen}
        onOpenChange={setChatOpen}
        therapistClientId={connection.id}
        otherPartyName={connection.therapistName}
      />
    </>
  );
}

function TherapistChatCard({
  connection,
  onOpenChat,
  onDisconnect,
}: {
  connection: TherapistConnection;
  onOpenChat: () => void;
  onDisconnect: () => void;
}) {
  const { toast } = useToast();
  const [disconnectDialogOpen, setDisconnectDialogOpen] = useState(false);
  const [disconnecting, setDisconnecting] = useState(false);

  const { unreadCount } = useTherapistClientChat({
    therapistClientId: connection.id,
  });

  const { upcomingSessions, getJoinUrl } = useVideoSessions({
    therapistClientId: connection.id,
  });

  const handleJoinVideo = (session: VideoSession) => {
    window.open(getJoinUrl(session), '_blank');
  };

  const handleDisconnect = async () => {
    setDisconnecting(true);
    const { data, error } = await supabase
      .from('therapist_clients')
      .update({ status: 'ended' })
      .eq('id', connection.id)
      .select('id');

    if (error || !data || data.length === 0) {
      toast({
        title: 'Error',
        description: 'Failed to disconnect from therapist. Please try again or contact support.',
        variant: 'destructive',
      });
    } else {
      toast({
        title: 'Disconnected',
        description: 'You have been disconnected from your therapist.',
      });
      onDisconnect();
    }
    setDisconnecting(false);
    setDisconnectDialogOpen(false);
  };

  const nextSession = upcomingSessions[0];

  return (
    <>
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center justify-between text-base">
            <span className="flex items-center gap-2">
              <MessageCircle className="h-5 w-5" />
              Therapist Connection
              <FeatureInfo info="Send secure messages to your connected therapist." />
            </span>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="h-8 w-8">
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem
                  className="text-destructive focus:text-destructive"
                  onClick={() => setDisconnectDialogOpen(true)}
                >
                  <UserX className="h-4 w-4 mr-2" />
                  Disconnect from Therapist
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">{connection.therapistName}</p>
              <p className="text-sm text-muted-foreground">Your therapist</p>
            </div>
            <Button onClick={onOpenChat} className="gap-2">
              <MessageCircle className="h-4 w-4" />
              Chat
              {unreadCount > 0 && (
                <Badge variant="destructive" className="ml-1 h-5 w-5 p-0 justify-center">
                  {unreadCount}
                </Badge>
              )}
            </Button>
          </div>

          {nextSession && (
            <div className="pt-2 border-t">
              <p className="text-sm font-medium flex items-center gap-2 mb-2">
                <Video className="h-4 w-4" />
                Upcoming Session
              </p>
              <VideoSessionCard
                session={nextSession}
                onJoin={handleJoinVideo}
                showCancelButton={false}
              />
            </div>
          )}
        </CardContent>
      </Card>

      <AlertDialog open={disconnectDialogOpen} onOpenChange={setDisconnectDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Disconnect from Therapist?</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to disconnect from {connection.therapistName}? 
              You will no longer be able to chat or schedule sessions with them.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDisconnect}
              disabled={disconnecting}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {disconnecting ? 'Disconnecting...' : 'Disconnect'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
