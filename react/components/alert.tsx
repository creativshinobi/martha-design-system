// alert (v2) — follows contracts/alert.contract.yaml, Figma page « Alerts ».
// Styles: build/alerts.css. Class names = Figma layer names.
import type { HTMLAttributes, ReactNode } from "react";
import { cx } from "../cx";
import { MainButton } from "./main-button";
import { IconButton } from "./icon-button";
import { Link } from "./link";
import { UiIconInfoCircle, UiIconSparkle, UiIconCheckCircle, UiIconTriangleExclamation, UiIconExclamationCircle, UiIconClose } from "../ui-icons";

export type AlertKind = "neutral" | "info" | "main" | "valid" | "attention" | "invalid";

export interface AlertAction {
  label: string;
  onClick?: () => void;
}

export interface AlertProps extends Omit<HTMLAttributes<HTMLDivElement>, "title"> {
  /** neutral · info (Iris) · main · valid · attention · invalid — same meanings as the badge. */
  kind?: AlertKind;
  /** md (default, pages) · sm (forms, auth card). */
  size?: "md" | "sm";
  /** Figma title + title-text. Optional: a form message often has none. */
  title?: ReactNode;
  /** Figma description (required): what happens and what to do. */
  children: ReactNode;
  /** Figma actions: an inverted button, for an action inside Martha. */
  action?: AlertAction;
  /** Figma ghost-button: a second, lighter action (« Plus tard »). Only with action. */
  ghostAction?: AlertAction;
  /** Figma link: only to leave Martha (opens in a new tab, with the external arrow). */
  link?: { label: string; href: string };
  /** Figma close: shows the × button. */
  onClose?: () => void;
  closeLabel?: string;
  /** Another Martha icon instead of the kind's icon. */
  icon?: ReactNode;
}

const ICONS: Record<AlertKind, () => ReactNode> = {
  neutral: () => <UiIconInfoCircle />, info: () => <UiIconInfoCircle />, main: () => <UiIconSparkle />,
  valid: () => <UiIconCheckCircle />, attention: () => <UiIconTriangleExclamation />, invalid: () => <UiIconExclamationCircle />,
};

/** What happens, and what to do. Stays on screen until the situation changes. */
export function Alert({ kind = "neutral", size = "md", title, children, action, ghostAction, link, onClose, closeLabel = "Fermer", icon, className, ...rest }: AlertProps) {
  const urgent = kind === "invalid" || kind === "attention";
  const btn = "sm" as const;
  return (
    <div className={cx("m-alert", className)} data-component="alert" data-kind={kind === "neutral" ? undefined : kind}
      data-size={size === "sm" ? "sm" : undefined} role={urgent ? "alert" : "status"} {...rest}>
      <span className="m-alert__icon-tile" aria-hidden="true"><span className="m-alert__icon-tile-content">{icon ?? ICONS[kind]()}</span></span>
      <div className="m-alert__content">
        {title != null && <p className="m-alert__title">{title}</p>}
        <p className="m-alert__description">{children}</p>
        {link && <Link href={link.href} size="sm" external>{link.label}</Link>}
        {action && (
          <div className="m-alert__actions">
            <MainButton kind="inverted" size={btn} onClick={action.onClick}>{action.label}</MainButton>
            {ghostAction && <MainButton kind="ghost" size={btn} onClick={ghostAction.onClick}>{ghostAction.label}</MainButton>}
          </div>
        )}
      </div>
      {onClose && <IconButton className="m-alert__close" label={closeLabel} size="sm" icon={<UiIconClose />} onClick={onClose} />}
    </div>
  );
}
