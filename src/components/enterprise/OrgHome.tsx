import { useTranslation } from 'react-i18next';
import { BrandLoader } from '@/components/BrandLoader';
import { LoadFailed } from '@/components/common/LoadFailed';
import { AdminList, AdminRow, adminLabel } from '@/components/admin/AdminList';
import { toast } from '@/hooks/use-toast';
import { useInviteCodes } from '@/hooks/useInviteCodes';
import { useOrgWeeks } from '@/hooks/useOrgWeeks';
import type { Organization } from '@/hooks/useEnterprise';
import { useSay } from '@/i18n/plain';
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
            <AdminRow title={t('orgInviteManager.inviteTitle')} sub={t('orgInsights.seatsUnused', { n: freeSeats })} value={t('orgInsights.invite', 'Invite')} onClick={() => onPeople()} />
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

/** Before anyone has joined: three steps, the next one filled in. */
export function OrgFirstDay({ organization, onPeople, onMore }: Omit<OrgHomeProps, 'freeSeats'>) {
  const say = useSay();
  const { t } = useTranslation('enterprise');
  const { codes, failed, reload } = useInviteCodes(organization.id);
  if (failed) return <LoadFailed onRetry={() => void reload()} />;
  if (!codes) return <div className="flex justify-center py-12"><BrandLoader /></div>;
  const steps = [
    { title: t('orgInviteManager.inviteTitle'), sub: say('Share one code or link.'), action: t('orgInviteManager.createCode'), go: () => onPeople(), done: codes.length > 0 },
    { title: say('Add your support line'), sub: t('orgSettingsTab.supportNote'), action: say('Add your support line'), go: onMore, done: !!organization.settings?.support_line_contact },
    { title: say('Make your teams'), sub: say('Optional. For teams of 5 or more.'), action: t('orgDepartmentsTab.newTeam', 'New team'), go: () => onPeople('teams'), done: false },
  ];
  const next = steps.findIndex((s) => !s.done);
  return (
    <section aria-labelledby="org-start">
      <h2 id="org-start" className="font-display text-[28px] font-normal text-foreground">{say('Three steps to start')}</h2>
      <ol className="mt-6 divide-y divide-border/60">
        {steps.map((s, i) => i === next ? (
          <li key={s.title} className="rounded-[22px] bg-forest p-6 text-forest-foreground">
            <div className="flex gap-5">
              <StepNumber n={i + 1} on />
              <div><h3 className="font-display text-[22px] font-normal">{s.title}</h3><p className="mt-1 text-[16px] opacity-90">{s.sub}</p></div>
            </div>
            <button type="button" onClick={s.go} className="mt-6 min-h-12 w-full rounded-full bg-white px-5 text-[16px] font-semibold text-[#1f4636] hover:bg-white/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">{s.action}</button>
          </li>
        ) : (
          <li key={s.title}>
            <button type="button" onClick={s.go} className="flex w-full gap-5 rounded-xl px-6 py-6 text-left hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring">
              <StepNumber n={i + 1} done={s.done} />
              <span><span className="block font-display text-[20px] text-foreground">{s.title}</span><span className="mt-1 block text-[15px] text-muted-foreground">{s.done ? say('Done') : s.sub}</span></span>
            </button>
          </li>
        ))}
      </ol>
    </section>
  );
}

function StepNumber({ n, on, done }: { n: number; on?: boolean; done?: boolean }) {
  return (
    <span aria-hidden="true" className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full font-display text-[17px] ${on ? 'bg-white text-[#1f4636]' : 'border border-forest/30 text-forest dark:text-foreground'}`}>{done ? '✓' : n}</span>
  );
}
