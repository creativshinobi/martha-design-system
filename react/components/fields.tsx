import { forwardRef, useId, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from "react";
import { cx } from "../cx";

interface FieldShellProps {
  id: string;
  label: string;
  hint?: ReactNode;
  error?: ReactNode;
  count?: string;
  children: ReactNode;
  className?: string;
}

function FieldShell({ id, label, hint, error, count, children, className }: FieldShellProps) {
  const message = error ?? hint;
  return (
    <div className={cx("m-field", className)} data-invalid={error ? true : undefined}>
      <label className="m-field__label" htmlFor={id}>{label}</label>
      {children}
      {(message || count) && (
        <span className="m-field__hint" id={`${id}-hint`}>
          <span>{message}</span>
          {count && !error ? <span>{count}</span> : null}
        </span>
      )}
    </div>
  );
}

const describe = (id: string, hint?: ReactNode, error?: ReactNode) => (hint || error ? `${id}-hint` : undefined);

// TextField moved to ./inputs (field archetype v2, aligned with Figma and contracts/text-field.contract.yaml).

export interface TextAreaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string;
  hint?: ReactNode;
  error?: ReactNode;
}

/** Multi-line text input. */
export const TextArea = forwardRef<HTMLTextAreaElement, TextAreaProps>(function TextArea(
  { label, hint, error, id, className, rows = 4, maxLength, value, defaultValue, ...rest },
  ref,
) {
  const autoId = useId();
  const fid = id ?? autoId;
  const len = String(value ?? defaultValue ?? "").length;
  return (
    <FieldShell id={fid} label={label} hint={hint} error={error} count={maxLength ? `${len}/${maxLength}` : undefined} className={className}>
      <textarea
        ref={ref}
        id={fid}
        rows={rows}
        className="m-field__control"
        aria-invalid={error ? true : undefined}
        aria-describedby={describe(fid, hint, error)}
        maxLength={maxLength}
        value={value}
        defaultValue={defaultValue}
        {...rest}
      />
    </FieldShell>
  );
});

export interface SelectOption {
  value: string;
  label: string;
}

export interface SelectProps extends Omit<SelectHTMLAttributes<HTMLSelectElement>, "children"> {
  label: string;
  options: SelectOption[];
  hint?: ReactNode;
  error?: ReactNode;
}

/** Pick one option from a list of 5 to 15 items. Fewer than 5: Radio. */
export const Select = forwardRef<HTMLSelectElement, SelectProps>(function Select(
  { label, options, hint, error, id, className, ...rest },
  ref,
) {
  const autoId = useId();
  const fid = id ?? autoId;
  return (
    <FieldShell id={fid} label={label} hint={hint} error={error} className={className}>
      <select ref={ref} id={fid} className="m-field__control" aria-invalid={error ? true : undefined} aria-describedby={describe(fid, hint, error)} {...rest}>
        {options.map((o) => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>
    </FieldShell>
  );
});

