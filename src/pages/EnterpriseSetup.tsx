import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Building2, ArrowRight, ArrowLeft, Check } from 'lucide-react';
import { TheralinkLogo } from '@/components/TheralinkLogo';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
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

const SEAT_OPTIONS = [
  { value: 10, label: '10 seats', price: 99 },
  { value: 25, label: '25 seats', price: 199 },
  { value: 50, label: '50 seats', price: 349 },
  { value: 100, label: '100 seats', price: 599 },
  { value: 250, label: '250 seats', price: 1299 },
];

export default function EnterpriseSetup() {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  
  const [step, setStep] = useState(1);
  const [orgName, setOrgName] = useState('');
  const [orgType, setOrgType] = useState('');
  const [seatCount, setSeatCount] = useState(10);
  const [inviteCode, setInviteCode] = useState('');
  const [loading, setLoading] = useState(false);

  const handleCreateOrganization = async () => {
    if (!user || !orgName.trim() || !orgType) return;

    setLoading(true);
    try {
      // Create organization
      const { data: org, error: orgError } = await supabase
        .from('organizations')
        .insert({
          name: orgName.trim(),
          type: orgType,
        })
        .select()
        .single();

      if (orgError) throw orgError;

      // Add user as admin member
      const { error: memberError } = await supabase
        .from('organization_members')
        .insert({
          organization_id: org.id,
          user_id: user.id,
          role: 'admin',
        });

      if (memberError) throw memberError;

      // Update profile with organization
      await supabase
        .from('profiles')
        .update({ organization_id: org.id })
        .eq('id', user.id);

      // Create license
      const { error: licenseError } = await supabase
        .from('organization_licenses')
        .insert({
          organization_id: org.id,
          seat_count: seatCount,
          used_seats: 1,
          license_type: 'standard',
          billing_period: 'monthly',
        });

      if (licenseError) throw licenseError;

      toast({
        title: 'Organization created!',
        description: 'You can now invite team members.',
      });

      navigate('/enterprise');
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

      // Update license seat count - fetch current and increment
      const { data: currentLicense } = await supabase
        .from('organization_licenses')
        .select('id, used_seats')
        .eq('organization_id', invite.organization_id)
        .single();

      if (currentLicense) {
        await supabase
          .from('organization_licenses')
          .update({ used_seats: currentLicense.used_seats + 1 })
          .eq('id', currentLicense.id);
      }

      toast({
        title: 'Welcome!',
        description: 'You have joined the organization.',
      });

      navigate('/enterprise');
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

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-pulse text-muted-foreground">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background py-8 px-4">
      <div className="max-w-lg mx-auto">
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
              <CardTitle>Choose Your Plan</CardTitle>
              <CardDescription>
                Select the number of seats for your team.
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
                    <span className="text-muted-foreground">
                      £{option.price}/month
                    </span>
                  </button>
                ))}
              </div>

              <p className="text-sm text-muted-foreground text-center">
                Need more seats? Contact us for custom enterprise pricing.
              </p>

              <div className="flex gap-3">
                <Button variant="outline" onClick={() => setStep(2)}>
                  <ArrowLeft className="h-4 w-4" />
                  Back
                </Button>
                <Button
                  variant="hero"
                  className="flex-1"
                  disabled={loading}
                  onClick={handleCreateOrganization}
                >
                  {loading ? 'Creating...' : 'Create Organization'}
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </div>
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
