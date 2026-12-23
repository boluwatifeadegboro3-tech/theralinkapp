/**
 * A Library read opened from its own address arrives already readable (see
 * renderGuideArticle). It stays on screen, beside the hidden app, until the
 * app shows the same read; the reader's place is kept through the swap.
 */
let takingOver = false;

const headings = (el: Element) => [...el.querySelectorAll('h2, h3')];

export function keepBakedGuideUntilAppIsReady() {
  const baked = document.getElementById('baked-guide');
  const root = document.getElementById('root');
  if (!baked || !root) return;
  takingOver = true;
  root.before(baked);
  root.style.display = 'none';
  const watcher = new MutationObserver(() => {
    if (!root.querySelector('h1')) return;
    watcher.disconnect();
    const place = window.scrollY;
    // The app adds a card between sections, so line up on the heading being read.
    const reading = place > 0 ? headings(baked).find((h) => h.getBoundingClientRect().top >= 0) : undefined;
    const before = reading?.getBoundingClientRect().top ?? 0;
    baked.remove();
    root.style.display = '';
    const same = reading && headings(root).find((h) => h.textContent === reading.textContent);
    window.scrollTo(0, same ? window.scrollY + same.getBoundingClientRect().top - before : place);
  });
  watcher.observe(root, { childList: true, subtree: true });
}

/** True from the first moment until the app's page takes over. */
export const isTakingOverBakedGuide = () => takingOver;

/** True once, for the page that takes over: it must not scroll back to the top. */
export function tookOverBakedGuide() {
  const was = takingOver;
  takingOver = false;
  return was;
}
