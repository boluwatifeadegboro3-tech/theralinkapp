import { useTranslation } from 'react-i18next';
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
      className="relative overflow-hidden px-6 md:px-12 pt-6 pb-10 md:pt-10 md:pb-16"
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
            Choose the experience that's right for you.
          </p>


          {/* Audience toggle */}
          <div
            className="grid grid-cols-2 gap-1 p-1 rounded-full mb-7 ll-fade-up bg-card w-full"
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
              className="h-11 md:h-12 w-full px-2 md:px-4 rounded-full text-[14px] md:text-[15px] font-medium tracking-tight transition-all duration-200 cursor-pointer hover:opacity-90 leading-[1.15] whitespace-nowrap"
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
              className="h-11 md:h-12 w-full px-2 md:px-4 rounded-full text-[14px] md:text-[15px] font-medium tracking-tight transition-all duration-200 cursor-pointer hover:opacity-90 leading-[1.15] whitespace-nowrap"
              style={{
                background: audience === 'client' ? 'var(--ll-sage)' : 'transparent',
                color: audience === 'client' ? '#fff' : 'var(--ll-ink-muted)',
                boxShadow: audience === 'client' ? '0 2px 8px rgba(74,124,106,0.25)' : 'none',
              }}
            >
              I'm here for my wellbeing
            </button>
          </div>

          {/* Headline */}
          {audience === 'client' ? (
            <h1
              className="font-display text-[40px] md:text-[58px] lg:text-[64px] leading-[1.05] mb-5 ll-fade-up"
              style={{ color: 'var(--ll-ink)', animationDelay: '0.2s' }}
            >
              A quieter place for the days{' '}
              <em style={{ color: 'var(--ll-sage)' }}>between</em>.
            </h1>
          ) : (
            <h1
              className="font-display text-[32px] md:text-[46px] lg:text-[52px] leading-[1.1] mb-5 ll-fade-up"
              style={{ color: 'var(--ll-ink)', animationDelay: '0.2s' }}
            >
              Support clients between sessions.{' '}
              <em style={{ color: 'var(--ll-sage)' }}>Be discovered by people seeking therapy.</em>{' '}
              Reduce admin.
            </h1>
          )}

          {/* Subline */}
          <p
            className="text-[18px] md:text-[20px] leading-[1.55] max-w-[520px] mb-4 ll-fade-up"
            style={{ color: 'var(--ll-ink)', animationDelay: '0.3s' }}
          >
            {audience === 'client'
              ? "Whether you're feeling overwhelmed, lost, or simply looking after yourself, Theralink is here to support your journey."
              : 'Theralink helps therapists provide more continuous, connected care while reducing administrative workload and making it easier for people seeking therapy to discover and connect with you.'}

          </p>

          {/* Body */}
          <p
            className="text-[15px] md:text-[16px] leading-[1.75] max-w-[520px] mb-7 ll-fade-up font-light"
            style={{ color: 'var(--ll-ink-light)', animationDelay: '0.35s' }}
          >
            {audience === 'client'
              ? "For the days that feel heavy. The thoughts that won't settle. The moments you just need somewhere to land. Theralink is a private space to check in, reflect, and find your way through what you're carrying. one small moment at a time."
              : "Whether you're supporting existing clients or welcoming new ones, Theralink brings your therapeutic journey into one secure platform, helping you spend less time on administration and more time delivering meaningful care."}
          </p>


          {/* CTA */}
          <div
            className="ll-fade-up mb-3.5 flex flex-col items-start gap-3"
            style={{ animationDelay: '0.45s' }}
            id="hero-cta"
          >
            <Button asChild className="h-12 rounded-full px-7 text-[14px] font-medium hover:-translate-y-0.5 transition-all bg-foreground text-background hover:bg-foreground/90">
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
                {audience === 'therapist' ? 'Create your therapist account →' : "I'm here for my wellbeing →"}
              </Link>
            </Button>
            {audience === 'client' && (
              <Link
                to="/therapists"
                className="text-[13px] underline-offset-4 hover:underline"
                style={{ color: 'var(--ll-sage)' }}
              >
                Find a therapist on Theralink
              </Link>
            )}
            <Link
              to="/auth?mode=signin"
              className="text-[13px] underline-offset-4 hover:underline"
              style={{ color: 'var(--ll-ink-muted)' }}
            >
              Already have an account? Sign in
            </Link>
            {audience === 'client' && (
              <PrivacyNote className="text-[12px]" />
            )}
          </div>

          <p
            className="text-[12px] ll-fade-up"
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
