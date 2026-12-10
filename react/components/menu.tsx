import { forwardRef, useRef, type ButtonHTMLAttributes, type HTMLAttributes, type KeyboardEvent, type ReactNode } from "react";
import { cx } from "../cx";

/* --------------------------------------------------------------------- Menu */

export interface MenuProps extends HTMLAttributes<HTMLDivElement> {
  /** Accessible name, e.g. « Actions sur la sélection ». */
  label: string;
}

/**
 * A list of actions that opens from a button (user menu, actions on a selection).
 * Up/Down arrows move between items, Home/End jump to the ends. Wrap it in your popover to position it and close on Escape.
 */
export function Menu({ label, className, children, onKeyDown, ...rest }: MenuProps) {
  const ref = useRef<HTMLDivElement>(null);
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(e);
    const items = Array.from(ref.current?.querySelectorAll<HTMLButtonElement>(".m-menu__item:not(:disabled)") ?? []);
    if (!items.length) return;
    const i = items.indexOf(document.activeElement as HTMLButtonElement);
    let next = -1;
    if (e.key === "ArrowDown") next = (i + 1) % items.length;
    else if (e.key === "ArrowUp") next = (i - 1 + items.length) % items.length;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = items.length - 1;
    if (next >= 0) { e.preventDefault(); items[next].focus(); }
  };
  return (
    <div ref={ref} className={cx("m-menu", className)} role="menu" aria-label={label} onKeyDown={onKey} {...rest}>
      {children}
    </div>
  );
}

export interface MenuItemProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  icon?: ReactNode;
  /** Right-aligned: a shortcut (Kbd) or a cost (« 2 crédits »). Actions that cost credits always show it. */
  hint?: ReactNode;
  tone?: "default" | "danger";
}

export const MenuItem = forwardRef<HTMLButtonElement, MenuItemProps>(function MenuItem(
  { icon, hint, tone = "default", className, children, type = "button", ...rest },
  ref,
) {
  return (
    <button ref={ref} type={type} role="menuitem" className={cx("m-menu__item", className)} data-tone={tone === "danger" ? "danger" : undefined} {...rest}>
      {icon}
      <span>{children}</span>
      {hint ? <span className="m-menu__hint">{hint}</span> : null}
    </button>
  );
});

/** Group title inside a Menu, e.g. « Avec Martha ». */
export function MenuLabel({ className, ...rest }: HTMLAttributes<HTMLParagraphElement>) {
  return <p className={cx("m-menu__label", className)} role="presentation" {...rest} />;
}

export function MenuSeparator({ className, ...rest }: HTMLAttributes<HTMLHRElement>) {
  return <hr className={cx("m-menu__sep", className)} role="separator" {...rest} />;
}

/* ---------------------------------------------------------------- CoachMark */

export interface CoachMarkProps extends Omit<HTMLAttributes<HTMLDivElement>, "title"> {
  title: ReactNode;
  children?: ReactNode;
  /** 1-based. */
  step: number;
  total: number;
  onNext?: () => void;
  onSkip?: () => void;
  /** Defaults to « Suivant », and « Terminer » on the last step. */
  nextLabel?: string;
}

/**
 * One step of a guided tour, pointing at a part of the screen.
 * Always skippable; once skipped or finished it must not come back on the next page.
 */
export function CoachMark({ title, children, step, total, onNext, onSkip, nextLabel, className, ...rest }: CoachMarkProps) {
  const last = step >= total;
  return (
    <div className={cx("m-coach", className)} role="dialog" aria-label={typeof title === "string" ? title : "Visite guidée"} {...rest}>
      <h3 className="m-coach__title">{title}</h3>
      {children ? <p className="m-coach__text">{children}</p> : null}
      <div className="m-coach__foot">
        <span className="m-coach__count">{step} sur {total}</span>
        <div className="m-coach__actions">
          {!last ? <button type="button" className="m-btn" data-variant="ghost" data-size="sm" onClick={onSkip}>Passer la visite</button> : null}
          <button type="button" className="m-btn" data-size="sm" onClick={onNext}>{nextLabel ?? (last ? "Terminer" : "Suivant")}</button>
        </div>
      </div>
    </div>
  );
}

/* ----------------------------------------------------------------- ToolTile */

export interface ToolTileProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  icon: ReactNode;
  label: string;
  /** « 5 crédits », « Gratuit ». Shown under the label: the cost is known before the click. */
  cost?: ReactNode;
  /** A Badge under the label, e.g. « Bientôt » (then also set disabled). */
  badge?: ReactNode;
}

/** A tool in the editor's tool panel. Put tiles in a `.m-tool-grid`. */
export const ToolTile = forwardRef<HTMLButtonElement, ToolTileProps>(function ToolTile(
  { icon, label, cost, badge, className, type = "button", ...rest },
  ref,
) {
  return (
    <button ref={ref} type={type} className={cx("m-tool-tile", className)} {...rest}>
      <span aria-hidden="true">{icon}</span>
      <span>{label}</span>
      {cost ? <span className="m-tool-tile__cost">{cost}</span> : null}
      {badge}
    </button>
  );
});

/* ------------------------------------------------------------------ Toolbar */

export interface ToolbarProps extends HTMLAttributes<HTMLDivElement> {
  /** Accessible name, e.g. « Mise en forme ». */
  label: string;
}

/** A row of IconButtons (formatting in the editor). Left/right arrows move between buttons. */
export function Toolbar({ label, className, onKeyDown, children, ...rest }: ToolbarProps) {
  const ref = useRef<HTMLDivElement>(null);
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(e);
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    const items = Array.from(ref.current?.querySelectorAll<HTMLButtonElement>("button:not(:disabled)") ?? []);
    const i = items.indexOf(document.activeElement as HTMLButtonElement);
    if (i < 0) return;
    e.preventDefault();
    items[(i + (e.key === "ArrowRight" ? 1 : -1) + items.length) % items.length].focus();
  };
  return (
    <div ref={ref} className={cx("m-toolbar", className)} role="toolbar" aria-label={label} onKeyDown={onKey} {...rest}>
      {children}
    </div>
  );
}

export function ToolbarSeparator() {
  return <span className="m-toolbar__sep" role="separator" aria-orientation="vertical" />;
}
