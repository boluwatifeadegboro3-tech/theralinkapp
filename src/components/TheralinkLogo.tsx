interface TheralinkLogoProps {
  size?: "sm" | "md" | "lg" | "xl" | "2xl";
  className?: string;
}

export function TheralinkLogo({ size = "md", className = "" }: TheralinkLogoProps) {
  const sizeClasses = {
    sm: "h-8 w-8",
    md: "h-12 w-12",
    lg: "h-14 w-14",
    xl: "h-18 w-18",
    "2xl": "h-24 w-24"
  };

  return (
    <svg
      viewBox="0 0 120 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`${sizeClasses[size]} ${className}`}
      aria-label="Theralink logo"
      role="img"
    >
      {/* Back heart - lighter teal, offset right */}
      <path
        d="M65 85L40 58C34 51 34 40 40 33C46 26 56 26 62 33L65 36L68 33C74 26 84 26 90 33C96 40 96 51 90 58L65 85Z"
        fill="hsl(150, 25%, 55%)"
        stroke="hsl(150, 25%, 55%)"
        strokeWidth="4"
        strokeLinejoin="round"
      />
      {/* Front heart - darker teal, offset left */}
      <path
        d="M50 90L25 63C19 56 19 45 25 38C31 31 41 31 47 38L50 41L53 38C59 31 69 31 75 38C81 45 81 56 75 63L50 90Z"
        fill="hsl(150, 25%, 35%)"
        stroke="hsl(150, 25%, 35%)"
        strokeWidth="4"
        strokeLinejoin="round"
      />
    </svg>
  );
}
