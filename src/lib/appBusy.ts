// Global busy counter to gate auto-reloads during critical flows.
declare global {
  interface Window {
    __theralinkBusy?: number;
  }
}

export function markBusy() {
  if (typeof window === 'undefined') return;
  window.__theralinkBusy = (window.__theralinkBusy || 0) + 1;
}

export function clearBusy() {
  if (typeof window === 'undefined') return;
  window.__theralinkBusy = Math.max(0, (window.__theralinkBusy || 0) - 1);
}

export function isAppBusy(): boolean {
  if (typeof window === 'undefined') return false;
  if ((window.__theralinkBusy || 0) > 0) return true;
  const p = window.location.pathname;
  if (/^\/(checkout|billing|pay|subscribe)/i.test(p)) return true;
  if (document.querySelector('form[data-busy="true"], [data-busy="true"]')) return true;
  return false;
}
