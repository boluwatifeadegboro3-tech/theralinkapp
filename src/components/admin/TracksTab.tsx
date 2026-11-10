import { Layers } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import type { Track, TrackAssignment, Profile } from './types';
import { useTranslation } from 'react-i18next';

interface TracksTabProps {
  tracks: Track[];
  trackAssignments: TrackAssignment[];
  moderators: Profile[];
  profiles: Profile[];
  getTrackAssignments: (trackId: string) => TrackAssignment[];
  onAssignTrackModerator: (trackId: string, moderatorId: string | null) => void;
  onRemoveTrackAssignment: (assignmentId: string) => void;
}

export function TracksTab({
  tracks,
  trackAssignments,
  moderators,
  profiles,
  getTrackAssignments,
  onAssignTrackModerator,
  onRemoveTrackAssignment,
}: TracksTabProps) {
  const { t } = useTranslation('admin');

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Layers className="h-5 w-5 text-primary" />
          {t('tracksTab.title')}
        </CardTitle>
        <CardDescription>
          {t('tracksTab.description')}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {tracks.map((track) => {
            const assignments = getTrackAssignments(track.id);
            return (
              <div 
                key={track.id}
                className="p-4 border border-border rounded-lg space-y-3"
              >
                <div>
                  <p className="font-medium text-foreground">{track.name}</p>
                  <p className="text-sm text-muted-foreground">{track.description || t('tracksTab.noDescription')}</p>
                </div>
                
                {/* Current assignments */}
                {assignments.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {assignments.map((assignment) => {
                      const mod = profiles.find(p => p.id === assignment.moderator_user_id);
                      return (
                        <Badge key={assignment.id} variant="secondary" className="flex items-center gap-1">
                          {mod?.nickname || mod?.email || t('tracksTab.unknown')}
                          <button
                            onClick={() => onRemoveTrackAssignment(assignment.id)}
                            className="ml-1 hover:text-destructive"
                          >
                            ×
                          </button>
                        </Badge>
                      );
                    })}
                  </div>
                )}
                
                {/* Add moderator dropdown */}
                <div className="pt-2 border-t border-border">
                  <label className="text-xs text-muted-foreground mb-1 block">{t('tracksTab.addModeratorLabel')}</label>
                  <Select
                    value=""
                    onValueChange={(value) => onAssignTrackModerator(track.id, value)}
                  >
                    <SelectTrigger className="w-full max-w-xs" aria-label={t('tracksTab.addModeratorLabel')}>
                      <SelectValue placeholder={t('tracksTab.selectModeratorPlaceholder')} />
                    </SelectTrigger>
                    <SelectContent>
                      {moderators
                        .filter(mod => !assignments.some(a => a.moderator_user_id === mod.id))
                        .map((mod) => (
                          <SelectItem key={mod.id} value={mod.id}>
                            {mod.nickname || mod.email}
                          </SelectItem>
                        ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            );
          })}
          {tracks.length === 0 && (
            <p className="text-center text-muted-foreground py-8">
              {t('tracksTab.noTracksFound')}
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
