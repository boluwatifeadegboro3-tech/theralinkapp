import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { OfflineIndicator } from "@/components/OfflineIndicator";
import { TheraMomentProvider } from "@/components/feedback/TheraMoment";
import { useIdleLogout } from "@/hooks/useIdleLogout";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

function IdleLogoutWarning() {
  const { t } = useTranslation("common");
  const { warningOpen, secondsLeft, stayActive, signOutNow } = useIdleLogout();

  return (
    <AlertDialog open={warningOpen}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{t("idleLogout.warningTitle")}</AlertDialogTitle>
          <AlertDialogDescription>
            {t("idleLogout.warningBody", { count: secondsLeft })}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel onClick={signOutNow}>{t("idleLogout.signOutButton")}</AlertDialogCancel>
          <AlertDialogAction onClick={stayActive}>{t("idleLogout.stayButton")}</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

/**
 * Heavy adornments — toasters, offline indicator, TheraMoment, idle-logout
 * guard. Mounted on idle so they never block LCP.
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
      <IdleLogoutWarning />
    </TheraMomentProvider>
  );
}
