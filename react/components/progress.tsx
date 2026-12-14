import type { CSSProperties, HTMLAttributes, ReactNode } from "react";
import { cx } from "../cx";

export interface ProgressBarProps extends HTMLAttributes<HTMLDivElement> {
  /** 0 to 100. */
  value: number;
  label?: ReactNode;
}

/** Shows how far a task has gone. */
export function ProgressBar({ value, label, className, ...rest }: ProgressBarProps) {
  const v = Math.max(0, Math.min(100, value));
  return (
    <div className={cx("m-progress", className)} {...rest}>
      {label ? (
        <div className="m-progress__meta"><span>{label}</span><span>{Math.round(v)} %</span></div>
      ) : null}
      <div className="m-progress__track" role="progressbar" aria-valuenow={v} aria-valuemin={0} aria-valuemax={100} aria-label={typeof label === "string" ? label : undefined}>
        <div className="m-progress__fill" style={{ "--value": `${v}%` } as CSSProperties} />
      </div>
    </div>
  );
}

/** The 6 steps of the brand book « Mémoire de marque ». */
export const DEFAULT_STEPS = ["Cadrer", "Chercher", "Enquêter", "Rédiger", "Perfectionner", "Soutenir"];

export interface StepProgressProps extends HTMLAttributes<HTMLDivElement> {
  /** Proposed labels, to be validated by product. */
  steps?: string[];
  /** Index of the current step, starting at 0. */
  current: number;
}

/** The thesis journey, from title to defense (Progress value). Label « Étape 2 sur 6 · Chercher ». */
export function StepProgress({ steps = DEFAULT_STEPS, current, className, ...rest }: StepProgressProps) {
  return (
    <div className={cx("m-steps", className)} {...rest}>
      <span className="m-steps__label">Étape {current + 1} sur {steps.length} · {steps[current]}</span>
      <ol className="m-steps__list" style={{ "--count": steps.length } as CSSProperties}>
        {steps.map((s, i) => (
          <li key={s} className="m-steps__item" data-state={i < current ? "done" : i === current ? "current" : undefined} aria-current={i === current ? "step" : undefined}>
            <span>{s}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}
