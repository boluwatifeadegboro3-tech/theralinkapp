import { useState } from 'react';
import { Users, Crown, MoreVertical, UserMinus, Shield } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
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
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { format } from 'date-fns';

interface Member {
  id: string;
  user_id: string;
  role: string;
  joined_at: string;
  profile?: {
    nickname: string | null;
    email: string;
  };
}

interface OrgMemberListProps {
  members: Member[];
  isAdmin: boolean;
  organizationId: string;
  onRefresh: () => void;
}

export function OrgMemberList({ members, isAdmin, organizationId, onRefresh }: OrgMemberListProps) {
  const { toast } = useToast();
  const [confirmRemove, setConfirmRemove] = useState<Member | null>(null);
  const [loading, setLoading] = useState(false);

  const handleRemoveMember = async () => {
    if (!confirmRemove) return;

    setLoading(true);
    try {
      // Remove from organization_members
      const { error } = await supabase
        .from('organization_members')
        .delete()
        .eq('id', confirmRemove.id);

      if (error) throw error;

      // Clear organization_id from profile
      await supabase
        .from('profiles')
        .update({ organization_id: null })
        .eq('id', confirmRemove.user_id);

      // Decrement used_seats on the license
      const { data: currentLicense } = await supabase
        .from('organization_licenses')
        .select('id, used_seats')
        .eq('organization_id', organizationId)
        .maybeSingle();

      if (currentLicense && currentLicense.used_seats > 0) {
        await supabase
          .from('organization_licenses')
          .update({ used_seats: currentLicense.used_seats - 1 })
          .eq('id', currentLicense.id);
      }

      toast({
        title: 'Member removed',
        description: 'The member has been removed from the organization.',
      });

      onRefresh();
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to remove member.',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
      setConfirmRemove(null);
    }
  };

  const handleToggleAdmin = async (member: Member) => {
    setLoading(true);
    try {
      const newRole = member.role === 'admin' ? 'member' : 'admin';
      
      const { error } = await supabase
        .from('organization_members')
        .update({ role: newRole })
        .eq('id', member.id);

      if (error) throw error;

      toast({
        title: 'Role updated',
        description: `Member is now ${newRole === 'admin' ? 'an admin' : 'a regular member'}.`,
      });

      onRefresh();
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to update role.',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            Organization Members
          </CardTitle>
          <CardDescription>
            {members.length} member{members.length !== 1 ? 's' : ''} in your organization
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {members.map((member) => (
              <div
                key={member.id}
                className="flex items-center justify-between p-3 rounded-lg border border-border"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                    <span className="text-sm font-medium text-primary">
                      {(member.profile?.nickname || member.profile?.email || '?')[0].toUpperCase()}
                    </span>
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="font-medium">
                        {member.profile?.nickname || member.profile?.email || 'Unknown'}
                      </p>
                      {member.role === 'admin' && (
                        <Badge variant="secondary" className="text-xs">
                          <Crown className="h-3 w-3 mr-1" />
                          Admin
                        </Badge>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Joined {format(new Date(member.joined_at), 'MMM d, yyyy')}
                    </p>
                  </div>
                </div>

                {isAdmin && (
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" disabled={loading}>
                        <MoreVertical className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => handleToggleAdmin(member)}>
                        <Shield className="h-4 w-4 mr-2" />
                        {member.role === 'admin' ? 'Remove Admin' : 'Make Admin'}
                      </DropdownMenuItem>
                      <DropdownMenuItem 
                        className="text-destructive"
                        onClick={() => setConfirmRemove(member)}
                      >
                        <UserMinus className="h-4 w-4 mr-2" />
                        Remove from Organization
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                )}
              </div>
            ))}

            {members.length === 0 && (
              <p className="text-center text-muted-foreground py-8">
                No members yet. Invite team members to get started.
              </p>
            )}
          </div>
        </CardContent>
      </Card>

      <AlertDialog open={!!confirmRemove} onOpenChange={() => setConfirmRemove(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remove Member?</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to remove{' '}
              <strong>{confirmRemove?.profile?.nickname || confirmRemove?.profile?.email}</strong>{' '}
              from the organization? They will lose access to all organization features.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={loading}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleRemoveMember}
              disabled={loading}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {loading ? 'Removing...' : 'Remove Member'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
