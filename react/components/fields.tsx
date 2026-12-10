import { forwardRef, useId, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from "react";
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

export interface TextFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "size"> {
  /** Always visible, never replaced by the placeholder. */
  label: string;
  hint?: ReactNode;
  /** Replaces the hint. What happened + what to do. */
  error?: ReactNode;
  /** 20 px icon inside the field, before the text (e.g. search). Decorative. */
  icon?: ReactNode;
}

/** Single-line text input. The placeholder is an example, never an instruction. */
export const TextField = forwardRef<HTMLInputElement, TextFieldProps>(function TextField(
  { label, hint, error, icon, id, className, maxLength, value, defaultValue, ...rest },
  ref,
) {
  const autoId = useId();
  const fid = id ?? autoId;
  const len = String(value ?? defaultValue ?? "").length;
  const input = (
      <input
        ref={ref}
        id={fid}
        className="m-field__control"
        aria-invalid={error ? true : undefined}
        aria-describedby={describe(fid, hint, error)}
        maxLength={maxLength}
        value={value}
        defaultValue={defaultValue}
        {...rest}
      />
  );
  return (
    <FieldShell id={fid} label={label} hint={hint} error={error} count={maxLength ? `${len}/${maxLength}` : undefined} className={className}>
      {icon ? <span className="m-field__wrap"><span className="m-field__icon" aria-hidden="true">{icon}</span>{input}</span> : input}
    </FieldShell>
  );
});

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

export interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type"> {
  label: ReactNode;
}

/** Toggle an independent option inside a form. */
export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(function Checkbox({ label, className, ...rest }, ref) {
  return (
    <label className={cx("m-check", className)}>
      <input ref={ref} type="checkbox" {...rest} />
      <span className="m-check__box" aria-hidden="true" />
      {label}
    </label>
  );
});

export interface RadioProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type"> {
  /** Group radios with the same name, inside a fieldset with a legend. */
  name: string;
  label: ReactNode;
}

/** Pick one option among 2 to 4. */
export const Radio = forwardRef<HTMLInputElement, RadioProps>(function Radio({ label, className, ...rest }, ref) {
  return (
    <label className={cx("m-check", className)} data-type="radio">
      <input ref={ref} type="radio" {...rest} />
      <span className="m-check__box" aria-hidden="true" />
      {label}
    </label>
  );
});

export interface SwitchProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "role"> {
  label: ReactNode;
}

/** Turn on a setting that takes effect immediately. */
export const Switch = forwardRef<HTMLInputElement, SwitchProps>(function Switch({ label, className, ...rest }, ref) {
  return (
    <label className={cx("m-switch", className)}>
      <input ref={ref} type="checkbox" role="switch" {...rest} />
      <span className="m-switch__track" aria-hidden="true" />
      {label}
    </label>
  );
});
