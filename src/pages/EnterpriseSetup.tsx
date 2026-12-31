import { BrandLoader } from '@/components/BrandLoader';
import { useState, useEffect, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { LoadFailed } from '@/components/common/LoadFailed';
import { useTranslation } from 'react-i18next';
import type { TFunction } from 'i18next';
import { Shield } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { PhotoHeader } from '@/components/layout/PhotoHeader';
import { SmartBackButton } from '@/components/navigation/SmartBackButton';
import startPhoto from '@/assets/auth-forest-lake.webp';
import orgPhoto from '@/assets/auth-misty-river.webp';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { goToPayment } from '@/lib/goToPayment';
import { useLoadAttempt } from '@/hooks/useLoadAttempt';
import { useSay, withEmphasis } from '@/i18n/plain';
import { whyNotJoined } from '@/lib/organisationJoin';
import { clearOrganisationDraft, joinPath, markOrganisationReturned, readOrganisationDraft, RESUME_PATH, saveOrganisationDraft } from '@/lib/organisationDraft';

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
  const { t } = useTranslation(['enterprise', 'auth']);
  const { user, loading: authLoading, refreshProfile } = useAuth();
  const userId = user?.id;
  const navigate = useNavigate();
  const { toast } = useToast();
  const [searchParams] = useSearchParams();
  const handledPaymentCallbackRef = useRef(false);
  const ORGANIZATION_TYPES = getOrganizationTypes(t);
  const SEAT_OPTIONS = getSeatOptions(t);

  // Answers given before signing in or going to Stripe.
  const [draft] = useState(readOrganisationDraft);
  const cameBack = searchParams.get('resume') === '1' || searchParams.get('canceled') === 'true';
  const [step, setStep] = useState(() => (searchParams.get('join') === '1' ? 4 : cameBack && draft?.name && draft.type ? 3 : 1));
  const [orgName, setOrgName] = useState(draft?.name ?? '');
  const [orgType, setOrgType] = useState(draft?.type ?? '');
  const [seatCount, setSeatCount] = useState<number | 'custom' | 'contact'>(!draft?.seats ? 10 : draft.seats >= MIN_CUSTOM_SEATS ? 'custom' : draft.seats);
  const [customSeatCount, setCustomSeatCount] = useState(Math.max(MIN_CUSTOM_SEATS, draft?.seats ?? 0));
  const [inviteCode, setInviteCode] = useState(() => (searchParams.get('invite') ?? searchParams.get('code') ?? '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 24));
  // Joining or paying needs an account; an invite link asks for one straight away.
  const [askForAccount, setAskForAccount] = useState(() => !!inviteCode);
  const [loading, setLoading] = useState(false);
  const [joinError, setJoinError] = useState<string | null>(null);
  const [verifyingPayment, setVerifyingPayment] = useState(false);
  // Paid, but Stripe has not told us yet. Never lead back to paying from here.
  const [paidWaiting, setPaidWaiting] = useState(false);
  const { failed: orgFailed, setFailed: setOrgFailed, attempt: orgAttempt, retry: retryOrg } = useLoadAttempt();
  const [isAdmin, setIsAdmin] = useState(false);
  const [checkingAdmin, setCheckingAdmin] = useState(true);
  const [checkingExistingOrg, setCheckingExistingOrg] = useState(true);
  const [hasRedirected, setHasRedirected] = useState(false);

  // Check if user already has an organization and redirect if so
  useEffect(() => {
    const checkExistingOrg = async () => {
      if (authLoading) return;
      // Prevent multiple checks/redirects
      if (!userId || hasRedirected) {
        setCheckingExistingOrg(false);
        return;
      }

      markOrganisationReturned();
      try { sessionStorage.removeItem('theralink_post_onboarding_redirect'); } catch { /* optional */ }

      setCheckingExistingOrg(true);
      const { data: profile, error } = await supabase
        .from('profiles')
        .select('organization_id')
        .eq('id', userId)
        .maybeSingle();

      if (profile?.organization_id) {
        clearOrganisationDraft();
        setHasRedirected(true);
        navigate('/enterprise', { replace: true });
        return;
      }
      // Not knowing is never the same as having none: they could pay twice.
      setOrgFailed(!!error);
      setCheckingExistingOrg(false);
    };

    checkExistingOrg();
  }, [userId, authLoading, navigate, hasRedirected, orgAttempt, setOrgFailed]);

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

  const checkPayment = async (sessionId: string) => {
    setVerifyingPayment(true);
    let ready = false;
    for (let i = 0; i < 10; i++) {
      const { data, error } = await supabase.functions.invoke('verify-enterprise-payment', { body: { sessionId } });
      ready = !error && !!data?.success;
      if (ready || error || !data?.pending) break;
      await new Promise((r) => setTimeout(r, 2000));
    }
    if (ready) {
      clearOrganisationDraft();
      toast({
        title: t('setupPage.organizationCreatedTitle'),
        description: t('setupPage.paymentSuccessDesc'),
      });
      // Navigate with state to prevent redirect loop; also clears URL params via `replace`.
      navigate('/enterprise', { replace: true, state: { justCreated: true } });
    } else {
      setPaidWaiting(true);
    }
    setVerifyingPayment(false);
  };

  // Handle payment verification on return from Stripe
  useEffect(() => {
    // NOTE: Avoid depending on the `searchParams` object identity here.
    // In some react-router versions it can change between renders, causing this effect
    // (and any history.replaceState calls) to run repeatedly.
    const success = searchParams.get('success');
    const sessionId = searchParams.get('session_id');
    const canceled = searchParams.get('canceled');

    if (handledPaymentCallbackRef.current || authLoading) return;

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
      if (!user) {
        navigate(`/auth?mode=signin&redirect=${encodeURIComponent(`/enterprise/setup?success=true&session_id=${sessionId}`)}`, { replace: true });
        return;
      }
      // eslint-disable-next-line react-hooks/set-state-in-effect -- shows the wait while the payment is checked
      void checkPayment(sessionId);
    }
  }, [searchParams, toast, navigate, t, user, authLoading]);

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
        throw new Error('not created');
      }
    } catch {
      toast({
        title: t('setupPage.errorTitle'),
        description: t('setupPage.failedToCreateOrg'),
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleStartCheckout = async () => {
    if (!orgName.trim() || !orgType) return;

    // Determine actual seat count
    const actualSeatCount = seatCount === 'custom' ? customSeatCount : seatCount;
    saveOrganisationDraft({ name: orgName.trim(), type: orgType, seats: Number(actualSeatCount) });
    if (!user) {
      setAskForAccount(true);
      return;
    }
    markOrganisationReturned();

    setLoading(true);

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
        // In this tab, so no second page is left behind offering to pay again.
        goToPayment(data.url);
      } else {
        throw new Error('No checkout URL returned');
      }
    } catch {
      toast({
        title: t('setupPage.errorTitle'),
        description: t('setupPage.failedToStartCheckout'),
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleJoinWithCode = async () => {
    if (!inviteCode.trim()) return;
    if (!user) {
      setAskForAccount(true);
      return;
    }

    setLoading(true);
    try {
      // Use secure server-side RPC that validates code, checks seats, and joins atomically
      const { data, error } = await supabase
        .rpc('join_organization_via_invite', { p_code: inviteCode.trim().toUpperCase() });

      if (error) throw error;

      clearOrganisationDraft();
      toast({
        title: t('setupPage.welcomeTitle'),
        description: t('setupPage.joinedOrgDesc'),
      });

      // Refresh profile so subscription-context picks up the new organization_id immediately
      await refreshProfile();

      navigate('/enterprise', { state: { justCreated: true } });
    } catch (error) {
      setJoinError(say(whyNotJoined(error)));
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

  const wide = 'h-12 w-full rounded-full text-[15.5px]';
  const main = `${wide} bg-forest text-forest-foreground hover:bg-forest/90`;

  if (paidWaiting) {
    return (
      <div className="min-h-screen bg-background">
        <main className="mx-auto w-full max-w-lg px-4 pb-12 pt-3">
          <PhotoHeader image={orgPhoto} kicker={orgName || undefined} title={withEmphasis(say('Your payment <em>went through</em>'))} />
          <p role="status" className="mx-1 mt-6 text-[16px] leading-relaxed text-foreground">{say('We are still setting up your organisation. This can take a few minutes. There is no need to pay again.')}</p>
          <Button className={`mt-6 ${main}`} onClick={() => void checkPayment(searchParams.get('session_id') ?? '')}>{say('Check again')}</Button>
          <Button variant="ghost" className={`mt-2 ${wide}`} onClick={() => navigate('/contact')}>{say('Write to us')}</Button>
        </main>
      </div>
    );
  }

  if (orgFailed) {
    return (
      <main className="mx-auto w-full max-w-lg px-4 pt-20">
        <LoadFailed onRetry={retryOrg} />
      </main>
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
  const back = (to: number) => ({ label: t('setupPage.back'), onClick: () => setStep(to) });

  if (!user && askForAccount && (step === 3 || step === 4)) {
    const joining = step === 4;
    const people = seatCount === 'custom' ? customSeatCount : seatCount;
    const go = (mode: 'signup' | 'signin') => {
      if (joining) saveOrganisationDraft({ code: inviteCode });
      navigate(`/auth?mode=${mode}&redirect=${encodeURIComponent(joining ? joinPath(inviteCode) : RESUME_PATH)}`);
    };
    return (
      <div className="min-h-screen bg-background">
        <main className="mx-auto w-full max-w-lg px-4 pb-12 pt-3">
          <PhotoHeader
            image={orgPhoto}
            back={{ label: t('setupPage.back'), onClick: () => setAskForAccount(false) }}
            kicker={joining ? say('You are invited') : `${orgName.trim()} · ${t('setupPage.nPeople', '{{count}} people', { count: Number(people) })}`}
            title={joining
              ? <>{t('setupPage.joinA', 'Join your')} <em className="font-light">{t('setupPage.joinB', 'team')}</em></>
              : withEmphasis(t('auth:authPage.createYourAccount'))}
          />
          <p className="mx-1 mt-6 text-[16px] leading-relaxed text-foreground">
            {joining
              ? say('Theralink is free for you through your organisation. Your organisation never sees what you write or answer.')
              : say('You need an account to look after your organisation. Your answers are kept, and payment comes next.')}
          </p>
          <Button className={`mt-6 ${main}`} onClick={() => go('signup')}>{joining ? say('Create an account to join') : say('Create account')}</Button>
          <Button variant="ghost" className={`mt-2 ${wide}`} onClick={() => go('signin')}>{say('I already have an account')}</Button>
          {joining && <p className="mt-6 break-all text-center text-[14px] text-muted-foreground">{t('setupPage.inviteCodeLabel')}: {inviteCode}</p>}
        </main>
      </div>
    );
  }

  if (step === 1) {
    return (
      <main className="on-photo relative isolate flex min-h-dvh flex-col overflow-hidden text-white">
        <img src={startPhoto} alt="" width={900} height={1575} className="absolute inset-0 -z-10 h-full w-full object-cover" />
        <span aria-hidden="true" className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(18,38,31,.25),rgba(18,38,31,.3)_40%,rgba(18,38,31,.95))]" />
        <div className="px-6 pt-6 md:px-12">
          <span className="inline-flex rounded-full bg-card/90 text-foreground"><SmartBackButton fallback="/dashboard" label="" size="icon" className="h-11 w-11 rounded-full" ariaLabel={t('setupPage.back')} /></span>
        </div>
        {/* One level down: the app widens any width-capped block placed directly in a page. */}
        <div className="mt-auto px-6 pb-8 pt-24 md:px-12 md:pb-16">
          <div className="max-w-md">
          <h1 className="font-display text-[38px] font-normal leading-[1.12] text-white md:text-[48px]">{t('setupPage.heroTitleA', 'Support for your')} <em>{t('setupPage.heroTitleB', 'whole team.')}</em></h1>
          <p className="mt-4 text-[18px] leading-relaxed">{say('It takes about two minutes.')}</p>
          <Button className="mt-7 h-auto min-h-14 w-full whitespace-normal rounded-full bg-white text-[17px] text-[#1f4636] hover:bg-white/90" onClick={() => setStep(2)}>{t('setupPage.setUpOrg', 'Set up an organisation')}</Button>
          <Button variant="outline" className="mt-3 h-auto min-h-14 w-full whitespace-normal rounded-full border-white/70 bg-transparent text-[17px] text-white hover:bg-white/10 hover:text-white" onClick={() => setStep(4)}>{t('setupPage.haveCode', 'I have an invite code')}</Button>
          </div>
        </div>
      </main>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <main className="mx-auto w-full max-w-lg px-4 pb-12 pt-3">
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
              {loading ? t('setupPage.joining') : user ? t('setupPage.joinOrgButton') : t('setupPage.continue')}
            </Button>
          </>
        )}
      </main>
    </div>
  );
}
