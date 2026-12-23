import { ReactNode, Suspense, useEffect } from "react";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/lib/auth";
import { SubscriptionProvider } from "@/lib/subscription-context";
import { lazyWithRetry } from "@/lib/lazyWithRetry";
import { applyTextSize, getStoredTextSize } from "@/hooks/useTextSize";
import { useLanguageSync } from "@/hooks/useLanguageSync";
import { installPointerEventsGuard } from "@/lib/pointerEventsGuard";
import { installKeyboardAwareness } from "@/lib/keyboardAwareness";

const AppShellAdornments = lazyWithRetry(() => import("./AppShellAdornments"), { firstScreenTextOnly: true });

/**
 * Pulls the account's saved language preference (user_preferences.language)
 * into i18next as soon as auth resolves, on every page — not only while
 * Settings' language picker happens to be mounted. Without this, a device
 * whose localStorage has never been set (a new device, cleared storage, a
 * reinstalled PWA, first login elsewhere) silently stays on the browser's
 * language all session, Thera included, until someone happens to open
 * Settings. Renders nothing; it exists purely for the sync effect, and
 * needs AuthProvider above it for useAuth().
 */
function LanguageSync() {
  useLanguageSync();
  return null;
}

/**
 * App shell. Lightweight providers (Auth, Subscription, Tooltip) are always
 * mounted so any route. including the landing page and NotFound. can safely
 * call `useAuth()`. The heavy adornments (toasters, offline indicator,
 * TheraMoment) are lazy-loaded and idle-mounted to keep LCP fast.
 */
export default function AppShell({ children }: { children: ReactNode }) {
  // Apply the user's cached text-size preference on every full page load,
  // not just while Settings is mounted (Settings syncs the server-stored
  // value into the same localStorage cache this reads).
  useEffect(() => {
    applyTextSize(getStoredTextSize());
  }, []);
  // Buttons must never stay frozen by a pop-up that closed mid-navigation.
  useEffect(() => installPointerEventsGuard(), []);
  // Phone keyboard: hide the bottom bar while typing and keep the field in view.
  useEffect(() => installKeyboardAwareness(), []);

  return (
    <AuthProvider>
      <SubscriptionProvider>
        <TooltipProvider>
          <LanguageSync />
          <div className="app-page-surfaces contents">{children}</div>
          <Suspense fallback={null}>
            <AppShellAdornments />
          </Suspense>
        </TooltipProvider>
      </SubscriptionProvider>
    </AuthProvider>
  );
}
