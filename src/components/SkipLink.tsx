import { forwardRef, type MouseEvent } from 'react';
import { useTranslation } from 'react-i18next';

/** The page's own content, whichever way that page marks it. */
function findMainContent(): HTMLElement | null {
  return document.querySelector<HTMLElement>('#main-content, main, [role="main"]')
    ?? document.getElementById('route-content');
}

/**
 * Skip to main content link for keyboard accessibility
 * Allows keyboard users to skip navigation and go directly to main content.
 * Most pages have no #main-content id, so the target is looked up on use.
 */
export const SkipLink = forwardRef<HTMLAnchorElement>(function SkipLink(_props, ref) {
  const { t } = useTranslation('common');
  const skip = (event: MouseEvent<HTMLAnchorElement>) => {
    const target = findMainContent();
    if (!target) return;
    event.preventDefault();
    if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
    target.focus({ preventScroll: true });
    target.scrollIntoView({ block: 'start' });
  };
  return (
    <a ref={ref} href="#route-content" onClick={skip} className="skip-link">
      {t('skipToContent', 'Skip to main content')}
    </a>
  );
});
