import { useLanguage } from "../../../app/language";
import type { ReactNode, JSX } from "react";

/** How a state is weighted: a plain fact, something happening, something awaited, a caution, a failure. */
export type StateSurfaceTone = "neutral" | "active" | "waiting" | "warning" | "danger";

interface StateSurfaceProps {
  tone?: StateSurfaceTone;
  eyebrow: string;
  headline: string;
  copy?: string | null;
  action?: ReactNode;
  rightSlot?: ReactNode;
  className?: string;
  testId?: string;
}

export function StateSurface({
  tone = "neutral",
  eyebrow,
  headline,
  copy,
  action,
  rightSlot,
  className,
  testId
}: StateSurfaceProps): JSX.Element {
  const { t } = useLanguage();
  const classes = ["state-surface", `state-surface--${tone}`, className].filter(Boolean).join(" ");

  return (
    <section className={classes} role={tone === "danger" ? "alert" : "status"} data-testid={testId}>
      <div className="state-surface__body">
        <span className="state-surface__eyebrow">{t(eyebrow)}</span>
        <strong className="state-surface__headline">{t(headline)}</strong>
        {copy ? <span className="state-surface__copy">{t(copy)}</span> : null}
      </div>
      {rightSlot ? <div className="state-surface__aside">{rightSlot}</div> : null}
      {action ? <div className="state-surface__actions">{action}</div> : null}
    </section>
  );
}
