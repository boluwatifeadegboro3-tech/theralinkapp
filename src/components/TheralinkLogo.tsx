import theralinkLogo from "@/assets/theralink-logo.png";

interface TheralinkLogoProps {
  size?: "sm" | "md" | "lg" | "xl";
  className?: string;
}

export function TheralinkLogo({ size = "md", className = "" }: TheralinkLogoProps) {
  const sizeClasses = {
    sm: "h-6 w-auto",
    md: "h-8 w-auto",
    lg: "h-10 w-auto",
    xl: "h-12 w-auto"
  };

  return (
    <img
      src={theralinkLogo}
      alt="Theralink"
      className={`${sizeClasses[size]} object-contain ${className}`}
    />
  );
}
