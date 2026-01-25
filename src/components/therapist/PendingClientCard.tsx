import { Mail } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { format } from 'date-fns';
import type { Client } from './types';

interface PendingClientCardProps {
  client: Client;
}

export function PendingClientCard({ client }: PendingClientCardProps) {
  return (
    <Card className="bg-muted/30">
      <CardContent className="p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center">
              <Mail className="h-5 w-5 text-muted-foreground" />
            </div>
            <div>
              <p className="font-medium">Pending Client</p>
              <p className="text-sm text-muted-foreground">
                Invited {format(new Date(client.invited_at), 'MMM d, yyyy')}
              </p>
            </div>
          </div>
          <Badge variant="secondary">Pending</Badge>
        </div>
      </CardContent>
    </Card>
  );
}
