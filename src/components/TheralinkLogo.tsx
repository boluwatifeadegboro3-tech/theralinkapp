import theralinkLogo from "@/assets/theralink-logo.png";

interface TheralinkLogoProps {
  size?: "sm" | "md" | "lg" | "xl" | "2xl";
  className?: string;
}

export function TheralinkLogo({ size = "md", className = "" }: TheralinkLogoProps) {
  const sizeClasses = {
    sm: "h-8 w-auto",
    md: "h-12 w-auto",
    lg: "h-14 w-auto",
    xl: "h-18 w-auto",
    "2xl": "h-24 w-auto"
  };

  return (
    <img
      src={theralinkLogo}
      alt="Theralink"
      className={`${sizeClasses[size]} object-contain mix-blend-multiply dark:mix-blend-screen ${className}`}
    />
  );
}
