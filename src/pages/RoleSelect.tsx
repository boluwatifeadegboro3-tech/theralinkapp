import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Stethoscope, Heart, ArrowRight } from 'lucide-react';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/integrations/supabase/client';
import { TheralinkLogo } from '@/components/TheralinkLogo';
import { usePageMeta } from '@/hooks/usePageMeta';

const ROLE_KEY = 'theralink_role_intent';

export default function RoleSelect() {
  usePageMeta({ title: 'Welcome to Theralink', description: 'Choose how you want to use Theralink.' });
  const { user, profile, loading: authLoading, refreshProfile } = useAuth();
  const navigate = useNavigate();
  const [saving, setSaving] = useState<'therapist' | 'client' | null>(null);

  // Auth gate + skip if already chosen
  useEffect(() => {
    if (authLoading) return;
    if (!user) { navigate('/auth'); return; }
    const stored = (profile as any)?.intent_role || localStorage.getItem(ROLE_KEY);
    if (stored === 'therapist') navigate('/therapist/onboarding', { replace: true });
    else if (stored === 'client' && !profile?.onboarding_completed) navigate('/onboarding', { replace: true });
    else if (profile?.onboarding_completed) navigate('/dashboard', { replace: true });
  }, [user, profile, authLoading, navigate]);

  const choose = async (role: 'therapist' | 'client') => {
    if (!user) return;
    setSaving(role);
    try {
      localStorage.setItem(ROLE_KEY, role);
      await supabase.from('profiles').update({ intent_role: role } as any).eq('id', user.id);
      await refreshProfile();
      navigate(role === 'therapist' ? '/therapist/onboarding' : '/onboarding', { replace: true });
    } finally {
      setSaving(null);
    }
  };

  return (
    <div className="min-h-screen bg-background py-10 px-5 flex flex-col">
      <div className="flex items-center justify-center gap-2 mb-10">
        <TheralinkLogo size="lg" />
        <span className="font-display font-light text-2xl tracking-tight text-foreground">
          Thera<span className="text-primary">link</span>
        </span>
      </div>

      <div className="w-full max-w-md mx-auto flex-1 flex flex-col">
        <div className="mb-8 text-center">
          <h1 className="font-display font-light text-3xl md:text-4xl text-foreground tracking-tight leading-tight">
            I am joining as<em className="text-gold not-italic italic">…</em>
          </h1>
          <p className="text-muted-foreground mt-2 text-sm">
            This shapes the next few questions and your home screen.
          </p>
        </div>

        <div className="space-y-4">
          <motion.button
            whileTap={{ scale: 0.98 }}
            disabled={!!saving}
            onClick={() => choose('therapist')}
            className="w-full text-left rounded-3xl p-6 bg-card border-[1.5px] border-card-border hover:border-primary/40 transition-colors disabled:opacity-60"
          >
            <div className="flex items-start gap-4">
              <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center shrink-0">
                <Stethoscope className="h-6 w-6 text-primary" strokeWidth={2.25} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-display text-xl text-foreground leading-tight">
                  Therapist
                </p>
                <p className="text-sm text-muted-foreground mt-1 leading-relaxed">
                  I'm a clinician. set up my console and connect with clients.
                </p>
              </div>
              <ArrowRight className="h-5 w-5 text-muted-foreground shrink-0 mt-1" />
            </div>
          </motion.button>

          <motion.button
            whileTap={{ scale: 0.98 }}
            disabled={!!saving}
            onClick={() => choose('client')}
            className="w-full text-left rounded-3xl p-6 border-[1.5px] border-card-border hover:border-primary/40 transition-colors disabled:opacity-60"
            style={{ background: 'linear-gradient(135deg, #f5ede8 0%, #f0ece0 100%)' }}
          >
            <div className="flex items-start gap-4">
              <div className="w-14 h-14 rounded-2xl bg-card/70 flex items-center justify-center shrink-0">
                <Heart className="h-6 w-6 text-gold" strokeWidth={2.25} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-display text-xl text-foreground leading-tight">
                  Client
                </p>
                <p className="text-sm text-muted-foreground mt-1 leading-relaxed">
                  I want support between sessions and tools to feel better.
                </p>
              </div>
              <ArrowRight className="h-5 w-5 text-muted-foreground shrink-0 mt-1" />
            </div>
          </motion.button>
        </div>

        <p className="text-xs text-muted-foreground text-center mt-8">
          You can't change this later without emailing <a href="mailto:info@theralinkapp.me?subject=Change%20my%20account%20role" className="font-medium text-primary underline underline-offset-4 hover:text-primary/80">info@theralinkapp.me</a>.
        </p>
      </div>
    </div>
  );
}
