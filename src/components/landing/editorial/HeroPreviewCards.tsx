// Editorial hero preview cards — real in-app screenshots, framed for the landing page
import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import clientPreview from '@/assets/landing-client-preview.webp';
import therapistPreview from '@/assets/landing-therapist-preview.webp';
import { loadGsap, prefersReducedMotion } from '../gsapClient';

interface Props {
  variant?: 'floating' | 'stacked';
  audience?: 'therapist' | 'client';
}

export function HeroPreviewCards({ variant = 'floating', audience = 'therapist' }: Props) {
  const { t } = useTranslation('landing');
  const ref = useRef<HTMLDivElement>(null);

  // Only the desktop "floating" preview (inside EditorialHero) gets a GSAP
  // entrance — it's a one-time timeline, not scroll-triggered, since the hero
  // is visible immediately on load. The "stacked" mobile screen is wrapped in
  // ScrollFade by Landing.tsx, which already handles its entrance.
  useEffect(() => {
    if (variant !== 'floating') return;
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;

    el.style.visibility = 'hidden';
    let cancelled = false;

    loadGsap()
      .then(({ gsap }) => {
        if (cancelled || !ref.current) return;
        ref.current.style.visibility = '';
        gsap.fromTo(
          ref.current,
          { opacity: 0, y: 20, scale: 0.97 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.8,
            delay: 0.5,
            ease: 'cubic-bezier(0.22, 0.61, 0.36, 1)', // mirrors easeCalm in src/lib/motion.ts
            clearProps: 'transform',
          },
        );
      })
      .catch(() => {
        if (ref.current) ref.current.style.visibility = '';
      });

    return () => {
      cancelled = true;
    };
  }, [variant]);

  const wrapperClass =
    variant === 'floating'
      ? 'hidden lg:block lg:shrink-0 lg:w-[300px] xl:w-[380px]'
      : 'lg:hidden mx-auto max-w-[360px] w-full';

  const isClient = audience === 'client';
  const src = isClient ? clientPreview : therapistPreview;
  const width = isClient ? 460 : 820;
  const height = isClient ? 852 : 1047;
  const ariaLabel = t(`heroPreviewCards.${audience}.ariaLabel`);

  return (
    <div ref={ref} className={wrapperClass}>
      <div
        className="rounded-[22px] overflow-hidden"
        style={{
          background: 'hsl(var(--surface-warm))',
          border: '1px solid hsl(var(--border))',
          boxShadow: '0 12px 40px rgba(0,0,0,0.08)',
        }}
      >
        <img
          src={src}
          width={width}
          height={height}
          alt={ariaLabel}
          loading="eager"
          decoding="async"
          style={{ display: 'block', width: '100%', height: 'auto' }}
        />
      </div>
    </div>
  );
}
