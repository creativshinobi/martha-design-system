import type { CSSProperties, HTMLAttributes, ReactNode } from "react";
import { cx } from "../cx";

export type AlertTone = "info" | "success" | "warning" | "danger";

export interface AlertProps extends Omit<HTMLAttributes<HTMLDivElement>, "title"> {
  tone?: AlertTone;
  /** What happened. */
  title?: ReactNode;
  /** What comes next. */
  children?: ReactNode;
}

/** A message that stays until the situation changes. Never « Une erreur est survenue ». */
export function Alert({ tone = "info", title, className, children, ...rest }: AlertProps) {
  const urgent = tone === "danger" || tone === "warning";
  return (
    <div className={cx("m-alert", className)} data-tone={tone === "info" ? undefined : tone} role={urgent ? "alert" : "status"} {...rest}>
      <span className="m-alert__icon" aria-hidden="true" />
      <div>
        {title ? <strong className="m-alert__title">{title}</strong> : null}
        {children}
      </div>
    </div>
  );
}

export interface ToastProps extends HTMLAttributes<HTMLDivElement> {
  message: ReactNode;
  /** E.g. « Annuler ». */
  actionLabel?: string;
  onAction?: () => void;
}

/** Short confirmation of an action (5 s), optionally undoable. Blocking errors use Alert. */
export function Toast({ message, actionLabel, onAction, className, ...rest }: ToastProps) {
  return (
    <div className={cx("m-toast", className)} role="status" {...rest}>
      {message}
      {actionLabel ? <button type="button" className="m-toast__action" onClick={onAction}>{actionLabel}</button> : null}
    </div>
  );
}

export interface EmptyStateProps extends Omit<HTMLAttributes<HTMLDivElement>, "title"> {
  icon?: ReactNode;
  title: ReactNode;
  text?: ReactNode;
  /** Usually a primary Button giving the next step. */
  action?: ReactNode;
}

/** Fills a screen with no content yet: encourage, then give the next step. */
export function EmptyState({ icon, title, text, action, className, ...rest }: EmptyStateProps) {
  return (
    <div className={cx("m-empty", className)} {...rest}>
      {icon ? <span className="m-empty__art">{icon}</span> : null}
      <h3 className="m-empty__title">{title}</h3>
      {text ? <p className="m-empty__text">{text}</p> : null}
      {action}
    </div>
  );
}

export interface SkeletonProps extends HTMLAttributes<HTMLDivElement> {
  width?: CSSProperties["width"];
  height?: CSSProperties["height"];
}

/** Placeholder while known content loads. During AI generation, use GeneratingIndicator. */
export function Skeleton({ width = "100%", height = 16, className, style, ...rest }: SkeletonProps) {
  return <div className={cx("m-skeleton", className)} style={{ width, height, ...style }} aria-hidden="true" {...rest} />;
}
