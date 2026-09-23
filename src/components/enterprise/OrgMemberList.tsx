import { useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';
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
import { format } from '@/lib/dateFormat';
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
  const { t } = useTranslation('enterprise');
  const { toast } = useToast();
  const [confirmRemove, setConfirmRemove] = useState<Member | null>(null);
  const [loading, setLoading] = useState(false);

  const handleRemoveMember = async () => {
    if (!confirmRemove) return;

    setLoading(true);
    try {
      // Remove from organization_members
      // (DB trigger automatically clears profiles.organization_id)
      const { error } = await supabase
        .from('organization_members')
        .delete()
        .eq('id', confirmRemove.id);

      if (error) throw error;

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
        title: t('orgMemberList.memberRemovedTitle'),
        description: t('orgMemberList.memberRemovedDesc'),
      });

      onRefresh();
    } catch (error: any) {
      toast({
        title: t('orgMemberList.errorTitle'),
        description: error.message || t('orgMemberList.removeFailedDesc'),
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
        title: t('orgMemberList.roleUpdatedTitle'),
        description: t('orgMemberList.roleUpdatedDesc', { role: newRole === 'admin' ? t('orgMemberList.roleAdmin') : t('orgMemberList.roleMember') }),
      });

      onRefresh();
    } catch (error: any) {
      toast({
        title: t('orgMemberList.errorTitle'),
        description: error.message || t('orgMemberList.updateRoleFailedDesc'),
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
            {t('orgMemberList.title')}
          </CardTitle>
          <CardDescription>
            {t('orgMemberList.memberCount', { count: members.length })}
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
                          {t('orgMemberList.admin')}
                        </Badge>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {t('orgMemberList.joined', { date: format(new Date(member.joined_at), 'MMM d, yyyy') })}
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
                        {member.role === 'admin' ? t('orgMemberList.removeAdmin') : t('orgMemberList.makeAdmin')}
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        className="text-destructive"
                        onClick={() => setConfirmRemove(member)}
                      >
                        <UserMinus className="h-4 w-4 mr-2" />
                        {t('orgMemberList.removeFromOrg')}
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                )}
              </div>
            ))}

            {members.length === 0 && (
              <p className="text-center text-muted-foreground py-8">
                {t('orgMemberList.noMembers')}
              </p>
            )}
          </div>
        </CardContent>
      </Card>

      <AlertDialog open={!!confirmRemove} onOpenChange={() => setConfirmRemove(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t('orgMemberList.confirmRemoveTitle')}</AlertDialogTitle>
            <AlertDialogDescription>
              <Trans
                i18nKey="orgMemberList.confirmRemoveBody"
                t={t}
                values={{ name: confirmRemove?.profile?.nickname || confirmRemove?.profile?.email }}
              >
                Are you sure you want to remove <strong>{confirmRemove?.profile?.nickname || confirmRemove?.profile?.email}</strong> from the organization? They will lose access to all organization features.
              </Trans>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={loading}>{t('orgMemberList.cancel')}</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleRemoveMember}
              disabled={loading}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {loading ? t('orgMemberList.removing') : t('orgMemberList.removeMember')}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
