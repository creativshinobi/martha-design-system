// divider (v2) — follows contracts/divider.contract.yaml, Figma page « Dividers ».
// Styles: build/dividers.css. Class names = Figma layer names.
import type { HTMLAttributes, ReactNode } from "react";
import { cx } from "../cx";

export interface DividerProps extends HTMLAttributes<HTMLElement> {
  /** horizontal (default) between groups · vertical between items on one line (toolbar). */
  orientation?: "horizontal" | "vertical";
  /** default = border/default · strong = border/strong, only between big zones of a page. */
  emphasis?: "default" | "strong";
  /** Figma label + label-text. Horizontal only: separates two ways of doing the same thing (« ou continuer avec »). */
  label?: ReactNode;
}

/** A 1 px line that separates groups of content. Space separates first; a divider only when space is not enough. */
export function Divider({ orientation = "horizontal", emphasis = "default", label, className, ...rest }: DividerProps) {
  const common = {
    "data-component": "divider",
    "data-orientation": orientation === "vertical" ? "vertical" : undefined,
    "data-emphasis": emphasis === "strong" ? "strong" : undefined,
  };
  if (orientation === "vertical")
    return <span className={cx("m-divider", className)} role="separator" aria-orientation="vertical" {...common} {...rest} />;
  if (label == null)
    return <hr className={cx("m-divider", className)} {...common} {...(rest as HTMLAttributes<HTMLHRElement>)} />;
  return (
    <div className={cx("m-divider", className)} role="separator" aria-label={typeof label === "string" ? label : undefined} {...common} {...rest}>
      <span className="m-divider__line-start" aria-hidden="true" />
      <span className="m-divider__label" aria-hidden={typeof label === "string" ? true : undefined}>{label}</span>
      <span className="m-divider__line-end" aria-hidden="true" />
    </div>
  );
}
