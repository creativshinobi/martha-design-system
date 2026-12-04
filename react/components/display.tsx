import type { HTMLAttributes, ReactNode } from "react";
import { cx } from "../cx";

export type BadgeTone = "neutral" | "ai" | "author" | "success" | "warning" | "danger" | "info";

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: BadgeTone;
}

/** Non-interactive status or category. 1 to 3 words, no full stop. */
export function Badge({ tone = "neutral", className, ...rest }: BadgeProps) {
  return <span className={cx("m-badge", className)} data-tone={tone === "neutral" ? undefined : tone} {...rest} />;
}

export interface AvatarProps extends HTMLAttributes<HTMLSpanElement> {
  size?: "sm" | "md" | "lg";
  /** martha = ink star on sun. Never a human face for Martha. */
  kind?: "person" | "martha";
  /** Initials for a person, e.g. "AK". */
  initials?: string;
  /** Accessible name; defaults to "Martha" for kind="martha". */
  label?: string;
  children?: ReactNode;
}

/** Represents a person or Martha. */
export function Avatar({ size = "md", kind = "person", initials, label, className, children, ...rest }: AvatarProps) {
  const name = label ?? (kind === "martha" ? "Martha" : undefined);
  return (
    <span
      className={cx("m-avatar", className)}
      data-size={size === "md" ? undefined : size}
      data-kind={kind === "martha" ? "martha" : undefined}
      role={name ? "img" : undefined}
      aria-label={name}
      {...rest}
    >
      {kind === "martha" ? <span className="m-avatar__star" aria-hidden="true" /> : children ?? initials}
    </span>
  );
}
