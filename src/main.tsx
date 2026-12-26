import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";
import { captureAttribution } from "./lib/signupAttribution";
import { keepBakedGuideUntilAppIsReady } from "./lib/bakedGuide";
import { firstLanguageReady } from "./i18n";
import { logClientError } from "./lib/logClientError";

// Catches crashes outside the React tree (ErrorBoundary only sees errors
// thrown during render) — an unhandled promise rejection or a plain
// window.onerror is otherwise invisible: no boundary catches it, nothing
// is logged anywhere. Capped per page load so a tight error loop can't
// flood client_errors.
(() => {
  let reported = 0;
  const MAX_PER_LOAD = 10;
  const report = (error: unknown) => {
    const msg = error instanceof Error ? error.message : String(error ?? "");
    // Benign browser notice during layout animations — not a crash.
    if (msg.includes("ResizeObserver loop")) return;
    if (reported >= MAX_PER_LOAD) return;
    reported += 1;
    logClientError("unhandled", error);
  };
  window.addEventListener("error", (event) => report(event.error ?? event.message));
  window.addEventListener("unhandledrejection", (event) => report(event.reason));
})();

// First-touch attribution: capture UTM + referrer on initial load,
// before any auth flow. Stored in localStorage and recorded on sign-up.
captureAttribution();

// "Remember me" enforcement. Supabase client always uses localStorage for
// session persistence, so we simulate session-only storage by clearing the
// persisted session on a fresh tab when the user opted out of "Remember me".
// - `theralink_session_only` lives in localStorage (set at sign-in).
// - `theralink_tab_alive` lives in sessionStorage (cleared when browser closes).
// If session_only is set and this is a brand-new tab (no tab_alive marker),
// wipe any `sb-*` auth tokens so the user is signed out.
(() => {
  try {
    const sessionOnly = localStorage.getItem("theralink_session_only") === "true";
    const tabAlive = sessionStorage.getItem("theralink_tab_alive") === "1";
    if (sessionOnly && !tabAlive) {
      Object.keys(localStorage)
        .filter((k) => k.startsWith("sb-") && k.endsWith("-auth-token"))
        .forEach((k) => localStorage.removeItem(k));
      localStorage.removeItem("theralink_session_only");
    }
    sessionStorage.setItem("theralink_tab_alive", "1");
  } catch {
    // storage unavailable — nothing to do
  }
})();

keepBakedGuideUntilAppIsReady();

createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

// Remove the inline branded loader once React has mounted, with a short
// minimum display (so the wordmark settles cleanly instead of blinking)
// and a hard 3s cap so a stuck bundle never traps the user on the loader.
// The in-app SplashScreen renders the same wordmark, so the handoff is
// seamless with no visible flash.
(() => {
  const el = document.getElementById("theralink-loader");
  
  if (!el) return;
  const shownAt = (window as any).__tlLoaderShownAt ?? Date.now();
  const MIN_MS = 500;
  // Keep the boot loader up until a real screen has painted (not an
  // in-app splash or an empty placeholder), so the wordmark never vanishes
  // into a blank frame and then pops back in.
  const MAX_MS = 10000;

  let removed = false;
  const remove = () => {
    if (removed) return;
    removed = true;
    el.classList.add("tl-loader--out");
    setTimeout(() => el.remove(), 450);
  };

  const hasRealContent = (root: HTMLElement) =>
    root.childElementCount > 0 &&
    !root.querySelector('[data-tl-splash]') &&
    (root.innerText || "").trim().length > 0;

  // Nobody should watch English turn into their own language, so the mark also
  // waits for their words. English is always there if they are slow to come.
  const LANGUAGE_MAX_MS = 4000;
  let wordsReady = false;
  const wordsAreReady = () => { wordsReady = true; };
  firstLanguageReady.then(wordsAreReady, wordsAreReady);
  setTimeout(wordsAreReady, LANGUAGE_MAX_MS);

  const check = () => {
    if (removed) return;
    const root = document.getElementById("root");
    if (wordsReady && root && hasRealContent(root)) {
      const wait = Math.max(0, MIN_MS - (Date.now() - shownAt));
      setTimeout(remove, wait);
    } else {
      setTimeout(check, 50);
    }
  };
  check();
  setTimeout(remove, MAX_MS);
})();


// Defer non-critical setup until the browser is idle so it never blocks
// the first contentful paint on the landing page.
const idle = (cb: () => void) => {
  const w = window as any;
  if (typeof w.requestIdleCallback === "function") {
    w.requestIdleCallback(cb, { timeout: 4000 });
  } else {
    setTimeout(cb, 2000);
  }
};

// Optional APM sink -- a true no-op unless VITE_SENTRY_DSN is set (see
// src/lib/sentry.ts). Deferred until the browser is idle.
idle(() => {
  import("./lib/sentry").then(({ initSentry }) => initSentry()).catch(() => {});
});

