import { forwardRef } from "react";
import { TheralinkLogo } from "@/components/TheralinkLogo";

/**
 * Single unified Theralink loader. Mirrors the inline HTML splash in
 * index.html exactly: cream background, logo, one pulsing sage dot.
 */
export const SplashScreen = forwardRef<HTMLDivElement>(function SplashScreen(_props, ref) {
  return (
    <div
      ref={ref}
      className="min-h-screen flex flex-col items-center justify-center gap-5"
      style={{ backgroundColor: "#f7f4ef" }}
    >
      <TheralinkLogo size="xl" />
      <span
        className="h-1.5 w-1.5 rounded-full animate-pulse-gentle"
        style={{ backgroundColor: "#4a7c6a" }}
      />
    </div>
  );
});
