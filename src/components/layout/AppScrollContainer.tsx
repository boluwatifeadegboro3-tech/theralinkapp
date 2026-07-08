import { forwardRef, useEffect, useRef, useState, type ReactNode } from 'react';
import { registerAppScrollEl } from '@/hooks/useAppScroll';
import { useScrollRestoration } from '@/hooks/useScrollRestoration';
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
 */
export const AppScrollContainer = forwardRef<HTMLElement, AppScrollContainerProps>(
  function AppScrollContainer({ children, className, padBottomNav = true, id = 'app-scroll' }, externalRef) {
    const innerRef = useRef<HTMLElement | null>(null);
    const [el, setEl] = useState<HTMLElement | null>(null);

    // Document is the scroll surface now (see index.css). We intentionally
    // do NOT register this element with useAppScroll so subscribers (bottom
    // nav) fall back to the window listener.
    useEffect(() => {
      registerAppScrollEl(null);
      return () => registerAppScrollEl(null);
    }, []);

    // Restore scroll offset on POP (back) navigations, reset on PUSH.
    useScrollRestoration(el);

    return (
      <main
        id={id}
        ref={(node) => {
          innerRef.current = node;
          setEl(node);
          registerAppScrollEl(node);
          if (typeof externalRef === 'function') externalRef(node);
          else if (externalRef) (externalRef as React.MutableRefObject<HTMLElement | null>).current = node;
        }}
        role="main"
        className={cn(
          // Passthrough surface — document scrolls, not this element. Avoids
          // nested scroll containers that iOS Safari mis-routes touches to.
          'w-full',
          padBottomNav && 'pb-[var(--bottom-nav-height)] md:pb-0',
          className,
        )}
        style={{
          paddingLeft: 'env(safe-area-inset-left)',
          paddingRight: 'env(safe-area-inset-right)',
        }}
      >
        {children}
      </main>
    );
  },
);

