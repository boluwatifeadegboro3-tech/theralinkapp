import { ReactNode, Suspense } from "react";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/lib/auth";
import { SubscriptionProvider } from "@/lib/subscription-context";
import { lazyWithRetry } from "@/lib/lazyWithRetry";
import { GlobalCrisisAffordance } from "@/components/shared/GlobalCrisisAffordance";

const AppShellAdornments = lazyWithRetry(() => import("./AppShellAdornments"));

/**
 * App shell. Lightweight providers (Auth, Subscription, Tooltip) are always
 * mounted so any route. including the landing page and NotFound. can safely
 * call `useAuth()`. The heavy adornments (toasters, offline indicator,
 * TheraMoment) are lazy-loaded and idle-mounted to keep LCP fast.
 */
export default function AppShell({ children }: { children: ReactNode }) {
  return (
    <AuthProvider>
      <SubscriptionProvider>
        <TooltipProvider>
          {children}
          <GlobalCrisisAffordance />
          <Suspense fallback={null}>
            <AppShellAdornments />
          </Suspense>
        </TooltipProvider>
      </SubscriptionProvider>
    </AuthProvider>
  );
}
