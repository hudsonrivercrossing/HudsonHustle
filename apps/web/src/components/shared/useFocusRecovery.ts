import { useEffect } from "react";

/**
 * When the control that had focus disappears (a ticket choice that was confirmed, a card that was
 * taken, a seat that was freed, a menu that closed), the browser drops focus on the page itself and a
 * keyboard or switch user starts again from the top. This sends it to the screen's marked landing
 * place, the element with `data-focus-fallback`, instead.
 */
export function useFocusRecovery(): void {
  useEffect(() => {
    function onFocusOut(event: FocusEvent) {
      const left = event.target;
      window.requestAnimationFrame(() => {
        if (document.activeElement !== document.body || !(left instanceof HTMLElement || left instanceof SVGElement)) {
          return;
        }
        const gone = !left.isConnected || (left instanceof HTMLElement && left.offsetParent === null);
        if (gone) {
          document.querySelector<HTMLElement>("[data-focus-fallback]")?.focus({ preventScroll: true });
        }
      });
    }
    document.addEventListener("focusout", onFocusOut);
    return () => document.removeEventListener("focusout", onFocusOut);
  }, []);
}
