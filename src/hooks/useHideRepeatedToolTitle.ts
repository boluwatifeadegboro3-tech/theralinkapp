import { useLayoutEffect, type RefObject } from 'react';

const HIDDEN = 'data-repeated-title';

/**
 * Toolkit exercises open under a photo header that already names and
 * describes the exercise. Each exercise card also starts with its own title
 * and description, so the first card header's title and description are
 * hidden here. Anything else in that header (How it works, counters, buttons)
 * stays, and a header left empty is hidden too. It runs once per exercise,
 * as soon as the first card appears; later views (history, a finished
 * screen) keep their own titles.
 */
export function useHideRepeatedToolTitle(ref: RefObject<HTMLElement>, key: unknown) {
  useLayoutEffect(() => {
    const root = ref.current;
    if (!root) return;
    const hide = (el: Element | null | undefined) => {
      if (el instanceof HTMLElement && !el.hasAttribute(HIDDEN)) {
        el.setAttribute(HIDDEN, '');
        el.style.display = 'none';
      }
    };
    let observer: MutationObserver | null = null;
    const apply = () => {
      const header = root.querySelector<HTMLElement>('[data-card-header]');
      if (!header) return;
      const title = header.querySelector('[data-card-title]');
      if (!title) return;
      observer?.disconnect();
      hide(title);
      for (const child of Array.from(header.children)) {
        if (child.matches('[data-card-description]')) hide(child);
      }
      // The paragraph right after the title (or after the row holding it) is
      // the exercise's description, already shown on the photo.
      let block: Element = title;
      while (block.parentElement && block.parentElement !== header) block = block.parentElement;
      const after = block.nextElementSibling;
      if (after?.tagName === 'P') hide(after);
      const visible = Array.from(header.children).some(
        (child) => !child.hasAttribute(HIDDEN) && (child as HTMLElement).style.display !== 'none' && child.textContent?.trim(),
      );
      if (!visible) {
        hide(header);
        const next = header.nextElementSibling;
        if (next instanceof HTMLElement) next.style.paddingTop = '1.5rem';
      }
    };
    observer = new MutationObserver(apply);
    observer.observe(root, { childList: true, subtree: true });
    apply();
    return () => observer?.disconnect();
  }, [ref, key]);
}
