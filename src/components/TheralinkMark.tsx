import theralinkLogo from "@/assets/theralink-logo.webp";
import type { LucideIcon } from "lucide-react";

/**
 * Drop-in replacement for small decorative icons (same className sizing as an
 * icon, e.g. "h-4 w-4"). Renders the Theralink logo, fitted inside its box.
 * Typed as a LucideIcon so it can be passed anywhere an icon is expected.
 */
function TheralinkMarkImpl({ className = "h-4 w-4" }: { className?: string }) {
  // Never render the mark smaller than 20px: below that it reads as a smudge.
  className = className.replace(/(^|\s)(h|w)-(2|2\.5|3|3\.5|4)(?=\s|$)/g, '$1$2-5');
  const hasSize = /(^|\s)(h|w|size)-/.test(className);
  return (
    <img
      src={theralinkLogo}
      alt=""
      aria-hidden
      decoding="async"
      draggable={false}
      className={`inline-block shrink-0 object-contain select-none ${hasSize ? "" : "h-5 w-5"} ${className}`}
    />
  );
}

export const TheralinkMark = TheralinkMarkImpl as unknown as LucideIcon;
