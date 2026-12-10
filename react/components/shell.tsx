import { useId, type HTMLAttributes, type ReactNode } from "react";
import { cx } from "../cx";

/* ---------------------------------------------------------------- StepBadge */

export interface StepBadgeProps extends HTMLAttributes<HTMLSpanElement> {
  /** Step label from the product glossary, e.g. « Cadrer ». */
  label: string;
  /** Step number (1-based). Shown in a dark circle. Optional when an icon is given. */
  index?: number;
  /** 18 px icon of the step. */
  icon?: ReactNode;
}

/**
 * Tells the student which step of the thesis a page or tool belongs to.
 * Neutral on purpose: steps are told apart by number, icon and label, not by colour.
 */
export function StepBadge({ label, index, icon, className, ...rest }: StepBadgeProps) {
  return (
    <span className={cx("m-step-badge", className)} {...rest}>
      {index !== undefined ? <span className="m-step-badge__index" aria-hidden="true">{index}</span> : icon}
      <span>{index !== undefined ? <span className="m-visually-hidden">Étape {index} · </span> : null}{label}</span>
    </span>
  );
}

/* --------------------------------------------------------------- PageHeader */

export interface Crumb {
  label: string;
  href?: string;
}

export interface PageHeaderProps extends Omit<HTMLAttributes<HTMLElement>, "title"> {
  title: ReactNode;
  /** One sentence: what the page does for the student. */
  description?: ReactNode;
  /** From the step to the current page. The last crumb is the current page. */
  breadcrumbs?: Crumb[];
  /** Usually a StepBadge, above the title. */
  eyebrow?: ReactNode;
  /** One primary Button at most, secondary actions before it. */
  actions?: ReactNode;
}

/** Top of every app page: where am I, what is this page for, what is the main action. */
export function PageHeader({ title, description, breadcrumbs, eyebrow, actions, className, ...rest }: PageHeaderProps) {
  return (
    <header className={cx("m-page-header", className)} {...rest}>
      {breadcrumbs?.length ? (
        <nav aria-label="Fil d’Ariane">
          <ol className="m-crumbs">
            {breadcrumbs.map((c, i) => {
              const last = i === breadcrumbs.length - 1;
              return (
                <li key={`${c.label}-${i}`}>
                  {last ? <span aria-current="page">{c.label}</span> : c.href ? <a href={c.href}>{c.label}</a> : <span>{c.label}</span>}
                </li>
              );
            })}
          </ol>
        </nav>
      ) : null}
      <div className="m-page-header__row">
        <div className="m-page-header__text">
          {eyebrow ? <div>{eyebrow}</div> : null}
          <h1 className="m-page-header__title">{title}</h1>
          {description ? <p className="m-page-header__desc">{description}</p> : null}
        </div>
        {actions ? <div className="m-page-header__actions">{actions}</div> : null}
      </div>
    </header>
  );
}

/* --------------------------------------------------------------- SidebarNav */

export interface NavItem {
  label: string;
  href: string;
  icon?: ReactNode;
  current?: boolean;
  /** Not available yet: shown greyed, not focusable as a link. */
  disabled?: boolean;
  /** A Badge after the label, e.g. « Nouveau ». */
  badge?: ReactNode;
}

export interface NavGroup {
  /** Step name, e.g. « Cadrer ». Omit for the top group (Accueil, Mes documents). */
  label?: string;
  items: NavItem[];
}

export interface SidebarNavProps extends HTMLAttributes<HTMLElement> {
  groups: NavGroup[];
  /** Above the groups, usually the logo. */
  header?: ReactNode;
  /** Pinned at the bottom: CreditBalance, then the account. */
  footer?: ReactNode;
  /** Accessible name of the navigation. */
  label?: string;
}

function NavLink({ item, className }: { item: NavItem; className: string }) {
  if (item.disabled) {
    return (
      <span className={className} aria-disabled="true">
        {item.icon}
        <span>{item.label}</span>
        {item.badge}
      </span>
    );
  }
  return (
    <a className={className} href={item.href} aria-current={item.current ? "page" : undefined}>
      {item.icon}
      <span>{item.label}</span>
      {item.badge}
    </a>
  );
}

/** Desktop navigation, grouped by step of the thesis. Replaces top tabs that overflow the screen. */
export function SidebarNav({ groups, header, footer, label = "Navigation principale", className, ...rest }: SidebarNavProps) {
  const base = useId();
  return (
    <nav className={cx("m-nav", className)} aria-label={label} {...rest}>
      {header}
      {groups.map((g, gi) => {
        const hid = `${base}-g${gi}`;
        return (
          <div className="m-nav__group" key={g.label ?? gi}>
            {g.label ? <p className="m-nav__group-label" id={hid}>{g.label}</p> : null}
            <ul className="m-nav__list" aria-labelledby={g.label ? hid : undefined}>
              {g.items.map((it) => (
                <li key={it.href}>
                  <NavLink item={it} className="m-nav__item" />
                </li>
              ))}
            </ul>
          </div>
        );
      })}
      {footer ? <div className="m-nav__footer">{footer}</div> : null}
    </nav>
  );
}

/* ---------------------------------------------------------------- BottomNav */

export interface BottomNavProps extends HTMLAttributes<HTMLElement> {
  /** 3 to 5 destinations, each with an icon and a one-word label. */
  items: NavItem[];
  label?: string;
}

/** Mobile navigation, fixed at the bottom of the screen. Labels always visible. */
export function BottomNav({ items, label = "Navigation principale", className, ...rest }: BottomNavProps) {
  return (
    <nav className={cx("m-bottom-nav", className)} aria-label={label} {...rest}>
      {items.map((it) => (
        <a key={it.href} className="m-bottom-nav__item" href={it.href} aria-current={it.current ? "page" : undefined}>
          <span className="m-bottom-nav__icon" aria-hidden="true">{it.icon}</span>
          <span>{it.label}</span>
        </a>
      ))}
    </nav>
  );
}

