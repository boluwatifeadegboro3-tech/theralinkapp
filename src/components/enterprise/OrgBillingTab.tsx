import { useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ChevronRight, CreditCard, FileText, Mail, Plus, Receipt, ShieldCheck, Building2, ClipboardCheck } from 'lucide-react';
import { BrandLoader } from '@/components/BrandLoader';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { format } from '@/lib/dateFormat';
import { goToPayment } from '@/lib/goToPayment';

interface OrganizationLicense {
  id: string;
  seat_count: number;
  used_seats: number;
  license_type: string;
  billing_period: string;
  expires_at: string | null;
  stripe_subscription_id?: string | null;
  stripe_customer_id?: string | null;
}

interface OrgBillingTabProps {
  license: OrganizationLicense | null;
  isAdmin: boolean;
  organizationId: string;
}

// Monthly price per standard tier. Must match the Stripe prices in
// supabase/functions/create-enterprise-checkout and the setup page.
const SEAT_PRICING: Record<number, number> = {
  10: 99,
  25: 199,
  50: 349,
  100: 599,
  250: 1299,
};

const rowClass = 'flex w-full items-center gap-3 px-4 py-3.5 text-left transition-colors hover:bg-muted/40 disabled:opacity-60';

function Row({ icon, title, hint, onClick, to, tone = 'sage', disabled, trailing }: {
  icon: ReactNode; title: string; hint?: string; onClick?: () => void; to?: string; tone?: 'sage' | 'rust'; disabled?: boolean; trailing?: ReactNode;
}) {
  const body = (
    <>
      <span aria-hidden="true" className={`flex h-9 w-9 flex-none items-center justify-center rounded-xl ${tone === 'rust' ? 'bg-rust/10 text-rust' : 'bg-forest/10 text-forest'}`}>{icon}</span>
      <span className="min-w-0 flex-1">
        <span className="block text-[15px] text-foreground">{title}</span>
        {hint && <span className="block text-[12.5px] text-muted-foreground">{hint}</span>}
      </span>
      {trailing ?? <ChevronRight className="h-4 w-4 flex-none text-muted-foreground" aria-hidden="true" />}
    </>
  );
  if (to) return <Link to={to} className={rowClass}>{body}</Link>;
  return <button type="button" onClick={onClick} disabled={disabled} className={rowClass}>{body}</button>;
}

function Label({ children }: { children: ReactNode }) {
  return <h2 className="mx-1 mb-2 mt-6 text-[11px] font-semibold uppercase tracking-[0.13em] text-muted-foreground first:mt-1">{children}</h2>;
}

