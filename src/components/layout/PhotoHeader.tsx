import type { ReactNode } from 'react';
import { SmartBackButton } from '@/components/navigation/SmartBackButton';

interface PhotoHeaderProps {
  image: string;
  title: ReactNode;
  subtitle?: ReactNode;
  /** Show a back button in the top-left corner. */
  back?: { fallback?: string; label: string };
  /** Optional content placed under the title (for example a range picker). */
  children?: ReactNode;
}

/** Photo banner used at the top of a screen so pages open with a calm image instead of a plain title. */
export function PhotoHeader({ image, title, subtitle, back, children }: PhotoHeaderProps) {
  return (
    <div className="relative isolate overflow-hidden rounded-3xl">
      <img src={image} alt="" width={1200} height={600} className="absolute inset-0 -z-10 h-full w-full object-cover" />
      <span className="absolute inset-0 -z-10 bg-gradient-to-t from-foreground/80 via-foreground/35 to-foreground/5" aria-hidden="true" />
      <div className={`flex min-h-[11rem] flex-col justify-end gap-1 px-5 pb-5 sm:min-h-[13rem] ${back ? 'pt-[4.5rem]' : 'pt-14'}`}>
        {back && (
          <div className="absolute left-3 top-3 rounded-full bg-card/90">
            <SmartBackButton fallback={back.fallback} label="" size="icon" ariaLabel={back.label} />
          </div>
        )}
        <h1 className="font-display text-3xl leading-tight tracking-tight text-background sm:text-4xl">{title}</h1>
        {subtitle && <p className="text-[14px] leading-6 text-background/90">{subtitle}</p>}
        {children && <div className="mt-3">{children}</div>}
      </div>
    </div>
  );
}
