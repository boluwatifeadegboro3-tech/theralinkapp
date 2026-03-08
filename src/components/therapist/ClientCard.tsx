import { memo, useState } from 'react';
import { Link } from 'react-router-dom';
import { TrendingUp, TrendingDown, Minus, Brain, MessageCircle, Video, ChevronRight, MoreVertical, UserX } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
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
import { formatDistanceToNow } from 'date-fns';
import { subDays } from 'date-fns';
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

  // Mood colour dot — uses semantic tokens where possible
  const moodDotClass = !client.lastCheckIn
    ? 'bg-muted'
    : client.lastCheckIn.mood_int >= 7
    ? 'bg-[hsl(var(--success,142_70%_45%))]'
    : client.lastCheckIn.mood_int >= 4
    ? 'bg-[hsl(var(--warning,38_92%_50%))]'
    : 'bg-destructive';

  // Relative last check-in
  const lastCheckInRelative = client.lastCheckIn
    ? formatDistanceToNow(new Date(client.lastCheckIn.created_at), { addSuffix: true })
    : null;

  // Weekly check-in count (last 7 days) — derived from pendingAssignments as proxy if unavailable
  const hasHighRisk = client.hasRiskFlag;

  return (
    <>
      <Card className={`hover:border-primary/30 transition-colors ${hasHighRisk ? 'border-destructive/40 bg-destructive/5' : ''}`}>
        <CardContent className="p-4">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-3 min-w-0">
              {/* Mood dot */}
              <div className="relative shrink-0">
                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                  <span className="text-lg font-semibold text-primary">
                    {clientName[0].toUpperCase()}
                  </span>
                </div>
                <span className={`absolute bottom-0 right-0 w-3.5 h-3.5 rounded-full border-2 border-card ${moodDotClass}`} />
              </div>

              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <p className="font-medium truncate">{clientName}</p>
                  {hasHighRisk && (
                    <Badge variant="destructive" className="text-[10px] px-1.5 py-0 shrink-0">Risk</Badge>
                  )}
                </div>
                <div className="flex items-center flex-wrap gap-x-3 gap-y-0.5 text-xs text-muted-foreground mt-0.5">
                  {client.lastCheckIn && (
                    <span className="flex items-center gap-1">
                  {client.moodTrend === 'up' && <TrendingUp className="h-3 w-3 text-[hsl(var(--success,142_70%_45%))]" />}
                  {client.moodTrend === 'down' && <TrendingDown className="h-3 w-3 text-destructive" />}
                      {client.moodTrend === 'stable' && <Minus className="h-3 w-3" />}
                      Mood {client.lastCheckIn.mood_int}/10
                    </span>
                  )}
                  {client.pendingAssignments !== undefined && client.pendingAssignments > 0 && (
                    <span>{client.pendingAssignments} pending</span>
                  )}
                  {lastCheckInRelative && (
                    <span className="hidden sm:inline">Checked in {lastCheckInRelative}</span>
                  )}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8"
                onClick={() => onChat({ therapistClientId, name: clientName })}
                title="Chat"
              >
                <MessageCircle className="h-4 w-4" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8"
                onClick={() => onVideo({ therapistClientId, name: clientName })}
                title="Schedule Video"
              >
                <Video className="h-4 w-4" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                className="h-8 px-2"
                onClick={() => onGeneratePrep(client.client_user_id)}
              >
                <Brain className="h-3.5 w-3.5 mr-1" />
                Prep
              </Button>
              <Link to={`/therapist/client/${client.client_user_id}`}>
                <Button variant="outline" size="sm" className="h-8">
                  View
                  <ChevronRight className="h-3.5 w-3.5 ml-1" />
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
