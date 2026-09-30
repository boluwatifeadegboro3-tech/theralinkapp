import * as React from "react";
import { useTranslation } from "react-i18next";
import { useToast } from "@/hooks/use-toast";
import { Toast, ToastClose, ToastDescription, ToastProvider, ToastTitle, ToastViewport } from "@/components/ui/toast";

// forwardRef so a parent handing this a ref never triggers React's
// "function components cannot be given refs" warning.
export const Toaster = React.forwardRef<HTMLDivElement>((_props, _ref) => {
  const { toasts } = useToast();
  const { t } = useTranslation('common');

  return (
    <ToastProvider duration={3000}>
      {toasts.map(function ({ id, title, description, action, ...props }) {
        return (
          <Toast key={id} {...props}>
            <div className="grid gap-1">
              {title && <ToastTitle>{title}</ToastTitle>}
              {description && <ToastDescription>{description}</ToastDescription>}
            </div>
            {action}
            <ToastClose aria-label={t('aria.closeNotification')} />
          </Toast>
        );
      })}
      <ToastViewport aria-live="polite" aria-atomic="true" />
    </ToastProvider>
  );
});
Toaster.displayName = "Toaster";
