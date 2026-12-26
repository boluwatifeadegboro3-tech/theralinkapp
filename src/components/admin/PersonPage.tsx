import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { BrandLoader } from '@/components/BrandLoader';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { LoadFailed } from '@/components/common/LoadFailed';
import { useLoadAttempt } from '@/hooks/useLoadAttempt';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { format } from '@/lib/dateFormat';
import { useSay } from '@/i18n/plain';
import { AdminList, AdminRow } from './AdminList';
import { PERSON_COLUMNS, PersonInitial, useRoleName } from './PeopleTab';
import type { Profile } from './types';

interface CaseloadSummary {
  active_client_count: number;
  open_risk_flag_count: number;
  quiet_7d_count: number;
  quiet_14d_count: number;
}

const ROLES = ['user', 'therapist', 'moderator', 'partner', 'enterprise_admin', 'admin'];

interface PersonPageProps {
  personId: string;
  role: string;
  hasGrant: boolean;
  refreshKey: number;
  onRoleChange: (userId: string, newRole: string) => Promise<void>;
  onAddStrike: (userId: string, currentStrikes: number) => Promise<void>;
  /** Resolves to true once the account is gone. */
  onDeleteAccount: (userId: string) => Promise<boolean>;
  onGrantPremium: (userId: string, note: string, expiresAt: string | null) => Promise<void>;
  onRevokePremium: (userId: string) => Promise<void>;
  onChanged: () => void;
  onGone: () => void;
}

type Open = 'role' | 'access' | 'endAccess' | 'strike' | 'pause' | 'delete' | null;

