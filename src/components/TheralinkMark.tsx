import theralinkLogo from "@/assets/theralink-logo.webp";
import type { LucideIcon } from "lucide-react";

/**
 * Drop-in replacement for small icons (same className sizing as an icon,
 * e.g. "h-4 w-4"). Renders the Theralink logo as a mask filled with the
 * current text colour, so it matches neighbouring icons in size, weight and
 * colour (including active/hover states). Typed as a LucideIcon so it can be
 * passed anywhere an icon is expected.
 */
function TheralinkMarkImpl({ className = "h-4 w-4" }: { className?: string }) {
  const hasSize = /(^|\s)(h|w|size)-/.test(className);
  const mask = `url(${theralinkLogo}) center / contain no-repeat`;
  return (
    <span
      aria-hidden
      className={`inline-block shrink-0 bg-current select-none ${hasSize ? "" : "h-5 w-5"} ${className}`}
      style={{ WebkitMask: mask, mask, transform: "scale(1.2)" }}
    />
  );
}

export const TheralinkMark = TheralinkMarkImpl as unknown as LucideIcon;
