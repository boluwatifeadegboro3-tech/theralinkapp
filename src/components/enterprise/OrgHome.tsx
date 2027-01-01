import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { BrandLoader } from '@/components/BrandLoader';
import { LoadFailed } from '@/components/common/LoadFailed';
import { AdminList, AdminRow, adminLabel } from '@/components/admin/AdminList';
import { toast } from '@/hooks/use-toast';
import { codeWorks, inviteLink, useInviteCodes } from '@/hooks/useInviteCodes';
import { useOrgWeeks } from '@/hooks/useOrgWeeks';
import type { Organization } from '@/hooks/useEnterprise';
import { useSay } from '@/i18n/plain';
import { notifyChangeFailed } from '@/lib/notifyChangeFailed';
import { OrgWeeksChart, useWeeksTrend } from './OrgWeeksChart';

interface OrgHomeProps {
  organization: Organization;
  freeSeats: number;
  onPeople: (tab?: 'teams') => void;
  onMore: () => void;
}

/** One number, one chart, and what to do next. Totals only. */
export function OrgHome({ organization, freeSeats, onPeople, onMore }: OrgHomeProps) {
  const { t } = useTranslation(['enterprise', 'common']);
  const say = useSay();
  const { rows, ended, failed, retry } = useOrgWeeks(organization.id, 8);
  const trend = useWeeksTrend(rows);
  const now = rows?.[rows.length - 1]?.active_members ?? 0;

  const copyReminder = async () => {
    try {
      await navigator.clipboard.writeText(t('orgInsights.reminderText', { org: organization.name }));
      toast({ title: t('orgInsights.copied', 'Message copied') });
    } catch {
      toast({ title: t('orgInsights.copyFailed', "Couldn't copy. Please try again."), variant: 'destructive' });
    }
  };

  return (
    <div className="space-y-10">
      {failed ? <LoadFailed onRetry={retry} />
        : ended ? <p className="text-[17px] text-foreground">{say('Your plan has ended. Open More to start it again.')}</p>
          : !rows ? <div className="flex justify-center py-12"><BrandLoader /></div>
            : (
              <section aria-labelledby="org-week">
                <h2 id="org-week" className="font-display text-[28px] font-normal leading-tight text-foreground">
                  {say('People who used Theralink this week: {{number}}', { number: now })}
                </h2>
                {trend && <p className="mt-2 text-[16px] text-muted-foreground">{trend}</p>}
                <div className="mt-6"><OrgWeeksChart rows={rows} /></div>
              </section>
            )}

      <section aria-labelledby="org-next">
        <h2 id="org-next" className={adminLabel}>{say('To do next')}</h2>
        <AdminList>
          {freeSeats > 0 && (
            <AdminRow title={t('orgInviteManager.inviteTitle')} sub={say('Room for {{number}} more', { number: freeSeats })} value={t('orgInsights.invite', 'Invite')} onClick={() => onPeople()} />
          )}
          {!organization.settings?.support_line_contact && (
            <AdminRow title={say('Add your support line')} sub={t('orgSettingsTab.supportNote')} value={say('Add')} onClick={onMore} />
          )}
          <AdminRow title={t('orgInsights.remind', "Remind people it's there")} sub={say('A message ready to send')} value={t('orgInsights.copy', 'Copy')} onClick={() => void copyReminder()} />
        </AdminList>
      </section>

      <p className="text-center text-[15px] text-muted-foreground">{t('orgInsights.privacy', 'Only totals are shown. No one’s own answers are ever visible.')}</p>
    </div>
  );
}

// Organisations whose first code is already being made, so a second visit never makes another.
const making = new Set<string>();

/** Before anyone has joined: the code to share, ready made, then two smaller steps. */
export function OrgFirstDay({ organization, onPeople, onMore }: Omit<OrgHomeProps, 'freeSeats'>) {
  const say = useSay();
  const { t } = useTranslation('enterprise');
  const { codes, failed, reload, create } = useInviteCodes(organization.id);
  const [busy, setBusy] = useState(false);
  const none = codes?.length === 0;
  const make = async () => {
    setBusy(true);
    const ok = await create(30, null);
    setBusy(false);
    if (!ok) notifyChangeFailed();
  };
  useEffect(() => {
    if (!none || making.has(organization.id)) return;
    making.add(organization.id);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- shows the wait while the code is made
    void make();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once per organisation
  }, [none, organization.id]);

  if (failed) return <LoadFailed onRetry={() => void reload()} />;
  if (!codes || (none && busy)) return <div className="flex justify-center py-12"><BrandLoader /></div>;
  const code = codes.find(codeWorks)?.code;
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(inviteLink(code!));
      toast({ title: t('orgInviteManager.toastCopiedTitle') });
    } catch {
      toast({ title: t('orgInsights.copyFailed'), variant: 'destructive' });
    }
  };
  const white = 'mt-5 min-h-12 w-full rounded-full bg-white px-5 text-[16px] font-semibold text-[#1f4636] hover:bg-white/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-forest';
  const later = [
    { title: say('Add your support line'), sub: t('orgSettingsTab.supportNote'), go: onMore, done: !!organization.settings?.support_line_contact },
    { title: say('Make your teams'), sub: say('Optional. For teams of 5 or more.'), go: () => onPeople('teams'), done: false },
  ];
  return (
    <section aria-labelledby="org-start">
      <h2 id="org-start" className="font-display text-[28px] font-normal text-foreground">{say('Three steps to start')}</h2>
      <ol className="mt-6 divide-y divide-border/60">
        <li className="rounded-[22px] bg-forest p-6 text-forest-foreground">
          <h3 className="font-display text-[22px] font-normal">{t('orgInviteManager.inviteTitle')}</h3>
          {code ? (
            <>
              <p className="mt-3 text-[15px] opacity-90">{t('setupPage.inviteCodeLabel')}</p>
              <p className="mt-1 break-all font-display text-[26px] tracking-[0.06em]">{code}</p>
              <button type="button" onClick={() => void copy()} className={white}>{say('Copy link')}</button>
            </>
          ) : (
            <button type="button" disabled={busy} onClick={() => void make()} className={white}>{t('orgInviteManager.createCode')}</button>
          )}
        </li>
        {later.map((s, i) => (
          <li key={s.title}>
            <button type="button" onClick={s.go} className="flex w-full gap-5 rounded-xl px-6 py-6 text-left hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring">
              <StepNumber n={i + 2} done={s.done} />
              <span><span className="block font-display text-[20px] text-foreground">{s.title}</span><span className="mt-1 block text-[15px] text-muted-foreground">{s.done ? say('Done') : s.sub}</span></span>
            </button>
          </li>
        ))}
      </ol>
    </section>
  );
}

function StepNumber({ n, done }: { n: number; done?: boolean }) {
  return (
    <span aria-hidden="true" className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full font-display text-[17px] border border-forest/30 text-forest dark:text-foreground`}>{done ? '✓' : n}</span>
  );
}
