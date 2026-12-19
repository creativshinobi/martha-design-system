import { forwardRef, type ButtonHTMLAttributes } from "react";
import { cx } from "../cx";

export interface TagProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  pressed?: boolean;
}

/** Selectable filter. */
export const Tag = forwardRef<HTMLButtonElement, TagProps>(function Tag({ pressed = false, className, type = "button", ...rest }, ref) {
  return <button ref={ref} type={type} className={cx("m-tag", className)} aria-pressed={pressed} {...rest} />;
});
