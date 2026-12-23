// link (v2) — follows contracts/link.contract.yaml and the Figma set « link » (page Links).
// Takes the student somewhere; never an action (→ MainButton). Styles: build/controls.css.
// Figma « state » comes from the browser: hover and focus; inactive = disabled (aria-disabled, no href).
import { forwardRef, type AnchorHTMLAttributes, type ReactNode } from "react";
import { cx } from "../cx";
import { UiIconArrowUpRight } from "../ui-icons";

export type LinkKind = "main" | "subtle";
export type LinkSize = "lg" | "md" | "sm" | "xs";

export interface LinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  /** main (Mandarine) = the standard link · subtle = text colour, for footers and legal mentions, never in a paragraph. */
  kind?: LinkKind;
  /** Leave empty inside a paragraph: the link takes the size of the text around it. */
  size?: LinkSize;
  /** Inside a sentence: underlined at rest (Mandarine alone is 2.6:1 against the text). */
  inline?: boolean;
  /** Leaves Martha: opens a new tab, shows the ↗ arrow (Figma icon-end) and tells screen readers. */
  external?: boolean;
  /** Figma icon-end-swap: another Martha icon instead of the arrow. */
  iconEnd?: ReactNode;
  disabled?: boolean;
  /** Says where it goes: « Voir la charte de ton école », never « Clique ici ». */
  children: ReactNode;
}

export const Link = forwardRef<HTMLAnchorElement, LinkProps>(function Link(
  { kind = "main", size, inline = false, external = false, iconEnd, disabled = false, href, target, rel, className, children, ...rest }, ref,
) {
  const icon = iconEnd ?? (external ? <UiIconArrowUpRight /> : null);
  return (
    <a
      ref={ref}
      className={cx("m-link", className)}
      data-component="link"
      data-kind={kind}
      data-size={size}
      data-inline={inline || undefined}
      href={disabled ? undefined : href}
      aria-disabled={disabled || undefined}
      target={external ? "_blank" : target}
      rel={external ? "noopener noreferrer" : rel}
      {...rest}
    >
      <span className="m-link__label">{children}{external && <span className="m-visually-hidden"> (nouvel onglet)</span>}</span>
      {icon && <span className="m-link__icon-end" aria-hidden="true">{icon}</span>}
    </a>
  );
});
