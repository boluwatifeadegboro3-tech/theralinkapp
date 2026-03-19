import { useState, useEffect, useRef } from 'react';
import { useNavigate, Link, useSearchParams } from 'react-router-dom';
import { Building2, ArrowRight, ArrowLeft, Check, CreditCard, Loader2, Shield, Mail } from 'lucide-react';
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

const ORGANIZATION_TYPES = [
  { value: 'company', label: 'Company / Corporation' },
  { value: 'nhs', label: 'NHS Trust / Healthcare' },
  { value: 'university', label: 'University / Education' },
  { value: 'nonprofit', label: 'Non-Profit / Charity' },
  { value: 'government', label: 'Government Agency' },
];

const SEAT_OPTIONS: Array<{ value: number | 'custom' | 'contact'; label: string; price: number | null }> = [
  { value: 10, label: '10 seats', price: 99 },
  { value: 25, label: '25 seats', price: 199 },
  { value: 50, label: '50 seats', price: 349 },
  { value: 100, label: '100 seats', price: 599 },
  { value: 250, label: '250 seats', price: 1299 },
  { value: 'custom', label: 'Custom (300+)', price: null },
  { value: 'contact', label: 'Need more? Contact us', price: null },
];

const MIN_CUSTOM_SEATS = 300;
const MAX_CUSTOM_SEATS = 10000; // Increased max for flexibility
const PER_SEAT_RATE = 5.5; // £5.50 per seat

const calculateCustomPrice = (seats: number) => Math.ceil(seats * PER_SEAT_RATE);

