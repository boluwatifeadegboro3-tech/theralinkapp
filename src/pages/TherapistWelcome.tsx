import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { usePageMeta } from '@/hooks/usePageMeta';
import welcomePhoto from '@/assets/therapist-workspace-hero.webp';

export default function TherapistWelcome() {
  const { t } = useTranslation('therapist');
  usePageMeta({ title: t('welcome.meta.title'), description: t('welcome.meta.description') });
  const navigate = useNavigate();
  const { user } = useAuth();

  const markSeen = () => {
    if (!user) return;
    // Fire-and-forget so the button feels instant even on slow networks.
    void (supabase as any)
      .from('profiles')
      .update({ therapist_welcome_seen_at: new Date().toISOString() })
      .eq(user.id ? 'id' : 'id', user.id)
      .then(() => {}, () => {});
  };

  const openConsole = () => {
    markSeen();
    navigate('/therapist');
  };


  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto max-w-2xl px-5 py-10 md:py-16">
        <div className="rounded-3xl overflow-hidden mb-8">
          <img src={welcomePhoto} alt="" className="h-48 w-full object-cover" />
        </div>
        <p
          className="text-[11px] uppercase tracking-[0.18em] mb-3"
          style={{ color: 'hsl(var(--primary))' }}
        >
          {t('welcome.eyebrow')}
        </p>
        <h1 className="font-display text-3xl md:text-4xl leading-tight text-foreground">
          {t('welcome.heading')}
        </h1>
        <p className="mt-3 text-muted-foreground max-w-lg">
          {t('welcome.body')}
        </p>

        <div className="mt-10 flex flex-col gap-3">
          <Button size="lg" className="h-12 gap-2" onClick={openConsole}>
            {t('welcome.openConsole')}
            <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}

