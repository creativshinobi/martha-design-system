import { useId, type HTMLAttributes, type ReactNode } from "react";
import { cx } from "../cx";

/* ----------------------------------------------------------------- StepList */

export interface StepListProps extends HTMLAttributes<HTMLOListElement> {
  /** Each step: a bold verb, then what happens. 2 to 5 steps. */
  steps: Array<{ title: ReactNode; text?: ReactNode }>;
}

/** « Ce qui suit » / « Déroulement »: what will happen, in order, before the student starts a tool. */
export function StepList({ steps, className, ...rest }: StepListProps) {
  return (
    <ol className={cx("m-step-list", className)} {...rest}>
      {steps.map((s, i) => (
        <li className="m-step-list__item" key={i}>
          <span><b>{s.title}</b>{s.text ? <> · {s.text}</> : null}</span>
        </li>
      ))}
    </ol>
  );
}

/* ------------------------------------------------------------- DocumentCard */

export interface DocumentCardProps extends Omit<HTMLAttributes<HTMLElement>, "title"> {
  title: ReactNode;
  /** « Économie · Master · modifié il y a 2 h ». */
  meta?: ReactNode;
  /** Above the title, e.g. « Reprendre » (overline). */
  eyebrow?: ReactNode;
  /** Badge(s): status of the document. */
  status?: ReactNode;
  /** The one main action, a primary Button: « Ouvrir le document ». */
  action?: ReactNode;
  /** Next tools for this document: secondary pill Buttons. */
  shortcuts?: ReactNode;
}

/** A thesis document with its status, the action to open it and shortcuts to the next tools. */
export function DocumentCard({ title, meta, eyebrow, status, action, shortcuts, className, ...rest }: DocumentCardProps) {
  return (
    <article className={cx("m-doc-card", className)} {...rest}>
      <div className="m-doc-card__main">
        {eyebrow ? <span className="m-overline">{eyebrow}</span> : null}
        <h3 className="m-doc-card__title">{title}</h3>
        {meta ? <p className="m-doc-card__meta">{meta}</p> : null}
        {status ? <div className="m-doc-card__status">{status}</div> : null}
      </div>
      {action || shortcuts ? (
        <div className="m-doc-card__aside">
          {action}
          {shortcuts ? <div className="m-doc-card__shortcuts">{shortcuts}</div> : null}
        </div>
      ) : null}
    </article>
  );
}

/* ----------------------------------------------------------------- StatCard */

export interface StatCardProps extends HTMLAttributes<HTMLDivElement> {
  label: ReactNode;
  /** Already formatted: « 12 400 FCFA », « 3 sur 6 ». */
  value: ReactNode;
  hint?: ReactNode;
  icon?: ReactNode;
}

/** One key figure with its label. Values are formatted in French (space as thousands separator, FCFA after the amount). */
export function StatCard({ label, value, hint, icon, className, ...rest }: StatCardProps) {
  return (
    <div className={cx("m-stat", className)} {...rest}>
      {icon ? <span className="m-stat__icon" aria-hidden="true">{icon}</span> : null}
      <span className="m-stat__label" style={icon ? undefined : { gridColumn: "1 / -1" }}>{label}</span>
      <span className="m-stat__value" style={icon ? undefined : { gridColumn: "1 / -1" }}>{value}</span>
      {hint ? <span className="m-stat__hint" style={icon ? undefined : { gridColumn: "1 / -1" }}>{hint}</span> : null}
    </div>
  );
}

/* --------------------------------------------------------------- ScoreScale */

export interface ScoreBand {
  /** Upper bound (exclusive), except the last band which ends at max. */
  upTo: number;
  label: string;
  tone: "danger" | "warning" | "success";
}

export interface ScoreScaleProps extends HTMLAttributes<HTMLDivElement> {
  /** The score. Omit to show only the scale (« Lire l'indice »). */
  value?: number;
  max?: number;
  /** Ordered bands, from lowest to highest. */
  bands?: ScoreBand[];
  label?: ReactNode;
}

export const DEFAULT_BANDS: ScoreBand[] = [
  { upTo: 75, label: "Risqué", tone: "danger" },
  { upTo: 90, label: "À revoir", tone: "warning" },
  { upTo: 100, label: "Bon", tone: "success" },
];

/** A score out of 100 read against named thresholds. The verdict is written, never conveyed by colour alone. */
export function ScoreScale({ value, max = 100, bands = DEFAULT_BANDS, label, className, ...rest }: ScoreScaleProps) {
  const lid = useId();
  let from = 0;
  const ranges = bands.map((b) => { const r = { ...b, from }; from = b.upTo; return r; });
  const current = value === undefined ? undefined : ranges.find((b) => value < b.upTo) ?? ranges[ranges.length - 1];
  const pct = (n: number) => `${(Math.min(Math.max(n, 0), max) / max) * 100}%`;
  return (
    <div className={cx("m-score", className)} {...rest}>
      {label || value !== undefined ? (
        <div className="m-score__head">
          {label ? <span className="m-overline" id={lid}>{label}</span> : <span />}
          {value !== undefined ? <span className="m-score__value">{value}<small> / {max} · {current?.label}</small></span> : null}
        </div>
      ) : null}
      <div
        className="m-score__bar"
        role={value !== undefined ? "meter" : undefined}
        aria-valuemin={value !== undefined ? 0 : undefined}
        aria-valuemax={value !== undefined ? max : undefined}
        aria-valuenow={value}
        aria-labelledby={value !== undefined && label ? lid : undefined}
        aria-label={value !== undefined && !label ? "Score" : undefined}
        aria-valuetext={value !== undefined ? `${value} sur ${max}, ${current?.label}` : undefined}
        aria-hidden={value === undefined ? true : undefined}
      >
        {ranges.map((b) => <span key={b.label} className="m-score__band" data-tone={b.tone} style={{ width: pct(b.upTo - b.from) }} />)}
        {value !== undefined ? <span className="m-score__marker" style={{ left: pct(value) }} /> : null}
      </div>
      <ul className="m-score__legend">
        {ranges.map((b, i) => (
          <li key={b.label} style={i === ranges.length - 1 ? { textAlign: "right" } : i > 0 ? { textAlign: "center" } : undefined}>
            <b>{i === 0 ? `< ${b.upTo}` : i === ranges.length - 1 ? `≥ ${b.from}` : `${b.from}–${b.upTo - 1}`}</b>
            <span>{b.label}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ---------------------------------------------------------------------- Kbd */

/** A keyboard key in help text: « Appuie sur <Kbd>Tab</Kbd> pour garder la suggestion. » */
export function Kbd({ className, ...rest }: HTMLAttributes<HTMLElement>) {
  return <kbd className={cx("m-kbd", className)} {...rest} />;
}

