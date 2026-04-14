import { forwardRef } from "react";
import { TheralinkLogo } from "@/components/TheralinkLogo";

export const SplashScreen = forwardRef<HTMLDivElement>(function SplashScreen(_props, ref) {
  return (
    <div ref={ref} className="min-h-screen flex flex-col items-center justify-center bg-background gap-6">
      <div className="animate-scale-in">
        <TheralinkLogo size="xl" />
      </div>
      <div className="flex gap-1.5">
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            className="h-2 w-2 rounded-full bg-primary/40 animate-pulse-gentle"
            style={{ animationDelay: `${i * 200}ms` }}
          />
        ))}
      </div>
    </div>
  );
});
