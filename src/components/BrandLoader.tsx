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
    <img
      src={theralinkLogo}
      alt=""
      aria-hidden="true"
      role="presentation"
      style={style}
      data-brand-loader="true"
      className={cn('inline-block object-contain animate-pulse', !hasSize && !sizeClass && 'h-4 w-4', sizeClass, cleaned)}
    />
  );
}

export default BrandLoader;
