import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-pill font-sans font-semibold tracking-tight ring-offset-background transition-[color,background-color,border-color,box-shadow,transform] duration-200 ease-out active:scale-[0.98] motion-reduce:active:scale-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "bg-forest text-cream hover:bg-forest-soft",
        destructive: "bg-rust text-cream hover:bg-rust/90",
        outline: "border border-card-border bg-transparent text-foreground hover:border-sage/40 hover:text-sage",
        secondary: "bg-sage text-cream hover:bg-sage/90",
        ghost: "bg-transparent text-ink-soft hover:text-foreground hover:bg-accent",
        link: "text-sage underline-offset-4 hover:underline",
        hero: "bg-forest text-cream hover:bg-forest-soft shadow-soft",
        safety: "bg-rust text-cream hover:bg-rust/90 shadow-soft",
        success: "bg-sage text-cream hover:bg-sage/90",
        soft: "bg-sage-pale text-forest hover:bg-sage-pale/70 border-0",
      },
      size: {
        default: "h-11 px-6 text-sm",
        // On touch screens a small button still gets a full-size tap area.
        sm: "h-9 px-4 text-sm [@media(pointer:coarse)]:min-h-11",
        lg: "h-12 px-7 text-base",
        xl: "h-13 px-8 text-base",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return <Comp className={cn(buttonVariants({ variant, size, className }))} ref={ref} {...props} />;
  },
);
Button.displayName = "Button";

export { Button, buttonVariants };
