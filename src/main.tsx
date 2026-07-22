import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";
import { captureAttribution } from "./lib/signupAttribution";

// First-touch attribution: capture UTM + referrer on initial load,
// before any auth flow. Stored in localStorage and recorded on sign-up.
captureAttribution();

createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

// Remove the inline branded loader once React has mounted, with a minimum
// display of 1500ms (so the wordmark + underline + dot sequence plays
// through cleanly) and a hard 3s cap so a stuck bundle never traps the
// user on the loader forever. The app fades in underneath simultaneously.
(() => {
  const el = document.getElementById("theralink-loader");
  const root = document.getElementById("root");
  if (!el) return;
  const shownAt = (window as any).__tlLoaderShownAt ?? Date.now();
  const MIN_MS = 1500;
  const MAX_MS = 3000;
  let removed = false;
  const remove = () => {
    if (removed) return;
    removed = true;
    el.classList.add("tl-loader--out");
    root?.classList.add("app-enter");
    setTimeout(() => el.remove(), 450);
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
      const updateSW = registerSW({
        immediate: true,
        onNeedRefresh() {
          // autoUpdate handles activation; force reload once the new SW takes control.
        },
      });
      // Poll for a new deployment every 15 minutes, but only when the tab is
      // visible and online — avoids waking the network / draining battery in
      // background tabs and installed PWAs left open overnight.
      setInterval(() => {
        if (document.visibilityState !== "visible") return;
        if (typeof navigator.onLine === "boolean" && !navigator.onLine) return;
        updateSW?.(true).catch(() => {});
      }, 15 * 60 * 1000);


      // When a new SW takes control, reload — unless the user is mid-task.
      const { isAppBusy } = await import("./lib/appBusy");
      let reloading = false;
      navigator.serviceWorker?.addEventListener("controllerchange", () => {
        if (reloading) return;
        const tryReload = () => {
          if (isAppBusy()) {
            setTimeout(tryReload, 10_000);
            return;
          }
          reloading = true;
          window.location.reload();
        };
        tryReload();
      });
    } catch {
      // vite-plugin-pwa virtual module isn't available in some build contexts.
    }
  });
})();
