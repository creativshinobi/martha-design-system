import { useId, type HTMLAttributes, type ReactNode } from "react";
import { cx } from "../cx";

export interface DialogProps extends Omit<HTMLAttributes<HTMLDivElement>, "title"> {
  title: ReactNode;
  /** Secondary first, primary last (primary ends up on the right). */
  actions?: ReactNode;
  children?: ReactNode;
  /** sheet = bottom sheet on mobile (full width, top corners rounded, grab handle). */
  variant?: "dialog" | "sheet";
}

/**
 * The dialog surface. Asks for a decision before going on.
 * Wrap it in your overlay of choice (native <dialog>, Radix…) to get focus trapping and Escape to close.
 */
export function Dialog({ title, actions, variant = "dialog", className, children, ...rest }: DialogProps) {
  const id = useId();
  return (
    <div className={cx("m-dialog", className)} data-variant={variant === "sheet" ? "sheet" : undefined} role="dialog" aria-modal="true" aria-labelledby={id} {...rest}>
      <h3 className="m-dialog__title" id={id}>{title}</h3>
      {children}
      {actions ? <div className="m-dialog__actions">{actions}</div> : null}
    </div>
  );
}

/** A short hint on hover or focus. Never essential information. */
export function Tooltip({ className, ...rest }: HTMLAttributes<HTMLSpanElement>) {
  return <span className={cx("m-tooltip", className)} role="tooltip" {...rest} />;
}
