import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Trans, useTranslation } from 'react-i18next';
import { AdminList, AdminRow, adminLabel } from '@/components/admin/AdminList';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import type { Organization, OrganizationLicense, OrganizationMember } from '@/hooks/useEnterprise';
import { useToast } from '@/hooks/use-toast';
import { useSay } from '@/i18n/plain';
import { supabase } from '@/integrations/supabase/client';
import { format } from '@/lib/dateFormat';
import { goToPayment } from '@/lib/goToPayment';
import { notifyChangeFailed } from '@/lib/notifyChangeFailed';
import { saveOrgDetails } from '@/lib/orgDetails';
import { membersCsv } from '@/lib/orgMembersCsv';
import { EditDetailsDialog, type EditPart } from './EditDetailsDialog';

// Monthly price per standard tier. Must match the Stripe prices in
// supabase/functions/create-enterprise-checkout and the setup page.
const SEAT_PRICING: Record<number, number> = { 10: 99, 25: 199, 50: 349, 100: 599, 250: 1299 };

interface OrgMoreProps {
  organization: Organization;
  license: OrganizationLicense | null;
  members: OrganizationMember[];
  /** Opens one part's editor straight away, from "Add your support line". */
  startWith?: EditPart;
  onRefresh: () => Promise<void> | void;
}

