import { memo, useState } from 'react';
import { Link } from 'react-router-dom';
import { TrendingUp, TrendingDown, Minus, Brain, MessageCircle, Video, ChevronRight, MoreVertical, UserX } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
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
import { differenceInDays } from 'date-fns';
import type { Client } from './types';

interface ClientCardProps {
  client: Client;
  onChat: (client: { therapistClientId: string; name: string }) => void;
  onVideo: (client: { therapistClientId: string; name: string }) => void;
  onGeneratePrep: (clientId: string) => void;
  onRemoveClient?: (clientUserId: string) => void;
}

export const ClientCard = memo(function ClientCard({ client, onChat, onVideo, onGeneratePrep, onRemoveClient }: ClientCardProps) {
  const [removeDialogOpen, setRemoveDialogOpen] = useState(false);
  const clientName = client.profile.nickname || 'Client';
  const therapistClientId = client.therapistClientId || client.id;

  return (
    <>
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
              {onRemoveClient && (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="h-8 w-8">
                      <MoreVertical className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem
                      className="text-destructive focus:text-destructive"
                      onClick={() => setRemoveDialogOpen(true)}
                    >
                      <UserX className="h-4 w-4 mr-2" />
                      Remove Client
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      <AlertDialog open={removeDialogOpen} onOpenChange={setRemoveDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remove Client?</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to remove {clientName} from your client list? 
              They will no longer be able to communicate with you through the platform.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                onRemoveClient?.(client.client_user_id);
                setRemoveDialogOpen(false);
              }}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Remove Client
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
});
