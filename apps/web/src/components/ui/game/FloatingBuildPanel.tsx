import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import type { JSX } from "react";
import { useDialogFocus } from "../primitives/useDialogFocus";
import { useQuietExit } from "../primitives/useQuietExit";
import { useMapWords } from "./mapWords";

interface FloatingBuildPanelProps {
  children: ReactNode;
  onClose: () => void;
  anchor?: { x: number; y: number } | null;
  /** The thing the panel is about, as it lies on screen. The panel opens beside it when there is room, so the two can be read together. */
  avoid?: { left: number; top: number; right: number; bottom: number } | null;
  /** On a phone: a sheet along the bottom edge that can be dragged down to close, instead of a card by the tap. */
  sheet?: boolean;
  className?: string;
}

const PANEL_WIDTH = 340;
const PANEL_OFFSET = 16;
const VIEWPORT_PAD = 12;

/**
 * The height that is on screen for certain. iOS Safari can report the taller height it would have
 * with its toolbar tucked away while the toolbar is showing; the small viewport never includes it.
 */
function visibleHeight(): number {
  const probe = document.createElement("div");
  probe.style.cssText = "position:fixed;top:0;width:0;height:100svh;visibility:hidden;pointer-events:none";
  document.body.appendChild(probe);
  const small = probe.offsetHeight;
  probe.remove();
  return small > 0 ? Math.min(small, window.innerHeight) : window.innerHeight;
}

/**
 * Where a panel of this size goes so that it does not cover `avoid`: beside it, right before left,
 * then under or over it. Null when none of the four fits the screen.
 */
export function placeBeside(
  avoid: { left: number; top: number; right: number; bottom: number },
  size: { width: number; height: number },
  screen: { width: number; height: number },
  anchor: { x: number; y: number }
): { top: number; left: number } | null {
  const clamp = (value: number, low: number, high: number) => Math.max(low, Math.min(value, high));
  const alongside = clamp(anchor.y - size.height / 2, VIEWPORT_PAD, screen.height - size.height - VIEWPORT_PAD);
  const across = clamp(anchor.x - size.width / 2, VIEWPORT_PAD, screen.width - size.width - VIEWPORT_PAD);
  if (avoid.right + PANEL_OFFSET + size.width + VIEWPORT_PAD <= screen.width) return { left: avoid.right + PANEL_OFFSET, top: alongside };
  if (avoid.left - PANEL_OFFSET - size.width >= VIEWPORT_PAD) return { left: avoid.left - PANEL_OFFSET - size.width, top: alongside };
  if (avoid.bottom + PANEL_OFFSET + size.height + VIEWPORT_PAD <= screen.height) return { left: across, top: avoid.bottom + PANEL_OFFSET };
  if (avoid.top - PANEL_OFFSET - size.height >= VIEWPORT_PAD) return { left: across, top: avoid.top - PANEL_OFFSET - size.height };
  return null;
}

export function FloatingBuildPanel({ children, onClose, anchor = null, avoid = null, sheet = false, className = "" }: FloatingBuildPanelProps): JSX.Element {
  const words = useMapWords();
  const ref = useRef<HTMLDivElement | null>(null);
  const [pos, setPos] = useState<{ top: number; left: number } | null>(null);

  useLayoutEffect(() => {
    if (!anchor || sheet || !ref.current) {
      setPos(null);
      return;
    }
    const panel = ref.current;
    const place = (): void => {
      const rect = panel.getBoundingClientRect();
      const w = rect.width || PANEL_WIDTH;
      const h = rect.height || 200;
      const viewHeight = visibleHeight();
      const beside = avoid ? placeBeside(avoid, { width: w, height: h }, { width: window.innerWidth, height: viewHeight }, anchor) : null;
      if (beside) {
        setPos((current) => (current && current.top === beside.top && current.left === beside.left ? current : beside));
        return;
      }
      let left = anchor.x + PANEL_OFFSET;
      let top = anchor.y + PANEL_OFFSET;
      if (left + w + VIEWPORT_PAD > window.innerWidth) {
        left = anchor.x - w - PANEL_OFFSET;
      }
      if (top + h + VIEWPORT_PAD > viewHeight) {
        top = anchor.y - h - PANEL_OFFSET;
      }
      left = Math.max(VIEWPORT_PAD, Math.min(left, window.innerWidth - w - VIEWPORT_PAD));
      top = Math.max(VIEWPORT_PAD, Math.min(top, viewHeight - h - VIEWPORT_PAD));
      setPos((current) => (current && current.top === top && current.left === left ? current : { top, left }));
    };
    place();
    // The panel can grow after it opens (a folded record is opened), so it is placed again whenever
    // its size changes and never runs off the bottom of the screen.
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(place);
    observer.observe(panel);
    return () => observer.disconnect();
  // eslint-disable-next-line react-hooks/exhaustive-deps -- deliberate: only the values listed should run this again
  }, [anchor?.x, anchor?.y, avoid?.left, avoid?.top, avoid?.right, avoid?.bottom, sheet]);

  // Focus goes into the panel when it opens and back to the route or station that opened it when it closes.
  useDialogFocus(ref, { onEscape: onClose });
  useQuietExit(ref);

  // Dragging the sheet down follows the finger; past a third of its height, or a quick flick, lets it go.
  const drag = useRef<{ startY: number; startTime: number } | null>(null);
  // The sheet is moved by writing its style directly: a render for every pointer move would be work
  // the finger has to wait for.
  const follow = (pull: number | null) => {
    if (!ref.current) return;
    ref.current.style.transform = pull === null ? "" : `translateY(${pull}px)`;
    ref.current.style.transition = pull === null ? "" : "none";
  };
  const grip = sheet
    ? {
        onPointerDown: (event: React.PointerEvent<HTMLDivElement>) => {
          drag.current = { startY: event.clientY, startTime: event.timeStamp };
          event.currentTarget.setPointerCapture(event.pointerId);
          follow(0);
        },
        onPointerMove: (event: React.PointerEvent<HTMLDivElement>) => {
          if (drag.current) follow(Math.max(0, event.clientY - drag.current.startY));
        },
        onPointerUp: (event: React.PointerEvent<HTMLDivElement>) => {
          const start = drag.current;
          drag.current = null;
          if (!start) return;
          const distance = Math.max(0, event.clientY - start.startY);
          const speed = distance / Math.max(1, event.timeStamp - start.startTime);
          const height = ref.current?.offsetHeight ?? 240;
          follow(null);
          if (distance > height / 3 || speed > 0.6) onClose();
        },
        onPointerCancel: () => {
          drag.current = null;
          follow(null);
        }
      }
    : null;

  const style: React.CSSProperties = sheet
    ? {}
    : pos
    ? { position: "fixed", top: pos.top, left: pos.left }
    : {};

  return (
    <div
      ref={ref}
      className={["floating-build-panel", sheet ? "floating-build-panel--sheet" : "", className].filter(Boolean).join(" ")}
      role="dialog"
      aria-label={words.reword("Build options")}
      style={style}
    >
      {grip ? <div className="floating-build-panel__grip" aria-hidden="true" {...grip} /> : null}
      <div className="floating-build-panel__body">
        {children}
      </div>
      {/* Last in the tab order: the actions come first. It is placed in the corner by CSS. */}
      <button
        type="button"
        className="floating-build-panel__close"
        aria-label={words.reword("Close build panel")}
        onClick={onClose}
      >
        ✕
      </button>
    </div>
  );
}
