import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { LoadFailed } from '@/components/common/LoadFailed';
import { useLoadAttempt } from '@/hooks/useLoadAttempt';
import { supabase } from '@/integrations/supabase/client';
import { format } from '@/lib/dateFormat';
import { useSay } from '@/i18n/plain';
import { AdminList, AdminRow } from './AdminList';
import type { Profile, UserRole } from './types';

export type PeopleGroup = 'everyone' | 'clients' | 'therapists' | 'staff';
const GROUPS: PeopleGroup[] = ['everyone', 'clients', 'therapists', 'staff'];
const PAGE = 30;
/** Ids travel in the address of the request, which has a length limit. */
const MAX_IDS = 150;
export const PERSON_COLUMNS = 'id, email, nickname, strikes_count, created_at, is_banned, suspended_until, moderation_reason';

/** Commas, brackets and % have a meaning inside a Supabase filter. */
export function safeSearch(text: string): string {
  return text.replace(/[,()%*\\":]/g, ' ').trim().slice(0, 80);
}

export function PersonInitial({ profile, large }: { profile: Pick<Profile, 'nickname' | 'email'>; large?: boolean }) {
  return (
    <span aria-hidden="true" className={`flex shrink-0 items-center justify-center rounded-full bg-sage-pale font-display text-forest dark:text-foreground ${large ? 'h-20 w-20 text-[30px]' : 'h-11 w-11 text-[18px]'}`}>
      {(profile.nickname || profile.email || '?').trim().charAt(0).toUpperCase()}
    </span>
  );
}

/** What a person is called here. Everyone without another role is a client. */
export function useRoleName() {
  const { t } = useTranslation('admin');
  const say = useSay();
  return (role: string) => ({
    user: say('Client'),
    moderator: t('userCard.selectRoleModerator'),
    therapist: t('userCard.selectRoleTherapist'),
    enterprise_admin: t('userCard.selectRoleEnterpriseAdmin'),
    partner: t('userCard.selectRolePartner'),
    admin: t('userCard.selectRoleAdmin'),
  }[role] ?? role);
}

interface PeopleTabProps {
  /** Everyone whose role is not client; null until it is known. */
  roles: UserRole[] | null;
  rolesFailed: boolean;
  onRetryRoles: () => void;
  roleOf: (userId: string) => string;
  refreshKey: number;
  onOpen: (userId: string) => void;
  autoFocusSearch?: boolean;
}

/** Everyone on Theralink. What can be done to a person lives on their own page. */
export function PeopleTab({ roles, rolesFailed, onRetryRoles, roleOf, refreshKey, onOpen, autoFocusSearch }: PeopleTabProps) {
  const { t } = useTranslation(['admin', 'common']);
  const say = useSay();
  const roleName = useRoleName();
  const [group, setGroup] = useState<PeopleGroup>('everyone');
  const [typed, setTyped] = useState('');
  const [search, setSearch] = useState('');
  const [shown, setShown] = useState(PAGE);
  const [people, setPeople] = useState<Profile[] | null>(null);
  const [more, setMore] = useState(false);
  const { failed, setFailed, attempt, retry } = useLoadAttempt();
  const field = useRef<HTMLInputElement>(null);

  useEffect(() => { if (autoFocusSearch) field.current?.focus(); }, [autoFocusSearch]);
  useEffect(() => {
    const id = window.setTimeout(() => { setSearch(safeSearch(typed)); setShown(PAGE); }, 300);
    return () => window.clearTimeout(id);
  }, [typed]);

  useEffect(() => {
    if (!roles) return;
    let live = true;
    const ids = (match: (role: string) => boolean) => roles.filter((r) => match(r.role)).map((r) => r.user_id).slice(0, MAX_IDS);
    let query = supabase.from('profiles').select(PERSON_COLUMNS);
    if (group === 'therapists') query = query.in('id', ids((r) => r === 'therapist'));
    if (group === 'staff') query = query.in('id', ids((r) => r !== 'therapist'));
    if (group === 'clients' && roles.length) query = query.not('id', 'in', `(${ids(() => true).join(',')})`);
    if (search) query = query.or(`email.ilike.%${search}%,nickname.ilike.%${search}%`);
    // One more than is shown, to know whether there is more.
    query.order('created_at', { ascending: false }).limit(shown + 1).then(({ data, error }) => {
      if (!live) return;
      if (error) { setFailed(true); return; }
      const rows = (data ?? []) as unknown as Profile[];
      setFailed(false);
      setMore(rows.length > shown);
      setPeople(rows.slice(0, shown));
    });
    return () => { live = false; };
  }, [roles, group, search, shown, refreshKey, attempt, setFailed]);

  const names: Record<PeopleGroup, string> = {
    everyone: say('Everyone'),
    clients: t('common:nav.clients', 'Clients'),
    therapists: say('Therapists'),
    staff: say('Staff'),
  };
  const choose = (g: PeopleGroup) => { setGroup(g); setShown(PAGE); setPeople(null); };
  const move = (e: KeyboardEvent) => {
    const step = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const next = GROUPS[(GROUPS.indexOf(group) + step + GROUPS.length) % GROUPS.length];
    choose(next);
    document.getElementById(`people-tab-${next}`)?.focus();
  };
  const about = (p: Profile) => {
    const state = p.is_banned ? t('userCard.banned')
      : p.suspended_until && new Date(p.suspended_until) > new Date() ? t('userCard.suspendedUntil', { date: format(new Date(p.suspended_until), 'd MMM') })
      : p.strikes_count > 0 ? t('userCard.strikeCount', { count: p.strikes_count })
      : t('userCard.joined', { date: format(new Date(p.created_at), 'd MMM yyyy') });
    return `${roleName(roleOf(p.id))} · ${state}`;
  };

  return (
    <div className="space-y-6">
      <Input
        ref={field}
        type="search"
        value={typed}
        onChange={(e) => setTyped(e.target.value)}
        placeholder={say('Search by name or email')}
        aria-label={say('Search by name or email')}
        className="h-14 rounded-full border-card-border bg-card px-6 text-[16px]"
      />
      <div role="tablist" aria-label={t('adminConsole.nav.people', 'People')} onKeyDown={move} className="flex gap-6 overflow-x-auto border-b border-border">
        {GROUPS.map((g) => (
          <button
            key={g}
            id={`people-tab-${g}`}
            type="button"
            role="tab"
            aria-selected={group === g}
            aria-controls="people-panel"
            tabIndex={group === g ? 0 : -1}
            onClick={() => choose(g)}
            className={`-mb-px min-h-12 whitespace-nowrap border-b-2 text-[16px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring ${group === g ? 'border-forest font-semibold text-forest dark:text-foreground' : 'border-transparent text-muted-foreground hover:text-foreground'}`}
          >
            {names[g]}
          </button>
        ))}
      </div>
      <div id="people-panel" role="tabpanel" aria-labelledby={`people-tab-${group}`} tabIndex={0} className="focus-visible:outline-none">
        {failed || rolesFailed ? <LoadFailed onRetry={rolesFailed ? onRetryRoles : retry} />
          : people === null ? <div className="space-y-3">{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-[72px] w-full rounded-[22px]" />)}</div>
          : people.length === 0 ? <p className="px-1 text-[16px] text-foreground">{say('No one found.')}</p>
          : (
            <>
              <AdminList>
                {people.map((p) => (
                  <AdminRow key={p.id} lead={<PersonInitial profile={p} />} title={p.nickname || p.email} sub={about(p)} onClick={() => onOpen(p.id)} />
                ))}
              </AdminList>
              {more && (
                <Button variant="ghost" className="mt-3 h-11 w-full rounded-full font-semibold text-forest dark:text-foreground" onClick={() => setShown((n) => n + PAGE)}>{say('Show more')}</Button>
              )}
            </>
          )}
      </div>
    </div>
  );
}
