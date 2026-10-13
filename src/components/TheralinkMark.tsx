import { forwardRef, type CSSProperties } from "react";
import theralinkLogo from "@/assets/theralink-logo.webp";

interface TheralinkMarkProps {
  className?: string;
  style?: CSSProperties;
  strokeWidth?: number;
  "aria-hidden"?: boolean;
}

/**
 * Drop-in replacement for small decorative icons (same className sizing as an
 * icon, e.g. "h-4 w-4"). Renders the Theralink logo, fitted inside its box.
 */
export const TheralinkMark = forwardRef<HTMLImageElement, TheralinkMarkProps>(
  ({ className = "h-4 w-4", style }, ref) => {
    const hasSize = /\b(h|w|size)-/.test(className);
    return (
      <img
        ref={ref}
        src={theralinkLogo}
        alt=""
        aria-hidden
        decoding="async"
        draggable={false}
        className={`inline-block shrink-0 object-contain select-none ${hasSize ? "" : "h-4 w-4"} ${className}`}
        style={{ ...(style?.marginTop !== undefined ? { marginTop: style.marginTop } : {}), ...(style?.flexShrink !== undefined ? { flexShrink: style.flexShrink } : {}) }}
      />
    );
  }
);

TheralinkMark.displayName = "TheralinkMark";
