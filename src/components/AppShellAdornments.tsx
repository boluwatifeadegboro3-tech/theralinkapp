import { lazy, useEffect, useState } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { OfflineIndicator } from "@/components/OfflineIndicator";
import { TheraMomentProvider } from "@/components/feedback/TheraMoment";
import { useAuth } from "@/lib/auth";
import { useLocation } from "react-router-dom";

const EmergencyRegulationButton = lazy(() =>
  import("@/components/emergency").then((m) => ({ default: m.EmergencyRegulationButton }))
);

// Routes where the floating "I'm Spiraling" button is suppressed
// (auth flows, landing page, marketing pages where it would feel out of place).
const SUPPRESS_SPIRAL_ROUTES = new Set<string>([
  "/",
  "/auth",
  "/role-select",
  "/onboarding",
  "/therapist-intake",
  "/questionnaire",
  "/become-therapist",
  "/therapist-signup",
  "/contact",
  "/privacy-policy",
  "/terms",
  "/dpa",
  "/safeguarding",
  "/therapist-agreement",
  "/acceptable-use",
  "/email-unsubscribe",
  "/unsubscribe",
  "/founder",
]);

function GlobalEmergencyButton() {
  const { user, loading } = useAuth();
  const location = useLocation();
  if (loading || !user) return null;
  if (SUPPRESS_SPIRAL_ROUTES.has(location.pathname)) return null;
  if (location.pathname.startsWith("/emergency-calm") || location.pathname.startsWith("/get-help")) return null;
  return <EmergencyRegulationButton variant="floating" />;
}

/**
 * Heavy adornments — toasters, offline indicator, TheraMoment, and the global
 * "I'm Spiraling" button. Mounted on idle so they never block LCP.
 */
export default function AppShellAdornments() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const w = window as any;
    const fire = () => setReady(true);
    if (typeof w.requestIdleCallback === "function") {
      const h = w.requestIdleCallback(fire, { timeout: 2000 });
      return () => w.cancelIdleCallback?.(h);
    }
    const t = setTimeout(fire, 1000);
    return () => clearTimeout(t);
  }, []);

  if (!ready) return null;

  return (
    <TheraMomentProvider>
      <Toaster />
      <Sonner />
      <OfflineIndicator />
      <GlobalEmergencyButton />
    </TheraMomentProvider>
  );
}
