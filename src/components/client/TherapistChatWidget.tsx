import { useState, useEffect } from 'react';
import { MessageCircle, Video, Calendar } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { ChatDrawer, VideoSessionCard } from '@/components/communication';
import { useVideoSessions, VideoSession } from '@/hooks/useVideoSessions';
import { useTherapistClientChat } from '@/hooks/useTherapistClientChat';

interface TherapistConnection {
  id: string;
  therapist_user_id: string;
  therapistName: string;
}

export function TherapistChatWidget() {
  const { user } = useAuth();
  const [connection, setConnection] = useState<TherapistConnection | null>(null);
  const [loading, setLoading] = useState(true);
  const [chatOpen, setChatOpen] = useState(false);

  useEffect(() => {
    if (!user) return;

    const fetchConnection = async () => {
      const { data } = await supabase
        .from('therapist_clients')
        .select('id, therapist_user_id')
        .eq('client_user_id', user.id)
        .eq('status', 'active')
        .single();

      if (data) {
        // Get therapist profile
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
      }
      setLoading(false);
    };

    fetchConnection();
  }, [user]);

  if (loading || !connection) {
    return null;
  }

  return (
    <>
      <TherapistChatCard connection={connection} onOpenChat={() => setChatOpen(true)} />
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
}: {
  connection: TherapistConnection;
  onOpenChat: () => void;
}) {
  const { unreadCount } = useTherapistClientChat({
    therapistClientId: connection.id,
  });

  const { upcomingSessions, getJitsiUrl } = useVideoSessions({
    therapistClientId: connection.id,
  });

  const handleJoinVideo = (roomName: string) => {
    window.open(getJitsiUrl(roomName), '_blank');
  };

  const nextSession = upcomingSessions[0];

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <MessageCircle className="h-5 w-5" />
          Therapist Connection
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
  );
}
