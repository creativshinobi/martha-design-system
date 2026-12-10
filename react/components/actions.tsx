import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from "react";
import { cx } from "../cx";
import { GeneratingStar } from "./ai";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";
export type ButtonSize = "sm" | "md" | "lg";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** primary = tangerine, only one per screen. danger is reserved for irreversible actions. */
  variant?: ButtonVariant;
  /** md = 44 px (touch target). lg for the mobile CTA at the bottom of the screen. */
  size?: ButtonSize;
  fullWidth?: boolean;
  /** Replaces the icon with the generating star; the label stays visible. */
  loading?: boolean;
  /** 20 px Martha icon, before the label. */
  icon?: ReactNode;
  /** pill = fully rounded, for shortcut rows (e.g. « Relire », « Anti-plagiat » under a document). */
  shape?: "default" | "pill";
}

/** Trigger an action. UI copy: infinitive or first-person verb; include the price if the action costs credits. */
export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = "primary", size = "md", shape = "default", fullWidth, loading, icon, className, children, disabled, type = "button", ...rest },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      className={cx("m-btn", className)}
      data-variant={variant}
      data-size={size === "md" ? undefined : size}
      data-shape={shape === "pill" ? "pill" : undefined}
      data-full={fullWidth || undefined}
      data-loading={loading || undefined}
      aria-busy={loading || undefined}
      disabled={disabled}
      {...rest}
    >
      {loading ? <GeneratingStar /> : icon}
      {children}
    </button>
  );
});

export interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** Required: icon-only buttons need an accessible name. */
  label: string;
  icon: ReactNode;
}

/** Compact secondary action shown as an icon. 44×44 hit area. */
export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(function IconButton(
  { label, icon, className, type = "button", ...rest },
  ref,
) {
  return (
    <button ref={ref} type={type} className={cx("m-icon-btn", className)} aria-label={label} title={label} {...rest}>
      {icon}
    </button>
  );
});

export interface TagProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  pressed?: boolean;
}

/** Selectable filter. */
export const Tag = forwardRef<HTMLButtonElement, TagProps>(function Tag({ pressed = false, className, type = "button", ...rest }, ref) {
  return <button ref={ref} type={type} className={cx("m-tag", className)} aria-pressed={pressed} {...rest} />;
});
