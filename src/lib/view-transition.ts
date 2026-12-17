import { flushSync } from "react-dom";

/**
 * Menjalankan pembaruan state UI dengan transisi tampilan lembut (View Transitions API)
 * beserta fallback langsung jika browser belum mendukung atau preferensi reduced-motion aktif.
 */
export function runSmoothTransition(
  updateState: () => void,
  focusTarget?: { current: HTMLElement | null },
): void {
  if (typeof document === "undefined" || typeof window === "undefined") {
    updateState();
    return;
  }

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const docWithTransition = document as Document & {
    startViewTransition?: (cb: () => void) => { finished: Promise<void> };
  };

  if (!docWithTransition.startViewTransition || prefersReducedMotion) {
    updateState();
    if (focusTarget?.current) {
      requestAnimationFrame(() => focusTarget.current?.focus({ preventScroll: true }));
    }
    return;
  }

  const transition = docWithTransition.startViewTransition(() => {
    flushSync(() => {
      updateState();
    });
  });

  if (focusTarget) {
    transition.finished
      .catch(() => {})
      .finally(() => {
        focusTarget.current?.focus({ preventScroll: true });
      });
  }
}
