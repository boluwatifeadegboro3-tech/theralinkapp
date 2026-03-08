import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import {
  CheckCircle2, Globe, Shield, ArrowRight, ArrowLeft,
  ChevronsUpDown, Check, Lock, Mail, X, Heart, ShieldCheck,
  Users, Sparkles
} from 'lucide-react';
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

// Steps: 0 Welcome → 1 Safety & Consent → 2 About You → 3 Goals → 4 Assessment → 5 Done (combines community rules)
const STEP_LABELS = ['Welcome', 'Safety', 'About You', 'Goals', 'Baseline', 'Agreement'];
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

  useEffect(() => {
    return () => { if (completionTimerRef.current) clearTimeout(completionTimerRef.current); };
  }, []);

  useEffect(() => {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    setDetectedTimezone(tz);
  }, []);

  useEffect(() => {
    if (!authLoading && !user) navigate('/auth');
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
  const canProceedStep2 = !!country;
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
      confetti({ particleCount: 3, angle: 60, spread: 55, origin: { x: 0 }, colors });
      confetti({ particleCount: 3, angle: 120, spread: 55, origin: { x: 1 }, colors });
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
          baseline_assessment_completed: baselineCompleted,
        })
        .eq('id', user.id);

      if (error) throw error;
      await refreshProfile();

      fireConfetti();
      toast({ title: '🎉 You\'re all set!', description: 'Welcome to THERALINK — your journey starts now.' });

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
      toast({ title: 'Error', description: error.message || 'Something went wrong. Please try again.', variant: 'destructive' });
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

  const showProgress = step > 0;
  const progressStep = step; // 1–5

  return (
    <div className="min-h-screen bg-background py-8 px-4">
      <div className="max-w-lg mx-auto">
        <div className="flex items-center justify-center gap-2 mb-8">
          <TheralinkLogo size="lg" />
          <span className="text-2xl font-bold text-foreground">THERALINK</span>
        </div>

        {/* Progress bar with step labels */}
        {showProgress && (
          <div className="mb-8 space-y-2">
            <div className="flex gap-1">
              {[1, 2, 3, 4, 5].map((s) => (
                <div
                  key={s}
                  className={`flex-1 h-1.5 rounded-full transition-all duration-500 ${
                    s < progressStep ? 'bg-primary' : s === progressStep ? 'bg-primary' : 'bg-muted'
                  }`}
                />
              ))}
            </div>
            <div className="flex justify-between px-0.5">
              {STEP_LABELS.slice(1).map((label, i) => (
                <span
                  key={label}
                  className={`text-[10px] transition-colors ${
                    i + 1 <= progressStep ? 'text-primary font-medium' : 'text-muted-foreground'
                  }`}
                >
                  {label}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Email verification banner */}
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
          {/* ─── Step 0: Welcome ─── */}
          {step === 0 && (
            <motion.div key="step-0" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.3 }}>
              <Card>
                <CardContent className="pt-8 pb-8 text-center space-y-6">
                  <div className="flex justify-center">
                    <div className="w-24 h-24 rounded-t-full rounded-b-3xl bg-primary/10 flex items-center justify-center">
                      <Heart className="h-10 w-10 text-primary" />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="inline-flex items-center gap-1.5 text-xs font-medium text-primary bg-primary/10 px-3 py-1 rounded-full">
                      <Sparkles className="h-3 w-3" />
                      Welcome to Theralink
                    </div>
                    <h1 className="text-2xl font-bold text-foreground">You've taken the first step 🌱</h1>
                    <p className="text-muted-foreground text-sm leading-relaxed max-w-xs mx-auto">
                      This is your private space to regulate emotions, reflect freely, and get support — on your terms.
                    </p>
                  </div>
                  <div className="space-y-3 text-left">
                    {[
                      { icon: Lock, label: 'Completely private', desc: 'Your journal and reflections are only yours.' },
                      { icon: ShieldCheck, label: 'Safe & evidence-based', desc: 'Built on CBT and DBT techniques that work.' },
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
                  <p className="text-xs text-muted-foreground">Takes about 2 minutes</p>
                </CardContent>
              </Card>
            </motion.div>
          )}

          {/* ─── Step 1: Safety & Eligibility ─── */}
          {step === 1 && (
            <motion.div key="step-1" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.3 }}>
              <Card>
                <CardHeader>
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                      <Shield className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground font-medium uppercase tracking-wide">Step 1 of 5</p>
                      <CardTitle className="text-xl">Safety First</CardTitle>
                    </div>
                  </div>
                  <CardDescription>
                    Before we begin, please confirm you understand how Theralink works.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-5">
                  <div className="p-4 bg-accent/50 rounded-xl space-y-2.5">
                    {[
                      'Theralink is a support tool for reflection and emotional regulation — not a crisis service.',
                      'It does not replace professional therapy, medical care, or clinical treatment.',
                      'In a mental health emergency, seek help from a qualified professional or emergency services immediately.',
                      'You are using this voluntarily to complement therapeutic work.',
                    ].map((point, i) => (
                      <div key={i} className="flex items-start gap-2.5 text-sm text-accent-foreground">
                        <CheckCircle2 className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                        <span>{point}</span>
                      </div>
                    ))}
                  </div>

                  <div className="p-3 bg-primary/5 rounded-xl border border-primary/20 flex items-start gap-3">
                    <Lock className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                    <p className="text-sm text-muted-foreground">
                      <span className="font-medium text-foreground">Completely private.</span> Only you can see your reflections — unless you choose to share with a therapist.
                    </p>
                  </div>

                  <div className="flex items-start gap-3 p-4 rounded-xl border-2 border-border hover:border-primary/50 transition-colors cursor-pointer"
                    onClick={() => setEligibilityConfirmed(!eligibilityConfirmed)}>
                    <Checkbox
                      id="eligibility"
                      checked={eligibilityConfirmed}
                      onCheckedChange={(checked) => setEligibilityConfirmed(checked as boolean)}
                    />
                    <Label htmlFor="eligibility" className="text-sm leading-relaxed cursor-pointer font-medium">
                      I have read and agree to all of the above.
                    </Label>
                  </div>

                  <Button variant="hero" className="w-full" disabled={!canProceedStep1} onClick={() => setStep(2)}>
                    Continue
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
          )}

          {/* ─── Step 2: About You ─── */}
          {step === 2 && (
            <motion.div key="step-2" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.3 }}>
              <Card>
                <CardHeader>
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                      <Globe className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground font-medium uppercase tracking-wide">Step 2 of 5</p>
                      <CardTitle className="text-xl">About You</CardTitle>
                    </div>
                  </div>
                  <CardDescription>Just a couple of things to personalise your experience.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-5">
                  <div className="space-y-2">
                    <Label>What should we call you? <span className="text-muted-foreground font-normal">(optional)</span></Label>
                    <Input
                      placeholder="Enter a nickname"
                      value={nickname}
                      onChange={(e) => setNickname(e.target.value)}
                      maxLength={50}
                    />
                    <p className="text-xs text-muted-foreground">This is how you'll be greeted in the app.</p>
                  </div>

                  <div className="space-y-2">
                    <Label>Your country <span className="text-destructive">*</span></Label>
                    <Popover open={countryOpen} onOpenChange={setCountryOpen}>
                      <PopoverTrigger asChild>
                        <Button variant="outline" role="combobox" aria-expanded={countryOpen} className="w-full justify-between font-normal">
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
                                <CommandItem key={c} value={c} onSelect={(val) => { setCountry(val); setCountryOpen(false); }}>
                                  <Check className={cn("mr-2 h-4 w-4", country === c ? "opacity-100" : "opacity-0")} />
                                  {c}
                                </CommandItem>
                              ))}
                            </CommandGroup>
                          </CommandList>
                        </Command>
                      </PopoverContent>
                    </Popover>
                    <p className="text-xs text-muted-foreground">Helps us show relevant crisis resources for your location.</p>
                  </div>

                  {detectedTimezone && (
                    <div className="p-3 bg-muted/50 rounded-lg text-sm text-muted-foreground">
                      <span className="font-medium text-foreground">Detected timezone:</span> {detectedTimezone}
                      <p className="text-xs mt-1">You can change this later in Profile settings.</p>
                    </div>
                  )}

                  <div className="flex gap-3">
                    <Button variant="outline" onClick={() => setStep(1)}>
                      <ArrowLeft className="h-4 w-4" />
                      Back
                    </Button>
                    <Button variant="hero" className="flex-1" disabled={!canProceedStep2} onClick={() => setStep(3)}>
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
            <motion.div key="step-3" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.3 }}>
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
            <motion.div key="step-4" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.3 }}>
              <OnboardingAssessment
                onComplete={() => { setBaselineCompleted(true); setStep(5); }}
                onBack={() => setStep(3)}
                onSkip={() => {
                  toast({ title: 'No problem!', description: 'You can take the baseline check anytime from your dashboard.' });
                  setStep(5);
                }}
              />
            </motion.div>
          )}

          {/* ─── Step 5: Community Agreement ─── */}
          {step === 5 && (
            <motion.div key="step-5" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.3 }}>
              <Card>
                <CardHeader>
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                      <Users className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground font-medium uppercase tracking-wide">Step 5 of 5</p>
                      <CardTitle className="text-xl">Community Agreement</CardTitle>
                    </div>
                  </div>
                  <CardDescription>Almost there! Agree to our community guidelines to complete setup.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-5">
                  <div className="space-y-2.5">
                    <p className="text-sm font-medium text-foreground">Community rules:</p>
                    <ul className="space-y-1.5">
                      {[
                        'No self-harm instructions or graphic descriptions.',
                        'No diagnosis or medical advice.',
                        'Be respectful — no harassment, threats, or hate.',
                        'No solicitation, spam, or off-platform recruiting.',
                        'Respect privacy — do not share others\' personal details.',
                      ].map((rule, i) => (
                        <li key={i} className="text-sm text-muted-foreground flex items-start gap-2">
                          <span className="text-primary mt-0.5">•</span>
                          {rule}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="space-y-3 pt-4 border-t border-border">
                    {[
                      { id: 'consent1', state: consent1, setState: setConsent1, label: 'I understand THERALINK is not therapy or medical advice.' },
                      { id: 'consent2', state: consent2, setState: setConsent2, label: 'I agree to the community rules and moderation.' },
                      { id: 'consent3', state: consent3, setState: setConsent3, label: 'I understand that crisis situations require external emergency support.' },
                    ].map(({ id, state, setState, label }) => (
                      <div key={id}
                        className="flex items-start gap-3 p-3 rounded-xl border-2 border-border hover:border-primary/50 transition-colors cursor-pointer"
                        onClick={() => setState(!state)}
                      >
                        <Checkbox id={id} checked={state} onCheckedChange={(checked) => setState(checked as boolean)} />
                        <Label htmlFor={id} className="text-sm leading-relaxed cursor-pointer">{label}</Label>
                      </div>
                    ))}
                    <p className="text-xs text-muted-foreground pt-1">
                      By completing setup you agree to our{' '}
                      <a href="/terms" className="text-primary hover:underline">Terms of Service</a> and{' '}
                      <a href="/privacy-policy" className="text-primary hover:underline">Privacy Policy</a>.
                    </p>
                  </div>

                  <div className="flex gap-3">
                    <Button variant="outline" onClick={() => setStep(4)}>
                      <ArrowLeft className="h-4 w-4" />
                      Back
                    </Button>
                    <Button variant="hero" className="flex-1" disabled={!canProceedStep5 || loading} onClick={handleComplete}>
                      {loading ? 'Setting up…' : '🎉 Complete Setup'}
                      {!loading && <ArrowRight className="h-4 w-4" />}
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
