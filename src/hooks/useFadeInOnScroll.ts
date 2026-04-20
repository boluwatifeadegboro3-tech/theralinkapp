import { useEffect, useRef } from 'react';

export function useFadeInOnScroll<T extends HTMLElement = HTMLElement>() {
  const ref = useRef<T>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      el.classList.add('is-visible');
      return;
    }

    // Use a negative rootMargin so sections only trigger when 15% inside the viewport
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          el.classList.add('is-visible');
          observer.unobserve(el);
        }
      },
      { threshold: 0.15, rootMargin: '0px 0px -60px 0px' }
    );

    // Defer observer setup to idle time so it never blocks hydration
    const w = window as any;
    const schedule = (cb: () => void) =>
      typeof w.requestIdleCallback === 'function'
        ? w.requestIdleCallback(cb, { timeout: 1500 })
        : setTimeout(cb, 200);
    const cancel = (h: any) =>
      typeof w.cancelIdleCallback === 'function'
        ? w.cancelIdleCallback(h)
        : clearTimeout(h);

    const handle = schedule(() => {
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.85) {
        el.classList.add('is-visible');
      } else {
        observer.observe(el);
      }
    });

    return () => {
      cancel(handle);
      observer.disconnect();
    };
  }, []);

  return ref;
}
