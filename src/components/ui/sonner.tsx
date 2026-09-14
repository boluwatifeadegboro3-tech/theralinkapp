import * as React from "react";
import { useTheme } from "next-themes";
import { Toaster as Sonner, toast } from "sonner";

type ToasterProps = React.ComponentProps<typeof Sonner>;

// forwardRef so a parent handing this a ref never triggers React's
// "function components cannot be given refs" warning.
const Toaster = React.forwardRef<HTMLElement, ToasterProps>(({ ...props }, _ref) => {
  const { theme = "system" } = useTheme();

  return (
    <Sonner
      theme={theme as ToasterProps["theme"]}
      className="toaster group"
      toastOptions={{
        classNames: {
          toast:
            "group toast group-[.toaster]:bg-card group-[.toaster]:text-foreground group-[.toaster]:border-[1.5px] group-[.toaster]:border-card-border group-[.toaster]:rounded-[20px] group-[.toaster]:shadow-soft group-[.toaster]:font-sans",
          title: "group-[.toast]:font-display group-[.toast]:font-light group-[.toast]:text-base",
          description: "group-[.toast]:text-muted-foreground group-[.toast]:font-sans",
          actionButton: "group-[.toast]:bg-ink group-[.toast]:text-cream group-[.toast]:rounded-pill",
          cancelButton: "group-[.toast]:bg-muted group-[.toast]:text-muted-foreground group-[.toast]:rounded-pill",
        },
      }}
      {...props}
    />
  );
});
Toaster.displayName = "Toaster";

export { Toaster, toast };
