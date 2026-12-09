/**
 * Keeps typing comfortable on phones and tablets:
 *  - marks <html data-keyboard="open"> while a text field has focus on a
 *    touch screen, so the bottom bar steps aside instead of sitting on top
 *    of the field or its buttons;
 *  - publishes the on-screen keyboard height as --keyboard-inset for any
 *    fixed action bar that needs to sit above it;
 *  - scrolls the focused field into the visible area once the keyboard
 *    has finished opening.
 */
type Listener = (open: boolean) => void;
const listeners = new Set<Listener>();
let keyboardOpen = false;

const NON_TEXT_INPUTS = new Set([
  'button', 'checkbox', 'color', 'file', 'hidden', 'image', 'radio', 'range', 'reset', 'submit',
]);

export function isTextEntry(el: Element | null): el is HTMLElement {
  if (!el || !(el instanceof HTMLElement)) return false;
  if (el.isContentEditable) return true;
  if (el instanceof HTMLTextAreaElement) return !el.readOnly && !el.disabled;
  if (el instanceof HTMLInputElement) {
    return !NON_TEXT_INPUTS.has((el.type || 'text').toLowerCase()) && !el.readOnly && !el.disabled;
  }
  return false;
}

function setOpen(next: boolean) {
  if (keyboardOpen === next) return;
  keyboardOpen = next;
  if (next) document.documentElement.dataset.keyboard = 'open';
  else delete document.documentElement.dataset.keyboard;
  listeners.forEach((l) => l(next));
}

export function isKeyboardOpen() {
  return keyboardOpen;
}

export function subscribeKeyboard(listener: Listener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function isTouchDevice() {
  return typeof window.matchMedia === 'function' && window.matchMedia('(pointer: coarse)').matches;
}

export function installKeyboardAwareness(): () => void {
  if (typeof window === 'undefined') return () => {};
  let blurTimer: number | undefined;
  let scrollTimer: number | undefined;
  let watchTimer: number | undefined;

  // A focused field removed from the page (a screen change straight after
  // typing, such as signing up) never fires focusout, which used to leave
  // the bottom bar hidden until a refresh. While marked open, keep checking
  // that a text field still has focus.
  const stillTyping = () => isTextEntry(document.activeElement) && document.activeElement?.isConnected;
  const watch = () => {
    window.clearInterval(watchTimer);
    watchTimer = window.setInterval(() => {
      if (!stillTyping()) {
        window.clearInterval(watchTimer);
        setOpen(false);
      }
    }, 400);
  };

  const revealActive = () => {
    const el = document.activeElement;
    if (!isTextEntry(el)) return;
    // Full-screen chats keep their composer above the keyboard themselves;
    // scrolling the page there would push the header off screen.
    if (el.closest('[data-keyboard-managed]')) return;
    window.clearTimeout(scrollTimer);
    scrollTimer = window.setTimeout(() => {
      const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      el.scrollIntoView({ block: 'center', behavior: reduce ? 'auto' : 'smooth' });
    }, 250);
  };

  const onFocusIn = (e: FocusEvent) => {
    if (!isTouchDevice() || !isTextEntry(e.target as Element)) return;
    window.clearTimeout(blurTimer);
    setOpen(true);
    watch();
    revealActive();
  };
  const onFocusOut = () => {
    window.clearTimeout(blurTimer);
    // Moving between two fields fires focusout then focusin; wait a beat.
    blurTimer = window.setTimeout(() => {
      if (!isTextEntry(document.activeElement)) setOpen(false);
    }, 120);
  };

  const vv = window.visualViewport;
  const onViewport = () => {
    if (!vv) return;
    const inset = Math.max(0, window.innerHeight - vv.height - vv.offsetTop);
    document.documentElement.style.setProperty('--keyboard-inset', `${Math.round(inset)}px`);
    if (keyboardOpen && !stillTyping()) setOpen(false);
    else if (keyboardOpen && inset > 80) revealActive();
  };

  document.addEventListener('focusin', onFocusIn);
  document.addEventListener('focusout', onFocusOut);
  vv?.addEventListener('resize', onViewport);
  return () => {
    document.removeEventListener('focusin', onFocusIn);
    document.removeEventListener('focusout', onFocusOut);
    vv?.removeEventListener('resize', onViewport);
    window.clearTimeout(blurTimer);
    window.clearTimeout(scrollTimer);
    window.clearInterval(watchTimer);
    setOpen(false);
  };
}
