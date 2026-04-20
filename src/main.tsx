import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";
import "./i18n";

createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

// Defer non-critical setup until the browser is idle so it never blocks
// the first contentful paint on the landing page. The vite-plugin-pwa
// runtime registers the service worker via its own injected script when
// `registerType: 'autoUpdate'` is used, so we don't need to call it here —
// we only schedule any future deferred bootstrapping in this slot.
const idle = (cb: () => void) => {
  const w = window as any;
  if (typeof w.requestIdleCallback === "function") {
    w.requestIdleCallback(cb, { timeout: 4000 });
  } else {
    setTimeout(cb, 2000);
  }
};

idle(() => {
  // Reserved for future deferred bootstrapping (analytics, push, etc.)
});
