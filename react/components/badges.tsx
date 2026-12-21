// badge and tag (v2) — follow contracts/badge.contract.yaml and contracts/tag.contract.yaml,
// Figma page « Badges & tags ». Styles: build/badges.css. Class names = Figma layer names.
import { forwardRef, type ButtonHTMLAttributes, type HTMLAttributes, type ReactNode } from "react";
import { cx } from "../cx";
import { UiIconCheck, UiIconClose } from "../ui-icons";

// ---------------------------------------------------------------- badge
export type BadgeKind = "neutral" | "main" | "valid" | "attention" | "invalid";

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  /** neutral = a state without judgement · main = highlight · valid · attention · invalid. */
  kind?: BadgeKind;
  /** subtle (default) in lists and cards · solid when the status must stand out, at most one per card. */
  emphasis?: "subtle" | "solid";
  size?: "md" | "sm";
  /** Figma icon-end: optional, always on the right, never alone. A UiIcon*. */
  icon?: ReactNode;
  /** One to three words, no full stop. */
  children: ReactNode;
}

/** A status or a category the student cannot change. Never clickable. */
export function Badge({ kind = "neutral", emphasis = "subtle", size = "md", icon, className, children, ...rest }: BadgeProps) {
  return (
    <span className={cx("m-badge", className)} data-component="badge" data-kind={kind}
      data-emphasis={emphasis === "solid" ? "solid" : undefined} data-size={size === "sm" ? "sm" : undefined} {...rest}>
      <span className="m-badge__label">{children}</span>
      {icon && <span className="m-badge__icon-end" aria-hidden="true">{icon}</span>}
    </span>
  );
}

// ---------------------------------------------------------------- tag
export type TagSize = "lg" | "md" | "sm";

interface TagBase {
  size?: TagSize;
  /** Figma icon-start: rare, only when it really helps to recognise the option. */
  icon?: ReactNode;
  /** One or two words: what is filtered (« Articles »), not the action. */
  children: ReactNode;
}

export interface TagProps extends TagBase, Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children"> {
  /** Figma value=selected → aria-pressed. A filter tag is always a toggle. */
  pressed?: boolean;
  /** Figma remove: a keyword the student added. The tag becomes plain text with its own × button. */
  onRemove?: () => void;
  /** Name of the × for screen readers; default « Retirer <label> ». */
  removeLabel?: string;
}

/** A filter or short choice turned on and off, or a removable keyword (onRemove). */
export const Tag = forwardRef<HTMLButtonElement, TagProps>(function Tag(
  { size, icon, pressed = false, onRemove, removeLabel, disabled, className, children, type = "button", ...rest }, ref,
) {
  const inner = (
    <>
      <span className="m-tag__check" aria-hidden="true"><UiIconCheck /></span>
      {icon && <span className="m-tag__icon-start" aria-hidden="true">{icon}</span>}
      <span className="m-tag__label">{children}</span>
    </>
  );
  if (onRemove) {
    const name = removeLabel ?? `Retirer ${typeof children === "string" ? children : ""}`.trim();
    return (
      <span className={cx("m-tag", className)} data-component="tag" data-size={size} aria-disabled={disabled || undefined}>
        {inner}
        <button type="button" className="m-tag__remove" aria-label={name} onClick={onRemove} disabled={disabled}><UiIconClose aria-hidden="true" /></button>
      </span>
    );
  }
  return (
    <button ref={ref} type={type} className={cx("m-tag", className)} data-component="tag" data-size={size}
      aria-pressed={pressed} disabled={disabled} {...rest}>
      {inner}
    </button>
  );
});

export interface TagGroupProps extends HTMLAttributes<HTMLDivElement> {
  /** Title of the group (« Filtrer par type »), announced to screen readers. */
  label?: string;
  /** Mobile filter bar: scrolls horizontally instead of wrapping. */
  scroll?: boolean;
}

export function TagGroup({ label, scroll, className, children, ...rest }: TagGroupProps) {
  return <div role="group" aria-label={label} className={cx("m-tag-group", className)} data-scroll={scroll || undefined} {...rest}>{children}</div>;
}
