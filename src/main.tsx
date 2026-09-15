import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";
import { captureAttribution } from "./lib/signupAttribution";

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

// Recover from stale deployment chunks. If a user has the app open during a
// deploy, route-level dynamic imports can fail and make taps feel like the
// dashboard is frozen. Clear app caches once and reload into the fresh bundle.
(() => {
  const RECOVERY_KEY = "theralink:chunk-recovery-attempted-at";
  const RECOVERY_COOLDOWN_MS = 30_000;
  const CHUNK_ERROR_PATTERN = /Importing a module script failed|Failed to fetch dynamically imported module|error loading dynamically imported module|ChunkLoadError|Loading chunk|preload/i;
  let scheduled = false;

  const shouldRecover = (value: unknown) => {
    const message = value instanceof Error ? value.message : String(value ?? "");
    return CHUNK_ERROR_PATTERN.test(message);
  };

  const clearRuntimeCaches = async () => {
    await Promise.allSettled([
      navigator.serviceWorker?.getRegistrations().then((registrations) => {
        return Promise.all(registrations.map((registration) => registration.unregister()));
      }),
      typeof caches !== "undefined"
        ? caches.keys().then((keys) => Promise.all(keys.map((key) => caches.delete(key))))
        : Promise.resolve(),
    ]);
  };

  const recover = () => {
    if (scheduled) return;
    scheduled = true;
    try {
      const lastAttempt = Number(sessionStorage.getItem(RECOVERY_KEY) ?? "0");
      if (Date.now() - lastAttempt < RECOVERY_COOLDOWN_MS) return;
      sessionStorage.setItem(RECOVERY_KEY, String(Date.now()));
    } catch {
      // If sessionStorage is unavailable, still try one reload for this page.
    }
    void clearRuntimeCaches().finally(() => window.location.reload());
  };

  window.addEventListener("vite:preloadError", (event) => {
    event.preventDefault();
    recover();
  });

  // Only a genuinely failed module/chunk fetch justifies an automatic reload.
  // General runtime errors and rejected promises are handled by the in-app
  // error boundary — reloading on those made the app refresh itself during
  // normal use and while idle.
  window.addEventListener(
    "error",
    (event) => {
      const target = event.target;
      const failedModuleScript = target instanceof HTMLScriptElement && target.type === "module";
      if (failedModuleScript) recover();
    },
    true,
  );

})();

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
  const MIN_MS = 900;
  const MAX_MS = 3000;

  let removed = false;
  const remove = () => {
    if (removed) return;
    removed = true;
    // The in-app splash renders the exact same wordmark underneath, so the
    // loader is removed outright. Crossfading two identical layers is what
    // made the handoff look like a flash.
    el.remove();
  };

  const scheduleRemoval = () => {
    const elapsed = Date.now() - shownAt;
    const wait = Math.max(0, MIN_MS - elapsed);
    setTimeout(remove, wait);
  };
  if (document.readyState === "complete") scheduleRemoval();
  else window.addEventListener("load", scheduleRemoval, { once: true });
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

// Initialize i18n off the critical path.
idle(() => {
  import("./i18n").catch(() => {});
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

  if (isInIframe || isPreviewHost) {
    navigator.serviceWorker?.getRegistrations().then((rs) => rs.forEach((r) => r.unregister())).catch(() => {});
    if (typeof caches !== "undefined") {
      caches.keys().then((keys) => keys.forEach((k) => caches.delete(k))).catch(() => {});
    }
    return;
  }

  idle(async () => {
    try {
      const { registerSW } = await import("virtual:pwa-register");
      registerSW({
        immediate: true,
        onNeedRefresh() {
          // autoUpdate handles activation; the controllerchange handler below
          // decides when it is safe to swap the user onto the new bundle.
        },
      });

      // Check for a new deployment every 30 minutes. This only asks the
      // browser to re-fetch the service worker — it never forces a reload on
      // its own, so a long session is not interrupted when nothing changed.
      setInterval(() => {
        if (document.visibilityState !== "visible") return;
        if (typeof navigator.onLine === "boolean" && !navigator.onLine) return;
        navigator.serviceWorker?.getRegistration().then((reg) => reg?.update()).catch(() => {});
      }, 30 * 60 * 1000);

      // A new service worker took control, which means a genuinely new build
      // is live. Never reload underneath the user: offer it instead. Each new
      // version bumps a generation counter; dismissing the prompt records the
      // current generation so the same version never nags again, while the
      // next version can offer once more.
      let offered = false;
      navigator.serviceWorker?.addEventListener("controllerchange", async () => {
        if (offered) return;
        offered = true;
        let gen = 1;
        try {
          gen = Number(localStorage.getItem("theralink:sw-gen") ?? "0") + 1;
          localStorage.setItem("theralink:sw-gen", String(gen));
          if (localStorage.getItem("theralink:sw-update-dismissed") === String(gen)) return;
        } catch {
          /* storage unavailable; still offer */
        }
        try {
          const { toast } = await import("sonner");
          const markDismissed = () => {
            try { localStorage.setItem("theralink:sw-update-dismissed", String(gen)); } catch { /* ignore */ }
          };
          toast("A new version of Theralink is ready", {
            description: "Refresh when you're ready — nothing will be lost.",
            duration: Infinity,
            onDismiss: markDismissed,
            onAutoClose: markDismissed,
            action: {
              label: "Refresh",
              onClick: () => {
                markDismissed();
                window.location.reload();
              },
            },
          });
        } catch {
          /* toast unavailable; the new build applies on the next load */
        }
      });

    } catch {
      // vite-plugin-pwa virtual module isn't available in some build contexts.
    }
  });

})();
