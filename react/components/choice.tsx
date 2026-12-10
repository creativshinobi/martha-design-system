import { forwardRef, useId, useState, type ChangeEvent, type DragEvent, type InputHTMLAttributes, type ReactNode } from "react";
import { cx } from "../cx";

/* --------------------------------------------------------------- ChoiceCard */

export interface ChoiceCardProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "title" | "type"> {
  title: ReactNode;
  /** One line under the title: what this choice means for the student. */
  description?: ReactNode;
  /** 36 px Martha icon. */
  icon?: ReactNode;
  /** Top-right, usually a Badge (« Conseillé »). */
  meta?: ReactNode;
  /** Shown under the description when the choice costs credits, e.g. « 1 crédit par phrase ». */
  cost?: ReactNode;
  /** radio = one choice in a group (same name). checkbox = several. */
  type?: "radio" | "checkbox";
}

/**
 * A large selectable option with a title and a description.
 * Used where a plain Radio is not enough: onboarding, choosing a mode, choosing an analysis level.
 */
export const ChoiceCard = forwardRef<HTMLInputElement, ChoiceCardProps>(function ChoiceCard(
  { title, description, icon, meta, cost, type = "radio", className, id, ...rest },
  ref,
) {
  const auto = useId();
  const fid = id ?? auto;
  return (
    <label className={cx("m-choice", className)} htmlFor={fid}>
      <input ref={ref} id={fid} type={type} aria-describedby={description ? `${fid}-d` : undefined} {...rest} />
      <span className="m-choice__box">
        {icon ? <span className="m-choice__icon" aria-hidden="true">{icon}</span> : null}
        <span className="m-choice__title" style={icon ? undefined : { gridColumn: "1 / 3" }}>{title}</span>
        {meta ? <span className="m-choice__meta">{meta}</span> : <span />}
        {description ? <span className="m-choice__desc" id={`${fid}-d`} style={icon ? undefined : { gridColumn: "1 / -1" }}>{description}</span> : null}
        {cost ? <span className="m-choice__cost" style={icon ? undefined : { gridColumn: "1 / -1" }}>{cost}</span> : null}
      </span>
    </label>
  );
});

/* ------------------------------------------------------------- FileDropzone */

export interface FileDropzoneProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "onChange"> {
  /** e.g. « Word, PDF, ODT, RTF · 50 Mo max ». */
  hint?: ReactNode;
  /** What happened + what to do, e.g. « Ce fichier dépasse 50 Mo. Exporte-le en PDF ou coupe-le en deux. » */
  error?: ReactNode;
  icon?: ReactNode;
  onFiles?: (files: File[]) => void;
}

/** Add a file by dropping it or browsing. The whole zone is the file input, so it works with keyboard and screen readers. */
export const FileDropzone = forwardRef<HTMLInputElement, FileDropzoneProps>(function FileDropzone(
  { hint, error, icon, onFiles, className, id, ...rest },
  ref,
) {
  const auto = useId();
  const fid = id ?? auto;
  const [dragging, setDragging] = useState(false);
  const pick = (list: FileList | null) => onFiles?.(list ? Array.from(list) : []);
  return (
    <div
      className={cx("m-dropzone", className)}
      data-dragging={dragging || undefined}
      data-state={error ? "error" : undefined}
      onDragOver={(e: DragEvent) => { e.preventDefault(); setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={(e: DragEvent) => { e.preventDefault(); setDragging(false); pick(e.dataTransfer.files); }}
    >
      {icon ? <span className="m-dropzone__icon" aria-hidden="true">{icon}</span> : null}
      <label className="m-dropzone__label" htmlFor={fid}>Glisse ton fichier ici ou <u>parcours tes fichiers</u></label>
      {hint ? <span className="m-dropzone__hint" id={`${fid}-h`}>{hint}</span> : null}
      {error ? <span className="m-dropzone__error" id={`${fid}-e`} role="alert">{error}</span> : null}
      <input
        ref={ref}
        id={fid}
        type="file"
        aria-describedby={[hint ? `${fid}-h` : "", error ? `${fid}-e` : ""].filter(Boolean).join(" ") || undefined}
        aria-invalid={error ? true : undefined}
        onChange={(e: ChangeEvent<HTMLInputElement>) => pick(e.target.files)}
        {...rest}
      />
    </div>
  );
});
