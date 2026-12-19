// main-button (v2) — follows contracts/main-button.contract.yaml and the Figma set « main-button » (page Buttons).
// Props mirror the Figma properties: kind, size, label (children), icon-start, icon-end.
// Figma « state » is driven by the browser (hover, pressed, focus) and by attributes:
// disabled → inactive, loading → fetching (aria-busy, loader on the right in place of icon-end).
// Styles: build/buttons.css. Tokens: build/tokens.css only.
import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from "react";
import { cx } from "../cx";

export type MainButtonKind = "main" | "inverted" | "neutral" | "ghost" | "destructive";
export type MainButtonSize = "lg" | "md" | "sm";

export interface MainButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children"> {
  /** How much the action weighs. main = the one action of the screen, never two per screen. */
  kind?: MainButtonKind;
  /** Leave empty to follow the responsive mode: mobile lg · desktop md · desktop-compact sm. Never sm on a touch screen. */
  size?: MainButtonSize;
  /** The verb, « tu » form. A paid action shows its price: « Continuer – 3 100 FCFA ». */
  children: string;
  /** Left slot: the context (flag, file, book, sparkle…). Decorative, the label carries the meaning. */
  iconStart?: ReactNode;
  /** Right slot: the action (arrow, download, send…). Hidden while loading. */
  iconEnd?: ReactNode;
  /** Figma state=fetching: the loader replaces icon-end, the label stays, clicks are ignored. */
  loading?: boolean;
  fullWidth?: boolean;
}

const Ring = () => (
  <svg viewBox="0 0 20 20" aria-hidden="true" focusable="false">
    <path d="M10 0a10 10 0 1 1-10 10h2.8A7.2 7.2 0 1 0 10 2.8V0Z" fill="currentColor" />
  </svg>
);

const Slot = ({ part, children }: { part: "icon-start" | "icon-end"; children: ReactNode }) => (
  <span className={`m-main-button__${part}`} aria-hidden="true">
    <span className="m-main-button__glyph">{children}</span>
  </span>
);

export const MainButton = forwardRef<HTMLButtonElement, MainButtonProps>(function MainButton(
  { kind = "main", size, children, iconStart, iconEnd, loading = false, fullWidth = false, type = "button", className, onClick, ...rest },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      className={cx("m-main-button", className)}
      data-component="main-button"
      data-kind={kind}
      data-size={size}
      data-full-width={fullWidth || undefined}
      aria-busy={loading || undefined}
      onClick={loading ? (e) => e.preventDefault() : onClick}
      {...rest}
    >
      {iconStart ? <Slot part="icon-start">{iconStart}</Slot> : null}
      <span className="m-main-button__label">{children}</span>
      {iconEnd && !loading ? <Slot part="icon-end">{iconEnd}</Slot> : null}
      {loading ? <span className="m-main-button__fetching-indicator" aria-hidden="true"><Ring /></span> : null}
    </button>
  );
});
