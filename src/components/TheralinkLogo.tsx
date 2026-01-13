import theralinkLogo from "@/assets/theralink-logo.png";

interface TheralinkLogoProps {
  size?: "sm" | "md" | "lg";
  className?: string;
}

export function TheralinkLogo({ size = "md", className = "" }: TheralinkLogoProps) {
  const sizeClasses = {
    sm: "h-5 w-5",
    md: "h-7 w-7",
    lg: "h-8 w-8"
  };

  return (
    <img
      src={theralinkLogo}
      alt="Theralink"
      className={`${sizeClasses[size]} ${className}`}
    />
  );
}
