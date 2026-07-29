import { useEffect, useState } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { OfflineIndicator } from "@/components/OfflineIndicator";
import { TheraMomentProvider } from "@/components/feedback/TheraMoment";

/**
 * Heavy adornments — toasters, offline indicator, TheraMoment.
 * Mounted on idle so they never block LCP.
 * (Floating "I'm Spiraling" button removed — inline entry on dashboard remains.)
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
      <Sonner position="top-center" richColors closeButton />
      <OfflineIndicator />
    </TheraMomentProvider>
  );
}
