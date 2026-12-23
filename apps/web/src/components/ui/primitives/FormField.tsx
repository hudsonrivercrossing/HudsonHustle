import { useLanguage } from "../../../app/language";
import type { HTMLAttributes, ReactNode, JSX } from "react";

interface FormFieldProps extends HTMLAttributes<HTMLElement> {
  as?: "label" | "div";
  label: string;
  children: ReactNode;
  helper?: ReactNode;
  error?: ReactNode;
}

export function FormField({ as = "label", label, children, helper, error, className, ...rest }: FormFieldProps): JSX.Element {
  const classes = ["field", "form-field", error ? "form-field--error" : "", className].filter(Boolean).join(" ");
  const Component = as;
  const { t } = useLanguage();

  return (
    <Component className={classes} {...rest}>
      <span className="field__label form-field__label">{t(label)}</span>
      <span className="field__control form-field__control">{children}</span>
      {error ? <span className="field__hint form-field__hint form-field__error">{error}</span> : helper ? <span className="field__hint form-field__hint">{typeof helper === "string" ? t(helper) : helper}</span> : null}
    </Component>
  );
}
