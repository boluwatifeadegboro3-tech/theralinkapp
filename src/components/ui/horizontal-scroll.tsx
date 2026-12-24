import { useSay } from '@/i18n/plain';
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

/** Wrap existing horizontal content only; never converts a grid to a shelf. */
export function HorizontalScroll({ children, label, className }: { children: ReactNode; label: string; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const say = useSay();
  const [edges, setEdges] = useState({ before: false, after: false });
  const update = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    const position = Math.abs(el.scrollLeft);
    setEdges({ before: position > 2, after: position + el.clientWidth < el.scrollWidth - 2 });
  }, []);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    for (const child of el.children) observer.observe(child);
    return () => observer.disconnect();
  }, [children, update]);
  const scroll = (forward: boolean) => {
    const el = ref.current;
    if (!el) return;
    const direction = getComputedStyle(el).direction === 'rtl' ? -1 : 1;
    el.scrollBy({ left: (forward ? 1 : -1) * direction * el.clientWidth * 0.75, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  };
  return (
    <div className="relative min-w-0">
      <div ref={ref} onScroll={update} role="region" aria-label={label} tabIndex={0} className={cn('flex gap-2 overflow-x-auto scrollbar-hide py-1 px-1 scroll-px-1', className)}>
        {children}
      </div>
      {edges.before && <Button type="button" variant="outline" size="icon" aria-label={say('Scroll back: {{label}}', { label })} onClick={() => scroll(false)} className="absolute start-0 top-1/2 -translate-y-1/2 h-8 w-8 bg-card shadow-soft"><ChevronLeft className="rtl:rotate-180" /></Button>}
      {edges.after && <Button type="button" variant="outline" size="icon" aria-label={say('Scroll forward: {{label}}', { label })} onClick={() => scroll(true)} className="absolute end-0 top-1/2 -translate-y-1/2 h-8 w-8 bg-card shadow-soft"><ChevronRight className="rtl:rotate-180" /></Button>}
    </div>
  );
}