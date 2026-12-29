import { BrandLoader } from '@/components/BrandLoader';
import { useState, useEffect, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { PausableLink as Link } from '@/components/layout/PausableLink';
import { useTranslation } from 'react-i18next';
import type { TFunction } from 'i18next';
import { Check, Shield, KeyRound, ChevronRight, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { PhotoHeader } from '@/components/layout/PhotoHeader';
import orgPhoto from '@/assets/auth-misty-river.webp';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { goToPayment } from '@/lib/goToPayment';
import { useSay } from '@/i18n/plain';

const getOrganizationTypes = (t: TFunction) => [
  { value: 'company', label: t('setupPage.orgTypes.company') },
  { value: 'nhs', label: t('setupPage.orgTypes.nhs') },
  { value: 'university', label: t('setupPage.orgTypes.university') },
  { value: 'nonprofit', label: t('setupPage.orgTypes.nonprofit') },
  { value: 'government', label: t('setupPage.orgTypes.government') },
];

const getSeatOptions = (t: TFunction): Array<{ value: number | 'custom' | 'contact'; label: string; price: number | null }> => [
  { value: 10, label: t('setupPage.seats', { count: 10 }), price: 99 },
  { value: 25, label: t('setupPage.seats', { count: 25 }), price: 199 },
  { value: 50, label: t('setupPage.seats', { count: 50 }), price: 349 },
  { value: 100, label: t('setupPage.seats', { count: 100 }), price: 599 },
  { value: 250, label: t('setupPage.seats', { count: 250 }), price: 1299 },
  { value: 'custom', label: t('setupPage.customSeats'), price: null },
  { value: 'contact', label: t('setupPage.needMoreContactUs'), price: null },
];

const MIN_CUSTOM_SEATS = 300;
const MAX_CUSTOM_SEATS = 1000; // Must match create-enterprise-checkout
const PER_SEAT_RATE = 5.5; // £5.50 per seat

const calculateCustomPrice = (seats: number) => Math.ceil(seats * PER_SEAT_RATE);

function StepBars({ at }: { at: 1 | 2 }) {
  return (
    <div className="mt-3 flex gap-1.5" aria-hidden="true">
      <span className="h-1 flex-1 rounded-full bg-background" />
      <span className={`h-1 flex-1 rounded-full ${at === 2 ? 'bg-background' : 'bg-background/30'}`} />
    </div>
  );
}

export default function EnterpriseSetup() {
  const say = useSay();
  const { t } = useTranslation('enterprise');
  const { user, loading: authLoading, refreshProfile } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [searchParams] = useSearchParams();
  const handledPaymentCallbackRef = useRef(false);
  const ORGANIZATION_TYPES = getOrganizationTypes(t);
  const SEAT_OPTIONS = getSeatOptions(t);

  const [step, setStep] = useState(() => (searchParams.get('join') === '1' ? 4 : 1));
  const [orgName, setOrgName] = useState('');
  const [orgType, setOrgType] = useState('');
  const [seatCount, setSeatCount] = useState<number | 'custom' | 'contact'>(10);
  const [customSeatCount, setCustomSeatCount] = useState(MIN_CUSTOM_SEATS);
  const [inviteCode, setInviteCode] = useState(() => (searchParams.get('code') ?? '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 24));
  const [loading, setLoading] = useState(false);
  const [joinError, setJoinError] = useState<string | null>(null);
  const [verifyingPayment, setVerifyingPayment] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [checkingAdmin, setCheckingAdmin] = useState(true);
  const [checkingExistingOrg, setCheckingExistingOrg] = useState(true);
  const [hasRedirected, setHasRedirected] = useState(false);

  // Check if user already has an organization and redirect if so
  useEffect(() => {
    const checkExistingOrg = async () => {
      // Prevent multiple checks/redirects
      if (!user || hasRedirected) {
        setCheckingExistingOrg(false);
        return;
      }

      try {
        const { data: profile } = await supabase
          .from('profiles')
          .select('organization_id')
          .eq('id', user.id)
          .maybeSingle();

        if (profile?.organization_id) {
          // User already has an organization, redirect to enterprise dashboard
          setHasRedirected(true);
          navigate('/enterprise', { replace: true });
          return;
        }
      } catch (error) {
        console.error('Error checking existing org:', error);
      }
      setCheckingExistingOrg(false);
    };

    checkExistingOrg();
  }, [user, navigate, hasRedirected]);

  // Check if user is an admin
  useEffect(() => {
    const checkAdminStatus = async () => {
      if (!user) {
        setCheckingAdmin(false);
        return;
      }

      try {
        const { data } = await supabase
          .from('user_roles')
          .select('role')
          .eq('user_id', user.id)
          .eq('role', 'admin')
          .maybeSingle();

        setIsAdmin(!!data);
      } catch (error) {
        console.error('Error checking admin status:', error);
      } finally {
        setCheckingAdmin(false);
      }
    };

    checkAdminStatus();
  }, [user]);

  const verifyPaymentAndCreateOrg = async (sessionId: string) => {
    if (!user) return;

    setVerifyingPayment(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) throw new Error('Not authenticated');

      let data: any = null; let error: any = null;
      for (let i = 0; i < 10; i++) {
        ({ data, error } = await supabase.functions.invoke('verify-enterprise-payment', { body: { sessionId } }));
        if (error || data?.success || !data?.pending) break;
        await new Promise((r) => setTimeout(r, 2000));
      }

      if (error) throw error;

      if (data?.success) {
        toast({
          title: t('setupPage.organizationCreatedTitle'),
          description: t('setupPage.paymentSuccessDesc'),
        });
        // Navigate with state to prevent redirect loop; also clears URL params via `replace`.
        navigate('/enterprise', { replace: true, state: { justCreated: true } });
      } else {
        throw new Error(data?.error || say('Failed to verify payment'));
      }
    } catch (error: any) {
      console.error('Payment verification error:', error);
      toast({
        title: t('setupPage.verificationErrorTitle'),
        description: (error.message || t('setupPage.failedToVerifyPayment')) + ' ' + t('setupPage.emailForHelp'),
        variant: 'destructive',
      });
      // Clear URL params safely (prevents callback loop)
      navigate('/enterprise/setup', { replace: true });
    } finally {
      setVerifyingPayment(false);
    }
  };

  // Handle payment verification on return from Stripe
  useEffect(() => {
    // NOTE: Avoid depending on the `searchParams` object identity here.
    // In some react-router versions it can change between renders, causing this effect
    // (and any history.replaceState calls) to run repeatedly.
    const success = searchParams.get('success');
    const sessionId = searchParams.get('session_id');
    const canceled = searchParams.get('canceled');

    if (handledPaymentCallbackRef.current) return;

    if (canceled === 'true') {
      handledPaymentCallbackRef.current = true;
      toast({
        title: t('setupPage.paymentCancelledTitle'),
        description: t('setupPage.paymentCancelledDesc'),
        variant: 'destructive',
      });
      // Clear URL params safely
      navigate('/enterprise/setup', { replace: true });
      return;
    }

    if (success === 'true' && sessionId) {
      handledPaymentCallbackRef.current = true;
      // eslint-disable-next-line react-hooks/set-state-in-effect -- async fetch; setState calls inside verifyPaymentAndCreateOrg run after its awaited calls resolve, not synchronously in this effect
      verifyPaymentAndCreateOrg(sessionId);
    }
  }, [searchParams, toast, navigate, t]);

  // Handle free organization creation for admins
  const handleCreateFreeOrg = async () => {
    if (!user || !orgName.trim() || !orgType) return;

    // Determine actual seat count
    const actualSeatCount = seatCount === 'custom' ? customSeatCount : seatCount;

    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('create-free-enterprise', {
        body: {
          seatCount: actualSeatCount,
          orgName: orgName.trim(),
          orgType,
        },
      });

      if (error) throw error;

      if (data?.success) {
        toast({
          title: t('setupPage.organizationCreatedTitle'),
          description: t('setupPage.freeOrgReadyDesc'),
        });
        navigate('/enterprise', { state: { justCreated: true } });
      } else {
        throw new Error(data?.error || say('Failed to create organization'));
      }
    } catch (error: any) {
      toast({
        title: t('setupPage.errorTitle'),
        description: error.message || t('setupPage.failedToCreateOrg'),
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleStartCheckout = async () => {
    if (!user || !orgName.trim() || !orgType) return;

    // Determine actual seat count
    const actualSeatCount = seatCount === 'custom' ? customSeatCount : seatCount;

    setLoading(true);
    
    // Pre-open window to avoid popup blocker
    const checkoutWindow = window.open('about:blank', '_blank');
    
    try {
      const { data, error } = await supabase.functions.invoke('create-enterprise-checkout', {
        body: {
          seatCount: actualSeatCount,
          orgName: orgName.trim(),
          orgType,
        },
      });

      if (error) throw error;

      if (data?.url) {
        if (checkoutWindow) {
          checkoutWindow.location.href = data.url;
        } else {
          // Fallback if popup was blocked
          goToPayment(data.url);
        }
      } else {
        throw new Error('No checkout URL returned');
      }
    } catch (error: any) {
      checkoutWindow?.close();
      toast({
        title: t('setupPage.errorTitle'),
        description: error.message || t('setupPage.failedToStartCheckout'),
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleJoinWithCode = async () => {
    if (!user || !inviteCode.trim()) return;

    setLoading(true);
    try {
      // Use secure server-side RPC that validates code, checks seats, and joins atomically
      const { data, error } = await supabase
        .rpc('join_organization_via_invite', { p_code: inviteCode.trim().toUpperCase() });

      if (error) {
        // Extract readable message from Postgres RPC error
        const msg = error.message?.replace(/^.*RAISE EXCEPTION:\s*/, '') || t('setupPage.failedToJoinOrg');
        throw new Error(msg);
      }

      toast({
        title: t('setupPage.welcomeTitle'),
        description: t('setupPage.joinedOrgDesc'),
      });

      // Refresh profile so subscription-context picks up the new organization_id immediately
      await refreshProfile();

      navigate('/enterprise', { state: { justCreated: true } });
    } catch (error: any) {
      const msg = error.message || t('setupPage.failedToJoinOrg');
      setJoinError(msg);
      toast({
        title: t('setupPage.errorTitle'),
        description: msg,
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  if (authLoading || verifyingPayment || checkingAdmin || checkingExistingOrg) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-background gap-4">
        <BrandLoader className="h-8 w-8 animate-spin text-primary" />
        <p className="text-muted-foreground">
          {verifyingPayment ? t('setupPage.settingUpOrg') : t('setupPage.loading')}
        </p>
      </div>
    );
  }

  const STANDARD = SEAT_OPTIONS.filter((o): o is { value: number; label: string; price: number } => typeof o.value === 'number' && o.price !== null);
  const selectedPrice = seatCount === 'custom'
    ? calculateCustomPrice(customSeatCount)
    : typeof seatCount === 'number' ? STANDARD.find((o) => o.value === seatCount)?.price ?? 0 : 0;
  const money = (n: number) => `£${n.toLocaleString('en-GB', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 })}`;
  const perPerson = (price: number, seats: number) => money(Math.round((price / seats) * 100) / 100);
  const sectionLabel = 'mx-1 mb-2 mt-6 block text-[11px] font-semibold uppercase tracking-[0.13em] text-muted-foreground';
  const card = 'overflow-hidden rounded-[20px] border border-border/70 bg-card';
  const back = (to: number | null) => ({
    label: t('setupPage.back'),
    ...(to === null ? { fallback: '/dashboard' } : { onClick: () => setStep(to) }),
  });

  return (
    <div className="min-h-screen bg-background">
      <main className="mx-auto w-full max-w-lg px-4 pb-12 pt-3">
        {step === 1 && (
          <>
            <PhotoHeader
              image={orgPhoto}
              back={back(null)}
              kicker={t('setupPage.forOrganisations', 'For organisations')}
              title={<>{t('setupPage.heroTitleA', 'Support for your')} <em className="font-light">{t('setupPage.heroTitleB', 'whole team.')}</em></>}
            />
            <h2 className={sectionLabel}>{t('setupPage.howToStart', 'How do you want to start?')}</h2>
            <div className="space-y-2.5">
              <button type="button" onClick={() => setStep(2)} className="flex w-full items-center gap-3.5 rounded-[22px] bg-forest p-4 text-left text-forest-foreground hover:bg-forest/95">
                <span aria-hidden="true" className="flex h-11 w-11 flex-none items-center justify-center rounded-2xl bg-forest-foreground/15"><Plus className="h-5 w-5" /></span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[16px] font-semibold">{t('setupPage.setUpOrg', 'Set up an organisation')}</span>
                  <span className="block text-[13.5px] opacity-80">{t('setupPage.aboutTwoMinutes', 'About 2 minutes')}</span>
                </span>
                <ChevronRight className="h-5 w-5 opacity-70" aria-hidden="true" />
              </button>
              <button type="button" onClick={() => setStep(4)} className="flex w-full items-center gap-3.5 rounded-[22px] border border-border/70 bg-card p-4 text-left hover:bg-muted/40">
                <span aria-hidden="true" className="flex h-11 w-11 flex-none items-center justify-center rounded-2xl bg-forest/10 text-forest"><KeyRound className="h-5 w-5" /></span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[16px] font-semibold">{t('setupPage.haveCode', 'I have an invite code')}</span>
                  <span className="block text-[13.5px] text-muted-foreground">{t('setupPage.joinTeamOrg', "Join your team's organisation")}</span>
                </span>
                <ChevronRight className="h-5 w-5 text-muted-foreground" aria-hidden="true" />
              </button>
            </div>
            <h2 className={sectionLabel}>{t('setupPage.whatPeopleGet', 'What your people get')}</h2>
            <ul className={`${card} divide-y divide-border/60 px-4`}>
              {[
                t('setupPage.get1', 'Private check-ins, Moments and daily tools'),
                t('setupPage.get2', 'Guided programmes and the Library'),
                t('setupPage.get3', 'Crisis support, worldwide'),
                t('setupPage.get4', "Leaders see team totals only, never anyone's entries"),
              ].map((line) => (
                <li key={line} className="flex gap-2.5 py-3 text-[14.5px]">
                  <Check className="mt-0.5 h-4 w-4 flex-none text-forest" aria-hidden="true" />{line}
                </li>
              ))}
            </ul>
          </>
        )}

        {step === 2 && (
          <>
            <PhotoHeader
              image={orgPhoto}
              back={back(1)}
              kicker={t('setupPage.stepOf', 'Step {{n}} of 2', { n: 1 })}
              title={<>{t('setupPage.aboutYourA', 'About your')} <em className="font-light">{t('setupPage.aboutYourB', 'organisation')}</em></>}
            >
              <StepBars at={1} />
            </PhotoHeader>
            <label htmlFor="org-name" className={sectionLabel}>{t('settings.name')}</label>
            <Input
              id="org-name"
              placeholder={t('setupPage.enterOrgName')}
              value={orgName}
              onChange={(e) => setOrgName(e.target.value)}
              className="h-12 rounded-2xl bg-card text-[15.5px]"
            />
            <h2 id="org-type-label" className={sectionLabel}>{t('settings.type')}</h2>
            <div role="radiogroup" aria-labelledby="org-type-label" className="flex flex-wrap gap-2">
              {ORGANIZATION_TYPES.map((type) => (
                <button
                  key={type.value}
                  type="button"
                  role="radio"
                  aria-checked={orgType === type.value}
                  onClick={() => setOrgType(type.value)}
                  className={`h-10 rounded-full border px-4 text-[14px] font-semibold transition-colors ${orgType === type.value ? 'border-forest bg-forest text-forest-foreground' : 'border-border bg-card text-muted-foreground hover:text-foreground'}`}
                >
                  {type.label}
                </button>
              ))}
            </div>
            <Button
              className="mt-6 h-12 w-full rounded-full bg-forest text-[15.5px] text-forest-foreground hover:bg-forest/90"
              disabled={!orgName.trim() || !orgType}
              onClick={() => setStep(3)}
            >
              {t('setupPage.continue')}
            </Button>
          </>
        )}

        {step === 3 && (
          <>
            <PhotoHeader
              image={orgPhoto}
              back={back(2)}
              kicker={t('setupPage.stepOf', 'Step {{n}} of 2', { n: 2 })}
              title={<>{t('setupPage.howManyA', 'How many')} <em className="font-light">{t('setupPage.howManyB', 'people?')}</em></>}
            >
              <StepBars at={2} />
            </PhotoHeader>

            {isAdmin && (
              <p className="mt-4 flex items-center gap-2 rounded-2xl bg-forest/10 px-4 py-3 text-[13.5px] text-forest">
                <Shield className="h-4 w-4 flex-none" aria-hidden="true" /> {t('setupPage.adminPrivilegeNotice')}
              </p>
            )}

            <h2 id="seat-label" className={sectionLabel}>{t('setupPage.chooseSeatsMonthly', 'Choose seats · monthly')}</h2>
            <div role="radiogroup" aria-labelledby="seat-label" className={`${card} divide-y divide-border/60`}>
              {STANDARD.map((o) => {
                const on = seatCount === o.value;
                return (
                  <button key={o.value} type="button" role="radio" aria-checked={on} onClick={() => setSeatCount(o.value)} className={`flex w-full items-center gap-3 px-4 py-3.5 text-left ${on ? 'bg-forest/10' : 'hover:bg-muted/40'}`}>
                    <span aria-hidden="true" className={`h-5 w-5 flex-none rounded-full border-2 ${on ? 'border-[6px] border-forest' : 'border-border'}`} />
                    <span className="min-w-0 flex-1">
                      <span className="block text-[15.5px] font-semibold">{t('setupPage.nPeople', '{{count}} people', { count: o.value })}</span>
                      {!isAdmin && <span className="block text-[12.5px] text-muted-foreground">{t('setupPage.perPerson', '{{price}} per person', { price: perPerson(o.price, o.value) })}</span>}
                    </span>
                    <span className="text-[15px] font-semibold">{isAdmin ? t('setupPage.free') : money(o.price)}</span>
                  </button>
                );
              })}
              <button type="button" role="radio" aria-checked={seatCount === 'custom'} onClick={() => setSeatCount('custom')} className={`flex w-full items-center gap-3 px-4 py-3.5 text-left ${seatCount === 'custom' ? 'bg-forest/10' : 'hover:bg-muted/40'}`}>
                <span aria-hidden="true" className={`h-5 w-5 flex-none rounded-full border-2 ${seatCount === 'custom' ? 'border-[6px] border-forest' : 'border-border'}`} />
                <span className="min-w-0 flex-1">
                  <span className="block text-[15.5px] font-semibold">{t('setupPage.customRange', '{{min}} to {{max}} people', { min: MIN_CUSTOM_SEATS, max: MAX_CUSTOM_SEATS.toLocaleString('en-GB') })}</span>
                  {!isAdmin && <span className="block text-[12.5px] text-muted-foreground">{t('setupPage.customHint', '{{rate}} per person · choose the number', { rate: money(PER_SEAT_RATE) })}</span>}
                </span>
              </button>
            </div>

            {seatCount === 'custom' && (
              <div className="mt-3 rounded-[20px] border border-border/70 bg-card px-4 py-3.5">
                <label htmlFor="customSeats" className="block text-[12.5px] text-muted-foreground">{t('setupPage.numberOfSeats')}</label>
                <div className="mt-1 flex items-center gap-3">
                  <Input
                    id="customSeats"
                    type="number"
                    min={MIN_CUSTOM_SEATS}
                    max={MAX_CUSTOM_SEATS}
                    value={customSeatCount}
                    onChange={(e) => {
                      const value = parseInt(e.target.value, 10);
                      if (!isNaN(value)) setCustomSeatCount(Math.min(MAX_CUSTOM_SEATS, Math.max(MIN_CUSTOM_SEATS, value)));
                    }}
                    className="h-11 w-32 rounded-xl text-center"
                  />
                  <span className="ml-auto text-[16px] font-semibold text-forest">
                    {isAdmin ? t('setupPage.free') : t('setupPage.perMonthShort', '{{price}} a month', { price: money(calculateCustomPrice(customSeatCount)) })}
                  </span>
                </div>
              </div>
            )}

            <Button
              className="mt-6 h-12 w-full rounded-full bg-forest text-[15px] text-forest-foreground hover:bg-forest/90"
              disabled={loading}
              onClick={isAdmin ? handleCreateFreeOrg : handleStartCheckout}
            >
              {loading ? (
                <><BrandLoader className="mr-2 h-4 w-4" />{isAdmin ? t('setupPage.creating') : t('setupPage.processing')}</>
              ) : isAdmin ? t('setupPage.createFreeOrg') : t('setupPage.continueWithPrice', 'Continue to payment · {{price}} a month', { price: money(selectedPrice) })}
            </Button>
            {!isAdmin && <p className="mt-2 text-center text-[12.5px] text-muted-foreground">{t('setupPage.stripeNote', 'Secure payment by Stripe. Add seats or cancel any time.')}</p>}
            <a href="mailto:info@theralinkapp.me?subject=Organisation%20enquiry" className="mt-4 block text-center text-[14px] font-semibold text-forest hover:underline">
              {t('setupPage.moreThanMax', 'More than {{max}} people? Talk to us', { max: MAX_CUSTOM_SEATS.toLocaleString('en-GB') })}
            </a>
          </>
        )}

        {step === 4 && (
          <>
            <PhotoHeader
              image={orgPhoto}
              back={back(1)}
              kicker={t('setupPage.forOrganisations', 'For organisations')}
              title={<>{t('setupPage.joinA', 'Join your')} <em className="font-light">{t('setupPage.joinB', 'team')}</em></>}
              subtitle={t('setupPage.enterInviteCodeDesc')}
            />
            <label htmlFor="invite-code" className={sectionLabel}>{t('setupPage.inviteCodeLabel')}</label>
            <Input
              id="invite-code"
              placeholder={t('setupPage.enterInviteCode')}
              value={inviteCode}
              onChange={(e) => { setInviteCode(e.target.value.toUpperCase().replace(/\s+/g, '')); setJoinError(null); }}
              className="h-12 rounded-2xl bg-card text-center text-lg tracking-widest"
              maxLength={24}
              aria-invalid={!!joinError}
              aria-describedby={joinError ? 'join-error' : undefined}
            />
            {joinError && <p id="join-error" role="alert" className="mt-2 text-sm text-destructive">{joinError}</p>}
            <Button
              className="mt-6 h-12 w-full rounded-full bg-forest text-[15.5px] text-forest-foreground hover:bg-forest/90"
              disabled={!inviteCode.trim() || loading}
              onClick={handleJoinWithCode}
            >
              {loading ? t('setupPage.joining') : t('setupPage.joinOrgButton')}
            </Button>
          </>
        )}
      </main>
    </div>
  );
}