export function OrgMore({ organization, license, members, startWith, onRefresh }: OrgMoreProps) {
  const { t } = useTranslation('enterprise');
  const say = useSay();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [editing, setEditing] = useState<EditPart | null>(startWith ?? null);
  const [optOut, setOptOut] = useState(organization.settings?.allow_analytics_opt_out ?? true);
  const [savingOptOut, setSavingOptOut] = useState(false);
  const [closing, setClosing] = useState(false);
  const [typed, setTyped] = useState('');
  const [busy, setBusy] = useState(false);
  const s = organization.settings ?? {};

  const openBilling = async () => {
    setBusy(true);
    const { data, error } = await supabase.functions.invoke('enterprise-billing-portal', { body: { organizationId: organization.id } });
    setBusy(false);
    if (error || !data?.url) toast({ title: t('orgBilling.portalErrorDesc'), variant: 'destructive' });
    else goToPayment(data.url);
  };

  const changeOptOut = async (on: boolean) => {
    setOptOut(on);
    setSavingOptOut(true);
    const ok = await saveOrgDetails(organization.id, { allow_analytics_opt_out: on });
    setSavingOptOut(false);
    if (!ok) {
      setOptOut(!on);
      notifyChangeFailed();
    } else await onRefresh();
  };

  const downloadMembers = () => {
    const url = URL.createObjectURL(new Blob([membersCsv(members)], { type: 'text/csv;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `${organization.name.replace(/[^a-z0-9]+/gi, '-').toLowerCase() || 'organisation'}-members.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const close = async () => {
    setBusy(true);
    const { data, error } = await supabase.functions.invoke('delete-organization', { body: { organizationId: organization.id } });
    setBusy(false);
    if (error || data?.error) {
      toast({ title: t('orgSettingsTab.toastDeleteFailedTitle'), description: t('orgSettingsTab.toastDeleteFailedDescription'), variant: 'destructive' });
      return;
    }
    toast({ title: t('orgSettingsTab.toastOrgDeletedTitle') });
    navigate('/dashboard', { replace: true });
  };

  const free = license?.license_type === 'admin_free' || license?.billing_period === 'free';
  const price = license ? SEAT_PRICING[license.seat_count] : undefined;
  const pair = (a?: string, b?: string) => [a, b].filter(Boolean).join(' · ') || say('Not added');

  return (
    <div className="space-y-10">
      <section aria-labelledby="org-plan">
        <h2 id="org-plan" className={adminLabel}>{t('orgBilling.yourPlan')}</h2>
        <div className="rounded-[22px] border border-card-border bg-card p-6">
          {!license ? <p className="text-[16px] text-foreground">{t('orgBilling.noLicense')}</p> : (
            <>
              <p className="font-display text-[22px] text-foreground">
                {t('setupPage.nPeople', { count: license.seat_count })}
                {!free && price ? ` · ${t('orgBilling.perMonthPlain', { price })}` : ''}
              </p>
              <p className="mt-1.5 text-[15px] text-muted-foreground">
                {free ? t('orgBilling.complimentary')
                  : license.expires_at ? `${t('orgBilling.nextPayment')}: ${format(new Date(license.expires_at), 'd MMMM')}` : null}
              </p>
              {!free && (
                <div className="mt-5 flex flex-wrap gap-3">
                  <Button className="h-12 flex-1 rounded-full bg-forest text-[15px] text-forest-foreground hover:bg-forest/90" disabled={busy} onClick={() => void openBilling()}>{say('Change plan')}</Button>
                  <Button variant="outline" className="h-12 flex-1 rounded-full text-[15px]" disabled={busy} onClick={() => void openBilling()}>{say('Invoices')}</Button>
                </div>
              )}
            </>
          )}
        </div>
        {!free && !!license && license.seat_count >= 250 && (
          <a href="mailto:info@theralinkapp.me?subject=Organisation%20plan" className="mt-3 inline-flex min-h-11 items-center px-1 text-[15px] font-semibold text-forest hover:underline dark:text-foreground">{t('setupPage.moreThanMax', { max: license.seat_count.toLocaleString('en-GB') })}</a>
        )}
      </section>

      <section aria-labelledby="org-support">
        <h2 id="org-support" className={adminLabel}>{t('orgSettingsTab.supportTitle')}</h2>
        <AdminList>
          <AdminRow title={say('Support line')} sub={pair(s.support_line_name, s.support_line_contact)} value={say('Edit')} onClick={() => setEditing('support')} />
          <AdminRow title={say('Wellbeing contact')} sub={pair(s.wellbeing_contact_name, s.wellbeing_contact_email)} value={say('Edit')} onClick={() => setEditing('contact')} />
        </AdminList>
      </section>

      <section aria-labelledby="org-about">
        <h2 id="org-about" className={adminLabel}>{t('orgSettingsTab.organisation')}</h2>
        <AdminList>
          <AdminRow title={say('Name and logo')} value={say('Edit')} onClick={() => setEditing('name')} />
          <li className="flex min-h-[60px] items-center gap-4 px-5 py-3">
            <span className="min-w-0 flex-1">
              <label htmlFor="org-opt-out" className="block text-[16px] font-semibold text-foreground">{say('People can leave themselves out of the totals')}</label>
              <span className="mt-0.5 block text-[14px] text-muted-foreground">{say('You never see who.')}</span>
            </span>
            <Switch id="org-opt-out" checked={optOut} disabled={savingOptOut} onCheckedChange={(v) => void changeOptOut(v)} />
          </li>
          {members.length > 0 && <AdminRow title={t('orgSettingsTab.downloadMembers')} onClick={downloadMembers} />}
        </AdminList>
      </section>

      <section aria-labelledby="org-papers">
        <h2 id="org-papers" className={adminLabel}>{say('Agreements and privacy papers')}</h2>
        <AdminList>
          <AdminRow title={t('orgBilling.dpa')} onClick={() => navigate('/dpa')} />
          <AdminRow title={t('orgBilling.dpia')} onClick={() => navigate('/dpia')} />
          <AdminRow title={t('orgBilling.security')} onClick={() => navigate('/security-privacy')} />
        </AdminList>
      </section>

      <button type="button" onClick={() => setClosing(true)} className="mx-auto block min-h-11 px-4 text-[16px] font-semibold text-destructive hover:underline">{say('Close this organisation')}</button>

      {editing && <EditDetailsDialog part={editing} organization={organization} onClose={() => setEditing(null)} onSaved={onRefresh} />}

      <AlertDialog open={closing} onOpenChange={(o) => { setClosing(o); setTyped(''); }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{say('Close this organisation')}</AlertDialogTitle>
            <AlertDialogDescription>
              {say('Everyone is removed and payments stop. This cannot be undone.')}
              <br /><br />
              <Trans i18nKey="orgSettingsTab.deleteDialogConfirmPrompt" t={t} values={{ name: organization.name }} components={{ 1: <strong /> }} />
            </AlertDialogDescription>
          </AlertDialogHeader>
          <Input value={typed} onChange={(e) => setTyped(e.target.value)} aria-label={t('orgSettingsTab.orgNamePlaceholder')} />
          <AlertDialogFooter>
            <AlertDialogCancel disabled={busy}>{t('orgSettingsTab.cancel')}</AlertDialogCancel>
            <AlertDialogAction
              disabled={busy || typed.trim() !== organization.name.trim()}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={(e) => { e.preventDefault(); void close(); }}
            >
              {say('Close this organisation')}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
