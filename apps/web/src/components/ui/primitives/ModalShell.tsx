import { useEffect, useRef, type HTMLAttributes, type ReactNode } from "react";
import type { JSX } from "react";
import { useDialogFocus } from "./useDialogFocus";
import { useQuietExit } from "./useQuietExit";

/** Modals on screen. The page is released when the last one closes. */
let openModals = 0;

type ModalVariant = "default" | "tutorial";
type ModalWidth = "md" | "lg";
type ModalAlign = "center" | "left";

interface ModalShellProps extends HTMLAttributes<HTMLDivElement> {
  variant?: ModalVariant;
  width?: ModalWidth;
  align?: ModalAlign;
  cardClassName?: string;
  /** Called on Escape. Leave it out for a modal that must be answered, such as the pass-and-play handoff. */
  onDismiss?: () => void;
  children: ReactNode;
}

export function ModalShell({
  variant = "default",
  width = "md",
  align = "center",
  className,
  cardClassName,
  onDismiss,
  children,
  ...rest
}: ModalShellProps): JSX.Element {
  const cardRef = useRef<HTMLDivElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  useQuietExit(overlayRef);
  useDialogFocus(cardRef, { trap: true, onEscape: onDismiss });

  // The page behind a modal holds still. Without this a drag on the dimmed backdrop scrolls a long form under it.
  useEffect(() => {
    openModals += 1;
    document.documentElement.style.overflow = "hidden";
    return () => {
      openModals -= 1;
      if (openModals === 0) {
        document.documentElement.style.overflow = "";
      }
    };
  }, []);

  const overlayClasses = ["modal-shell", `modal-shell--${variant}`, className].filter(Boolean).join(" ");
  const cardClasses = ["modal-shell__card", `modal-shell__card--${width}`, `modal-shell__card--${align}`, cardClassName]
    .filter(Boolean)
    .join(" ");

  return (
    <div ref={overlayRef} className={overlayClasses}>
      <div ref={cardRef} className={cardClasses} role="dialog" aria-modal="true" tabIndex={-1} {...rest}>
        {children}
      </div>
    </div>
  );
}
