import { useEffect, useState } from 'react';
import { Trans, useTranslation } from 'react-i18next';
import { MoreHorizontal } from 'lucide-react';
import { AdminList, AdminRow } from '@/components/admin/AdminList';
import { AdminTabs } from '@/components/admin/AdminTabs';
import { BrandLoader } from '@/components/BrandLoader';
import { LoadFailed } from '@/components/common/LoadFailed';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import type { OrganizationMember } from '@/hooks/useEnterprise';
import { useLoadAttempt } from '@/hooks/useLoadAttempt';
import { useSay } from '@/i18n/plain';
import { supabase } from '@/integrations/supabase/client';
import { notifyChangeFailed } from '@/lib/notifyChangeFailed';
import { InviteCard } from './InviteCard';
import { TeamDialog, type Team } from './TeamDialog';

const FIRST = 8;

interface OrgPeopleProps {
  organizationId: string;
  members: OrganizationMember[];
  freeSeats: number;
  view: 'everyone' | 'teams';
  onView: (v: 'everyone' | 'teams') => void;
  onRefresh: () => Promise<void> | void;
}

/** The invite code, then everyone who has joined, by name or by team. */
export function OrgPeople({ organizationId, members, freeSeats, view, onView, onRefresh }: OrgPeopleProps) {
  const { t } = useTranslation('enterprise');
  const say = useSay();
  const [teams, setTeams] = useState<Team[] | null>(null);
  const { failed, setFailed, attempt, retry } = useLoadAttempt();

  useEffect(() => {
    let live = true;
    void supabase.from('organization_departments').select('id, name').eq('organization_id', organizationId).order('name')
      .then(({ data, error }) => {
        if (!live) return;
        setFailed(!!error);
        if (!error) setTeams(data ?? []);
      });
    return () => { live = false; };
  }, [organizationId, attempt, setFailed]);

  return (
    <div className="space-y-8">
      <InviteCard organizationId={organizationId} freeSeats={freeSeats} />
      <AdminTabs<'everyone' | 'teams'>
        id="org-people"
        label={t('tabs.people', 'People')}
        tabs={[{ key: 'everyone', label: say('Everyone') }, { key: 'teams', label: t('tabs.teams', 'Teams') }]}
        active={view}
        onChange={onView}
      >
        {view === 'everyone'
          ? <Everyone members={members} teams={teams ?? []} onRefresh={onRefresh} />
          : failed ? <LoadFailed onRetry={retry} />
            : !teams ? <div className="flex justify-center py-10"><BrandLoader /></div>
              : <Teams organizationId={organizationId} teams={teams} members={members} onChanged={async () => { retry(); await onRefresh(); }} />}
      </AdminTabs>
    </div>
  );
}

