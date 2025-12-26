import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Heart, CheckCircle2, Globe, Shield, ArrowRight, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

const countries = [
  'United States', 'United Kingdom', 'Canada', 'Australia', 'Germany', 
  'France', 'India', 'Japan', 'Brazil', 'Mexico', 'Spain', 'Italy',
  'Netherlands', 'Sweden', 'Norway', 'Denmark', 'Finland', 'New Zealand',
  'Singapore', 'South Africa', 'Other'
];

const timezones = [
  'UTC-12:00', 'UTC-11:00', 'UTC-10:00', 'UTC-09:00', 'UTC-08:00',
  'UTC-07:00', 'UTC-06:00', 'UTC-05:00', 'UTC-04:00', 'UTC-03:00',
  'UTC-02:00', 'UTC-01:00', 'UTC+00:00', 'UTC+01:00', 'UTC+02:00',
  'UTC+03:00', 'UTC+04:00', 'UTC+05:00', 'UTC+05:30', 'UTC+06:00',
  'UTC+07:00', 'UTC+08:00', 'UTC+09:00', 'UTC+10:00', 'UTC+11:00', 'UTC+12:00'
];

const communityRules = [
  'No self-harm instructions or graphic descriptions.',
  'No diagnosis or medical advice.',
  'Be respectful: no harassment, threats, hate, or coercion.',
  'No solicitation, spam, or off-platform recruiting.',
  'Follow session agendas and time limits.',
  'Respect privacy — do not share personal details.'
];

export default function Onboarding() {
  const [step, setStep] = useState(1);
  const [eligibilityConfirmed, setEligibilityConfirmed] = useState(false);
  const [country, setCountry] = useState('');
  const [timezone, setTimezone] = useState('');
  const [consent1, setConsent1] = useState(false);
  const [consent2, setConsent2] = useState(false);
  const [consent3, setConsent3] = useState(false);
  const [loading, setLoading] = useState(false);

  const { user, profile, refreshProfile, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/auth');
    }
    if (!authLoading && profile?.onboarding_completed) {
      navigate('/dashboard');
    }
  }, [user, profile, authLoading, navigate]);

  const canProceedStep1 = eligibilityConfirmed;
  const canProceedStep2 = country && timezone;
  const canProceedStep3 = consent1 && consent2 && consent3;

  const handleComplete = async () => {
    if (!user) return;
    
    setLoading(true);
    try {
      const { error } = await supabase
        .from('profiles')
        .update({
          eligibility_confirmed: true,
          onboarding_completed: true,
          country,
          timezone
        })
        .eq('id', user.id);

      if (error) throw error;

      await refreshProfile();
      
      toast({
        title: 'Welcome to THERALINK!',
        description: 'Your account is all set up. Let\'s start your journey.',
      });
      
      navigate('/dashboard');
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Something went wrong. Please try again.',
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
          <Heart className="h-8 w-8 text-primary" />
          <span className="text-2xl font-bold text-foreground">THERALINK</span>
        </div>

        {/* Progress */}
        <div className="flex items-center justify-center gap-2 mb-8">
          {[1, 2, 3].map((s) => (
            <div
              key={s}
              className={`h-2 w-16 rounded-full transition-colors ${
                s <= step ? 'bg-primary' : 'bg-muted'
              }`}
            />
          ))}
        </div>

        {/* Step 1: Eligibility */}
        {step === 1 && (
          <Card className="animate-scale-in">
            <CardHeader>
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                <CheckCircle2 className="h-6 w-6 text-primary" />
              </div>
              <CardTitle>Eligibility Confirmation</CardTitle>
              <CardDescription>
                Please confirm you meet the requirements to use THERALINK.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="p-4 bg-accent/50 rounded-lg text-sm text-accent-foreground">
                THERALINK is designed for adults seeking structured self-help and peer support. 
                It is not suitable for children. By continuing, you confirm you are legally 
                able to use this service in your country.
              </div>

              <div className="flex items-start gap-3">
                <Checkbox
                  id="eligibility"
                  checked={eligibilityConfirmed}
                  onCheckedChange={(checked) => setEligibilityConfirmed(checked as boolean)}
                />
                <Label htmlFor="eligibility" className="text-sm leading-relaxed cursor-pointer">
                  I confirm I am legally able to use this service in my country and understand 
                  that THERALINK is designed for adults.
                </Label>
              </div>

              <Button
                variant="hero"
                className="w-full"
                disabled={!canProceedStep1}
                onClick={() => setStep(2)}
              >
                Continue
                <ArrowRight className="h-4 w-4" />
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Step 2: Location */}
        {step === 2 && (
          <Card className="animate-scale-in">
            <CardHeader>
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                <Globe className="h-6 w-6 text-primary" />
              </div>
              <CardTitle>Your Location</CardTitle>
              <CardDescription>
                This helps us show you relevant crisis resources and match you with peer circles.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label>Country</Label>
                <Select value={country} onValueChange={setCountry}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select your country" />
                  </SelectTrigger>
                  <SelectContent>
                    {countries.map((c) => (
                      <SelectItem key={c} value={c}>{c}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Timezone</Label>
                <Select value={timezone} onValueChange={setTimezone}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select your timezone" />
                  </SelectTrigger>
                  <SelectContent>
                    {timezones.map((tz) => (
                      <SelectItem key={tz} value={tz}>{tz}</SelectItem>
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
                  disabled={!canProceedStep2}
                  onClick={() => setStep(3)}
                >
                  Continue
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Step 3: Consent */}
        {step === 3 && (
          <Card className="animate-scale-in">
            <CardHeader>
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                <Shield className="h-6 w-6 text-primary" />
              </div>
              <CardTitle>Community Agreement</CardTitle>
              <CardDescription>
                Please review and agree to our community guidelines.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-3">
                <p className="text-sm font-medium text-foreground">Community Rules:</p>
                <ul className="space-y-2">
                  {communityRules.map((rule, i) => (
                    <li key={i} className="text-sm text-muted-foreground flex items-start gap-2">
                      <span className="text-primary mt-1">•</span>
                      {rule}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-4 pt-4 border-t border-border">
                <div className="flex items-start gap-3">
                  <Checkbox
                    id="consent1"
                    checked={consent1}
                    onCheckedChange={(checked) => setConsent1(checked as boolean)}
                  />
                  <Label htmlFor="consent1" className="text-sm leading-relaxed cursor-pointer">
                    I understand THERALINK is not therapy or medical advice.
                  </Label>
                </div>

                <div className="flex items-start gap-3">
                  <Checkbox
                    id="consent2"
                    checked={consent2}
                    onCheckedChange={(checked) => setConsent2(checked as boolean)}
                  />
                  <Label htmlFor="consent2" className="text-sm leading-relaxed cursor-pointer">
                    I agree to community rules and moderation.
                  </Label>
                </div>

                <div className="flex items-start gap-3">
                  <Checkbox
                    id="consent3"
                    checked={consent3}
                    onCheckedChange={(checked) => setConsent3(checked as boolean)}
                  />
                  <Label htmlFor="consent3" className="text-sm leading-relaxed cursor-pointer">
                    I understand crisis situations require external emergency support.
                  </Label>
                </div>
              </div>

              <div className="flex gap-3">
                <Button variant="outline" onClick={() => setStep(2)}>
                  <ArrowLeft className="h-4 w-4" />
                  Back
                </Button>
                <Button
                  variant="hero"
                  className="flex-1"
                  disabled={!canProceedStep3 || loading}
                  onClick={handleComplete}
                >
                  {loading ? 'Setting up...' : 'Complete Setup'}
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