// --- Service worker registration, guarded for the Lovable preview iframe ---
// In iframed/preview contexts the SW caches the shell and serves stale HTML,
// so we never register there and proactively clean up anything already
// registered from a previous visit.
(() => {
  const isInIframe = (() => {
    try { return window.self !== window.top; } catch { return true; }
  })();
  const host = window.location.hostname;
  const isPreviewHost =
    host.includes("lovableproject.com") ||
    host.includes("id-preview--") ||
    host === "localhost" ||
    host.startsWith("127.");

  // New releases reach open tabs everywhere (published site, previews,
  // browsers without a service worker); development uses hot reload instead.
  if (!import.meta.env.DEV) {
    Promise.all([import("./lib/versionCheck"), import("./lib/safeUpdateReload")]).then(([{ startVersionCheck }, { restoreAfterUpdate, scheduleSafeUpdateReload }]) => {
      if (isInIframe || isPreviewHost) restoreAfterUpdate();
      startVersionCheck(__BUILD_ID__, scheduleSafeUpdateReload);
    }).catch(() => {});
  }

  if (isInIframe || isPreviewHost) {
    navigator.serviceWorker?.getRegistrations().then((rs) => rs.forEach((r) => r.unregister())).catch(() => {});
    if (typeof caches !== "undefined") {
      caches.keys().then((keys) => keys.forEach((k) => caches.delete(k))).catch(() => {});
    }
    return;
  }

  // i18n copy for the two toasts below, with an English fallback for the
  // (unlikely) case either callback fires before ./i18n has finished its
  // own lazy import kicked off above.
  const pwaCopy = async () => {
    try {
      const { default: i18n } = await import("./i18n");
      return {
        updateAvailable: i18n.t("pwa.updateAvailable", "A new version of Theralink is ready."),
        refresh: i18n.t("pwa.refresh", "Refresh"),
        offlineReady: i18n.t("pwa.offlineReady", "Theralink is ready to work offline."),
      };
    } catch {
      return {
        updateAvailable: "A new version of Theralink is ready.",
        refresh: "Refresh",
        offlineReady: "Theralink is ready to work offline.",
      };
    }
  };

  // A new published version takes over this tab: apply it at a safe moment
  // and return the person to the same screen and scroll position.
  import("./lib/safeUpdateReload").then(({ restoreAfterUpdate, scheduleSafeUpdateReload }) => {
    restoreAfterUpdate();
    const hadController = !!navigator.serviceWorker?.controller;
    navigator.serviceWorker?.addEventListener("controllerchange", () => {
      if (hadController) scheduleSafeUpdateReload();
    });
  }).catch(() => {});

  idle(async () => {
    try {
      const { registerSW } = await import("virtual:pwa-register");
      const updateSW = registerSW({
        immediate: true,
        onNeedRefresh() {
          Promise.all([import("@/hooks/use-toast"), import("@/components/ui/toast"), pwaCopy()]).then(
            ([{ toast }, { ToastAction }, copy]) => {
              toast({
                title: copy.updateAvailable,
                duration: Infinity,
                action: (
                  <ToastAction altText={copy.refresh} onClick={() => updateSW(true)}>
                    {copy.refresh}
                  </ToastAction>
                ),
              });
            },
          ).catch(() => {});
        },
        // Offline caching finishes silently. The old "ready to work offline"
        // toast fired again after every new deployment and kept interrupting.
        onOfflineReady() {},
      });

      // Check for a new deployment. This only asks the browser to re-fetch
      // the service worker — it never forces a reload on its own, so a long
      // session is not interrupted when nothing changed; it just surfaces
      // the onNeedRefresh toast sooner once something has. Checked every 5
      // minutes (was 30 — a deploy could sit unnoticed in an open tab for
      // up to half an hour) and again whenever the tab regains focus, which
      // covers the common case of switching back to an already-open tab
      // after a deploy went out while it was in the background.
      const checkForUpdate = () => {
        if (document.visibilityState !== "visible") return;
        if (typeof navigator.onLine === "boolean" && !navigator.onLine) return;
        navigator.serviceWorker?.getRegistration().then((reg) => reg?.update()).catch(() => {});
      };
      setInterval(checkForUpdate, 5 * 60 * 1000);
      document.addEventListener("visibilitychange", checkForUpdate);
      // Phones restore frozen pages (lock screen, app switch, back button)
      // without a visibility change, and desktops regain focus or network.
      window.addEventListener("pageshow", checkForUpdate);
      window.addEventListener("focus", checkForUpdate);
      window.addEventListener("online", checkForUpdate);

    } catch {
      // vite-plugin-pwa virtual module isn't available in some build contexts.
    }
  });

})();

// An ID or photo picked during an abandoned therapist sign-up is deleted after a day.
void import('./lib/guestTherapistFiles').then((m) => m.purgeExpiredGuestTherapistFiles()).catch(() => undefined);
