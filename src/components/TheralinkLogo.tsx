import { forwardRef } from "react";
import theralinkLogo from "@/assets/theralink-logo.webp";

interface TheralinkLogoProps {
  size?: "sm" | "md" | "lg" | "xl" | "2xl";
  className?: string;
}

export const TheralinkLogo = forwardRef<HTMLImageElement, TheralinkLogoProps>(
  ({ size = "md", className = "" }, ref) => {
    const sizeClasses = {
      sm: "h-8 w-auto",
      md: "h-10 w-auto",
      lg: "h-12 w-auto",
      xl: "h-14 w-auto",
      "2xl": "h-18 w-auto"
    };

    return (
      <img
        ref={ref}
        src={theralinkLogo}
        alt="Theralink"
        className={`${sizeClasses[size]} object-contain ${className}`}
      />
    );
  }
);

TheralinkLogo.displayName = "TheralinkLogo";
