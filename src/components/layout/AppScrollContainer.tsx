import { forwardRef, useEffect, useRef, type ReactNode } from 'react';
import { registerAppScrollEl } from '@/hooks/useAppScroll';
import { cn } from '@/lib/utils';

interface AppScrollContainerProps {
  children: ReactNode;
  className?: string;
  /** Apply default bottom padding equal to the bottom nav height. */
  padBottomNav?: boolean;
  id?: string;
}

/**
 * The app's primary scroll surface. Replaces relying on window scroll +
 * browser-chrome collapse so the bottom-nav hide/show behavior is identical
 * in a browser tab and when installed as a standalone PWA.
 *
 * - Owns its own height via 100dvh (mobile viewport-aware).
 * - overscroll-behavior: contain prevents rubber-band bleed.
 * - Registers itself in the app-scroll registry so the bottom nav and
 *   any future floating UI can subscribe to its scroll events.
 */
export const AppScrollContainer = forwardRef<HTMLElement, AppScrollContainerProps>(
  function AppScrollContainer({ children, className, padBottomNav = true, id = 'app-scroll' }, externalRef) {
    const innerRef = useRef<HTMLElement | null>(null);

    useEffect(() => {
      registerAppScrollEl(innerRef.current);
      return () => registerAppScrollEl(null);
    }, []);

    return (
      <main
        id={id}
        ref={(el) => {
          innerRef.current = el;
          registerAppScrollEl(el);
          if (typeof externalRef === 'function') externalRef(el);
          else if (externalRef) (externalRef as React.MutableRefObject<HTMLElement | null>).current = el;
        }}
        role="main"
        className={cn(
          'flex-1 min-h-0 w-full overflow-y-auto overscroll-contain',
          padBottomNav && 'pb-[var(--bottom-nav-height)] md:pb-0',
          className,
        )}
        style={{
          WebkitOverflowScrolling: 'touch',
          scrollBehavior: 'smooth',
          willChange: 'transform',
          transform: 'translateZ(0)',
          paddingLeft: 'env(safe-area-inset-left)',
          paddingRight: 'env(safe-area-inset-right)',
        }}
      >
        {children}
      </main>
    );
  },
);
