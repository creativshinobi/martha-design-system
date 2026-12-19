// icon-button (v2) — follows contracts/icon-button.contract.yaml and the Figma set « icon-button » (page Buttons).
// main-button without its label: same kinds, sizes, colours and focus, round. Styles: build/buttons.css.
// Figma « state » is driven by the browser and attributes: disabled → inactive, loading → fetching,
// pressed → checked (aria-pressed, ghost and neutral only).
import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from "react";
import { cx } from "../cx";
import type { MainButtonKind, MainButtonSize } from "./main-button";

export interface IconButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children"> {
  /** Required: the action as a verb (« Fermer », « Plus d’options »). Becomes aria-label and the tooltip. */
  label: string;
  /** A Martha icon (UiIcon*). Decorative: the label carries the meaning. */
  icon: ReactNode;
  /** Same roles as MainButton. Most icon-buttons are ghost (default) or neutral. */
  kind?: MainButtonKind;
  /** Leave empty to follow the responsive mode. Never sm on a touch screen. */
  size?: MainButtonSize;
  /** Toggle (Figma state=checked): ghost and neutral only. */
  pressed?: boolean;
  /** Figma state=fetching: the loader replaces the icon. */
  loading?: boolean;
}

const Ring = () => (
  <svg viewBox="0 0 20 20" aria-hidden="true" focusable="false">
    <path d="M10 0a10 10 0 1 1-10 10h2.8A7.2 7.2 0 1 0 10 2.8V0Z" fill="currentColor" />
  </svg>
);

export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(function IconButton(
  { label, icon, kind = "ghost", size, pressed, loading = false, type = "button", className, title, onClick, ...rest },
  ref,
) {
  const toggle = pressed !== undefined && (kind === "ghost" || kind === "neutral");
  return (
    <button
      ref={ref}
      type={type}
      className={cx("m-icon-button", className)}
      data-component="icon-button"
      data-kind={kind}
      data-size={size}
      aria-label={label}
      title={title ?? label}
      aria-pressed={toggle ? pressed : undefined}
      aria-busy={loading || undefined}
      onClick={loading ? (e) => e.preventDefault() : onClick}
      {...rest}
    >
      {loading
        ? <span className="m-icon-button__fetching-indicator" aria-hidden="true"><Ring /></span>
        : <span className="m-icon-button__icon" aria-hidden="true"><span className="m-icon-button__glyph">{icon}</span></span>}
    </button>
  );
});