export function OrgBillingTab({ license, isAdmin, organizationId }: OrgBillingTabProps) {
  const { t } = useTranslation('enterprise');
  const { toast } = useToast();
  const [loadingPortal, setLoadingPortal] = useState(false);

  const openBillingPortal = async () => {
    setLoadingPortal(true);
    try {
      const { data, error } = await supabase.functions.invoke('enterprise-billing-portal', {
        body: { organizationId },
      });
      if (error) throw error;
      if (data?.url) {
        goToPayment(data.url);
      } else {
        throw new Error('No portal URL returned');
      }
    } catch (error) {
      console.error('Error opening billing portal:', error);
      toast({
        title: t('orgBilling.errorTitle'),
        description: t('orgBilling.portalErrorDesc'),
        variant: 'destructive',
      });
    } finally {
      setLoadingPortal(false);
    }
  };

  if (!license || !isAdmin) {
    return (
      <div className="rounded-[22px] border border-border/70 bg-card p-6 text-center text-muted-foreground">
        {!license ? t('orgBilling.noLicense') : t('orgBilling.adminOnly')}
      </div>
    );
  }

  const monthlyPrice = SEAT_PRICING[license.seat_count] || 0;
  const nextBillingDate = license.expires_at ? format(new Date(license.expires_at), 'd MMM yyyy') : t('orgBilling.notAvailable');
  const isFreeLicense = license.license_type === 'admin_free' || license.billing_period === 'free';
  const yearly = /year|annual/i.test(license.billing_period || '');
  const planName = license.license_type.charAt(0).toUpperCase() + license.license_type.slice(1);
  const spinner = loadingPortal ? <BrandLoader className="h-4 w-4" /> : undefined;

  return (
    <div>
      <Label>{t('orgBilling.yourPlan', 'Your plan')}</Label>
      <section aria-label={t('orgBilling.yourPlan', 'Your plan')} className="rounded-[22px] bg-forest p-5 text-forest-foreground">
        <p className="text-[12.5px] opacity-80">{isFreeLicense ? t('orgBilling.complimentary') : planName}</p>
        <p className="mt-1 font-display text-[28px] leading-tight">{t('orgBilling.seatsCountPlain', '{{count}} seats', { count: license.seat_count })}</p>
        {isFreeLicense ? (
          <p className="mt-1 text-[14.5px] opacity-90">{t('orgBilling.complimentaryPlanBody')}</p>
        ) : (
          <>
            {monthlyPrice > 0 && <p className="mt-0.5 text-[15px] opacity-90">{t('orgBilling.perMonthPlain', '£{{price}} a month', { price: monthlyPrice })}</p>}
            <div className="mt-4 flex justify-between gap-4 border-t border-forest-foreground/20 pt-3 text-[13.5px]">
              <p>{t('orgBilling.nextPayment', 'Next payment')}<span className="mt-0.5 block text-[15px] font-semibold">{nextBillingDate}</span></p>
              <p className="text-right">{t('orgBilling.billed', 'Billed')}<span className="mt-0.5 block text-[15px] font-semibold">{yearly ? t('orgBilling.yearly', 'Yearly') : t('orgBilling.monthly', 'Monthly')}</span></p>
            </div>
          </>
        )}
      </section>

      {!isFreeLicense && (
        <>
          <Label>{t('orgBilling.manageBilling', 'Manage billing')}</Label>
          <div className="divide-y divide-border/60 overflow-hidden rounded-[20px] border border-border/70 bg-card">
            {license.seat_count >= 250 ? (
              <a href="mailto:info@theralinkapp.me?subject=Enterprise%20seat%20request" className={rowClass}>
                <span aria-hidden="true" className="flex h-9 w-9 flex-none items-center justify-center rounded-xl bg-forest/10 text-forest"><Mail className="h-4 w-4" /></span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[15px] text-foreground">{t('orgBilling.moreSeatsContact', 'Need more seats? Contact us')}</span>
                  <span className="block text-[12.5px] text-muted-foreground">{t('orgBilling.contactEnterpriseTeam')}</span>
                </span>
                <ChevronRight className="h-4 w-4 flex-none text-muted-foreground" aria-hidden="true" />
              </a>
            ) : (
              <Row icon={<Plus className="h-4 w-4" />} title={t('orgBilling.changePlan', 'Change plan or seats')} hint={t('orgBilling.changePlanHint', 'Add seats or switch to yearly')} onClick={openBillingPortal} disabled={loadingPortal} trailing={spinner} />
            )}
            <Row icon={<CreditCard className="h-4 w-4" />} title={t('orgBilling.paymentMethod', 'Payment method')} onClick={openBillingPortal} disabled={loadingPortal} trailing={spinner} />
            <Row icon={<Receipt className="h-4 w-4" />} title={t('orgBilling.invoices', 'Invoices and receipts')} onClick={openBillingPortal} disabled={loadingPortal} trailing={spinner} />
            <Row icon={<Building2 className="h-4 w-4" />} title={t('orgBilling.billingDetails', 'Billing details')} hint={t('orgBilling.billingDetailsHint', 'Company name, address, VAT number')} onClick={openBillingPortal} disabled={loadingPortal} trailing={spinner} />
          </div>
          <p className="mx-1 mt-2 text-[12.5px] text-muted-foreground">{t('orgBilling.stripeNote', "Opens Stripe's secure billing page.")}</p>
        </>
      )}

      <Label>{t('orgBilling.compliance', 'Contracts and compliance')}</Label>
      <div className="divide-y divide-border/60 overflow-hidden rounded-[20px] border border-border/70 bg-card">
        <Row tone="rust" icon={<FileText className="h-4 w-4" />} title={t('orgBilling.dpa', 'Data processing agreement')} hint={t('orgBilling.dpaHint', 'Read or download as PDF')} to="/dpa" />
        <Row tone="rust" icon={<ClipboardCheck className="h-4 w-4" />} title={t('orgBilling.dpia', 'Data protection impact assessment')} to="/dpia" />
        <Row tone="rust" icon={<ShieldCheck className="h-4 w-4" />} title={t('orgBilling.security', 'Security and privacy overview')} to="/security-privacy" />
      </div>

      {!isFreeLicense && (
        <button type="button" onClick={openBillingPortal} disabled={loadingPortal} className="mx-auto mt-6 block text-[14px] font-semibold text-rust hover:underline">
          {t('orgBilling.cancelSubscription')}
        </button>
      )}
    </div>
  );
}
