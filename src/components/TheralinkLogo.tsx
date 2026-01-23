import theralinkLogo from "@/assets/theralink-logo.png";

interface TheralinkLogoProps {
  size?: "sm" | "md" | "lg" | "xl" | "2xl";
  className?: string;
}

export function TheralinkLogo({ size = "md", className = "" }: TheralinkLogoProps) {
  const sizeClasses = {
    sm: "h-8 w-auto",      // 32px
    md: "h-10 w-auto",     // 40px
    lg: "h-14 w-auto",     // 56px
    xl: "h-16 w-auto",     // 64px
    "2xl": "h-20 w-auto"   // 80px
  };

  return (
    <img
      src={theralinkLogo}
      alt="Theralink"
      className={`${sizeClasses[size]} object-contain ${className}`}
      style={{ imageRendering: 'crisp-edges' }}
    />
  );
}
