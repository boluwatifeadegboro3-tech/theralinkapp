import { useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';
import { MoreHorizontal, UserMinus, Shield } from 'lucide-react';
import { Input } from '@/components/ui/input';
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
  const [query, setQuery] = useState('');
  const q = query.trim().toLowerCase();
  const shown = q
    ? members.filter((m) => `${m.profile?.nickname ?? ''} ${m.profile?.email ?? ''}`.toLowerCase().includes(q))
    : members;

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
      <section aria-labelledby="org-people" className="space-y-2">
        <div className="flex items-baseline justify-between px-1">
          <h2 id="org-people" className="font-sans text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">{t('orgMemberList.peopleLabel', 'People')}</h2>
          <span className="text-[13px] text-muted-foreground">{t('orgMemberList.peopleCount', '{{count}} people', { count: members.length })}</span>
        </div>
        {members.length > 5 && (
          <Input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('orgMemberList.search', 'Search by name')}
            aria-label={t('orgMemberList.search', 'Search by name')}
            className="h-11 rounded-full bg-card px-4"
          />
        )}
        {members.length === 0 ? (
          <p className="rounded-[20px] border border-border/70 bg-card py-8 text-center text-muted-foreground">{t('orgMemberList.noMembers')}</p>
        ) : (
          <ul className="divide-y divide-border overflow-hidden rounded-[20px] border border-border/70 bg-card">
            {shown.map((member) => {
              const name = member.profile?.nickname || member.profile?.email || t('orgMemberList.unnamed', 'No name yet');
              return (
                <li key={member.id} className="flex items-center gap-3 px-4 py-3">
                  <span className="flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary" aria-hidden="true">
                    {name[0].toUpperCase()}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="flex items-center gap-1.5 truncate text-[15px] font-semibold text-foreground">
                      {name}
                      {member.role === 'admin' && (
                        <span className="rounded-full bg-forest px-2 py-0.5 text-[11px] font-semibold text-forest-foreground">{t('orgMemberList.admin')}</span>
                      )}
                    </p>
                    <p className="text-[12.5px] text-muted-foreground">{t('orgMemberList.joinedShort', 'Joined {{date}}', { date: format(new Date(member.joined_at), 'd MMM') })}</p>
                  </div>
                  {isAdmin && (
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" disabled={loading} aria-label={t('orgMemberList.optionsFor', 'Options for {{name}}', { name })}>
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => handleToggleAdmin(member)}>
                          <Shield className="mr-2 h-4 w-4" />
                          {member.role === 'admin' ? t('orgMemberList.removeAdmin') : t('orgMemberList.makeAdmin')}
                        </DropdownMenuItem>
                        <DropdownMenuItem className="text-destructive" onClick={() => setConfirmRemove(member)}>
                          <UserMinus className="mr-2 h-4 w-4" />
                          {t('orgMemberList.removeFromOrg')}
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  )}
                </li>
              );
            })}
            {shown.length === 0 && (
              <li className="px-4 py-6 text-center text-sm text-muted-foreground">{t('orgMemberList.noMatch', 'No one matches that name.')}</li>
            )}
          </ul>
        )}
      </section>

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
