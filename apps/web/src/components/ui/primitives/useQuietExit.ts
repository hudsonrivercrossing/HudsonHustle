import { useLayoutEffect, type RefObject } from "react";

/**
 * Lets something that is taken off the screen fade out instead of vanishing. React removes an
 * element the moment its parent stops rendering it, so there is nothing left to animate; this leaves
 * a lifeless copy in its place for the length of a short fade. The copy cannot be focused, clicked
 * or read aloud, and with reduced motion there is no copy at all.
 */
export function useQuietExit(ref: RefObject<HTMLElement>): void {
  useLayoutEffect(() => {
    const element = ref.current;
    return () => {
      if (!element?.parentNode || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        return;
      }
      const ghost = element.cloneNode(true) as HTMLElement;
      ghost.setAttribute("inert", "");
      ghost.setAttribute("aria-hidden", "true");
      ghost.removeAttribute("role");
      ghost.querySelectorAll<HTMLElement>("[id], [data-testid], [role], [aria-live]").forEach((node) => {
        node.removeAttribute("id");
        node.removeAttribute("data-testid");
        node.removeAttribute("role");
        node.removeAttribute("aria-live");
      });
      ghost.removeAttribute("id");
      ghost.removeAttribute("data-testid");
      // The copy must not play its entrance again; only the fade runs.
      ghost.querySelectorAll<HTMLElement | SVGElement>("*").forEach((node) => {
        node.style.animation = "none";
      });
      ghost.style.pointerEvents = "none";
      ghost.style.animation = "quiet-exit var(--duration-fast) var(--easing-standard) both";
      element.parentNode.insertBefore(ghost, element);
      const remove = () => ghost.remove();
      ghost.addEventListener("animationend", remove, { once: true });
      window.setTimeout(remove, 400);
    };
  }, [ref]);
}
