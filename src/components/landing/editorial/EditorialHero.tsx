import { useTranslation } from 'react-i18next';
import { Lock } from 'lucide-react';

import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { HeroPreviewCards } from './HeroPreviewCards';
import { cn } from '@/lib/utils';
import { PrivacyNote } from '@/components/common/PrivacyNote';

type Audience = 'therapist' | 'client';

interface Props {
  audience: Audience;
  onAudienceChange: (a: Audience) => void;
}

export function EditorialHero({ audience, onAudienceChange }: Props) {
  const { t } = useTranslation('landing');

  return (
    <section
      className="relative overflow-hidden px-6 md:px-12 pt-8 pb-14 md:pt-14 md:pb-24"
      style={{
        background:
          'radial-gradient(ellipse 60% 50% at 70% 40%, rgba(74,124,106,0.08) 0%, transparent 70%), radial-gradient(ellipse 40% 60% at 20% 80%, rgba(196,98,58,0.06) 0%, transparent 70%)',
      }}
    >
      <div className="max-w-[1200px] mx-auto relative">
        <div className="max-w-[620px] relative z-10">
          {/* Section heading */}
          <p
            className="text-[13px] md:text-[14px] font-medium tracking-tight mb-3 ll-fade-up text-center md:text-left"
            style={{ color: 'var(--ll-ink-light)', animationDelay: '0.1s' }}
          >
            What brings you to Theralink?
          </p>



          {/* Audience toggle */}
          <div
            className="grid h-14 md:h-16 grid-cols-2 gap-1 overflow-hidden p-1 rounded-full mb-7 ll-fade-up bg-card w-full"
            style={{
              border: '1px solid var(--ll-sage)',
              animationDelay: '0.15s',
            }}
            role="tablist"
            aria-label="Choose audience. tap a tab to switch"
          >
            <button
              onClick={() => onAudienceChange('therapist')}
              role="tab"
              aria-pressed={audience === 'therapist'}
              aria-selected={audience === 'therapist'}
              className="h-full min-h-0 min-w-0 w-full overflow-hidden px-2 md:px-4 py-2 rounded-full text-[14px] md:text-[15px] font-medium tracking-tight transition-colors duration-200 cursor-pointer hover:opacity-90 leading-[1.15] appearance-none"
              style={{
                background: audience === 'therapist' ? 'var(--ll-sage)' : 'transparent',
                color: audience === 'therapist' ? '#fff' : 'var(--ll-ink-muted)',
                boxShadow: audience === 'therapist' ? '0 2px 8px rgba(74,124,106,0.25)' : 'none',
              }}
            >
              I'm a therapist
            </button>
            <button
              onClick={() => onAudienceChange('client')}
              role="tab"
              aria-pressed={audience === 'client'}
              aria-selected={audience === 'client'}
              className="h-full min-h-0 min-w-0 w-full overflow-hidden px-2 md:px-4 py-2 rounded-full text-[14px] md:text-[15px] font-medium tracking-tight transition-colors duration-200 cursor-pointer hover:opacity-90 leading-[1.15] appearance-none"
              style={{
                background: audience === 'client' ? 'var(--ll-sage)' : 'transparent',
                color: audience === 'client' ? '#fff' : 'var(--ll-ink-muted)',
                boxShadow: audience === 'client' ? '0 2px 8px rgba(74,124,106,0.25)' : 'none',
              }}
            >
              I want to improve my wellbeing
            </button>
          </div>

          {/* Headline */}
          {audience === 'client' ? (
            <h1
              className="font-display text-[40px] md:text-[58px] lg:text-[64px] leading-[1.05] mb-5 ll-fade-up"
              style={{ color: 'var(--ll-ink)', animationDelay: '0.2s' }}
            >
              Understand your mental{' '}
              <span style={{ color: 'var(--ll-sage)' }}>wellbeing</span>.
            </h1>
          ) : (
            <h1
              className="font-display text-[36px] md:text-[50px] lg:text-[56px] leading-[1.1] mb-5 ll-fade-up"
              style={{ color: 'var(--ll-ink)', animationDelay: '0.2s' }}
            >
              <span style={{ color: 'var(--ll-sage)' }}>Support</span> your clients.{' '}
              <span style={{ color: 'var(--ll-sage)' }}>Simplify</span> your practice.{' '}
              <span style={{ color: 'var(--ll-sage)' }}>Grow</span> your reach.
            </h1>
          )}

          {/* Subline */}
          <p
            className="text-[18px] md:text-[20px] leading-[1.6] max-w-[520px] mb-9 md:mb-10 ll-fade-up"
            style={{ color: 'var(--ll-ink)', animationDelay: '0.3s' }}
          >
            {audience === 'client'
              ? "Track how you're feeling, understand what affects your wellbeing, and take meaningful steps towards feeling better."
              : 'Stay connected with your clients between sessions, reduce admin, and make it easier for new clients to find you.'}
          </p>



          {/* CTA */}
          <div
            className="ll-fade-up mb-6 mt-2 flex flex-col items-start gap-5 md:gap-6"
            style={{ animationDelay: '0.45s' }}
            id="hero-cta"
          >
            <Button asChild className="mb-1 h-12 rounded-full px-7 text-[14px] font-medium hover:-translate-y-0.5 transition-all bg-foreground text-background hover:bg-foreground/90">
              <Link
                to="/auth?mode=signup"
                onClick={() => {
                  try {
                    if (audience === 'therapist') {
                      localStorage.setItem('theralink_role_intent', 'therapist');
                    } else {
                      localStorage.setItem('theralink_role_intent', 'client');
                    }
                  } catch {}
                }}
              >
                {audience === 'therapist' ? 'Create your therapist account →' : 'Start my wellbeing journey →'}
              </Link>
            </Button>
            {audience === 'client' && (
              <Link
                to="/therapists"
                className="text-[13px] underline-offset-4 hover:underline"
                style={{ color: 'var(--ll-sage)' }}
              >
                Find professional support
              </Link>
            )}
            <Link
              to="/auth?mode=signin"
              className="text-[13px] underline-offset-4 hover:underline"
              style={{ color: 'var(--ll-ink-muted)' }}
            >
              Already have an account? Sign in
            </Link>
            {audience === 'client' ? (
              <PrivacyNote className="text-[12px]" />
            ) : (
              <p className="flex items-center gap-1.5 text-[12px] leading-snug" style={{ color: 'var(--ll-ink-muted)' }}>
                <Lock className="h-3 w-3 shrink-0 opacity-70" aria-hidden="true" />
                Theralink is private and secure.
              </p>
            )}

          </div>

          <p
            className="text-[12px] ll-fade-up mt-2"
            style={{ color: 'var(--ll-ink-muted)', animationDelay: '0.55s' }}
          >
            {audience === 'therapist'
              ? 'Free to start · No credit card · Open to therapists worldwide'
              : "It's free · No credit card · Available worldwide"}
          </p>

          {/* Mobile preview */}
          <HeroPreviewCards variant="stacked" audience={audience} />
        </div>

        {/* Desktop floating preview */}
        <HeroPreviewCards variant="floating" audience={audience} />
      </div>
    </section>
  );
}
