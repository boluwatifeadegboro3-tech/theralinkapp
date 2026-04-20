import { useEffect, useRef, useState, Suspense, ReactNode } from 'react';

interface LazySectionProps {
  children: ReactNode;
  /** Reserved height (kept until content mounts) to prevent CLS. */
  minHeight?: number | string;
  /** Distance from viewport (px) at which to start mounting. */
  rootMargin?: string;
  fallback?: ReactNode;
}

/**
 * Mounts its children only when scrolled within `rootMargin` of the viewport.
 * Used to defer below-the-fold landing sections, shrinking initial DOM and
 * deferring their JS/work until needed.
 */
export function LazySection({
  children,
  minHeight = 400,
  rootMargin = '600px 0px',
  fallback,
}: LazySectionProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (visible) return;
    const el = ref.current;
    if (!el) return;

    if (typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [visible, rootMargin]);

  return (
    <div
      ref={ref}
      style={visible ? undefined : { minHeight: typeof minHeight === 'number' ? `${minHeight}px` : minHeight }}
    >
      {visible ? <Suspense fallback={fallback ?? null}>{children}</Suspense> : fallback}
    </div>
  );
}