export default function EnterpriseSetup() {
  const { user, loading: authLoading, refreshProfile } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [searchParams] = useSearchParams();
  const handledPaymentCallbackRef = useRef(false);
  
  const [step, setStep] = useState(1);
  const [orgName, setOrgName] = useState('');
  const [orgType, setOrgType] = useState('');
  const [seatCount, setSeatCount] = useState<number | 'custom' | 'contact'>(10);
  const [customSeatCount, setCustomSeatCount] = useState(MIN_CUSTOM_SEATS);
  const [inviteCode, setInviteCode] = useState('');
  const [loading, setLoading] = useState(false);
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
        title: 'Payment Cancelled',
        description: 'Your organization setup was cancelled. You can try again.',
        variant: 'destructive',
      });
      // Clear URL params safely
      navigate('/enterprise/setup', { replace: true });
      return;
    }

    if (success === 'true' && sessionId) {
      handledPaymentCallbackRef.current = true;
      verifyPaymentAndCreateOrg(sessionId);
    }
  }, [searchParams, toast, navigate]);

  const verifyPaymentAndCreateOrg = async (sessionId: string) => {
    if (!user) return;

    setVerifyingPayment(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) throw new Error('Not authenticated');

      const { data, error } = await supabase.functions.invoke('verify-enterprise-payment', {
        body: { sessionId },
      });

      if (error) throw error;

      if (data?.success) {
        toast({
          title: 'Organization Created!',
          description: 'Your payment was successful and your organization is ready.',
        });
        // Navigate with state to prevent redirect loop; also clears URL params via `replace`.
        navigate('/enterprise', { replace: true, state: { justCreated: true } });
      } else {
        throw new Error(data?.error || 'Failed to verify payment');
      }
    } catch (error: any) {
      console.error('Payment verification error:', error);
      toast({
        title: 'Verification Error',
        description: error.message || 'Failed to verify payment. Please contact support.',
        variant: 'destructive',
      });
      // Clear URL params safely (prevents callback loop)
      navigate('/enterprise/setup', { replace: true });
    } finally {
      setVerifyingPayment(false);
    }
  };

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
          title: 'Organization Created!',
          description: 'Your free organization is ready.',
        });
        navigate('/enterprise', { state: { justCreated: true } });
      } else {
        throw new Error(data?.error || 'Failed to create organization');
      }
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to create organization.',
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
        title: 'Error',
        description: error.message || 'Failed to start checkout.',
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
      // Find invite code
      const { data: invite, error: inviteError } = await supabase
        .from('org_invite_codes')
        .select('organization_id, uses_remaining, expires_at')
        .eq('code', inviteCode.trim().toUpperCase())
        .single();

      if (inviteError || !invite) {
        throw new Error('Invalid invite code');
      }

      // Check if expired
      if (invite.expires_at && new Date(invite.expires_at) < new Date()) {
        throw new Error('This invite code has expired');
      }

      // Check uses remaining
      if (invite.uses_remaining !== null && invite.uses_remaining <= 0) {
        throw new Error('This invite code has no uses remaining');
      }

      // Check seat availability BEFORE joining
      const { data: license, error: licenseError } = await supabase
        .from('organization_licenses')
        .select('id, seat_count, used_seats')
        .eq('organization_id', invite.organization_id)
        .maybeSingle();

      if (licenseError) throw licenseError;

      if (!license) {
        throw new Error('This organization does not have a valid license');
      }

      if (license.used_seats >= license.seat_count) {
        throw new Error('This organization has no available seats. Please contact the administrator.');
      }

      // Add user as member
      const { error: memberError } = await supabase
        .from('organization_members')
        .insert({
          organization_id: invite.organization_id,
          user_id: user.id,
          role: 'member',
        });

      if (memberError) throw memberError;

      // Update profile
      await supabase
        .from('profiles')
        .update({ organization_id: invite.organization_id })
        .eq('id', user.id);

      // Decrement uses if applicable
      if (invite.uses_remaining !== null) {
        await supabase
          .from('org_invite_codes')
          .update({ uses_remaining: invite.uses_remaining - 1 })
          .eq('code', inviteCode.trim().toUpperCase());
      }

      // Increment used_seats on the license
      await supabase
        .from('organization_licenses')
        .update({ used_seats: license.used_seats + 1 })
        .eq('id', license.id);

      toast({
        title: 'Welcome!',
        description: 'You have joined the organization.',
      });

      // Refresh profile so subscription-context picks up the new organization_id immediately
      await refreshProfile();

      navigate('/enterprise', { state: { justCreated: true } });
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to join organization.',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  if (authLoading || verifyingPayment || checkingAdmin || checkingExistingOrg) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-background gap-4">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p className="text-muted-foreground">
          {verifyingPayment ? 'Setting up your organization...' : 'Loading...'}
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center py-8 px-4">
      <div className="max-w-lg w-full">
        <div className="flex items-center justify-center gap-2 mb-8">
          <TheralinkLogo size="lg" />
          <span className="text-2xl font-bold text-foreground">THERALINK</span>
        </div>

        {step === 1 && (
          <Card className="animate-scale-in">
            <CardHeader>
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                <Building2 className="h-6 w-6 text-primary" />
              </div>
              <CardTitle>Enterprise Setup</CardTitle>
              <CardDescription>
                Set up your organization for team wellness programs.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <Button
                  variant="outline"
                  className="h-24 flex-col gap-2"
                  onClick={() => setStep(2)}
                >
                  <Building2 className="h-6 w-6" />
                  <span>Create New Organization</span>
                </Button>
                <Button
                  variant="outline"
                  className="h-24 flex-col gap-2"
                  onClick={() => setStep(4)}
                >
                  <Check className="h-6 w-6" />
                  <span>Join with Invite Code</span>
                </Button>
              </div>

              <Link to="/dashboard">
                <Button variant="ghost" className="w-full">
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Back to Dashboard
                </Button>
              </Link>
            </CardContent>
          </Card>
        )}

        {step === 2 && (
          <Card className="animate-scale-in">
            <CardHeader>
              <CardTitle>Organization Details</CardTitle>
              <CardDescription>
                Tell us about your organization.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label>Organization Name</Label>
                <Input
                  placeholder="Enter organization name"
                  value={orgName}
                  onChange={(e) => setOrgName(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label>Organization Type</Label>
                <Select value={orgType} onValueChange={setOrgType}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select type" />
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
                  Back
                </Button>
                <Button
                  variant="hero"
                  className="flex-1"
                  disabled={!orgName.trim() || !orgType}
                  onClick={() => setStep(3)}
                >
                  Continue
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
                <CardTitle>Choose Your Plan</CardTitle>
                {isAdmin && (
                  <Badge variant="secondary" className="gap-1">
                    <Shield className="h-3 w-3" />
                    Admin - Free Access
                  </Badge>
                )}
              </div>
              <CardDescription>
                {isAdmin 
                  ? 'As an admin, you can create organizations for free.'
                  : 'Select the number of seats for your team.'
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
                        ? (isAdmin ? 'Free' : 'Dynamic pricing')
                        : (isAdmin ? 'Free' : `£${option.price}/month`)
                      }
                    </span>
                  </button>
                ))}
              </div>

              {/* Custom seat input */}
              {seatCount === 'custom' && (
                <div className="p-4 bg-muted/50 rounded-lg border border-border space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="customSeats">Number of Seats</Label>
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
                      <span className="text-muted-foreground">seats</span>
                      <span className="ml-auto text-lg font-semibold text-primary">
                        {isAdmin ? 'Free' : `£${calculateCustomPrice(customSeatCount).toLocaleString()}/month`}
                      </span>
                    </div>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Enter any number of seats • £{PER_SEAT_RATE.toFixed(2)}/seat/month
                  </p>
                </div>
              )}

              {/* Contact option for enterprise inquiries */}
              {seatCount === 'contact' && (
                <Card className="border-primary/20 bg-primary/5">
                  <CardContent className="p-6 space-y-4">
                    <p className="text-foreground">
                      Need a customized enterprise solution or have special requirements?
                    </p>
                    <a 
                      href="mailto:info@theralinkapp.me?subject=Custom Enterprise Inquiry"
                      className="block"
                    >
                      <Button variant="hero" className="w-full">
                        <Mail className="h-4 w-4 mr-2" />
                        Contact Theralink Team
                      </Button>
                    </a>
                    <p className="text-sm text-muted-foreground text-center">
                      We'll get back to you within 24 hours
                    </p>
                  </CardContent>
                </Card>
              )}

              {!isAdmin && seatCount !== 'custom' && seatCount !== 'contact' && (
                <p className="text-sm text-muted-foreground text-center">
                  Need more seats? Select "Custom" for teams of {MIN_CUSTOM_SEATS}+ members.
                </p>
              )}

              {isAdmin && (
                <div className="p-3 bg-primary/10 border border-primary/20 rounded-lg">
                  <p className="text-sm text-primary text-center">
                    🎉 Admin privilege: Organization will be created at no cost
                  </p>
                </div>
              )}

              {seatCount !== 'contact' && (
                <div className="flex gap-3">
                  <Button variant="outline" onClick={() => setStep(2)}>
                    <ArrowLeft className="h-4 w-4" />
                    Back
                  </Button>
                  <Button
                    variant="hero"
                    className="flex-1"
                    disabled={loading}
                    onClick={isAdmin ? handleCreateFreeOrg : handleStartCheckout}
                  >
                    {loading ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin mr-2" />
                        {isAdmin ? 'Creating...' : 'Processing...'}
                      </>
                    ) : isAdmin ? (
                      <>
                        <Shield className="h-4 w-4 mr-2" />
                        Create Free Organization
                      </>
                    ) : (
                      <>
                        <CreditCard className="h-4 w-4 mr-2" />
                        Continue to Payment
                      </>
                    )}
                  </Button>
                </div>
              )}
              
              {seatCount === 'contact' && (
                <Button variant="outline" onClick={() => setStep(2)} className="w-full">
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Back
                </Button>
              )}
            </CardContent>
          </Card>
        )}

        {step === 4 && (
          <Card className="animate-scale-in">
            <CardHeader>
              <CardTitle>Join Organization</CardTitle>
              <CardDescription>
                Enter the invite code you received.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label>Invite Code</Label>
                <Input
                  placeholder="Enter invite code"
                  value={inviteCode}
                  onChange={(e) => setInviteCode(e.target.value.toUpperCase())}
                  className="text-center text-lg tracking-widest"
                  maxLength={10}
                />
              </div>

              <div className="flex gap-3">
                <Button variant="outline" onClick={() => setStep(1)}>
                  <ArrowLeft className="h-4 w-4" />
                  Back
                </Button>
                <Button
                  variant="hero"
                  className="flex-1"
                  disabled={!inviteCode.trim() || loading}
                  onClick={handleJoinWithCode}
                >
                  {loading ? 'Joining...' : 'Join Organization'}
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
