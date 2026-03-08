import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, Globe, Shield, ArrowRight, ArrowLeft, ChevronsUpDown, Check, Lock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { cn } from '@/lib/utils';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { GoalSelector } from '@/components/onboarding/GoalSelector';
import { OnboardingAssessment } from '@/components/onboarding/OnboardingAssessment';
import { TheralinkLogo } from '@/components/TheralinkLogo';
import { usePageMeta } from '@/hooks/usePageMeta';
import { PAGE_META } from '@/config/pageMeta';

// Complete list of all countries
const countries = [
  "Afghanistan", "Albania", "Algeria", "Andorra", "Angola", "Antigua and Barbuda", "Argentina", "Armenia", "Australia", "Austria",
  "Azerbaijan", "Bahamas", "Bahrain", "Bangladesh", "Barbados", "Belarus", "Belgium", "Belize", "Benin", "Bhutan",
  "Bolivia", "Bosnia and Herzegovina", "Botswana", "Brazil", "Brunei", "Bulgaria", "Burkina Faso", "Burundi", "Cabo Verde", "Cambodia",
  "Cameroon", "Canada", "Central African Republic", "Chad", "Chile", "China", "Colombia", "Comoros", "Congo", "Costa Rica",
  "Croatia", "Cuba", "Cyprus", "Czech Republic", "Denmark", "Djibouti", "Dominica", "Dominican Republic", "Ecuador", "Egypt",
  "El Salvador", "Equatorial Guinea", "Eritrea", "Estonia", "Eswatini", "Ethiopia", "Fiji", "Finland", "France", "Gabon",
  "Gambia", "Georgia", "Germany", "Ghana", "Greece", "Grenada", "Guatemala", "Guinea", "Guinea-Bissau", "Guyana",
  "Haiti", "Honduras", "Hungary", "Iceland", "India", "Indonesia", "Iran", "Iraq", "Ireland", "Israel",
  "Italy", "Jamaica", "Japan", "Jordan", "Kazakhstan", "Kenya", "Kiribati", "Korea North", "Korea South", "Kosovo",
  "Kuwait", "Kyrgyzstan", "Laos", "Latvia", "Lebanon", "Lesotho", "Liberia", "Libya", "Liechtenstein", "Lithuania",
  "Luxembourg", "Madagascar", "Malawi", "Malaysia", "Maldives", "Mali", "Malta", "Marshall Islands", "Mauritania", "Mauritius",
  "Mexico", "Micronesia", "Moldova", "Monaco", "Mongolia", "Montenegro", "Morocco", "Mozambique", "Myanmar", "Namibia",
  "Nauru", "Nepal", "Netherlands", "New Zealand", "Nicaragua", "Niger", "Nigeria", "North Macedonia", "Norway", "Oman",
  "Pakistan", "Palau", "Palestine", "Panama", "Papua New Guinea", "Paraguay", "Peru", "Philippines", "Poland", "Portugal",
  "Qatar", "Romania", "Russia", "Rwanda", "Saint Kitts and Nevis", "Saint Lucia", "Saint Vincent and the Grenadines", "Samoa", "San Marino", "Sao Tome and Principe",
  "Saudi Arabia", "Senegal", "Serbia", "Seychelles", "Sierra Leone", "Singapore", "Slovakia", "Slovenia", "Solomon Islands", "Somalia",
  "South Africa", "South Sudan", "Spain", "Sri Lanka", "Sudan", "Suriname", "Sweden", "Switzerland", "Syria", "Taiwan",
  "Tajikistan", "Tanzania", "Thailand", "Timor-Leste", "Togo", "Tonga", "Trinidad and Tobago", "Tunisia", "Turkey", "Turkmenistan",
  "Tuvalu", "Uganda", "Ukraine", "United Arab Emirates", "United Kingdom", "United States", "Uruguay", "Uzbekistan", "Vanuatu", "Vatican City",
  "Venezuela", "Vietnam", "Yemen", "Zambia", "Zimbabwe"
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
  usePageMeta(PAGE_META.onboarding);
  const [step, setStep] = useState(1);
  const [eligibilityConfirmed, setEligibilityConfirmed] = useState(false);
  const [country, setCountry] = useState('');
  const [countryOpen, setCountryOpen] = useState(false);
  const [nickname, setNickname] = useState('');
  const [detectedTimezone, setDetectedTimezone] = useState('');
  const [selectedGoals, setSelectedGoals] = useState<string[]>([]);
  const [baselineCompleted, setBaselineCompleted] = useState(false);
  const [consent1, setConsent1] = useState(false);
  const [consent2, setConsent2] = useState(false);
  const [consent3, setConsent3] = useState(false);
  const [loading, setLoading] = useState(false);

  const { user, profile, refreshProfile, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  // Auto-detect timezone on mount
  useEffect(() => {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    setDetectedTimezone(tz);
  }, []);

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/auth');
    }
    if (!authLoading && profile?.onboarding_completed) {
      navigate('/dashboard');
    }
  }, [user, profile, authLoading, navigate]);

  const canProceedStep1 = eligibilityConfirmed;
  const canProceedStep2 = country;
  const canProceedStep3 = selectedGoals.length > 0;
  const canProceedStep5 = consent1 && consent2 && consent3;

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
          timezone: detectedTimezone,
          nickname: nickname.trim() || null,
          onboarding_goals: selectedGoals.length > 0 ? selectedGoals : null,
          baseline_assessment_completed: baselineCompleted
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
          <TheralinkLogo size="lg" />
          <span className="text-2xl font-bold text-foreground">THERALINK</span>
        </div>

        {/* Progress */}
        <div className="flex items-center justify-center gap-2 mb-8">
          {[1, 2, 3, 4, 5].map((s) => (
            <div
              key={s}
              className={`h-2 w-10 rounded-full transition-colors ${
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
              <div className="p-4 bg-accent/50 rounded-lg space-y-2.5">
                {[
                  'I understand that Theralink is a support tool designed to help with reflection and emotional regulation between therapy sessions.',
                  'I understand that Theralink is not a crisis service or emergency support.',
                  'I understand that Theralink does not replace professional therapy, medical care, or clinical treatment.',
                  'If I am experiencing a mental health emergency or feel at risk of harming myself or others, I will seek immediate help from a qualified professional or emergency services.',
                  'I am using Theralink voluntarily and understand that the platform is intended to complement therapeutic work, not replace it.',
                ].map((point, i) => (
                  <div key={i} className="flex items-start gap-2 text-sm text-accent-foreground">
                    <span className="mt-0.5 shrink-0 w-1.5 h-1.5 rounded-full bg-primary/60 mt-2" />
                    <span>{point}</span>
                  </div>
                ))}
              </div>

              <div className="p-4 bg-primary/5 rounded-lg border border-primary/20 flex items-start gap-3">
                <Lock className="h-4 w-4 text-primary shrink-0 mt-1" />
                <p className="text-sm text-muted-foreground">
                  <span className="font-medium text-foreground">Your journal is completely private.</span> Only you can see your reflections and check-ins — unless you choose to share access with a therapist.
                </p>
              </div>

              <div className="flex items-start gap-3">
                <Checkbox
                  id="eligibility"
                  checked={eligibilityConfirmed}
                  onCheckedChange={(checked) => setEligibilityConfirmed(checked as boolean)}
                />
                <Label htmlFor="eligibility" className="text-sm leading-relaxed cursor-pointer">
                  I have read and agree to all of the above statements.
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

        {/* Step 2: Country Selection */}
        {step === 2 && (
          <Card className="animate-scale-in">
            <CardHeader>
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                <Globe className="h-6 w-6 text-primary" />
              </div>
              <CardTitle>Your Country</CardTitle>
              <CardDescription>
                This helps us show you relevant crisis resources.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label>What should we call you?</Label>
                <Input
                  placeholder="Enter a nickname"
                  value={nickname}
                  onChange={(e) => setNickname(e.target.value)}
                  maxLength={50}
                />
                <p className="text-xs text-muted-foreground">
                  This is how you'll be greeted in the app.
                </p>
              </div>

              <div className="space-y-2">
                <Label>Country</Label>
                <Popover open={countryOpen} onOpenChange={setCountryOpen}>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      role="combobox"
                      aria-expanded={countryOpen}
                      className="w-full justify-between font-normal"
                    >
                      {country || "Select your country"}
                      <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-full p-0" style={{ width: 'var(--radix-popover-trigger-width)' }}>
                    <Command>
                      <CommandInput placeholder="Search country..." />
                      <CommandList>
                        <CommandEmpty>No country found.</CommandEmpty>
                        <CommandGroup>
                          {countries.map((c) => (
                            <CommandItem
                              key={c}
                              value={c}
                              onSelect={(val) => {
                                setCountry(val);
                                setCountryOpen(false);
                              }}
                            >
                              <Check className={cn("mr-2 h-4 w-4", country === c ? "opacity-100" : "opacity-0")} />
                              {c}
                            </CommandItem>
                          ))}
                        </CommandGroup>
                      </CommandList>
                    </Command>
                  </PopoverContent>
                </Popover>
              </div>

              {detectedTimezone && (
                <div className="p-3 bg-muted/50 rounded-lg text-sm text-muted-foreground">
                  <span className="font-medium">Detected timezone:</span> {detectedTimezone}
                  <p className="text-xs mt-1">You can change this later in Profile settings.</p>
                </div>
              )}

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

        {/* Step 3: Goals */}
        {step === 3 && (
          <GoalSelector
            selectedGoals={selectedGoals}
            onChange={setSelectedGoals}
            onNext={() => setStep(4)}
            onBack={() => setStep(2)}
          />
        )}

        {/* Step 4: Baseline Assessment */}
        {step === 4 && (
          <OnboardingAssessment
            onComplete={() => {
              setBaselineCompleted(true);
              setStep(5);
            }}
            onBack={() => setStep(3)}
            onSkip={() => setStep(5)}
          />
        )}

        {/* Step 5: Consent */}
        {step === 5 && (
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

                <p className="text-xs text-muted-foreground pt-2">
                  By completing setup you agree to our{' '}
                  <a href="/terms" className="text-primary hover:underline">Terms of Service</a>
                  {' '}and{' '}
                  <a href="/privacy-policy" className="text-primary hover:underline">Privacy Policy</a>
                  .
                </p>
              </div>

              <div className="flex gap-3">
                <Button variant="outline" onClick={() => setStep(4)}>
                  <ArrowLeft className="h-4 w-4" />
                  Back
                </Button>
                <Button
                  variant="hero"
                  className="flex-1"
                  disabled={!canProceedStep5 || loading}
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