/** One person: who they are, then what an admin can do. Every change is confirmed first. */
export function PersonPage({ personId, role, hasGrant, refreshKey, onRoleChange, onAddStrike, onDeleteAccount, onGrantPremium, onRevokePremium, onChanged, onGone }: PersonPageProps) {
  const { t } = useTranslation(['admin', 'moderator']);
  const say = useSay();
  const roleName = useRoleName();
  const { toast } = useToast();
  const [profile, setProfile] = useState<Profile | null>(null);
  const { failed, setFailed, attempt, retry } = useLoadAttempt();
  const [open, setOpen] = useState<Open>(null);
  const [busy, setBusy] = useState(false);
  const [newRole, setNewRole] = useState(role);
  const [note, setNote] = useState('');
  const [until, setUntil] = useState('');
  const [reason, setReason] = useState('');
  const [days, setDays] = useState('');
  const [caseloadOpen, setCaseloadOpen] = useState(false);
  const [caseload, setCaseload] = useState<CaseloadSummary | 'loading' | 'failed'>('loading');

  useEffect(() => {
    let live = true;
    supabase.from('profiles').select(PERSON_COLUMNS).eq('id', personId).maybeSingle().then(({ data, error }) => {
      if (!live) return;
      if (error || !data) setFailed(true);
      else { setFailed(false); setProfile(data as unknown as Profile); }
    });
    return () => { live = false; };
  }, [personId, refreshKey, attempt, setFailed]);

  if (failed) return <LoadFailed onRetry={retry} />;
  if (!profile) return <div className="flex justify-center py-16"><BrandLoader size="md" /></div>;

  const name = profile.nickname || profile.email;
  const banned = !!profile.is_banned;
  const paused = banned || (!!profile.suspended_until && new Date(profile.suspended_until) > new Date());
  const close = () => setOpen(null);
  const run = async (work: () => Promise<unknown>) => {
    setBusy(true);
    try { await work(); } finally { setBusy(false); setOpen(null); }
  };

  const moderate = (action: 'ban' | 'suspend' | 'reinstate', forDays?: number) => run(async () => {
    const { error } = await supabase.rpc('admin_set_user_moderation' as any, {
      p_user_id: personId,
      p_action: action,
      p_duration_hours: action === 'suspend' && forDays ? forDays * 24 : null,
      p_reason: reason.trim() || null,
    });
    if (error) {
      toast({ title: t('userCard.toastFailed'), description: error.message, variant: 'destructive' });
      return;
    }
    toast({ title: action === 'ban' ? t('userCard.toastUserBanned') : action === 'suspend' ? t('userCard.toastUserSuspended', { count: forDays }) : t('userCard.toastModerationCleared') });
    setReason('');
    setDays('');
    onChanged();
  });

  // Counts only, through an audited function: never check-ins or notes.
  const toggleCaseload = async () => {
    setCaseloadOpen((o) => !o);
    if (caseloadOpen || typeof caseload === 'object') return;
    setCaseload('loading');
    const { data, error } = await supabase.rpc('admin_get_therapist_caseload_summary' as any, { p_therapist_id: personId } as any);
    const first = (Array.isArray(data) ? data[0] : data) as CaseloadSummary | undefined;
    setCaseload(error || !first ? 'failed' : first);
  };

  const pausedText = banned ? t('userCard.banned') : paused ? t('userCard.suspendedUntil', { date: format(new Date(profile.suspended_until!), 'd MMM yyyy') }) : undefined;
  const wide = 'h-12 w-full rounded-full';

  return (
    <div className="space-y-8">
      <header className="flex flex-col items-center text-center">
        <PersonInitial profile={profile} large />
        <h1 className="mt-4 max-w-full break-words font-display text-[32px] font-normal leading-tight text-foreground">{name}</h1>
        {profile.nickname && <p className="mt-1.5 max-w-full break-all text-[16px] text-muted-foreground">{profile.email}</p>}
        <p className="mt-0.5 text-[15px] text-muted-foreground">{t('userCard.joined', { date: format(new Date(profile.created_at), 'd MMMM yyyy') })}</p>
      </header>

      {paused && (
        <div className="rounded-[22px] border border-destructive/30 bg-destructive/5 px-5 py-4">
          <p className="text-[16px] font-semibold text-foreground">{pausedText}</p>
          {profile.moderation_reason && <p className="mt-1 break-words text-[15px] text-muted-foreground">{profile.moderation_reason}</p>}
          <Button variant="outline" className="mt-3 h-11 rounded-full" disabled={busy} onClick={() => moderate('reinstate')}>{say('Let them back in')}</Button>
        </div>
      )}

      <AdminList>
        <AdminRow title={t('userCard.roleSelectAriaLabel')} value={roleName(role)} onClick={() => { setNewRole(role); setOpen('role'); }} />
        <AdminRow title={say('Free access')} value={hasGrant ? say('End it') : say('Give')} onClick={() => setOpen(hasGrant ? 'endAccess' : 'access')} />
        <AdminRow title={t('moderator:strikeUserCard.confirmTitle')} value={say('So far: {{number}}', { number: profile.strikes_count })} onClick={() => setOpen('strike')} />
        {role === 'therapist' && <AdminRow title={say('Their clients in numbers')} onClick={toggleCaseload} expanded={caseloadOpen} />}
        {!paused && <AdminRow title={say('Pause account')} onClick={() => setOpen('pause')} />}
        <AdminRow title={t('userCard.deleteAccount')} danger onClick={() => setOpen('delete')} />
      </AdminList>

      {role === 'therapist' && caseloadOpen && (
        caseload === 'loading' ? <div className="flex justify-center py-4"><BrandLoader size="md" /></div>
          : caseload === 'failed' ? <LoadFailed onRetry={() => { setCaseloadOpen(false); setCaseload('loading'); }} />
          : (
            <AdminList label={say('Their clients in numbers')}>
              <AdminRow title={t('userCard.caseloadActiveClients')} value={caseload.active_client_count} />
              <AdminRow title={t('userCard.caseloadOpenRiskFlags')} value={caseload.open_risk_flag_count} />
              <AdminRow title={t('userCard.caseloadQuiet7d')} value={caseload.quiet_7d_count} />
              <AdminRow title={t('userCard.caseloadQuiet14d')} value={caseload.quiet_14d_count} />
            </AdminList>
          )
      )}

      <Dialog open={open === 'role'} onOpenChange={(o) => !o && close()}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{say('Change their role')}</DialogTitle>
            <DialogDescription>{name}</DialogDescription>
          </DialogHeader>
          <RadioGroup value={newRole} onValueChange={setNewRole} aria-label={t('userCard.roleSelectAriaLabel')} className="gap-1">
            {ROLES.map((r) => (
              <div key={r} className="flex min-h-11 items-center gap-3">
                <RadioGroupItem value={r} id={`role-${r}`} />
                <Label htmlFor={`role-${r}`} className="flex-1 cursor-pointer py-2.5 text-[16px] font-normal">{roleName(r)}</Label>
              </div>
            ))}
          </RadioGroup>
          <Button className={wide} disabled={busy || newRole === role} onClick={() => run(() => onRoleChange(personId, newRole))}>{t('userCard.confirm')}</Button>
        </DialogContent>
      </Dialog>

      <Dialog open={open === 'access'} onOpenChange={(o) => !o && close()}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t('userCard.grantPopoverTitle')}</DialogTitle>
            <DialogDescription>{t('userCard.grantPopoverDescription')}</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-1.5"><Label htmlFor="grant-note">{t('userCard.noteLabel')}</Label><Input id="grant-note" value={note} placeholder={t('userCard.notePlaceholder')} onChange={(e) => setNote(e.target.value)} /></div>
            <div className="space-y-1.5"><Label htmlFor="grant-until">{t('userCard.expiresLabel')}</Label><Input id="grant-until" type="date" value={until} onChange={(e) => setUntil(e.target.value)} /></div>
          </div>
          <Button className={wide} disabled={busy} onClick={() => run(async () => { await onGrantPremium(personId, note, until || null); setNote(''); setUntil(''); })}>{t('userCard.confirm')}</Button>
        </DialogContent>
      </Dialog>

      <Dialog open={open === 'pause'} onOpenChange={(o) => !o && close()}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{say('Pause account')}</DialogTitle>
            <DialogDescription>{t('userCard.moderatePopoverDescription')}</DialogDescription>
          </DialogHeader>
          <div className="space-y-5">
            <div className="space-y-1.5"><Label htmlFor="pause-reason">{t('userCard.reasonLabel')}</Label><Input id="pause-reason" value={reason} placeholder={t('userCard.reasonPlaceholder')} onChange={(e) => setReason(e.target.value)} /></div>
            <div className="space-y-2">
              <p className="text-sm font-medium">{t('userCard.suspendForLabel')}</p>
              <div className="grid grid-cols-3 gap-2">
                {([[1, 'suspend24h'], [7, 'suspend7d'], [30, 'suspend30d']] as const).map(([n, key]) => (
                  <Button key={n} variant="outline" className="h-11 rounded-full" disabled={busy} onClick={() => moderate('suspend', n)}>{t(`userCard.${key}`)}</Button>
                ))}
              </div>
              <div className="flex gap-2">
                <Input type="number" min={1} aria-label={t('userCard.customDaysPlaceholder')} placeholder={t('userCard.customDaysPlaceholder')} value={days} onChange={(e) => setDays(e.target.value)} className="h-11" />
                <Button variant="outline" className="h-11 rounded-full" disabled={busy || !(Number(days) >= 1)} onClick={() => moderate('suspend', Math.floor(Number(days)))}>{t('userCard.suspend')}</Button>
              </div>
            </div>
            <Button variant="outline" className={`${wide} border-destructive/40 text-destructive`} disabled={busy} onClick={() => moderate('ban')}>{t('userCard.banPermanently')}</Button>
          </div>
        </DialogContent>
      </Dialog>

      <AlertDialog open={open === 'strike' || open === 'endAccess' || open === 'delete'} onOpenChange={(o) => !o && close()}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {open === 'delete' ? t('userCard.deleteDialogTitle') : open === 'endAccess' ? say('End free access?') : t('moderator:strikeUserCard.confirmTitle')}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {open === 'delete' ? t('userCard.deleteDialogDescription', { name })
                : open === 'endAccess' ? name
                : t('moderator:strikeUserCard.confirmDescription', { name, count: profile.strikes_count })}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={busy}>{t('userCard.cancel')}</AlertDialogCancel>
            <AlertDialogAction
              disabled={busy}
              className={open === 'delete' ? 'bg-destructive text-destructive-foreground hover:bg-destructive/90' : undefined}
              onClick={(e) => {
                e.preventDefault();
                if (open === 'delete') void run(async () => { if (await onDeleteAccount(personId)) onGone(); });
                else if (open === 'endAccess') void run(() => onRevokePremium(personId));
                else void run(() => onAddStrike(personId, profile.strikes_count));
              }}
            >
              {open === 'delete' ? (busy ? t('userCard.deleting') : t('userCard.deleteAccount')) : t('userCard.confirm')}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
