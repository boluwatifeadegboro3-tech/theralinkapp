/**
 * Pop-ups (dialogs, sheets, menus) lock the page by setting
 * `pointer-events: none` on <body> while open. If one closes during a page
 * change, that lock can be left behind and every button stops responding.
 * This clears the lock whenever no pop-up is actually open.
 */
const OPEN_LAYER = '[role="dialog"][data-state="open"], [role="alertdialog"][data-state="open"], [role="menu"][data-state="open"], [role="listbox"][data-state="open"]';

export function releaseStalePointerLock(doc: Document = document): boolean {
  const body = doc.body;
  if (!body) return false;
  const pointerLocked = body.style.pointerEvents === 'none';
  const scrollLocked = body.hasAttribute('data-scroll-locked') || body.style.overflow === 'hidden';
  if (!pointerLocked && !scrollLocked) return false;
  if (doc.querySelector(OPEN_LAYER)) return false;
  body.style.removeProperty('pointer-events');
  // A closed pop-up can also leave the page unable to scroll.
  body.removeAttribute('data-scroll-locked');
  if (body.style.overflow === 'hidden') body.style.removeProperty('overflow');
  return true;
}

export function installPointerEventsGuard(doc: Document = document): () => void {
  let timer: number | undefined;
  const check = () => {
    window.clearTimeout(timer);
    // Give a closing pop-up time to finish its own cleanup first.
    timer = window.setTimeout(() => releaseStalePointerLock(doc), 350);
  };
  const observer = new MutationObserver(check);
  observer.observe(doc.body, { attributes: true, attributeFilter: ['style'], childList: true });
  window.addEventListener('popstate', check);
  doc.addEventListener('pointerdown', check, true);
  return () => {
    observer.disconnect();
    window.clearTimeout(timer);
    window.removeEventListener('popstate', check);
    doc.removeEventListener('pointerdown', check, true);
  };
}
