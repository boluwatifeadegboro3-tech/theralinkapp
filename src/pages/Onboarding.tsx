import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import { ArrowRight, ArrowLeft, Lock, Heart, Check, Shield, Plus, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { cn } from '@/lib/utils';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/integrations/supabase/client';
import { getPendingInvite } from '@/lib/invitation';
import { invokeFn } from '@/lib/invokeFn';
import { useToast } from '@/hooks/use-toast';
import { TheralinkLogo } from '@/components/TheralinkLogo';
import { usePageMeta } from '@/hooks/usePageMeta';
import { PAGE_META } from '@/config/pageMeta';
import { LifeExperienceStep } from '@/components/onboarding/LifeExperienceStep';
import { InviteCodeRedeemer } from '@/components/invite/InviteCodeRedeemer';
import type { UserLifeExperience } from '@/lib/lifeExperiences';

const ROLE_KEY = 'theralink_role_intent';
const TOTAL = 8;

const GOAL_OPTIONS = [
  { id: 'support_between_sessions', label: 'Support between sessions' },
  { id: 'track_feelings', label: "Track how I'm feeling" },
  { id: 'feel_less_alone', label: 'Feel less alone' },
  { id: 'prepare_for_sessions', label: 'Prepare for sessions' },
  { id: 'reflect_on_whats_happening', label: "Reflect on what I'm going through" },
  { id: 'learn_coping_skills', label: 'Learn coping skills' },
  { id: 'calm_my_body', label: 'Calm my body when things spike' },
  { id: 'make_sense_of_thoughts', label: 'Make sense of my thoughts' },
  { id: 'steadier_routine', label: 'Build a steadier routine' },
  { id: 'process_something_hard', label: 'Process something hard' },
  { id: 'find_a_therapist', label: 'Find a therapist' },
  { id: 'just_exploring', label: 'Just exploring for now' },
];

export default function Onboarding() {
  usePageMeta(PAGE_META.onboarding);
  const { user, profile, loading: authLoading, refreshProfile } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const completionTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [step, setStep] = useState(1);
  const [firstName, setFirstName] = useState('');
  const [hasTherapist, setHasTherapist] = useState<'yes' | 'no' | null>(null);
  const [inviteCode, setInviteCode] = useState('');
  const [inviteConnected, setInviteConnected] = useState(false);
  const [inviteMode, setInviteMode] = useState<'have' | 'invite'>('have');
  const [invTherapistName, setInvTherapistName] = useState('');
  const [invTherapistEmail, setInvTherapistEmail] = useState('');
  const [invNote, setInvNote] = useState('');
  const [invSending, setInvSending] = useState(false);
  const [invSent, setInvSent] = useState(false);
  const [goals, setGoals] = useState<string[]>([]);
  const [customGoals, setCustomGoals] = useState<string[]>([]);
  const [customGoalDraft, setCustomGoalDraft] = useState('');
  const [lifeExperiences, setLifeExperiences] = useState<UserLifeExperience[]>([]);
  const [moodToday, setMoodToday] = useState<number>(5);
  const [moodTouched, setMoodTouched] = useState(false);
  const [eligibility, setEligibility] = useState(false);
  const [demoAge, setDemoAge] = useState('');
  const [demoTherapyType, setDemoTherapyType] = useState('');
  const [demoRegion, setDemoRegion] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  // When the user arrived from a therapist invite link (or is already linked),
  // we skip the "are you working with a therapist?" questions entirely.
  const [invitedTherapistName, setInvitedTherapistName] = useState<string | null>(null);
  const cameFromInvite = invitedTherapistName !== null;

  // Auth + role gate
  useEffect(() => {
    if (authLoading) return;
    if (!user) { navigate('/auth'); return; }
    const stored = (profile as any)?.intent_role || localStorage.getItem(ROLE_KEY);
    if (!stored) { navigate('/role-select', { replace: true }); return; }
    if (stored === 'therapist') { navigate('/therapist/onboarding', { replace: true }); return; }
    if (profile?.onboarding_completed) navigate('/dashboard', { replace: true });
  }, [user, profile, authLoading, navigate]);

  useEffect(() => () => { if (completionTimerRef.current) clearTimeout(completionTimerRef.current); }, []);

  // Detect an invite-link arrival: a stored pending token, or an already
  // attached therapist connection created moments ago at signup.
  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    (async () => {
      const token = getPendingInvite();
      if (token) {
        try {
          const { data } = await supabase.rpc('lookup_invite_token', { p_token: token });
          const row = Array.isArray(data) && data.length > 0 ? (data[0] as any) : null;
          if (!cancelled && row) {
            setInvitedTherapistName(row.therapist_display_name || 'your therapist');
            setHasTherapist('yes');
            return;
          }
        } catch { /* fall through to connection check */ }
      }
      const { data: link } = await supabase
        .from('therapist_clients')
        .select('therapist_user_id')
        .eq('client_user_id', user.id)
        .eq('status', 'active')
        .maybeSingle();
      if (cancelled || !link) return;
      const { data: prof } = await supabase
        .from('profiles')
        .select('public_display_name, nickname')
        .eq('id', (link as any).therapist_user_id)
        .maybeSingle();

      if (cancelled) return;
      setInvitedTherapistName(
        (prof as any)?.public_display_name || (prof as any)?.nickname || 'your therapist',
      );
      setHasTherapist('yes');
    })();
    return () => { cancelled = true; };
  }, [user]);

  const toggleGoal = (id: string) => {
    setGoals((prev) => prev.includes(id) ? prev.filter((g) => g !== id) : [...prev, id]);
  };

  const addCustomGoal = () => {
    const v = customGoalDraft.trim().slice(0, 80);
    if (!v) return;
    if (customGoals.includes(v)) { setCustomGoalDraft(''); return; }
    setCustomGoals((prev) => [...prev, v]);
    setCustomGoalDraft('');
  };
  const removeCustomGoal = (v: string) => {
    setCustomGoals((prev) => prev.filter((x) => x !== v));
  };

  // Derive step flow — step 3 (invite code) is skipped if hasTherapist === 'no'
  const goNext = () => {
    if (step === 1 && cameFromInvite) setStep(4);
    else if (step === 2 && hasTherapist === 'no') setStep(4);
    else setStep(step + 1);
  };
  const goBack = () => {
    if (step === 4 && cameFromInvite) setStep(1);
    else if (step === 4 && hasTherapist === 'no') setStep(2);
    else setStep(step - 1);
  };

  const canNext =
    (step === 1 && firstName.trim().length > 0) ||
    (step === 2 && hasTherapist !== null) ||
    (step === 3) || // invite code optional
    (step === 4 && (goals.length > 0 || customGoals.length > 0)) ||
    (step === 5) || // life experiences optional
    (step === 6) || // mood optional
    (step === 7) || // demographics optional
    (step === 8 && eligibility);

  const fireConfetti = () => {
    const colors = ['#4a7c6a', '#b8975a', '#1e3a2f', '#f5ede8'];
    confetti({ particleCount: 80, spread: 70, origin: { y: 0.4 }, colors });
  };

  const handleComplete = async () => {
    if (!user) return;
    setSubmitting(true);
    try {
      const profileUpdate: Record<string, unknown> = {
        intent_role: 'client',
        nickname: firstName.trim(),
        onboarding_goals: goals,
        custom_onboarding_goals: customGoals,
        eligibility_confirmed: true,
        onboarding_completed: true,
      };
      if (lifeExperiences.length > 0) {
        profileUpdate.life_experiences = lifeExperiences as unknown as Record<string, unknown>;
      }
      if (demoAge) profileUpdate.age_range = demoAge;
      if (demoTherapyType) profileUpdate.support_preference = demoTherapyType;
      if (demoRegion) profileUpdate.country = demoRegion;

      const { error } = await supabase
        .from('profiles')
        .update(profileUpdate as any)
        .eq('id', user.id);
      if (error) throw error;

      // Seed a first check in from the mood step so the dashboard reflects it immediately.
      if (moodTouched) {
        const safeMood = Math.max(1, Math.min(10, Math.round(moodToday)));
        await (supabase as any).from('check_ins').insert({
          user_id: user.id,
          mode: 'guided',
          mood_int: safeMood,
          stress_int: 5,
          is_shared_with_therapist: true,
        });
      }

      // Invite application. Accepts a full /invite/<token> or /join/<token>
      // URL, a bare token in either the modern (base64url) or legacy (32 hex)
      // format, or a short code that we resolve server-side.
      const applyInvite = async (): Promise<{ ok: boolean; reason?: string }> => {
        const raw = inviteCode.trim();
        const urlMatch = raw.match(/(?:invite|join)\/([A-Za-z0-9_-]{8,})/);
        const candidate = (urlMatch ? urlMatch[1] : raw.split(/\s+/).pop() || raw)
          .replace(/[?#].*$/, '')
          .trim();
        if (!candidate) return { ok: false };

        // 1. Modern client invitation token. This RPC returns a JSON result
        //    rather than throwing, so the payload has to be inspected.
        try {
          const { data } = await supabase.rpc('accept_client_invitation', { _token: candidate });
          const res = (data ?? {}) as { ok?: boolean; error?: string };
          if (res.ok) return { ok: true };
          if (res.error && res.error !== 'not_found') return { ok: false, reason: res.error };
        } catch { /* try the next path */ }

        // 2. Legacy therapist invite token (32 hex).
        const hex = candidate.match(/^([a-f0-9]{32})$/i);
        if (hex) {
          const { error } = await supabase.rpc('accept_invite_token', { p_token: hex[1].toLowerCase() });
          if (!error) return { ok: true };
        }

        // 3. Short code → legacy token.
        const shortMatch = candidate.match(/([a-f0-9]{6,31})/i);
        if (shortMatch) {
          const { data: resolved } = await supabase.rpc('resolve_invite_short_code', { p_code: shortMatch[1] });
          if (resolved) {
            const { error } = await supabase.rpc('accept_invite_token', { p_token: String(resolved) });
            if (!error) return { ok: true };
          }
        }
        return { ok: false };
      };

      await refreshProfile();
      setDone(true);
      fireConfetti();
      // Welcome first, connection confirmation after.
      toast({ title: '🌱 You\'re in', description: 'Welcome to Theralink.' });

      if (hasTherapist === 'yes' && inviteCode.trim().length > 0) {
        const result = await applyInvite();
        if (result.ok) {
          toast({
            title: 'Connected',
            description: invitedTherapistName
              ? `You are now connected with ${invitedTherapistName}.`
              : 'You are now connected with your therapist.',
          });
        } else {
          const messages: Record<string, { title: string; description: string }> = {
            email_mismatch: {
              title: 'That invite was sent to a different email',
              description: 'Ask your therapist to resend the invite to this email address.',
            },
            expired: {
              title: 'That invitation has expired',
              description: 'Ask your therapist to send you a new invite link or code.',
            },
            accepted: {
              title: 'That invitation was already used',
              description: 'If you are not connected yet, ask your therapist to send a new invite.',
            },
            revoked: {
              title: 'That invitation was withdrawn',
              description: 'Ask your therapist to send you a new invite link or code.',
            },
            inviter_not_verified_therapist: {
              title: 'That therapist is not verified yet',
              description: 'Their account is still being reviewed. You can connect once it is approved.',
            },
          };
          const fallback = {
            title: "We couldn't match that code",
            description: 'Check it, or ask your therapist to resend the invite. You can also paste it later in Settings.',
          };
          const msg = (result.reason && messages[result.reason]) || fallback;
          toast({ ...msg, variant: 'destructive' });
        }

      }


      completionTimerRef.current = setTimeout(() => {
        const postRedirect = sessionStorage.getItem('theralink_post_onboarding_redirect');
        if (postRedirect && postRedirect.startsWith('/') && !postRedirect.startsWith('//')) {
          sessionStorage.removeItem('theralink_post_onboarding_redirect');
          navigate(postRedirect);
        } else {
          navigate('/dashboard');
        }
      }, 2200);
    } catch (e: any) {
      toast({ title: 'Error', description: e.message ?? 'Please try again.', variant: 'destructive' });
    } finally {
      setSubmitting(false);
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-pulse text-muted-foreground">Loading…</div>
      </div>
    );
  }

  if (done) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-background p-6 text-center">
        <div className="w-20 h-20 rounded-full bg-primary/15 flex items-center justify-center mb-6">
          <TheralinkLogo size="lg" />
        </div>
        <h1 className="font-display font-light text-3xl text-foreground tracking-tight">
          Welcome, <em className="text-gold not-italic italic">{firstName.split(' ')[0]}</em>
        </h1>
        <p className="text-muted-foreground mt-3 max-w-sm">
          Taking you to your space…
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background py-8 px-5">
      <div className="max-w-md mx-auto">
        <div className="flex items-center justify-center gap-2 mb-8">
          <TheralinkLogo size="lg" />
          <span className="font-display font-light text-2xl tracking-tight text-foreground">
            Thera<span className="text-primary">link</span>
          </span>
        </div>

        {/* Progress */}
        <div className="mb-8 space-y-2">
          <div className="flex gap-1">
            {Array.from({ length: TOTAL }).map((_, i) => (
              <div
                key={i}
                className={cn(
                  'flex-1 h-1.5 rounded-full transition-all duration-500',
                  i < step ? 'bg-primary' : 'bg-muted'
                )}
              />
            ))}
          </div>
          <p className="text-[11px] text-muted-foreground text-center">Step {step} of {TOTAL}</p>
        </div>

        <div className="rounded-3xl bg-card border-[1.5px] border-card-border p-6 md:p-7">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
              <Heart className="h-5 w-5 text-primary" />
            </div>
            <p className="eyebrow">Getting to know you</p>
          </div>

          <AnimatePresence mode="wait">
            {step === 1 && (
              <motion.div key="s1" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} className="space-y-5">
                <h2 className="font-display font-light text-2xl text-foreground leading-tight">
                  What's your <em className="text-gold not-italic italic">first name?</em>
                </h2>
                <div className="space-y-2">
                  <Label>First name</Label>
                  <Input value={firstName} onChange={(e) => setFirstName(e.target.value)} placeholder="e.g. Alex" maxLength={40} autoFocus />
                  <p className="text-xs text-muted-foreground">This is how Theralink will greet you.</p>
                </div>
                {cameFromInvite && (
                  <div className="rounded-2xl border-[1.5px] border-primary/30 bg-primary/5 p-4">
                    <p className="text-sm text-foreground">
                      You'll be connected to <strong>{invitedTherapistName}</strong> after you finish signing up.
                    </p>
                  </div>
                )}
              </motion.div>
            )}

            {step === 2 && (
              <motion.div key="s2" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} className="space-y-5">
                <h2 className="font-display font-light text-2xl text-foreground leading-tight">
                  Are you currently working with a <em className="text-gold not-italic italic">therapist?</em>
                </h2>
                <div className="grid grid-cols-1 gap-2">
                  {[
                    { id: 'yes', label: 'Yes' },
                    { id: 'no', label: 'Not yet' },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setHasTherapist(opt.id as 'yes' | 'no')}
                      className={cn(
                        'h-14 rounded-2xl border-[1.5px] text-sm font-medium font-sans text-left px-4 transition-colors',
                        hasTherapist === opt.id ? 'border-primary bg-primary/5 text-foreground' : 'border-card-border bg-card text-foreground hover:border-primary/40'
                      )}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </motion.div>
            )}

            {step === 3 && hasTherapist === 'yes' && (
              <motion.div key="s3" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} className="space-y-5">
                <h2 className="font-display font-light text-2xl text-foreground leading-tight">
                  Connect with your <em className="text-gold not-italic italic">therapist</em>
                </h2>

                <div className="inline-flex items-center p-1 rounded-full border-[1.5px] border-card-border bg-muted/40" role="tablist">
                  <button
                    type="button"
                    onClick={() => setInviteMode('have')}
                    className={cn(
                      'h-9 px-4 rounded-full text-xs font-medium transition-colors',
                      inviteMode === 'have' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground'
                    )}
                  >
                    I have an invite link
                  </button>
                  <button
                    type="button"
                    onClick={() => setInviteMode('invite')}
                    className={cn(
                      'h-9 px-4 rounded-full text-xs font-medium transition-colors',
                      inviteMode === 'invite' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground'
                    )}
                  >
                    Invite my therapist
                  </button>
                </div>

                {inviteMode === 'have' ? (
                  <InviteCodeRedeemer
                    label="Invite link or code"
                    helper="Your therapist can share an invite link (or short code) from inside their Theralink account. You can also add it later from Settings."
                    onConnected={() => {
                      setInviteConnected(true);
                      setInviteCode('');
                    }}
                    onSkip={() => {
                      setInviteCode('');
                      goNext();
                    }}
                  />
                ) : invSent ? (
                  <div className="p-4 rounded-2xl border-[1.5px] border-primary/30 bg-primary/5 space-y-1">
                    <p className="text-sm font-medium text-foreground">Invitation sent</p>
                    <p className="text-xs text-muted-foreground">
                      We've emailed {invTherapistName || 'your therapist'}. Once they join Theralink, they'll appear as a pending connection you can approve.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="space-y-2">
                      <Label>Therapist's name</Label>
                      <Input value={invTherapistName} onChange={(e) => setInvTherapistName(e.target.value)} placeholder="e.g. Dr. Alex Rivera" maxLength={120} />
                    </div>
                    <div className="space-y-2">
                      <Label>Therapist's email</Label>
                      <Input type="email" value={invTherapistEmail} onChange={(e) => setInvTherapistEmail(e.target.value)} placeholder="therapist@example.com" maxLength={200} />
                    </div>
                    <div className="space-y-2">
                      <Label>Personal note <span className="text-muted-foreground font-normal">(optional)</span></Label>
                      <Input value={invNote} onChange={(e) => setInvNote(e.target.value)} placeholder="A short message they'll see" maxLength={280} />
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      disabled={invSending || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(invTherapistEmail.trim())}
                      onClick={async () => {
                        setInvSending(true);
                        try {
                          const { data, error } = await invokeFn<any>('send-client-therapist-invite', {
                            therapistName: invTherapistName.trim(),
                            therapistEmail: invTherapistEmail.trim(),
                            note: invNote.trim(),
                            clientName: firstName.trim() || 'A client',
                          });
                          if (error) throw error;
                          setInvSent(true);
                          if (data?.emailSent === false) {
                            toast({
                              title: 'Invitation saved',
                              description: 'We could not deliver the email right now. Share this link with your therapist: ' + (data?.joinUrl ?? ''),
                            });
                          } else {
                            toast({ title: 'Invitation sent', description: `We emailed ${invTherapistName || 'your therapist'}.` });
                          }
                        } catch (e: any) {
                          console.warn('invite therapist failed', e);
                          const status = e?.context?.status ?? e?.status;
                          const description =
                            status === 400
                              ? 'That email address does not look right. Please check it and try again.'
                              : status === 401
                                ? 'Your session expired. Please sign in again and retry.'
                                : status === 429
                                  ? 'Too many invitations sent. Please try again a little later.'
                                  : 'Please try again in a moment. If it keeps happening, email info@theralinkapp.me.';
                          toast({ title: "Couldn't send invitation", description, variant: 'destructive' });
                        } finally {
                          setInvSending(false);
                        }
                      }}

                      className="w-full"
                    >
                      {invSending ? 'Sending…' : 'Send invitation'}
                    </Button>
                    <p className="text-xs text-muted-foreground">
                      Your therapist will receive an email inviting them to create a Theralink account and connect with you. You can also skip and add them later.
                    </p>
                  </div>
                )}
              </motion.div>
            )}

            {step === 4 && (
              <motion.div key="s4" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} className="space-y-5">
                <h2 className="font-display font-light text-2xl text-foreground leading-tight">
                  What brings you to <em className="text-gold not-italic italic">Theralink?</em>
                </h2>
                <p className="text-xs text-muted-foreground">Pick one or more. Add your own if none fit.</p>
                <div className="flex flex-wrap gap-2">
                  {GOAL_OPTIONS.map((g) => {
                    const active = goals.includes(g.id);
                    return (
                      <button
                        key={g.id}
                        type="button"
                        onClick={() => toggleGoal(g.id)}
                        className={cn(
                          'inline-flex items-center gap-1.5 h-10 px-4 rounded-full border-[1.5px] text-sm font-medium font-sans transition-colors',
                          active ? 'border-primary bg-primary/10 text-foreground' : 'border-card-border bg-card text-foreground hover:border-primary/40'
                        )}
                      >
                        {active && <Check className="h-3.5 w-3.5 text-primary" />}
                        {g.label}
                      </button>
                    );
                  })}
                  {customGoals.map((v) => (
                    <span
                      key={v}
                      className="inline-flex items-center gap-1.5 h-10 pl-4 pr-2 rounded-full border-[1.5px] border-primary bg-primary/10 text-sm font-medium font-sans text-foreground"
                    >
                      <Check className="h-3.5 w-3.5 text-primary" />
                      {v}
                      <button
                        type="button"
                        onClick={() => removeCustomGoal(v)}
                        aria-label={`Remove ${v}`}
                        className="ml-1 w-6 h-6 rounded-full hover:bg-background/60 flex items-center justify-center text-muted-foreground"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </span>
                  ))}
                </div>
                <div className="pt-2">
                  <Label className="text-xs text-muted-foreground">Something else</Label>
                  <div className="flex gap-2 mt-1.5">
                    <Input
                      value={customGoalDraft}
                      onChange={(e) => setCustomGoalDraft(e.target.value.slice(0, 80))}
                      onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addCustomGoal(); } }}
                      placeholder="Type your own…"
                      maxLength={80}
                      className="flex-1"
                    />
                    <Button type="button" variant="outline" onClick={addCustomGoal} disabled={!customGoalDraft.trim()}>
                      <Plus className="h-4 w-4 mr-1" /> Add
                    </Button>
                  </div>
                </div>
              </motion.div>
            )}

            {step === 5 && (
              <motion.div key="s5life" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }}>
                <LifeExperienceStep value={lifeExperiences} onChange={setLifeExperiences} />
              </motion.div>
            )}

            {step === 6 && (
              <motion.div key="s6mood" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} className="space-y-5">
                <h2 className="font-display font-light text-2xl text-foreground leading-tight">
                  How are you <em className="text-gold not-italic italic">feeling today?</em>
                </h2>
                <p className="text-xs text-muted-foreground">A quick read. this becomes your first check in.</p>

                <div className="grid grid-cols-3 gap-2">
                  {[
                    { v: 8, label: "I'm okay" },
                    { v: 5, label: "I'm struggling" },
                    { v: 2, label: "I'm overwhelmed" },
                  ].map((opt) => {
                    const active = moodTouched && moodToday === opt.v;
                    return (
                      <button
                        key={opt.v}
                        type="button"
                        onClick={() => { setMoodToday(opt.v); setMoodTouched(true); }}
                        className={cn(
                          'h-14 rounded-2xl border-[1.5px] text-xs font-medium font-sans px-2 transition-colors',
                          active ? 'border-primary bg-primary/10 text-foreground' : 'border-card-border bg-card text-foreground hover:border-primary/40'
                        )}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>

                <div className="space-y-2 pt-2">
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>Or pick a number</span>
                    <span className="text-foreground font-medium">{moodTouched ? moodToday : '.'} / 10</span>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={10}
                    step={1}
                    value={moodToday}
                    onChange={(e) => { setMoodToday(parseInt(e.target.value, 10)); setMoodTouched(true); }}
                    className="w-full accent-primary"
                    aria-label="How you feel today, 1 to 10"
                  />
                  <div className="flex justify-between text-[10px] text-muted-foreground">
                    <span>Low</span><span>Steady</span><span>High</span>
                  </div>
                </div>
              </motion.div>
            )}

            {step === 7 && (
              <motion.div key="s6demo" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} className="space-y-5">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                    <Shield className="h-5 w-5 text-primary" />
                  </div>
                  <h2 className="font-display font-light text-2xl text-foreground leading-tight">
                    A few <em className="text-gold not-italic italic">optional</em> details
                  </h2>
                </div>
                <p className="text-xs text-muted-foreground">
                  Used only for anonymized insights. Never shown with your name or linked to your identity outside your account.
                </p>
                <div className="space-y-2">
                  <Label>Age range</Label>
                  <select
                    value={demoAge}
                    onChange={(e) => setDemoAge(e.target.value)}
                    className="w-full h-11 rounded-2xl border-[1.5px] border-card-border bg-card px-4 text-sm"
                  >
                    <option value="">Prefer not to say</option>
                    <option value="under_18">Under 18</option>
                    <option value="18_24">18–24</option>
                    <option value="25_34">25–34</option>
                    <option value="35_44">35–44</option>
                    <option value="45_54">45–54</option>
                    <option value="55_plus">55+</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <Label>Therapy type</Label>
                  <select
                    value={demoTherapyType}
                    onChange={(e) => setDemoTherapyType(e.target.value)}
                    className="w-full h-11 rounded-2xl border-[1.5px] border-card-border bg-card px-4 text-sm"
                  >
                    <option value="">Prefer not to say</option>
                    <option value="self_guided">Self-guided</option>
                    <option value="with_therapist">Working with a therapist</option>
                    <option value="both">Both</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <Label>Region</Label>
                  <select
                    value={demoRegion}
                    onChange={(e) => setDemoRegion(e.target.value)}
                    className="w-full h-11 rounded-2xl border-[1.5px] border-card-border bg-card px-4 text-sm"
                  >
                    <option value="">Prefer not to say</option>
                    <option value="UK_IE">United Kingdom &amp; Ireland</option>
                    <option value="US_CA">United States &amp; Canada</option>
                    <option value="EU">Europe (other)</option>
                    <option value="AF">Africa</option>
                    <option value="ME">Middle East</option>
                    <option value="AS">Asia</option>
                    <option value="OC">Oceania</option>
                    <option value="LATAM">Latin America</option>
                  </select>
                </div>
              </motion.div>
            )}

            {step === 8 && (
              <motion.div key="s8" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} className="space-y-5">
                <div
                  className="rounded-2xl p-6 text-center"
                  style={{ background: 'linear-gradient(135deg, #f0faf4 0%, #f5ede8 100%)' }}
                >
                  <div className="w-14 h-14 rounded-full bg-card/70 flex items-center justify-center mx-auto mb-4">
                    <Lock className="h-6 w-6 text-primary" strokeWidth={2.25} />
                  </div>
                  <h2 className="font-display font-light text-2xl text-foreground leading-tight">
                    Your space is <em className="text-gold not-italic italic">private.</em>
                  </h2>
                  <p className="text-sm text-muted-foreground mt-3 leading-relaxed">
                    Only you and your therapist can see your check ins. We never sell your data, and your reflections are encrypted at rest.
                  </p>
                </div>

                <div
                  className="flex items-start gap-3 p-4 rounded-2xl border-[1.5px] border-card-border bg-card cursor-pointer"
                  onClick={() => setEligibility(!eligibility)}
                >
                  <Checkbox
                    id="eligibility"
                    checked={eligibility}
                    onCheckedChange={(c) => setEligibility(c as boolean)}
                  />
                  <Label htmlFor="eligibility" className="text-xs leading-relaxed cursor-pointer">
                    I understand Theralink is a support tool, not a crisis service or replacement for professional care. In an emergency I will contact emergency services.
                  </Label>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="flex items-center gap-3 mt-7">
            {step > 1 && (
              <Button variant="outline" onClick={goBack} className="flex-1">
                <ArrowLeft className="h-4 w-4" /> Back
              </Button>
            )}
            {step < TOTAL ? (
              <Button variant="hero" onClick={goNext} disabled={!canNext} className="flex-1">
                {(step === 3 && inviteCode.trim().length === 0 && !invSent) || (step === 5 && lifeExperiences.length === 0) || (step === 6 && !moodTouched) || (step === 7 && !demoAge && !demoTherapyType && !demoRegion) ? 'Skip' : 'Continue'} <ArrowRight className="h-4 w-4" />
              </Button>
            ) : (
              <Button variant="hero" onClick={handleComplete} disabled={!canNext || submitting} className="flex-1">
                {submitting ? 'Setting up…' : 'Enter Theralink'} <ArrowRight className="h-4 w-4" />
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
