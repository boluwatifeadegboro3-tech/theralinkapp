import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap font-display font-semibold tracking-tight ring-offset-background transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 active:scale-[0.98]",
  {
    variants: {
      variant: {
        default:
          "bg-primary text-primary-foreground rounded-pill hover:brightness-110 active:brightness-95",
        destructive:
          "bg-destructive text-destructive-foreground rounded-pill hover:brightness-110",
        outline:
          "border border-white/10 bg-transparent text-foreground rounded-pill hover:border-primary/60 hover:text-primary",
        secondary:
          "bg-secondary text-secondary-foreground rounded-pill hover:brightness-110",
        ghost:
          "bg-transparent border border-white/10 text-foreground rounded-pill hover:border-primary/60 hover:text-primary",
        link:
          "text-primary underline-offset-4 hover:underline",
        hero:
          "bg-primary text-primary-foreground rounded-pill shadow-glow-green hover:brightness-110",
        safety:
          "bg-destructive text-destructive-foreground rounded-pill hover:brightness-110",
        success:
          "bg-primary text-primary-foreground rounded-pill hover:brightness-110",
        soft:
          "bg-primary/10 text-primary rounded-pill border border-primary/20 hover:bg-primary/20",
      },
      size: {
        default: "h-11 px-6 text-sm",
        sm: "h-9 rounded-pill px-4 text-sm",
        lg: "h-12 rounded-pill px-7 text-base",
        xl: "h-14 rounded-pill px-9 text-base",
        icon: "h-10 w-10 rounded-full",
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