function Everyone({ members, teams, onRefresh }: { members: OrganizationMember[]; teams: Team[]; onRefresh: OrgPeopleProps['onRefresh'] }) {
  const { t } = useTranslation('enterprise');
  const say = useSay();
  const [query, setQuery] = useState('');
  const [all, setAll] = useState(false);
  const [busy, setBusy] = useState(false);
  const [removing, setRemoving] = useState<OrganizationMember | null>(null);
  const nameOf = (m: OrganizationMember) => m.profile?.nickname || m.profile?.email || t('orgMemberList.unnamed');
  const q = query.trim().toLowerCase();
  const found = q ? members.filter((m) => `${m.profile?.nickname ?? ''} ${m.profile?.email ?? ''}`.toLowerCase().includes(q)) : members;
  const shown = q || all ? found : found.slice(0, FIRST);
  // Someone must always be left who can look after the account.
  const onlyAdmin = members.filter((m) => m.role === 'admin').length < 2;

  const change = async (request: PromiseLike<{ error: unknown }>) => {
    setBusy(true);
    const { error } = await request;
    if (error) notifyChangeFailed();
    else await onRefresh();
    setBusy(false);
    setRemoving(null);
  };

  return (
    <>
      {members.length > FIRST && (
        <Input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t('orgMemberList.search')} aria-label={t('orgMemberList.search')} className="mb-4 h-12 rounded-full bg-card px-5" />
      )}
      {shown.length === 0 && <p className="py-6 text-center text-[16px] text-muted-foreground">{t('orgMemberList.noMatch')}</p>}
      <ul className="divide-y divide-border/60">
        {shown.map((m) => {
          const name = nameOf(m);
          const admin = m.role === 'admin';
          const sub = admin ? say('Looks after this account') : teams.find((d) => d.id === m.department_id)?.name;
          return (
            <li key={m.id} className="flex min-h-[72px] items-center gap-4 py-3">
              <span aria-hidden="true" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-forest/10 font-display text-[18px] text-forest dark:text-foreground">{name[0].toUpperCase()}</span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[16px] font-semibold text-foreground">{name}</span>
                {sub && <span className="block truncate text-[14px] text-muted-foreground">{sub}</span>}
              </span>
              {!(admin && onlyAdmin) && (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="h-11 w-11" disabled={busy} aria-label={t('orgMemberList.optionsFor', { name })}><MoreHorizontal className="h-5 w-5" aria-hidden="true" /></Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={() => void change(supabase.from('organization_members').update({ role: admin ? 'member' : 'admin' }).eq('id', m.id))}>
                      {admin ? t('orgMemberList.removeAdmin') : t('orgMemberList.makeAdmin')}
                    </DropdownMenuItem>
                    <DropdownMenuItem className="text-destructive" onClick={() => setRemoving(m)}>{t('orgMemberList.removeFromOrg')}</DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              )}
            </li>
          );
        })}
      </ul>
      {!q && !all && members.length > FIRST && (
        <button type="button" onClick={() => setAll(true)} className="mt-3 min-h-11 w-full text-[16px] font-semibold text-forest hover:underline dark:text-foreground">{say('See all')} ({members.length})</button>
      )}

      <AlertDialog open={!!removing} onOpenChange={(o) => { if (!o) setRemoving(null); }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t('orgMemberList.confirmRemoveTitle')}</AlertDialogTitle>
            <AlertDialogDescription>
              <Trans i18nKey="orgMemberList.confirmRemoveBody" t={t} values={{ name: removing ? nameOf(removing) : '' }} components={{ 1: <strong /> }} />
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={busy}>{t('orgMemberList.cancel')}</AlertDialogCancel>
            <AlertDialogAction
              disabled={busy}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={(e) => { e.preventDefault(); if (removing) void change(supabase.from('organization_members').delete().eq('id', removing.id)); }}
            >
              {t('orgMemberList.removeMember')}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

function Teams({ organizationId, teams, members, onChanged }: { organizationId: string; teams: Team[]; members: OrganizationMember[]; onChanged: () => Promise<void> }) {
  const { t } = useTranslation('enterprise');
  const say = useSay();
  // A team's id, or "new" while naming one.
  const [open, setOpen] = useState<string | null>(null);
  const team = teams.find((d) => d.id === open) ?? null;
  return (
    <>
      {teams.length === 0
        ? <p className="py-4 text-[16px] text-muted-foreground">{say('Optional. For teams of 5 or more.')}</p>
        : (
          <AdminList>
            {teams.map((d) => (
              <AdminRow key={d.id} title={d.name} sub={t('orgDepartmentsTab.peopleCount', { count: members.filter((m) => m.department_id === d.id).length })} onClick={() => setOpen(d.id)} />
            ))}
          </AdminList>
        )}
      <Button variant="outline" className="mt-5 h-12 w-full rounded-full text-[15px]" onClick={() => setOpen('new')}>{t('orgDepartmentsTab.newTeam')}</Button>
      <p className="mt-4 text-center text-[14px] text-muted-foreground">{t('orgDepartmentsTab.privacyLine', { count: 5 })}</p>
      {(open === 'new' || team) && (
        <TeamDialog key={open} organizationId={organizationId} team={team} members={members} onClose={() => setOpen(null)} onChanged={onChanged} />
      )}
    </>
  );
}
