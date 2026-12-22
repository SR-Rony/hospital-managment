"use client";

import { Toaster as SonnerToaster, toast } from "sonner";

/**
 * Toast provider. Mounted once in the locale layout. Uses design-system
 * CSS variables so toasts follow light/dark theme automatically.
 */
export function Toaster() {
  return (
    <SonnerToaster
      position="top-right"
      toastOptions={{
        classNames: {
          toast: "!rounded-lg !border-border !bg-card !text-card-foreground !shadow-card",
          title: "!text-sm !font-medium",
          description: "!text-sm !text-muted-foreground",
          actionButton: "!bg-primary !text-primary-foreground",
          cancelButton: "!bg-secondary !text-secondary-foreground",
          success: "!border-success/30",
          error: "!border-destructive/30",
          warning: "!border-warning/30",
        },
      }}
    />
  );
}

export { toast };
