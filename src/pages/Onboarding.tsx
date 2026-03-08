import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import { CheckCircle2, Globe, Shield, ArrowRight, ArrowLeft, ChevronsUpDown, Check, Lock, Mail, X, Heart, ShieldCheck, Users } from 'lucide-react';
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

const TOTAL_STEPS = 6;

export default function Onboarding() {
  usePageMeta(PAGE_META.onboarding);
  const [step, setStep] = useState(0);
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
  const [emailBannerDismissed, setEmailBannerDismissed] = useState(false);
  const [resendingEmail, setResendingEmail] = useState(false);

  const { user, profile, refreshProfile, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const completionTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Clean up redirect timer on unmount
  useEffect(() => {
    return () => {
      if (completionTimerRef.current) clearTimeout(completionTimerRef.current);
    };
  }, []);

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
      const postRedirect = sessionStorage.getItem('theralink_post_onboarding_redirect');
      if (postRedirect && postRedirect.startsWith('/') && !postRedirect.startsWith('//')) {
        sessionStorage.removeItem('theralink_post_onboarding_redirect');
        navigate(postRedirect);
      } else {
        navigate('/dashboard');
      }
    }
  }, [user, profile, authLoading, navigate]);

  const canProceedStep1 = eligibilityConfirmed;
  const canProceedStep2 = country;
  const canProceedStep3 = selectedGoals.length > 0;
  const canProceedStep5 = consent1 && consent2 && consent3;

  const handleResendEmail = async () => {
    if (!user?.email) return;
    setResendingEmail(true);
    try {
      await supabase.auth.resend({ type: 'signup', email: user.email });
      toast({ title: 'Email sent', description: 'Check your inbox for the verification link.' });
    } catch {
      toast({ title: 'Could not resend', description: 'Please try again in a moment.', variant: 'destructive' });
    } finally {
      setResendingEmail(false);
    }
  };

  const fireConfetti = () => {
    const end = Date.now() + 2200;
    const colors = ['#6d28d9', '#a78bfa', '#34d399', '#fbbf24', '#f472b6'];
    const frame = () => {
      confetti({
        particleCount: 3,
        angle: 60,
        spread: 55,
        origin: { x: 0 },
        colors,
      });
      confetti({
        particleCount: 3,
        angle: 120,
        spread: 55,
        origin: { x: 1 },
        colors,
      });
      if (Date.now() < end) requestAnimationFrame(frame);
    };
    frame();
  };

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

      // 🎉 Celebration before navigating
      fireConfetti();
      toast({
        title: '🎉 You\'re all set!',
        description: 'Welcome to THERALINK — your journey starts now.',
      });

      completionTimerRef.current = setTimeout(() => {
        const postRedirect = sessionStorage.getItem('theralink_post_onboarding_redirect');
        if (postRedirect && postRedirect.startsWith('/') && !postRedirect.startsWith('//')) {
          sessionStorage.removeItem('theralink_post_onboarding_redirect');
          navigate(postRedirect);
        } else {
          navigate('/dashboard');
        }
      }, 2400);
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

  // Progress dots: step 0 is welcome (no progress dots), steps 1–5 show progress
  const showProgress = step > 0;
  // Map display steps: step 1 = dot 1 of 5, …, step 5 = dot 5 of 5
  const progressStep = step;

  return (
    <div className="min-h-screen bg-background py-8 px-4">
      <div className="max-w-lg mx-auto">
        <div className="flex items-center justify-center gap-2 mb-8">
          <TheralinkLogo size="lg" />
          <span className="text-2xl font-bold text-foreground">THERALINK</span>
        </div>

        {/* Progress dots — hidden on welcome slide */}
        {showProgress && (
          <div className="flex items-center justify-center gap-2 mb-8">
            {[1, 2, 3, 4, 5].map((s) => (
              <div
                key={s}
                className={`h-2 w-10 rounded-full transition-colors ${
                  s <= progressStep ? 'bg-primary' : 'bg-muted'
                }`}
              />
            ))}
          </div>
        )}

        {/* Email verification banner (steps 1–5) */}
        {showProgress && !emailBannerDismissed && (
          <div className="flex items-center gap-3 bg-primary/5 border border-primary/20 rounded-xl px-4 py-3 mb-6 text-sm">
            <Mail className="h-4 w-4 text-primary shrink-0" />
            <span className="text-muted-foreground flex-1">
              <span className="font-medium text-foreground">Check your inbox</span> — verify your email to secure your account.{' '}
              <button
                onClick={handleResendEmail}
                disabled={resendingEmail}
                className="text-primary hover:underline disabled:opacity-50 font-medium"
              >
                {resendingEmail ? 'Sending…' : 'Resend'}
              </button>
            </span>
            <button onClick={() => setEmailBannerDismissed(true)} className="text-muted-foreground hover:text-foreground">
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        <AnimatePresence mode="wait">
          {/* ─── Step 0: Welcome Slide ─── */}
          {step === 0 && (
            <motion.div
              key="step-0"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              <Card>
                <CardContent className="pt-8 pb-8 text-center space-y-6">
                  {/* Icon arch */}
                  <div className="flex justify-center">
                    <div className="w-24 h-24 rounded-t-full rounded-b-3xl bg-primary/10 flex items-center justify-center">
                      <Heart className="h-10 w-10 text-primary" />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <h1 className="text-2xl font-bold text-foreground">You've taken the first step 🌱</h1>
                    <p className="text-muted-foreground text-sm leading-relaxed max-w-xs mx-auto">
                      Theralink is your private space for emotional wellbeing — between sessions, on tough days, and whenever you need support.
                    </p>
                  </div>

                  {/* 3-point value summary */}
                  <div className="space-y-3 text-left">
                    {[
                      { icon: Lock, label: 'Completely private', desc: 'Your journal and reflections are only yours.' },
                      { icon: ShieldCheck, label: 'Safe & structured', desc: 'Evidence-based tools for emotional regulation.' },
                      { icon: Users, label: 'Community & therapist support', desc: 'Connect when you\'re ready.' },
                    ].map(({ icon: Icon, label, desc }) => (
                      <div key={label} className="flex items-start gap-3 p-3 rounded-xl bg-accent/40">
                        <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                          <Icon className="h-4 w-4 text-primary" />
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-foreground">{label}</p>
                          <p className="text-xs text-muted-foreground">{desc}</p>
                        </div>
                      </div>
                    ))}
                  </div>

                  <Button variant="hero" className="w-full" onClick={() => setStep(1)}>
                    Let's get set up
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
          )}

          {/* ─── Step 1: Eligibility ─── */}
          {step === 1 && (
            <motion.div
              key="step-1"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              <Card>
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
            </motion.div>
          )}

          {/* ─── Step 2: Tell us about you ─── */}
          {step === 2 && (
            <motion.div
              key="step-2"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              <Card>
                <CardHeader>
                  <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                    <Globe className="h-6 w-6 text-primary" />
                  </div>
                  <CardTitle>Tell us about you</CardTitle>
                  <CardDescription>
                    Just a couple of things to personalise your experience.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Nickname first */}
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

                  {/* Country second */}
                  <div className="space-y-2">
                    <Label>Your country</Label>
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
                    <p className="text-xs text-muted-foreground">
                      Helps us show relevant crisis resources for your location.
                    </p>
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
            </motion.div>
          )}

          {/* ─── Step 3: Goals ─── */}
          {step === 3 && (
            <motion.div
              key="step-3"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              <GoalSelector
                selectedGoals={selectedGoals}
                onChange={setSelectedGoals}
                onNext={() => setStep(4)}
                onBack={() => setStep(2)}
              />
            </motion.div>
          )}

          {/* ─── Step 4: Baseline Assessment ─── */}
          {step === 4 && (
            <motion.div
              key="step-4"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              <OnboardingAssessment
                onComplete={() => {
                  setBaselineCompleted(true);
                  setStep(5);
                }}
                onBack={() => setStep(3)}
                onSkip={() => {
                  toast({
                    title: 'No problem!',
                    description: 'You can take the baseline check anytime from your dashboard.',
                  });
                  setStep(5);
                }}
              />
            </motion.div>
          )}

          {/* ─── Step 5: Community Consent ─── */}
          {step === 5 && (
            <motion.div
              key="step-5"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              <Card>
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
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
