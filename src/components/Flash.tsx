import { randomUUID } from "node:crypto";
import { FlashToast } from "./FlashToast";

/**
 * A "saved" / "done" message as a toast (sonner, 7 Dec 2026) instead of a banner at the top of the
 * page. Server component: a fresh key on every render remounts the toast, so saving the same thing
 * twice shows it twice. Errors stay inline (role="alert"), where they cannot be missed.
 */
export function Flash({ children }: { children: React.ReactNode }) {
  return <FlashToast key={randomUUID()}>{children}</FlashToast>;
}
