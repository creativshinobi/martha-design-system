import type { HTMLAttributes, ReactNode } from "react";
import { cx } from "../cx";

export interface CardProps extends Omit<HTMLAttributes<HTMLDivElement>, "title"> {
  title?: ReactNode;
  /** An interactive card holds a single link or button covering it, no nested clicks. */
  interactive?: boolean;
  icon?: ReactNode;
}

/** Groups related content on a surface. */
export function Card({ title, interactive, icon, className, children, ...rest }: CardProps) {
  return (
    <div className={cx("m-card", className)} data-interactive={interactive || undefined} {...rest}>
      {icon}
      {title ? <h3 className="m-card__title" style={icon ? { marginTop: "var(--m-space-3)" } : undefined}>{title}</h3> : null}
      {children}
    </div>
  );
}
