import type { ReactNode } from 'react';
import { ArrowLeft } from 'lucide-react';
import { SmartBackButton } from '@/components/navigation/SmartBackButton';
import { useShellBackBar } from '@/components/layout/shellContext';
import { useBackOverride } from '@/lib/backOverride';

interface PhotoHeaderProps {
  image: string;
  title: ReactNode;
  subtitle?: ReactNode;
  /** Show a back button in the top-left corner. */
  back?: { fallback?: string; label: string; onClick?: () => void };
  /** Small line above the title, for example "3 min · Worry and thinking". */
  kicker?: ReactNode;
  /** Content pinned to the top-right corner of the photo (for example a save button). */
  corner?: ReactNode;
  /** Optional content placed under the title (for example a range picker). */
  children?: ReactNode;
}

/** Photo banner used at the top of a screen so pages open with a calm image instead of a plain title. */
export function PhotoHeader({ image, title, subtitle, back, kicker, corner, children }: PhotoHeaderProps) {
  const inShell = useShellBackBar();
  // A back that steps out of a sub-screen is also what the top bar's Back does.
  useBackOverride(back?.onClick);
  return (
    <div className="on-photo relative isolate overflow-hidden rounded-3xl">
      <img src={image} alt="" width={1200} height={600} className="absolute inset-0 -z-10 h-full w-full object-cover" />
      <span className="absolute inset-0 -z-10 bg-gradient-to-t from-foreground/80 via-foreground/35 to-foreground/5" aria-hidden="true" />
      <div className={`flex min-h-[11rem] flex-col justify-end gap-1 px-5 pb-5 sm:min-h-[13rem] ${back ? (inShell ? 'pt-[4.5rem] md:pt-14' : 'pt-[4.5rem]') : 'pt-14'}`}>
        {back && (
          <div className={`absolute left-3 top-3 rounded-full bg-card/90 ${inShell ? 'md:hidden' : ''}`}>
            {back.onClick ? (
              <button type="button" onClick={back.onClick} aria-label={back.label} className="inline-flex h-10 w-10 items-center justify-center rounded-full text-foreground">
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              </button>
            ) : (
              <SmartBackButton fallback={back.fallback} label="" size="icon" ariaLabel={back.label} />
            )}
          </div>
        )}
        {corner && <div className="absolute right-3 top-3">{corner}</div>}
        {kicker && <p className="text-[13px] text-background/85">{kicker}</p>}
        <h1 className="font-display text-3xl leading-tight tracking-tight text-background sm:text-4xl">{title}</h1>
        {subtitle && <p className="text-[14px] leading-6 text-background/90">{subtitle}</p>}
        {children && <div className="mt-3">{children}</div>}
      </div>
    </div>
  );
}
