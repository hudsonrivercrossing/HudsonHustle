import { useLanguage } from "../../../app/language";
import type { HTMLAttributes, ReactNode, JSX } from "react";

export type BadgeTone = "neutral" | "info" | "success" | "warning" | "danger";

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: BadgeTone;
  children: ReactNode;
}

export function Badge({ tone = "neutral", className, children, ...rest }: BadgeProps): JSX.Element {
  const { t } = useLanguage();
  const classes = ["system-chip", `system-chip--${tone}`, className].filter(Boolean).join(" ");
  return (
    <span className={classes} data-tone={tone} {...rest}>
      {typeof children === "string" ? t(children) : children}
    </span>
  );
}
