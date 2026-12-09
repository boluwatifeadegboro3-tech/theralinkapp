import { useEffect, useState, type ReactNode } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Bell, ChevronRight, CircleHelp, Mail, Pencil, Settings, CreditCard, Target, type LucideIcon } from 'lucide-react';
import { differenceInCalendarDays } from 'date-fns';
import { PhotoHeader } from '@/components/layout/PhotoHeader';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { format } from '@/lib/dateFormat';
import { flattenItemIds, focusAreaLabel, isKnownExperienceId } from '@/lib/lifeExperiences';
import HERO from '@/assets/moments/saying-no.webp';

interface Props {
  userId: string;
  profile: { email?: string | null; nickname?: string | null; created_at?: string | null; life_experiences?: unknown; custom_focus_areas?: unknown };
  refreshProfile: () => Promise<unknown> | void;
  onSignOut: () => void;
}

/** Profile: a photo header with the person and three plain numbers, then two short lists that each open a page. */
export function ProfileOverview({ userId, profile, refreshProfile, onSignOut }: Props) {
  const { t } = useTranslation('settings');
  const navigate = useNavigate();
  const { toast } = useToast();
  const [checkIns, setCheckIns] = useState<number | null>(null);
  const [practices, setPractices] = useState<number | null>(null);
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(profile.nickname ?? '');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      const [c, p] = await Promise.all([
        supabase.from('check_ins').select('id', { count: 'exact', head: true }).eq('user_id', userId),
        supabase.from('action_completions' as never).select('id', { count: 'exact', head: true }).eq('user_id', userId),
      ]);
      if (cancelled) return;
      setCheckIns(c.count ?? 0);
      setPractices(p.count ?? 0);
    })();
    return () => { cancelled = true; };
  }, [userId]);

  const displayName = profile.nickname?.trim() || t('profileOverview.you', 'You');
  const since = profile.created_at ? new Date(profile.created_at) : null;
  const daysWith = since ? Math.max(1, differenceInCalendarDays(new Date(), since) + 1) : null;

  const focusIds = flattenItemIds(profile.life_experiences).filter(isKnownExperienceId);
  const customs = Array.isArray(profile.custom_focus_areas) ? (profile.custom_focus_areas as unknown[]).filter((x): x is string => typeof x === 'string' && !!x.trim()) : [];
  const focusLabels = [...focusIds.map((id) => focusAreaLabel(t, id)), ...customs];
  const focusSummary = focusLabels.length === 0
    ? t('profileOverview.focusNone', 'Not chosen yet')
    : focusLabels.length === 1 ? focusLabels[0] : t('profileOverview.focusMany', { first: focusLabels[0], count: focusLabels.length - 1, defaultValue: '{{first}} +{{count}} more' });

  const saveName = async () => {
    setSaving(true);
    const { error } = await supabase.from('profiles').update({ nickname: name.trim().slice(0, 50) || null } as never).eq('id', userId);
    setSaving(false);
    if (error) { toast({ title: t('profileOverview.nameFailed', 'Could not save your name'), variant: 'destructive' }); return; }
    await refreshProfile();
    setEditing(false);
  };

  const stats = [
    { value: checkIns, label: t('profileOverview.checkIns', 'Check-ins') },
    { value: daysWith, label: t('profileOverview.daysWith', 'Days with us') },
    { value: practices, label: t('profileOverview.practices', 'Practices') },
  ];

  return (
    <main className="mx-auto w-full max-w-2xl px-4 pb-10 pt-4">
      <PhotoHeader
        image={HERO}
        title={<span className="flex items-center gap-3.5"><span aria-hidden="true" className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-card font-display text-2xl text-forest">{displayName.charAt(0).toUpperCase()}</span>{displayName}</span>}
        subtitle={since ? t('profileOverview.since', { date: format(since, 'MMMM yyyy'), defaultValue: 'With Theralink since {{date}}' }) : undefined}
        back={{ label: t('profileOverview.back', 'Back') }}
      >
        <dl className="grid grid-cols-3 gap-2">
          {stats.map((s) => (
            <div key={s.label} className="rounded-2xl bg-background/15 px-3 py-2 text-background backdrop-blur-sm">
              <dt className="sr-only">{s.label}</dt>
              <dd className="font-display text-xl leading-tight">{s.value ?? '–'}</dd>
              <dd aria-hidden="true" className="text-[12px] opacity-90">{s.label}</dd>
            </div>
          ))}
        </dl>
      </PhotoHeader>

      <Group title={t('profileOverview.you', 'You')}>
        <Row icon={Pencil} title={t('profileOverview.name', 'Name')} detail={profile.nickname?.trim() || t('profileOverview.addName', 'Add a name')} onClick={() => { setName(profile.nickname ?? ''); setEditing(true); }} />
        <Row icon={Target} title={t('profileOverview.focusAreas', 'Focus areas')} detail={focusSummary} to="/profile/focus-areas" />
        {profile.email && <Row icon={Mail} title={t('profileOverview.email', 'Email')} detail={profile.email} />}
      </Group>

      <Group title={t('profileOverview.app', 'App')}>
        <Row icon={Settings} title={t('profileOverview.settings', 'Settings')} detail={t('profileOverview.settingsDetail', 'Privacy, security, language')} to="/settings" />
        <Row icon={Bell} title={t('profileOverview.notifications', 'Notifications')} detail={t('profileOverview.notificationsDetail', 'Reminders and emails')} to="/settings/notifications" />
        <Row icon={CreditCard} title={t('profileOverview.subscription', 'Subscription')} detail={t('profileOverview.subscriptionDetail', 'Your plan')} to="/subscription" />
        <Row icon={CircleHelp} title={t('profileOverview.help', 'Help and support')} to="/settings#help" />
      </Group>

      <div className="mt-6 text-center">
        <Button variant="ghost" onClick={onSignOut} className="text-[15px] font-semibold text-destructive hover:bg-destructive/10 hover:text-destructive">
          {t('profileOverview.signOut', 'Sign out')}
        </Button>
      </div>

      <Dialog open={editing} onOpenChange={setEditing}>
        <DialogContent>
          <DialogHeader><DialogTitle>{t('profileOverview.editName', 'Your name')}</DialogTitle></DialogHeader>
          <Input aria-label={t('profileOverview.name', 'Name')} value={name} maxLength={50} onChange={(e) => setName(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') void saveName(); }} />
          <DialogFooter>
            <Button variant="ghost" onClick={() => setEditing(false)}>{t('profileOverview.cancel', 'Cancel')}</Button>
            <Button onClick={() => void saveName()} disabled={saving}>{t('profileOverview.save', 'Save')}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </main>
  );

}

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-6">
      <h2 className="mb-2 px-1 text-[13px] font-semibold text-muted-foreground">{title}</h2>
      <ul className="overflow-hidden rounded-3xl border border-card-border bg-card">{children}</ul>
    </section>
  );
}

function Row({ icon: Icon, title, detail, to, onClick }: { icon: LucideIcon; title: string; detail?: string; to?: string; onClick?: () => void }) {
  const inner = (
    <>
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-forest/[0.08] text-forest"><Icon className="h-[18px] w-[18px]" aria-hidden="true" /></span>
      <span className="min-w-0 flex-1">
        <span className="block text-[15px] font-medium text-foreground">{title}</span>
        {detail && <span className="block truncate text-[13px] text-muted-foreground">{detail}</span>}
      </span>
      {(to || onClick) && <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />}
    </>
  );
  const cls = 'flex w-full items-center gap-3 px-4 py-3.5 text-left transition-colors hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-forest';
  return (
    <li className="border-t border-card-border first:border-t-0">
      {to ? <Link to={to} className={cls}>{inner}</Link>
        : onClick ? <button type="button" onClick={onClick} className={cls}>{inner}</button>
        : <div className={cls}>{inner}</div>}
    </li>
  );
}
