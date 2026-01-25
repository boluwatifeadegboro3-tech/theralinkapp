import { memo } from 'react';
import { Calendar, AlertTriangle } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import type { Profile } from './types';
import { ROLE_BADGE_STYLES } from './types';

interface UserCardProps {
  profile: Profile;
  role: string;
  onRoleChange: (userId: string, newRole: string) => void;
  onAddStrike: (userId: string, currentStrikes: number) => void;
}

export const UserCard = memo(function UserCard({ profile, role, onRoleChange, onAddStrike }: UserCardProps) {
  const getBadgeStyle = () => ROLE_BADGE_STYLES[role] || '';

  return (
    <div className="p-4 border border-border rounded-lg space-y-3">
      {/* Top row: Name, role badge */}
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <p className="font-medium text-foreground">
              {profile.nickname || 'No nickname'}
            </p>
            <Badge 
              variant={['admin', 'moderator', 'therapist', 'enterprise_admin', 'partner'].includes(role) ? 'default' : 'outline'}
              className={getBadgeStyle()}
            >
              {role === 'enterprise_admin' ? 'enterprise' : role}
            </Badge>
            {profile.strikes_count > 0 && (
              <Badge variant={profile.strikes_count >= 3 ? 'destructive' : 'secondary'}>
                <AlertTriangle className="h-3 w-3 mr-1" />
                {profile.strikes_count} strike{profile.strikes_count > 1 ? 's' : ''}
              </Badge>
            )}
          </div>
          <p className="text-sm text-muted-foreground mt-1">{profile.email}</p>
          <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground">
            <span className="flex items-center gap-1">
              <Calendar className="h-3 w-3" />
              Joined {new Date(profile.created_at).toLocaleDateString()}
            </span>
          </div>
        </div>
      </div>
      
      {/* Bottom row: Actions */}
      <div className="flex items-center gap-3 pt-2 border-t border-border">
        <Select
          value={role}
          onValueChange={(value) => onRoleChange(profile.id, value)}
        >
          <SelectTrigger className="w-32">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="user">User</SelectItem>
            <SelectItem value="moderator">Moderator</SelectItem>
            <SelectItem value="therapist">Therapist</SelectItem>
            <SelectItem value="enterprise_admin">Enterprise Admin</SelectItem>
            <SelectItem value="partner">Partner</SelectItem>
            <SelectItem value="admin">Admin</SelectItem>
          </SelectContent>
        </Select>
        <Button
          variant="outline"
          size="sm"
          onClick={() => onAddStrike(profile.id, profile.strikes_count)}
        >
          +Strike
        </Button>
      </div>
    </div>
  );
});
