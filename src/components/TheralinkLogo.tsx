import theralinkLogo from "@/assets/theralink-logo.webp";

interface TheralinkLogoProps {
  size?: "sm" | "md" | "lg" | "xl" | "2xl";
  className?: string;
}

export function TheralinkLogo({ size = "md", className = "" }: TheralinkLogoProps) {
  const sizeClasses = {
    sm: "h-10 w-auto",
    md: "h-14 w-auto",
    lg: "h-18 w-auto",
    xl: "h-24 w-auto",
    "2xl": "h-32 w-auto"
  };

  return (
    <img
      src={theralinkLogo}
      alt="Theralink"
      className={`${sizeClasses[size]} object-contain ${className}`}
    />
  );
}
