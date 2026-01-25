import { Users, Clock, Clipboard, AlertTriangle } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import type { Client, Assignment } from './types';

interface TherapistStatsGridProps {
  activeClients: Client[];
  pendingClients: Client[];
  assignments: Assignment[];
}

export function TherapistStatsGrid({ activeClients, pendingClients, assignments }: TherapistStatsGridProps) {
  const activeAssignments = assignments.filter(a => a.status !== 'completed').length;
  const clientsNeedingAttention = activeClients.filter(c => c.hasRiskFlag).length;

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
              <Users className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-2xl font-bold">{activeClients.length}</p>
              <p className="text-xs text-muted-foreground">Active Clients</p>
            </div>
          </div>
        </CardContent>
      </Card>
      
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-warning/10 flex items-center justify-center">
              <Clock className="h-5 w-5 text-warning" />
            </div>
            <div>
              <p className="text-2xl font-bold">{pendingClients.length}</p>
              <p className="text-xs text-muted-foreground">Pending Invites</p>
            </div>
          </div>
        </CardContent>
      </Card>
      
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-accent/10 flex items-center justify-center">
              <Clipboard className="h-5 w-5 text-accent-foreground" />
            </div>
            <div>
              <p className="text-2xl font-bold">{activeAssignments}</p>
              <p className="text-xs text-muted-foreground">Active Assignments</p>
            </div>
          </div>
        </CardContent>
      </Card>
      
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-destructive/10 flex items-center justify-center">
              <AlertTriangle className="h-5 w-5 text-destructive" />
            </div>
            <div>
              <p className="text-2xl font-bold">{clientsNeedingAttention}</p>
              <p className="text-xs text-muted-foreground">Needs Attention</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
