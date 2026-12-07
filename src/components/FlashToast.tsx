"use client";

import { useEffect } from "react";
import { Toaster, toast } from "sonner";

/** Shows its message once, as a success toast, when it mounts. Rendered through Flash. */
export function FlashToast({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    // After the first paint, so the Toaster in the admin shell is ready
    const t = setTimeout(() => toast.success(children), 0);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once per mount; Flash remounts it on every render
  }, []);
  return null;
}

/** The admin's toaster: rounded cards in the theme colours, top right on desktop. */
export function AdminToaster() {
  return (
    <Toaster position="top-right" offset={88} closeButton
      toastOptions={{
        classNames: {
          toast: "!rounded-2xl !border !border-line !bg-surface !text-ink !shadow-[0_12px_32px_rgb(0_0_0/0.12)] !font-sans !text-[13.5px]",
          success: "[&_[data-icon]]:!text-[#1A7F37]",
          closeButton: "!bg-surface !border-line !text-ink-muted",
        },
      }} />
  );
}
