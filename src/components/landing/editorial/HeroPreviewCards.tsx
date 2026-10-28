// Editorial hero preview cards — real in-app screenshots, framed for the landing page
import { useTranslation } from 'react-i18next';
import clientPreview from '@/assets/landing-client-preview.webp';
import therapistPreview from '@/assets/landing-therapist-preview.webp';

interface Props {
  variant?: 'floating' | 'stacked';
  audience?: 'therapist' | 'client';
}

export function HeroPreviewCards({ variant = 'floating', audience = 'therapist' }: Props) {
  const { t } = useTranslation('landing');
  const wrapperClass =
    variant === 'floating'
      ? 'hidden lg:block lg:shrink-0 lg:w-[300px] xl:w-[380px] ll-fade-in'
      : 'lg:hidden mx-auto max-w-[360px] w-full';

  const isClient = audience === 'client';
  const src = isClient ? clientPreview : therapistPreview;
  const width = isClient ? 460 : 820;
  const height = isClient ? 1069 : 1047;
  const ariaLabel = t(`heroPreviewCards.${audience}.ariaLabel`);

  return (
    <div className={wrapperClass} style={variant === 'floating' ? { animationDelay: '0.6s' } : {}}>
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
