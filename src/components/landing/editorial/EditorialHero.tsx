import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { HeroPreviewCards } from './HeroPreviewCards';
import { cn } from '@/lib/utils';

type Audience = 'therapist' | 'client';

interface Props {
  audience: Audience;
  onAudienceChange: (a: Audience) => void;
}

export function EditorialHero({ audience, onAudienceChange }: Props) {
  const { t } = useTranslation('landing');

  return (
    <section
      className="relative overflow-hidden px-6 md:px-12 pt-24 pb-16 md:pt-32 md:pb-20"
      style={{
        background:
          'radial-gradient(ellipse 60% 50% at 70% 40%, rgba(74,124,106,0.08) 0%, transparent 70%), radial-gradient(ellipse 40% 60% at 20% 80%, rgba(196,98,58,0.06) 0%, transparent 70%)',
      }}
    >
      <div className="max-w-[1200px] mx-auto relative">
        <div className="max-w-[560px] relative z-10">
          {/* Eyebrow */}
          <div
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-[12px] font-medium uppercase tracking-[0.06em] mb-7 ll-fade-up"
            style={{
              background: 'var(--ll-sage-light)',
              color: 'var(--ll-sage)',
              animationDelay: '0.1s',
            }}
          >
            <span
              className="w-1.5 h-1.5 rounded-full"
              style={{ background: 'var(--ll-sage)' }}
            />
            {t('hero.editorialEyebrow', 'For therapists & their clients')}
          </div>

          {/* Audience toggle — quiet text-link pair */}
          <div
            className="flex items-center gap-3 text-[13px] mb-5 ll-fade-up"
            style={{ animationDelay: '0.15s' }}
          >
            <button
              onClick={() => onAudienceChange('therapist')}
              className={cn(
                'transition-colors underline-offset-4',
                audience === 'therapist' ? 'underline font-medium' : 'hover:underline',
              )}
              style={{
                color: audience === 'therapist' ? 'var(--ll-ink)' : 'var(--ll-ink-muted)',
              }}
            >
              I'm a therapist
            </button>
            <span style={{ color: 'var(--ll-ink-muted)' }}>·</span>
            <button
              onClick={() => onAudienceChange('client')}
              className={cn(
                'transition-colors underline-offset-4',
                audience === 'client' ? 'underline font-medium' : 'hover:underline',
              )}
              style={{
                color: audience === 'client' ? 'var(--ll-ink)' : 'var(--ll-ink-muted)',
              }}
            >
              I'm a client
            </button>
          </div>

          {/* Headline */}
          {audience === 'client' ? (
            <h1
              className="font-display text-[44px] md:text-[60px] lg:text-[68px] leading-[1.05] mb-6 ll-fade-up"
              style={{ color: 'var(--ll-ink)', animationDelay: '0.2s' }}
            >
              {t('clientHero.headlineA', "You don't have to")}
              <br />
              <em style={{ color: 'var(--ll-sage)' }}>
                {t('clientHero.headlineEm', 'wait')}
              </em>{' '}
              {t('clientHero.headlineB', 'until next week')}
            </h1>
          ) : (
            <h1
              className="font-display text-[44px] md:text-[60px] lg:text-[68px] leading-[1.05] mb-6 ll-fade-up"
              style={{ color: 'var(--ll-ink)', animationDelay: '0.2s' }}
            >
              {t('hero.editorialHeadlineA', "Therapy doesn't")}
              <br />
              <em>{t('hero.editorialHeadlineEm', 'stop')}</em>{' '}
              {t('hero.editorialHeadlineB', 'when the session ends')}
            </h1>
          )}

          {/* Sub */}
          <p
            className="text-[17px] md:text-[18px] leading-[1.7] max-w-[460px] mb-9 ll-fade-up font-light"
            style={{ color: 'var(--ll-ink-light)', animationDelay: '0.35s' }}
          >
            {audience === 'client'
              ? t(
                  'clientHero.sub',
                  'Theralink is a gentle space to check in, reflect and feel supported between sessions — whether or not you have a therapist right now.',
                )
              : t(
                  'hero.editorialSub',
                  "Theralink keeps clients supported between sessions — and gives therapists everything they need to walk in already knowing.",
                )}
          </p>

          {/* CTA */}
          <div
            className="ll-fade-up mb-3.5 flex flex-col items-start gap-3"
            style={{ animationDelay: '0.45s' }}
            id="hero-cta"
          >
            {audience === 'therapist' ? (
              <>
                <Button
                  asChild
                  className="h-12 rounded-full px-7 text-[14px] font-medium hover:-translate-y-0.5 transition-all"
                  style={{ background: 'var(--ll-ink)', color: '#fff' }}
                >
                  <Link to="/auth">
                    {t('hero.editorialCtaPrimary', 'Start using Theralink →')}
                  </Link>
                </Button>
                <Link
                  to="/auth?mode=signin"
                  className="text-[13px] underline-offset-4 hover:underline"
                  style={{ color: 'var(--ll-ink-muted)' }}
                >
                  {t('hero.editorialCtaSignIn', 'Already have an account? Sign in')}
                </Link>
              </>
            ) : (
              <Button
                asChild
                className="h-12 rounded-full px-7 text-[14px] font-medium hover:-translate-y-0.5 transition-all"
                style={{ background: 'var(--ll-ink)', color: '#fff' }}
              >
                <Link to="/questionnaire">
                  {t('clientHero.cta', 'Get started →')}
                </Link>
              </Button>
            )}
          </div>

          <p
            className="text-[12px] ll-fade-up"
            style={{ color: 'var(--ll-ink-muted)', animationDelay: '0.55s' }}
          >
            {t(
              'hero.editorialTrust',
              'Free to start · No credit card · UK-based platform',
            )}
          </p>

          {/* Mobile preview */}
          <HeroPreviewCards variant="stacked" />
        </div>

        {/* Desktop floating preview */}
        <HeroPreviewCards variant="floating" />
      </div>
    </section>
  );
}
