// Global busy counter to gate auto-reloads during critical flows
// (form submits, payments, reflection composers, etc.).
const KEY = '__theralinkBusy';

declare global {
  interface Window {
    __theralinkBusy?: number;
  }
}

export function markBusy() {
  if (typeof window === 'undefined') return;
  window[KEY as any] = (window[KEY as any] || 0) + 1;
}

export function clearBusy() {
  if (typeof window === 'undefined') return;
  window[KEY as any] = Math.max(0, (window[KEY as any] || 0) - 1);
}

export function isAppBusy(): boolean {
  if (typeof window === 'undefined') return false;
  if ((window[KEY as any] || 0) > 0) return true;
  // Route-based busy: payment/checkout paths
  const p = window.location.pathname;
  if (/^\/(checkout|billing|pay|subscribe)/i.test(p)) return true;
  // Any form with data-busy attribute is dirty/mid-submit
  if (document.querySelector('form[data-busy="true"], [data-busy="true"]')) return true;
  return false;
}
