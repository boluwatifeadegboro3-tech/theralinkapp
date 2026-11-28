import { BrandLoader } from '@/components/BrandLoader';
import { useState, useEffect, useRef } from 'react';
import { useNavigate, Link, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import type { TFunction } from 'i18next';
import { Building2, ArrowRight, ArrowLeft, Check, CreditCard, Shield, Mail, KeyRound, ChevronRight } from 'lucide-react';
import { TheralinkLogo } from '@/components/TheralinkLogo';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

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
const MAX_CUSTOM_SEATS = 10000; // Increased max for flexibility
const PER_SEAT_RATE = 5.5; // £5.50 per seat

const calculateCustomPrice = (seats: number) => Math.ceil(seats * PER_SEAT_RATE);

export default function EnterpriseSetup() {
  const { t } = useTranslation('enterprise');
  const { user, loading: authLoading, refreshProfile } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [searchParams] = useSearchParams();
  const handledPaymentCallbackRef = useRef(false);
  const ORGANIZATION_TYPES = getOrganizationTypes(t);
  const SEAT_OPTIONS = getSeatOptions(t);

  const [step, setStep] = useState(1);
  const [orgName, setOrgName] = useState('');
  const [orgType, setOrgType] = useState('');
  const [seatCount, setSeatCount] = useState<number | 'custom' | 'contact'>(10);
  const [customSeatCount, setCustomSeatCount] = useState(MIN_CUSTOM_SEATS);
  const [inviteCode, setInviteCode] = useState('');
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
        throw new Error(data?.error || 'Failed to verify payment');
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
        throw new Error(data?.error || 'Failed to create organization');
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
          window.location.href = data.url;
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

  return (
    <div className="min-h-screen bg-background flex items-center justify-center py-8 px-4">
      <div className="max-w-lg w-full">
        <div className="flex items-center justify-center gap-2 mb-8">
          <TheralinkLogo size="lg" />
          <span className="text-2xl font-semibold text-foreground">Theralink</span>
        </div>

        {step === 1 && (
          <Card className="animate-scale-in">
            <CardHeader>
              <CardTitle>{t('setupPage.enterpriseSetupTitle')}</CardTitle>
              <CardDescription>
                {t('setupPage.setUpOrgDesc')}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-3">
                {[
                  { icon: Building2, label: t('setupPage.createNewOrg'), to: 2 },
                  { icon: KeyRound, label: t('setupPage.joinWithInviteCode'), to: 4 },
                ].map(({ icon: Icon, label, to }) => (
                  <button
                    key={to}
                    type="button"
                    onClick={() => setStep(to)}
                    className="group w-full flex items-center gap-4 rounded-xl border border-border bg-card px-4 py-4 text-left transition-all hover:border-primary/40 hover:shadow-lift focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <span className="h-10 w-10 shrink-0 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="flex-1 min-w-0 text-sm font-medium text-foreground">{label}</span>
                    <ChevronRight className="h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
                  </button>
                ))}
              </div>

              <Link to="/dashboard">
                <Button variant="ghost" className="w-full">
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  {t('header.backToDashboard')}
                </Button>
              </Link>
            </CardContent>
          </Card>
        )}

        {step === 2 && (
          <Card className="animate-scale-in">
            <CardHeader>
              <CardTitle>{t('setupPage.orgDetailsTitle')}</CardTitle>
              <CardDescription>
                {t('setupPage.tellUsAboutOrg')}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label>{t('settings.name')}</Label>
                <Input
                  placeholder={t('setupPage.enterOrgName')}
                  value={orgName}
                  onChange={(e) => setOrgName(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label>{t('settings.type')}</Label>
                <Select value={orgType} onValueChange={setOrgType}>
                  <SelectTrigger>
                    <SelectValue placeholder={t('setupPage.selectType')} />
                  </SelectTrigger>
                  <SelectContent>
                    {ORGANIZATION_TYPES.map((type) => (
                      <SelectItem key={type.value} value={type.value}>
                        {type.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="flex gap-3">
                <Button variant="outline" onClick={() => setStep(1)}>
                  <ArrowLeft className="h-4 w-4" />
                  {t('setupPage.back')}
                </Button>
                <Button
                  variant="hero"
                  className="flex-1"
                  disabled={!orgName.trim() || !orgType}
                  onClick={() => setStep(3)}
                >
                  {t('setupPage.continue')}
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {step === 3 && (
          <Card className="animate-scale-in">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>{t('setupPage.chooseYourPlan')}</CardTitle>
                {isAdmin && (
                  <Badge variant="secondary" className="gap-1">
                    <Shield className="h-3 w-3" />
                    {t('setupPage.adminFreeAccess')}
                  </Badge>
                )}
              </div>
              <CardDescription>
                {isAdmin
                  ? t('setupPage.adminCanCreateFree')
                  : t('setupPage.selectSeatsForTeam')
                }
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-3">
                {SEAT_OPTIONS.map((option) => (
                  <button
                    key={option.value}
                    onClick={() => setSeatCount(option.value)}
                    className={`w-full p-4 rounded-lg border-2 transition-all text-left flex items-center justify-between ${
                      seatCount === option.value
                        ? 'border-primary bg-primary/5'
                        : 'border-border hover:border-primary/50'
                    }`}
                  >
                    <span className="font-medium">{option.label}</span>
                    <span className={isAdmin ? 'text-primary font-medium' : 'text-muted-foreground'}>
                      {option.value === 'custom'
                        ? (isAdmin ? t('setupPage.free') : t('setupPage.dynamicPricing'))
                        : (isAdmin ? t('setupPage.free') : t('setupPage.pricePerMonth', { price: option.price }))
                      }
                    </span>
                  </button>
                ))}
              </div>

              {/* Custom seat input */}
              {seatCount === 'custom' && (
                <div className="p-4 bg-muted/50 rounded-lg border border-border space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="customSeats">{t('setupPage.numberOfSeats')}</Label>
                    <div className="flex items-center gap-3">
                      <Input
                        id="customSeats"
                        type="number"
                        min={MIN_CUSTOM_SEATS}
                        max={MAX_CUSTOM_SEATS}
                        value={customSeatCount}
                        onChange={(e) => {
                          const value = parseInt(e.target.value, 10);
                          if (!isNaN(value)) {
                            setCustomSeatCount(Math.min(MAX_CUSTOM_SEATS, Math.max(MIN_CUSTOM_SEATS, value)));
                          }
                        }}
                        className="w-32 text-center"
                      />
                      <span className="text-muted-foreground">{t('setupPage.seatsWord')}</span>
                      <span className="ml-auto text-lg font-semibold text-primary">
                        {isAdmin ? t('setupPage.free') : t('setupPage.customPricePerMonth', { price: calculateCustomPrice(customSeatCount).toLocaleString() })}
                      </span>
                    </div>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {t('setupPage.enterAnyNumberOfSeats', { rate: PER_SEAT_RATE.toFixed(2) })}
                  </p>
                </div>
              )}

              {/* Contact option for enterprise inquiries */}
              {seatCount === 'contact' && (
                <Card className="border-primary/20 bg-primary/5">
                  <CardContent className="p-6 space-y-4">
                    <p className="text-foreground">
                      {t('setupPage.customSolutionQuestion')}
                    </p>
                    <a
                      href="mailto:info@theralinkapp.me?subject=Custom Enterprise Inquiry"
                      className="block"
                    >
                      <Button variant="hero" className="w-full">
                        <Mail className="h-4 w-4 mr-2" />
                        {t('setupPage.contactTheralinkTeam')}
                      </Button>
                    </a>
                    <p className="text-sm text-muted-foreground text-center">
                      {t('setupPage.getBackWithin24Hours')}
                    </p>
                  </CardContent>
                </Card>
              )}

              {!isAdmin && seatCount !== 'custom' && seatCount !== 'contact' && (
                <p className="text-sm text-muted-foreground text-center">
                  {t('setupPage.needMoreSeatsSelectCustom', { min: MIN_CUSTOM_SEATS })}
                </p>
              )}

              {isAdmin && (
                <div className="p-3 bg-primary/10 border border-primary/20 rounded-lg">
                  <p className="text-sm text-primary text-center">
                    {t('setupPage.adminPrivilegeNotice')}
                  </p>
                </div>
              )}

              {seatCount !== 'contact' && (
                <div className="flex gap-3">
                  <Button variant="outline" onClick={() => setStep(2)}>
                    <ArrowLeft className="h-4 w-4" />
                    {t('setupPage.back')}
                  </Button>
                  <Button
                    variant="hero"
                    className="flex-1"
                    disabled={loading}
                    onClick={isAdmin ? handleCreateFreeOrg : handleStartCheckout}
                  >
                    {loading ? (
                      <>
                        <BrandLoader className="h-4 w-4 animate-spin mr-2" />
                        {isAdmin ? t('setupPage.creating') : t('setupPage.processing')}
                      </>
                    ) : isAdmin ? (
                      <>
                        <Shield className="h-4 w-4 mr-2" />
                        {t('setupPage.createFreeOrg')}
                      </>
                    ) : (
                      <>
                        <CreditCard className="h-4 w-4 mr-2" />
                        {t('setupPage.continueToPayment')}
                      </>
                    )}
                  </Button>
                </div>
              )}

              {seatCount === 'contact' && (
                <Button variant="outline" onClick={() => setStep(2)} className="w-full">
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  {t('setupPage.back')}
                </Button>
              )}
            </CardContent>
          </Card>
        )}

        {step === 4 && (
          <Card className="animate-scale-in">
            <CardHeader>
              <CardTitle>{t('setupPage.joinOrgTitle')}</CardTitle>
              <CardDescription>
                {t('setupPage.enterInviteCodeDesc')}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label>{t('setupPage.inviteCodeLabel')}</Label>
                <Input
                  placeholder={t('setupPage.enterInviteCode')}
                  value={inviteCode}
                  onChange={(e) => { setInviteCode(e.target.value.toUpperCase().replace(/\s+/g, '')); setJoinError(null); }}
                  className="text-center text-lg tracking-widest"
                  maxLength={24}
                />
                {joinError && <p role="alert" className="text-sm text-destructive">{joinError}</p>}
              </div>

              <div className="flex gap-3">
                <Button variant="outline" onClick={() => setStep(1)}>
                  <ArrowLeft className="h-4 w-4" />
                  {t('setupPage.back')}
                </Button>
                <Button
                  variant="hero"
                  className="flex-1"
                  disabled={!inviteCode.trim() || loading}
                  onClick={handleJoinWithCode}
                >
                  {loading ? t('setupPage.joining') : t('setupPage.joinOrgButton')}
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
