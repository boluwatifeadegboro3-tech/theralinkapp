import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-pill border px-2.5 py-0.5 text-[11px] font-sans font-medium leading-5 tracking-wide transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
  {
    variants: {
      variant: {
        default: "border-transparent bg-primary/[0.08] text-primary",
        secondary: "border-transparent bg-secondary/[0.08] text-secondary",
        destructive: "border-secondary/30 bg-secondary text-secondary-foreground hover:bg-secondary/90",
        outline: "border-card-border text-muted-foreground",
        gold: "border-[hsl(var(--gold))]/20 bg-[hsl(var(--gold))]/10 text-[hsl(var(--gold))]",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement>, VariantProps<typeof badgeVariants> {}

const Badge = React.forwardRef<HTMLDivElement, BadgeProps>(
  ({ className, variant, onClick, onKeyDown, ...props }, ref) => {
    // A badge someone can tap must also work with a keyboard and be announced as a button.
    const tappable = onClick
      ? {
          role: 'button',
          tabIndex: 0,
          onClick,
          onKeyDown: (e: React.KeyboardEvent<HTMLDivElement>) => {
            onKeyDown?.(e);
            if (e.target === e.currentTarget && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); e.currentTarget.click(); }
          },
        }
      : { onKeyDown };
    return (
      <div ref={ref} className={cn(badgeVariants({ variant }), onClick && 'min-h-9 px-3.5 text-[13px]', className)} {...tappable} {...props} />
    );
  }
);
Badge.displayName = "Badge";

export { Badge, badgeVariants };
