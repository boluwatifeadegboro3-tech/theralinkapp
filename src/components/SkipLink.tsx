import { forwardRef } from 'react';

/**
 * Skip to main content link for keyboard accessibility
 * Allows keyboard users to skip navigation and go directly to main content
 */
export const SkipLink = forwardRef<HTMLAnchorElement>(function SkipLink(_props, ref) {
  return (
    <a ref={ref} href="#main-content" className="skip-link">
      Skip to main content
    </a>
  );
});
