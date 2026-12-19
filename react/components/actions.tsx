import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from "react";
import { cx } from "../cx";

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
