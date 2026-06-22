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
      registerSW({ immediate: true });
    } catch {
      // vite-plugin-pwa virtual module isn't available in some build contexts.
    }
  });
})();
