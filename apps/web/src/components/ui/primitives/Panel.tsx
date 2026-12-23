import type { HTMLAttributes, ReactNode, JSX } from "react";

export const panelVariants = ["neutral", "info", "private", "danger"] as const;
export type PanelVariant = (typeof panelVariants)[number];

interface PanelProps extends HTMLAttributes<HTMLElement> {
  as?: "section" | "div" | "aside" | "main";
  variant?: PanelVariant;
  children: ReactNode;
}

export function Panel({
  as = "section",
  variant = "neutral",
  className,
  children,
  ...rest
}: PanelProps): JSX.Element {
  const Component = as;
  const classes = ["panel", `panel--${variant}`, className].filter(Boolean).join(" ");
  return (
    <Component className={classes} {...rest}>
      {children}
    </Component>
  );
}
