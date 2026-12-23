import { useLayoutEffect, useRef, type RefObject } from "react";

/** Puts a lifeless copy of `element` into `parent` and fades it out. */
function leaveGhost(element: HTMLElement, parent: Node, before: Node | null): void {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    return;
  }
  const ghost = element.cloneNode(true) as HTMLElement;
  // The copy cannot be focused, clicked or read aloud, and must not be mistaken for the real thing.
  ghost.setAttribute("inert", "");
  ghost.setAttribute("aria-hidden", "true");
  for (const node of [ghost, ...ghost.querySelectorAll<HTMLElement>("[id], [data-testid], [role], [aria-live]")]) {
    for (const name of ["id", "data-testid", "role", "aria-live"]) node.removeAttribute(name);
  }
  // It must not play its entrance again; only the fade runs.
  ghost.querySelectorAll<HTMLElement | SVGElement>("*").forEach((node) => {
    node.style.animation = "none";
  });
  ghost.style.pointerEvents = "none";
  ghost.style.animation = "quiet-exit var(--duration-fast) var(--easing-standard) both";
  parent.insertBefore(ghost, before && before.parentNode === parent ? before : null);
  const remove = () => ghost.remove();
  ghost.addEventListener("animationend", remove, { once: true });
  window.setTimeout(remove, 400);
}

/**
 * Lets something that is taken off the screen fade out instead of vanishing. React removes an
 * element the moment it stops being rendered, so there is nothing left to animate; this leaves a
 * copy in its place for the length of a short fade. It works whether the element goes because its
 * component is unmounted or because the component stops rendering it. With reduced motion there is
 * no copy at all.
 */
export function useQuietExit(ref: RefObject<HTMLElement | null>): void {
  const seen = useRef<{ element: HTMLElement; parent: Node; next: Node | null } | null>(null);

  // After every render: if the element that was here is gone, leave its copy where it stood.
  useLayoutEffect(() => {
    const element = ref.current;
    const before = seen.current;
    if (before && before.element !== element && !before.element.isConnected && before.parent.isConnected) {
      leaveGhost(before.element, before.parent, before.next);
    }
    seen.current = element?.parentNode ? { element, parent: element.parentNode, next: element.nextSibling } : null;
  });

  // When the component itself goes, the element is still in place for one last moment: note where,
  // and once React has finished, leave the copy there if the element really went. (In development
  // React runs this cleanup once without unmounting anything; then the element is still there.)
  useLayoutEffect(
    () => () => {
      const last = seen.current;
      const parent = last?.element.parentNode;
      if (!last || !parent) {
        return;
      }
      const next = last.element.nextSibling;
      queueMicrotask(() => {
        if (!last.element.isConnected && parent.isConnected) {
          leaveGhost(last.element, parent, next);
        }
      });
    },
    []
  );
}
