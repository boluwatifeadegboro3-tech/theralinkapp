import { forwardRef } from "react";
import theralinkLogo from "@/assets/theralink-logo.webp";
import { useSay } from '@/i18n/plain';

interface TheralinkLogoProps {
  size?: "xs" | "sm" | "md" | "lg" | "xl" | "2xl";
  className?: string;
}

// Intrinsic logo aspect: ~1:1 (square). Providing explicit width/height
// reserves layout space and eliminates CLS.
const sizeDimensions: Record<string, { h: number; w: number; cls: string }> = {
  xs: { h: 20, w: 20, cls: "h-5 w-auto" },
  sm: { h: 36, w: 36, cls: "h-9 w-auto" },
  md: { h: 40, w: 40, cls: "h-10 w-auto" },
  lg: { h: 48, w: 48, cls: "h-12 w-auto" },
  xl: { h: 56, w: 56, cls: "h-14 w-auto" },
  "2xl": { h: 72, w: 72, cls: "h-[72px] w-auto" },
};

export const TheralinkLogo = forwardRef<HTMLImageElement, TheralinkLogoProps>(
  ({ size = "md", className = "" }, ref) => {
  const say = useSay();
    const dim = sizeDimensions[size];
    return (
      <img
        ref={ref}
        src={theralinkLogo}
        alt={say('Theralink logo')}
        width={dim.w}
        height={dim.h}
        decoding="async"
        loading="eager"
        className={`${dim.cls} object-contain ${className}`}
      />
    );
  }
);

TheralinkLogo.displayName = "TheralinkLogo";
