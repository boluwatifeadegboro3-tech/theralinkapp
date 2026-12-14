import type { ComponentPropsWithoutRef, ElementType, ReactNode } from 'react';
import { cn } from '@/lib/utils';

export type PageContainerSize = 'default' | 'wide' | 'narrow' | 'article' | 'console';

/**
 * Semantic max-widths, named by content shape rather than by pixel value so
 * call sites read as a decision, not a magic number:
 *  - default: broad grid/hero pages (Dashboard).
 *  - wide:    single-column tool/exercise pages (Toolkit).
 *  - narrow:  prose/reading columns (Library's guide browse list, History,
 *             Growth/Progress).
 *  - article: a single long-form reading column, narrower than `narrow`
 *             (Library's single-guide article view) — deliberately
 *             distinct, not a stray value: an open article reads better in
 *             a tighter column than a browsable list of cards does.
 *  - console: the therapist console's own established width, matching
 *             TherapistAnalyticsView / TherapistInsightsView.
 */
const SIZE_CLASSES: Record<PageContainerSize, string> = {
  default: 'max-w-screen-2xl',
  wide: 'max-w-4xl',
  narrow: 'max-w-3xl',
  article: 'max-w-2xl',
  console: 'max-w-[1280px]',
};

type PageContainerOwnProps<T extends ElementType> = {
  children: ReactNode;
  className?: string;
  /** Rendered element. Use 'main' for the page's primary landmark, 'div' for
   * a header row or other non-landmark wrapper that should still line up
   * with the main content below it. */
  as?: T;
  size?: PageContainerSize;
  /**
   * Set when nested inside `DesktopShell`, which already applies its own
   * `lg:px-6 xl:px-8` gutters at the sidebar-row level — this zeroes the
   * container's own lg+ horizontal padding so gutters aren't doubled at
   * desktop widths. Leave false for pages (e.g. the therapist console) that
   * aren't inside DesktopShell and so need their own padding at every size.
   */
  insetFromShell?: boolean;
};

type PageContainerProps<T extends ElementType> = PageContainerOwnProps<T> &
  Omit<ComponentPropsWithoutRef<T>, keyof PageContainerOwnProps<T>>;

/**
 * One shared page-content wrapper: a single max-width + responsive
 * horizontal-padding convention, so top-level pages stop each inventing
 * their own max-w / px combination (and so a page's header row and its
 * <main> line up instead of drifting to different widths). Vertical
 * padding/spacing stays page-specific — pass it through `className`. Any
 * other prop (id, role, aria-*, ...) is forwarded to the rendered element.
 */
export function PageContainer<T extends ElementType = 'div',>({
  children,
  className,
  as,
  size = 'default',
  insetFromShell = false,
  ...rest
}: PageContainerProps<T>) {
  const Component = (as ?? 'div') as ElementType;
  return (
    <Component
      className={cn(
        'w-full mx-auto px-5 sm:px-6',
        insetFromShell ? 'lg:px-0' : 'lg:px-8',
        SIZE_CLASSES[size],
        'md:max-w-none',
        className,
      )}
      {...rest}
    >
      {children}
    </Component>
  );
}
