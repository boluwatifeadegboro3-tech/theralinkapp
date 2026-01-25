import { memo } from 'react';
import { Link } from 'react-router-dom';
import { TrendingUp, TrendingDown, Minus, Brain, MessageCircle, Video, ChevronRight } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { differenceInDays } from 'date-fns';
import type { Client } from './types';

interface ClientCardProps {
  client: Client;
  onChat: (client: { therapistClientId: string; name: string }) => void;
  onVideo: (client: { therapistClientId: string; name: string }) => void;
  onGeneratePrep: (clientId: string) => void;
}

export const ClientCard = memo(function ClientCard({ client, onChat, onVideo, onGeneratePrep }: ClientCardProps) {
  const clientName = client.profile.nickname || 'Client';
  const therapistClientId = client.therapistClientId || client.id;

  return (
    <Card className="hover:border-primary/30 transition-colors">
      <CardContent className="p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
              <span className="text-lg font-semibold text-primary">
                {clientName[0].toUpperCase()}
              </span>
            </div>
            <div>
              <p className="font-medium">{clientName}</p>
              <div className="flex items-center gap-4 text-sm text-muted-foreground">
                {client.lastCheckIn && (
                  <span className="flex items-center gap-1">
                    {client.moodTrend === 'up' && <TrendingUp className="h-3 w-3 text-success" />}
                    {client.moodTrend === 'down' && <TrendingDown className="h-3 w-3 text-destructive" />}
                    {client.moodTrend === 'stable' && <Minus className="h-3 w-3" />}
                    Mood: {client.lastCheckIn.mood_int}/10
                  </span>
                )}
                {client.pendingAssignments !== undefined && client.pendingAssignments > 0 && (
                  <span>{client.pendingAssignments} pending tasks</span>
                )}
                {client.lastCheckIn && (
                  <span>
                    Last check-in: {differenceInDays(new Date(), new Date(client.lastCheckIn.created_at))} days ago
                  </span>
                )}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => onChat({ therapistClientId, name: clientName })}
              title="Chat"
            >
              <MessageCircle className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => onVideo({ therapistClientId, name: clientName })}
              title="Schedule Video"
            >
              <Video className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onGeneratePrep(client.client_user_id)}
            >
              <Brain className="h-4 w-4 mr-1" />
              Prep
            </Button>
            <Link to={`/therapist/client/${client.client_user_id}`}>
              <Button variant="outline" size="sm">
                View
                <ChevronRight className="h-4 w-4 ml-1" />
              </Button>
            </Link>
          </div>
        </div>
      </CardContent>
    </Card>
  );
});
