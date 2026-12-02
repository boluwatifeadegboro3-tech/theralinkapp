import type React from 'react';
import theralinkLogo from '@/assets/theralink-logo.webp';
import { cn } from '@/lib/utils';

/**
 * Inline branded loading mark. The only allowed loading indicator besides the
 * full-page SplashScreen — Theralink never shows a generic spinning circle.
 * Accepts the same sizing classes a lucide icon would (h-4 w-4 etc.).
 */
export function BrandLoader({
  className,
  size,
  style,
}: {
  className?: string;
  style?: React.CSSProperties;
  size?: 'sm' | 'md' | 'lg';
}) {
  const sizeClass = size === 'lg' ? 'h-10 w-10' : size === 'md' ? 'h-6 w-6' : size === 'sm' ? 'h-4 w-4' : '';
  const cleaned = (className ?? '').replace(/\banimate-spin\b/g, '');
  const hasSize = /\b(h|w|size)-\S+/.test(cleaned);
  return (
    <span
      aria-hidden="true"
      role="presentation"
      data-brand-loader="true"
      style={{
        WebkitMask: `url(${theralinkLogo}) center / contain no-repeat`,
        mask: `url(${theralinkLogo}) center / contain no-repeat`,
        ...style,
      }}
      className={cn('inline-block shrink-0 bg-current tl-heartbeat', !hasSize && !sizeClass && 'h-10 w-10', sizeClass, cleaned)}
    />
  );
}

export default BrandLoader;
