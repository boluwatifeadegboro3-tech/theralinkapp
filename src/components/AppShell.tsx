import { ReactNode } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/lib/auth";
import { SubscriptionProvider } from "@/lib/subscription-context";
import { OfflineIndicator } from "@/components/OfflineIndicator";
import { TheraMomentProvider } from "@/components/feedback/TheraMoment";

/**
 * Heavy app shell — auth, subscription, tooltip, toast and offline UI.
 *
 * This is loaded lazily by `RootLayout` so the landing page stays free of
 * ~120 KiB of provider/runtime JS that logged-out visitors don't need.
 */
export default function AppShell({ children }: { children: ReactNode }) {
  return (
    <AuthProvider>
      <SubscriptionProvider>
        <TheraMomentProvider>
          <TooltipProvider>
            <Toaster />
            <Sonner />
            <OfflineIndicator />
            {children}
          </TooltipProvider>
        </TheraMomentProvider>
      </SubscriptionProvider>
    </AuthProvider>
  );
}
