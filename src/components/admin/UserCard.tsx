import { memo, useState } from 'react';
import { Calendar, AlertTriangle, Trash2, Gift, X, ShieldOff, ShieldCheck, Ban } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { format } from '@/lib/dateFormat';
import type { Profile } from './types';
import { ROLE_BADGE_STYLES } from './types';

interface FeatureGrant {
  id: string;
  user_id: string;
  grant_type: string;
  note: string | null;
  expires_at: string | null;
}

interface UserCardProps {
  profile: Profile;
  role: string;
  hasGrant: boolean;
  onRoleChange: (userId: string, newRole: string) => void;
  onAddStrike: (userId: string, currentStrikes: number) => void;
  onDeleteAccount?: (userId: string) => void;
  onGrantPremium: (userId: string, note: string, expiresAt: string | null) => void;
  onRevokePremium: (userId: string) => void;
  onModerationChange?: () => void;
}

export const UserCard = memo(function UserCard({
  profile, role, hasGrant, onRoleChange, onAddStrike, onDeleteAccount, onGrantPremium, onRevokePremium, onModerationChange
}: UserCardProps) {
  const { toast } = useToast();
  const getBadgeStyle = () => ROLE_BADGE_STYLES[role] || '';
  const [deleting, setDeleting] = useState(false);
  const [grantNote, setGrantNote] = useState('');
  const [grantExpiry, setGrantExpiry] = useState('');
  const [grantOpen, setGrantOpen] = useState(false);
  const [moderateOpen, setModerateOpen] = useState(false);
  const [moderateReason, setModerateReason] = useState('');
  const [customDays, setCustomDays] = useState('');
  const [moderating, setModerating] = useState(false);

  const isBanned = !!profile.is_banned;
  const isSuspended = profile.suspended_until && new Date(profile.suspended_until) > new Date();

  const callModeration = async (
    action: 'ban' | 'suspend' | 'clear',
    suspendDays?: number,
  ) => {
    setModerating(true);
    let suspendedUntil: string | null = null;
    if (action === 'suspend' && suspendDays && suspendDays > 0) {
      const d = new Date();
      d.setDate(d.getDate() + suspendDays);
      suspendedUntil = d.toISOString();
    }
    const { error } = await supabase.rpc('admin_set_user_moderation' as any, {
      p_user_id: profile.id,
      p_action: action,
      p_suspended_until: suspendedUntil,
      p_reason: moderateReason.trim() || null,
    });
    setModerating(false);
    if (error) {
      toast({ title: 'Failed', description: error.message, variant: 'destructive' });
      return;
    }
    toast({
      title:
        action === 'ban' ? 'User banned' :
        action === 'suspend' ? `User suspended for ${suspendDays} day${suspendDays === 1 ? '' : 's'}` :
        'Moderation cleared',
    });
    setModerateOpen(false);
    setModerateReason('');
    setCustomDays('');
    onModerationChange?.();
  };

  const handleDelete = async () => {
    setDeleting(true);
    await onDeleteAccount?.(profile.id);
    setDeleting(false);
  };

  const handleGrant = () => {
    onGrantPremium(profile.id, grantNote, grantExpiry || null);
    setGrantOpen(false);
    setGrantNote('');
    setGrantExpiry('');
  };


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
            {hasGrant && (
              <Badge variant="secondary" className="text-xs">
                <Gift className="h-3 w-3 mr-1" />
                Free Premium
              </Badge>
            )}
            {profile.strikes_count > 0 && (
              <Badge variant={profile.strikes_count >= 3 ? 'destructive' : 'secondary'}>
                <AlertTriangle className="h-3 w-3 mr-1" />
                {profile.strikes_count} strike{profile.strikes_count > 1 ? 's' : ''}
              </Badge>
            )}
            {isBanned && (
              <Badge variant="destructive">
                <Ban className="h-3 w-3 mr-1" /> Banned
              </Badge>
            )}
            {!isBanned && isSuspended && (
              <Badge variant="destructive" className="bg-orange-600 hover:bg-orange-600">
                <ShieldOff className="h-3 w-3 mr-1" />
                Suspended until {format(new Date(profile.suspended_until!), 'MMM d')}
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
      <div className="flex items-center gap-2 pt-2 border-t border-border flex-wrap">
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

        {/* Grant/Revoke Premium */}
        {hasGrant ? (
          <Button
            variant="outline"
            size="sm"
            onClick={() => onRevokePremium(profile.id)}
            className="text-muted-foreground"
          >
            <X className="h-3 w-3 mr-1" />
            Revoke Premium
          </Button>
        ) : (
          <Popover open={grantOpen} onOpenChange={setGrantOpen}>
            <PopoverTrigger asChild>
              <Button variant="outline" size="sm">
                <Gift className="h-3 w-3 mr-1" />
                Grant Premium
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-72" align="start">
              <div className="space-y-3">
                <div>
                  <h4 className="font-medium text-sm">Grant Free Premium</h4>
                  <p className="text-xs text-muted-foreground mt-0.5">Give this user premium features without a subscription.</p>
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">Note (optional)</Label>
                  <Input
                    placeholder="e.g. Beta tester, Support case"
                    value={grantNote}
                    onChange={e => setGrantNote(e.target.value)}
                    className="h-8 text-sm"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">Expires on (optional)</Label>
                  <Input
                    type="date"
                    value={grantExpiry}
                    onChange={e => setGrantExpiry(e.target.value)}
                    className="h-8 text-sm"
                  />
                </div>
                <div className="flex gap-2">
                  <Button size="sm" className="flex-1" onClick={handleGrant}>
                    Confirm
                  </Button>
                  <Button size="sm" variant="outline" className="flex-1" onClick={() => setGrantOpen(false)}>
                    Cancel
                  </Button>
                </div>
              </div>
            </PopoverContent>
          </Popover>
        )}

        {/* Moderate (Suspend / Ban) */}
        <Popover open={moderateOpen} onOpenChange={setModerateOpen}>
          <PopoverTrigger asChild>
            <Button variant="outline" size="sm" className={isBanned || isSuspended ? 'text-destructive border-destructive/40' : ''}>
              {isBanned || isSuspended ? <ShieldCheck className="h-3 w-3 mr-1" /> : <ShieldOff className="h-3 w-3 mr-1" />}
              Moderate
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-80" align="start">
            <div className="space-y-3">
              <div>
                <h4 className="font-medium text-sm">Moderate {profile.nickname || profile.email}</h4>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Suspend temporarily or ban permanently. They'll be signed out and blocked from signing in.
                </p>
              </div>

              {(isBanned || isSuspended) && (
                <Button
                  size="sm"
                  variant="outline"
                  className="w-full"
                  disabled={moderating}
                  onClick={() => callModeration('clear')}
                >
                  <ShieldCheck className="h-3.5 w-3.5 mr-1.5" />
                  Lift {isBanned ? 'ban' : 'suspension'}
                </Button>
              )}

              <div className="space-y-1">
                <Label className="text-xs">Reason (shown in logs)</Label>
                <Input
                  placeholder="Optional"
                  value={moderateReason}
                  onChange={(e) => setModerateReason(e.target.value)}
                  className="h-8 text-sm"
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs">Suspend for</Label>
                <div className="grid grid-cols-3 gap-1.5">
                  <Button size="sm" variant="outline" disabled={moderating} onClick={() => callModeration('suspend', 1)}>24h</Button>
                  <Button size="sm" variant="outline" disabled={moderating} onClick={() => callModeration('suspend', 7)}>7d</Button>
                  <Button size="sm" variant="outline" disabled={moderating} onClick={() => callModeration('suspend', 30)}>30d</Button>
                </div>
                <div className="flex gap-1.5">
                  <Input
                    type="number"
                    min={1}
                    placeholder="Custom days"
                    value={customDays}
                    onChange={(e) => setCustomDays(e.target.value)}
                    className="h-8 text-sm"
                  />
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={moderating || !customDays || Number(customDays) < 1}
                    onClick={() => callModeration('suspend', Number(customDays))}
                  >
                    Suspend
                  </Button>
                </div>
              </div>

              <div className="pt-2 border-t border-border">
                <Button
                  size="sm"
                  variant="destructive"
                  className="w-full"
                  disabled={moderating}
                  onClick={() => callModeration('ban')}
                >
                  <Ban className="h-3.5 w-3.5 mr-1.5" />
                  Ban permanently
                </Button>
              </div>
            </div>
          </PopoverContent>
        </Popover>



        {onDeleteAccount && (
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="destructive" size="sm" disabled={deleting}>
                <Trash2 className="h-4 w-4 mr-1" />
                Delete
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Delete User Account</AlertDialogTitle>
                <AlertDialogDescription>
                  This will permanently delete {profile.nickname || profile.email}'s account and all their data. This action cannot be undone.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={handleDelete} disabled={deleting} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                  {deleting ? 'Deleting...' : 'Delete Account'}
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        )}
      </div>
    </div>
  );
});
