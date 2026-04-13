import { Users } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import type { Circle, AgendaTemplate, Profile } from './types';
import { useTranslation } from 'react-i18next';

interface CirclesTabProps {
  circles: Circle[];
  agendaTemplates: AgendaTemplate[];
  moderators: Profile[];
  getModeratorName: (userId: string | null) => string;
  onAssignAgenda: (circleId: string, agendaId: string | null) => void;
  onAssignModerator: (circleId: string, moderatorId: string | null) => void;
}

export function CirclesTab({
  circles,
  agendaTemplates,
  moderators,
  getModeratorName,
  onAssignAgenda,
  onAssignModerator,
}: CirclesTabProps) {
  const { t } = useTranslation('admin');

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Users className="h-5 w-5 text-primary" />
          Circle Management
        </CardTitle>
        <CardDescription>
          Assign agenda templates and moderators to peer circles.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {circles.map((circle) => (
            <div 
              key={circle.id}
              className="p-4 border border-border rounded-lg space-y-3"
            >
              <div>
                <p className="font-medium text-foreground">{circle.title}</p>
                <p className="text-sm text-muted-foreground">{circle.topic}</p>
              </div>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-border">
                {/* Agenda selector */}
                <div>
                  <label className="text-xs text-muted-foreground mb-1 block">Agenda Template</label>
                  <Select
                    value={circle.agenda_template_id || 'none'}
                    onValueChange={(value) => onAssignAgenda(circle.id, value)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select agenda" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">No agenda</SelectItem>
                      {agendaTemplates.map((agenda) => (
                        <SelectItem key={agenda.id} value={agenda.id}>
                          {agenda.agenda_title}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                
                {/* Moderator selector */}
                <div>
                  <label className="text-xs text-muted-foreground mb-1 block">Moderator</label>
                  <Select
                    value={circle.moderator_user_id || 'none'}
                    onValueChange={(value) => onAssignModerator(circle.id, value)}
                  >
                    <SelectTrigger>
                      <SelectValue>
                        {getModeratorName(circle.moderator_user_id)}
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">No moderator</SelectItem>
                      {moderators.map((mod) => (
                        <SelectItem key={mod.id} value={mod.id}>
                          {mod.nickname || mod.email}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
          ))}
          {circles.length === 0 && (
            <p className="text-center text-muted-foreground py-8">
              No circles found.
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
