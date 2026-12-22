// Field archetype v2 — text-field, password-field, phone-field, email-field, code-field.
// Each component follows its contract (contracts/<name>.contract.yaml) and its Figma set (page « Inputs »).
// Props mirror the Figma properties: size, feedback, optional, hint. Figma « state » is driven by the
// browser (hover, focus) and by native attributes (disabled → inactive, readOnly → read-only).
// Styles: build/fields.css. Tokens: build/tokens.css only.
import { forwardRef, useId, useRef, useState, type InputHTMLAttributes, type ReactNode } from "react";
import { cx } from "../cx";
import { FlagCM } from "../icons";

export type FieldSize = "lg" | "md" | "sm";

// UI icons from the Figma « Icons » page (same names). currentColor: the CSS gives the colour token.
const svg = (d: string) => (
  <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false"><path d={d} fill="currentColor" /></svg>
);
const ICON = {
  lightbulb: "M18 9.43997C18.03 11.4 17.0701 12.9201 15.8701 14.3101C15.3961 14.8651 14.9731 15.396 14.7271 16.052C14.6831 16.169 14.5769 16.25 14.4529 16.25H12.55C12.384 16.25 12.25 16.116 12.25 15.95V13.3101L14.03 11.5301C14.32 11.2401 14.32 10.76 14.03 10.47C13.74 10.18 13.26 10.18 12.97 10.47L11.5 11.94L10.03 10.47C9.74003 10.18 9.25997 10.18 8.96997 10.47C8.67997 10.76 8.67997 11.2401 8.96997 11.5301L10.75 13.3101V15.95C10.75 16.116 10.616 16.25 10.45 16.25H8.53491C8.41091 16.25 8.30596 16.17 8.26196 16.054C8.00696 15.386 7.57409 14.8451 7.09009 14.2801C6.00009 13.0001 5 11.39 5 9.50003C5 5.85003 8.00994 2.90003 11.6899 3.00003C15.1199 3.10003 17.94 6.01997 18 9.43997ZM14.2 17.75C14.082 17.75 8.91805 17.75 8.80005 17.75C8.50005 17.75 8.5 18 8.5 18C8.5 19 8.83988 19.75 9.37988 20.25C9.91988 20.75 10.67 21 11.5 21C12.33 21 13.0801 20.75 13.6201 20.25C14.1601 19.75 14.5 19 14.5 18C14.5 18 14.5 17.75 14.2 17.75Z",
  "info-circle": "M12 2C6.477 2 2 6.477 2 12C2 17.523 6.477 22 12 22C17.523 22 22 17.523 22 12C22 6.477 17.523 2 12 2ZM12.75 16.5C12.75 16.914 12.414 17.25 12 17.25C11.586 17.25 11.25 16.914 11.25 16.5V11.929C11.25 11.515 11.586 11.179 12 11.179C12.414 11.179 12.75 11.515 12.75 11.929V16.5ZM12.02 9.5C11.468 9.5 11.0149 9.052 11.0149 8.5C11.0149 7.948 11.458 7.5 12.01 7.5H12.02C12.573 7.5 13.02 7.948 13.02 8.5C13.02 9.052 12.572 9.5 12.02 9.5Z",
  "check-circle": "M12 2C6.48 2 2 6.48 2 12C2 17.52 6.48 22 12 22C17.52 22 22 17.52 22 12C22 6.48 17.52 2 12 2ZM16.03 10.2L11.36 14.86C11.22 15.01 11.03 15.08 10.83 15.08C10.64 15.08 10.45 15.01 10.3 14.86L7.97 12.53C7.68 12.24 7.68 11.76 7.97 11.47C8.26 11.18 8.74 11.18 9.03 11.47L10.83 13.27L14.97 9.14001C15.26 8.84001 15.74 8.84001 16.03 9.14001C16.32 9.43001 16.32 9.90001 16.03 10.2Z",
  eye: "M14.75 12C14.75 13.517 13.517 14.75 12 14.75C10.483 14.75 9.25004 13.517 9.25004 12C9.25004 11.651 9.32196 11.32 9.44096 11.012C9.63496 11.166 9.86903 11.272 10.136 11.272C10.763 11.272 11.272 10.763 11.272 10.136C11.272 9.86899 11.166 9.63492 11.012 9.44092C11.32 9.32192 11.651 9.25 12 9.25C13.517 9.25 14.75 10.483 14.75 12ZM20.5921 13.4771C19.3651 15.5311 16.609 19 12 19C7.39104 19 4.635 15.5311 3.408 13.4771C2.864 12.5671 2.864 11.4329 3.408 10.5229C4.635 8.46895 7.39104 5 12 5C16.609 5 19.3651 8.46895 20.5921 10.5229C21.1361 11.4329 21.1361 12.5671 20.5921 13.4771ZM16.25 12C16.25 9.657 14.344 7.75 12 7.75C9.65604 7.75 7.75004 9.657 7.75004 12C7.75004 14.343 9.65604 16.25 12 16.25C14.344 16.25 16.25 14.343 16.25 12Z",
  "eye-closed": "M21.948 9.31596C21.936 9.35296 21.2291 11.3732 19.3291 13.1832L20.833 15.4461C21.139 15.9061 21.014 16.5271 20.554 16.8331C20.383 16.9461 20.192 17 20.001 17C19.678 17 19.359 16.843 19.167 16.554L17.749 14.42C17.071 14.848 16.289 15.2121 15.407 15.4891L15.971 17.7601C16.104 18.2961 15.778 18.839 15.242 18.972C15.161 18.992 15.08 19.001 15 19.001C14.552 19.001 14.144 18.697 14.03 18.242L13.4509 15.9131C12.9889 15.9681 12.509 16.001 12 16.001C11.491 16.001 11.0111 15.9681 10.5491 15.9131L9.96998 18.242C9.85698 18.697 9.44901 19.001 9.00001 19.001C8.92001 19.001 8.83907 18.992 8.75807 18.972C8.22207 18.839 7.89606 18.2961 8.02906 17.7601L8.59303 15.4891C7.71203 15.2131 6.92899 14.848 6.25099 14.42L4.83302 16.554C4.64102 16.844 4.32203 17 3.99903 17C3.80903 17 3.61706 16.9461 3.44606 16.8331C2.98606 16.5271 2.861 15.9061 3.167 15.4461L4.67091 13.1832C2.77091 11.3732 2.06401 9.35296 2.05201 9.31596C1.87701 8.79196 2.16009 8.22607 2.68409 8.05107C3.21109 7.87507 3.77201 8.15798 3.94801 8.67998C3.99201 8.80998 4.67295 10.6961 6.53395 12.1861C6.53495 12.1871 6.53612 12.188 6.53712 12.189C7.77812 13.181 9.53701 14 12 14C14.463 14 16.2229 13.182 17.4629 12.189C17.4639 12.188 17.4651 12.1871 17.4661 12.1861C19.3271 10.6961 20.008 8.80998 20.052 8.67998C20.23 8.15798 20.8031 7.88 21.3191 8.054C21.8411 8.23 22.123 8.79296 21.948 9.31596Z",
  at: "M12 2C6.486 2 2 6.486 2 12C2 17.514 6.486 22 12 22C12.553 22 13 21.552 13 21C13 20.448 12.553 20 12 20C7.589 20 4 16.411 4 12C4 7.589 7.589 4 12 4C16.411 4 20 7.589 20 12C20 13.486 18.99 15 18 15C17.075 15 16.5 14.234 16.5 13V8.5C16.5 7.948 16.053 7.5 15.5 7.5C15.021 7.5 14.64 7.84299 14.542 8.29199C13.818 7.79399 12.943 7.5 12 7.5C9.519 7.5 7.5 9.519 7.5 12C7.5 14.481 9.519 16.5 12 16.5C13.186 16.5 14.258 16.03 15.063 15.278C15.729 16.441 16.887 17 18 17C20.357 17 22 14.365 22 12C22 6.486 17.514 2 12 2ZM12 14.5C10.621 14.5 9.5 13.378 9.5 12C9.5 10.622 10.621 9.5 12 9.5C13.379 9.5 14.5 10.622 14.5 12C14.5 13.378 13.379 14.5 12 14.5Z",
} as const;
const Icon = ({ name, className }: { name: keyof typeof ICON; className?: string }) => (
  <span className={className} style={{ display: "inline-grid" }}>{svg(ICON[name])}</span>
);

// ---------------------------------------------------------------------------
// Shared shell: label-row › control › hint, exactly the Figma layers.
// ---------------------------------------------------------------------------
interface ShellProps {
  component: "text-field" | "password-field" | "phone-field" | "email-field";
  id: string;
  label: string;
  optional?: boolean;
  size?: FieldSize;
  feedback?: "default" | "valid" | "invalid";
  inactive?: boolean;
  readOnly?: boolean;
  strength?: Strength;
  labelEnd?: ReactNode;          // replaces the optional marker (password-field confirm: match-message)
  prefix?: ReactNode;            // prefix-chip content
  trailing?: ReactNode;          // status icon or show / hide button
  meter?: boolean;
  hint?: ReactNode;
  hintIcon?: keyof typeof ICON;   // none on an error: the icon is already in the control
  live?: boolean;                // announce the hint (errors, strength, match)
  className?: string;
  children: ReactNode;           // the _value-chip
}

function Shell(p: ShellProps) {
  return (
    <div
      className={cx("m-input", p.className)}
      data-component={p.component}
      data-size={p.size}
      data-feedback={p.feedback && p.feedback !== "default" ? p.feedback : undefined}
      data-inactive={p.inactive || undefined}
      data-read-only={p.readOnly || undefined}
      data-strength={p.strength && p.strength !== "none" ? p.strength : undefined}
    >
      <div className="m-input__label-row">
        <label className="m-input__label" htmlFor={p.id}>{p.label}</label>
        {p.labelEnd ?? (p.optional ? <span className="m-input__optional-marker">Facultatif</span> : null)}
      </div>
      <div className="m-input__control">
        {p.prefix ? <span className="m-input__prefix-chip">{p.prefix}</span> : null}
        <span className="m-input__value">{p.children}</span>
        {p.meter ? <span className="m-input__meter" aria-hidden="true" /> : null}
        {p.trailing}
      </div>
      {p.hint ? (
        <div className="m-input__hint" id={`${p.id}-hint`} aria-live={p.live ? "polite" : undefined}>
          {p.hintIcon ? <Icon name={p.hintIcon} /> : null}
          <span className="m-input__hint-text">{p.hint}</span>
        </div>
      ) : null}
    </div>
  );
}

// _value-chip: hugs the text. data-value feeds the invisible copy that sizes the chip.
function useValue(value: InputHTMLAttributes<HTMLInputElement>["value"], defaultValue: InputHTMLAttributes<HTMLInputElement>["defaultValue"]) {
  const [inner, setInner] = useState(String(defaultValue ?? ""));
  const current = value !== undefined ? String(value) : inner;
  return { current, track: (v: string) => value === undefined && setInner(v) };
}

export interface FieldBaseProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "size" | "type"> {
  /** Always visible, never replaced by the placeholder. */
  label: string;
  /** Figma « optional »: shows « Facultatif ». Required is the default. */
  optional?: boolean;
  /** Figma « size ». Leave empty to follow the responsive mode (mobile lg · desktop md · desktop-compact sm). */
  size?: FieldSize;
  /** Error message: sets feedback=invalid. Say what, then what to do. */
  error?: ReactNode;
}

const describedBy = (id: string, has: boolean) => (has ? `${id}-hint` : undefined);

// ---------------------------------------------------------------------------
// text-field
// ---------------------------------------------------------------------------
export interface TextFieldProps extends FieldBaseProps {
  /** Help under the field (lightbulb). How or why, one sentence. Replaced by the error. */
  hint?: ReactNode;
}

/** text-field — single-line input. The placeholder is an example, never an instruction. */
export const TextField = forwardRef<HTMLInputElement, TextFieldProps>(function TextField(
  { label, optional, size, error, hint, id, className, value, defaultValue, onChange, placeholder, disabled, readOnly, ...rest }, ref,
) {
  const auto = useId(); const fid = id ?? auto;
  const v = useValue(value, defaultValue);
  const message = error ?? hint;
  return (
    <Shell component="text-field" id={fid} label={label} optional={optional} size={size} className={className}
      feedback={error ? "invalid" : "default"} inactive={disabled} readOnly={readOnly}
      trailing={error ? <Icon name="info-circle" className="m-input__status-icon" /> : null}
      hint={message} hintIcon={error ? undefined : "lightbulb"} live={!!error}>
      <span className="m-input__value-chip" data-value={v.current || placeholder || ""} data-empty={!v.current || undefined}>
        <input ref={ref} id={fid} className="m-input__value-text" size={1} type="text" value={value} defaultValue={defaultValue}
          placeholder={placeholder} disabled={disabled} readOnly={readOnly}
          aria-invalid={error ? true : undefined} aria-describedby={describedBy(fid, !!message)}
          onChange={(e) => { v.track(e.target.value); onChange?.(e); }} {...rest} />
      </span>
    </Shell>
  );
});

// ---------------------------------------------------------------------------
// email-field — phone-field model, @ in the prefix-chip, hint only on error
// ---------------------------------------------------------------------------
export type EmailFieldProps = Omit<FieldBaseProps, "label"> & { label?: string };

/** email-field — e-mail address. The hint only appears when needed (error). */
export const EmailField = forwardRef<HTMLInputElement, EmailFieldProps>(function EmailField(
  { label = "Adresse e-mail", optional, size, error, id, className, value, defaultValue, onChange, placeholder = "Ex. : awa.ndiaye@gmail.com", disabled, readOnly, ...rest }, ref,
) {
  const auto = useId(); const fid = id ?? auto;
  const v = useValue(value, defaultValue);
  return (
    <Shell component="email-field" id={fid} label={label} optional={optional} size={size} className={className}
      feedback={error ? "invalid" : "default"} inactive={disabled} readOnly={readOnly}
      prefix={<Icon name="at" />}
      trailing={error ? <Icon name="info-circle" className="m-input__status-icon" /> : null}
      hint={error} live>
      <span className="m-input__value-chip" data-value={v.current || placeholder} data-empty={!v.current || undefined}>
        <input ref={ref} id={fid} className="m-input__value-text" size={1} type="email" inputMode="email" autoComplete="email"
          autoCapitalize="off" spellCheck={false} value={value} defaultValue={defaultValue} placeholder={placeholder}
          disabled={disabled} readOnly={readOnly} aria-invalid={error ? true : undefined} aria-describedby={describedBy(fid, !!error)}
          onChange={(e) => { v.track(e.target.value); onChange?.(e); }} {...rest} />
      </span>
    </Shell>
  );
});

// ---------------------------------------------------------------------------
// phone-field — Cameroon by default (+237)
// ---------------------------------------------------------------------------
export interface PhoneFieldProps extends Omit<FieldBaseProps, "label"> {
  label?: string;
  /** Text alternative of the flag. Default « Cameroun, +237 ». */
  countryLabel?: string;
}

/** phone-field — phone number with the country flag. Format by pairs after the first digit. */
export const PhoneField = forwardRef<HTMLInputElement, PhoneFieldProps>(function PhoneField(
  { label = "Numéro de téléphone", optional, size, error, countryLabel = "Cameroun, +237", id, className, value, defaultValue, onChange, placeholder = "Ex. : 6 96 89 58 36", disabled, readOnly, ...rest }, ref,
) {
  const auto = useId(); const fid = id ?? auto;
  const v = useValue(value, defaultValue);
  return (
    <Shell component="phone-field" id={fid} label={label} optional={optional} size={size} className={className}
      feedback={error ? "invalid" : "default"} inactive={disabled} readOnly={readOnly}
      prefix={<><FlagCM size={24} /><span className="m-visually-hidden">{countryLabel}</span></>}
      trailing={error ? <Icon name="info-circle" className="m-input__status-icon" /> : null}
      hint={error} live>
      <span className="m-input__value-chip" data-value={v.current || placeholder} data-empty={!v.current || undefined}>
        <input ref={ref} id={fid} className="m-input__value-text" size={1} type="tel" inputMode="tel" autoComplete="tel"
          value={value} defaultValue={defaultValue} placeholder={placeholder} disabled={disabled} readOnly={readOnly}
          aria-invalid={error ? true : undefined} aria-describedby={describedBy(fid, !!error)}
          onChange={(e) => { v.track(e.target.value); onChange?.(e); }} {...rest} />
      </span>
    </Shell>
  );
});

// ---------------------------------------------------------------------------
// password-field — kind new (strength) · confirm (match)
// ---------------------------------------------------------------------------
export type Strength = "none" | "weak" | "fair" | "strong";

export interface PasswordFieldProps extends Omit<FieldBaseProps, "error" | "label"> {
  /** Default: « Mot de passe » (new, current) · « Confirme ton mot de passe » (confirm). */
  label?: string;
  /** Figma « kind ». new = create (strength meter) · confirm = type it again (match) · current = sign in (no meter). */
  kind?: "new" | "confirm" | "current";
  /** kind=new. Computed by the app (e.g. zxcvbn). The meter shows while the field has focus. */
  strength?: Strength;
  /** kind=new. Time to guess, shown in the hint: « Temps pour le deviner : {guessTime} ». */
  guessTime?: string;
  /** kind=confirm: default = not compared yet, or left after a match (the validation disappears on purpose).
   *  kind=current: invalid = wrong password, after sending (« Mot de passe incorrect »). */
  feedback?: "default" | "valid" | "invalid";
}

/** password-field — create, confirm or enter a password (sign in); shows how hard it is to guess and whether the confirmation matches. */
export const PasswordField = forwardRef<HTMLInputElement, PasswordFieldProps>(function PasswordField(
  { kind = "new", label, optional, size, strength = "none", guessTime, feedback = "default", id, className, value, defaultValue, onChange, placeholder, disabled, readOnly, ...rest }, ref,
) {
  const auto = useId(); const fid = id ?? auto;
  const v = useValue(value, defaultValue);
  const [revealed, setRevealed] = useState(false);
  const isNew = kind === "new";
  const isCurrent = kind === "current";
  const hasEye = isNew || isCurrent;
  const text = label ?? (kind === "confirm" ? "Confirme ton mot de passe" : "Mot de passe");
  const ph = placeholder ?? (kind === "confirm" ? "Saisis-le une deuxième fois" : "Saisis ton mot de passe");
  const masked = revealed ? v.current : "•".repeat(v.current.length);
  const fb = isNew ? "default" : isCurrent ? (feedback === "invalid" ? "invalid" : "default") : feedback;
  const hint = isNew && strength !== "none" && guessTime ? <>Temps pour le deviner : <strong>{guessTime}</strong></> : null;
  const match = !isNew && fb !== "default"
    ? <span className="m-input__match-message" aria-live="polite">{isCurrent ? "Mot de passe incorrect" : fb === "valid" ? "Identiques" : "Pas identiques"}</span>
    : undefined;
  const eye = (
    <button type="button" className="m-input__icon-button" aria-pressed={revealed} aria-controls={fid}
      aria-label={revealed ? "Masquer le mot de passe" : "Afficher le mot de passe"} onClick={() => setRevealed((r) => !r)}>
      {svg(ICON[revealed ? "eye" : "eye-closed"])}
    </button>
  );
  const status = fb === "valid" ? <Icon name="check-circle" className="m-input__status-icon" />
    : fb === "invalid" ? <Icon name="info-circle" className="m-input__status-icon" /> : null;
  return (
    <Shell component="password-field" id={fid} label={text} optional={optional} size={size} className={className}
      feedback={fb} inactive={disabled} readOnly={readOnly} strength={isNew ? strength : "none"} meter={isNew}
      labelEnd={match}
      trailing={hasEye ? <>{status}{eye}</> : status}
      hint={hint} hintIcon="lightbulb" live>
      <span className="m-input__value-chip" data-value={masked || ph} data-empty={!v.current || undefined}>
        <input ref={ref} id={fid} className="m-input__value-text" size={1} type={revealed ? "text" : "password"} autoComplete={isCurrent ? "current-password" : "new-password"}
          value={value} defaultValue={defaultValue} placeholder={ph} disabled={disabled} readOnly={readOnly}
          aria-invalid={fb === "invalid" ? true : undefined} aria-describedby={describedBy(fid, !!hint)}
          onChange={(e) => { v.track(e.target.value); onChange?.(e); }} {...rest} />
      </span>
    </Shell>
  );
});

// ---------------------------------------------------------------------------
// code-field — six _code-cell and one native input (paste and the mail app's suggestion fill every digit)
// ---------------------------------------------------------------------------
const CODE_LENGTH = 6;

export interface CodeFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "size" | "type" | "value" | "defaultValue" | "onChange" | "maxLength"> {
  /** Default « Code de vérification ». */
  label?: string;
  /** Figma « label » off: hidden visually, still read by screen readers (the screen title already says it). */
  labelHidden?: boolean;
  /** Figma « size ». Leave empty to follow the responsive mode (mobile lg · desktop md · desktop-compact sm). */
  size?: FieldSize;
  /** Help under the cells. Default « Colle le code ou saisis-le chiffre par chiffre. » · false hides it (Figma « hint » off). */
  hint?: ReactNode | false;
  /** Sets feedback=invalid: every cell in red, the message replaces the hint. Clear it when the student types again. */
  error?: ReactNode;
  /** Sets feedback=valid (« Code vérifié. »), just before moving on. */
  valid?: boolean;
  value?: string;
  defaultValue?: string;
  /** Digits only, at most six. */
  onChange?: (code: string) => void;
  /** Called once, when the sixth digit is in. */
  onComplete?: (code: string) => void;
}

/** code-field — the 6-digit code sent by e-mail to verify an address. */
export const CodeField = forwardRef<HTMLInputElement, CodeFieldProps>(function CodeField(
  { label = "Code de vérification", labelHidden, size, hint, error, valid, id, className, value, defaultValue, onChange, onComplete, disabled, onFocus, onBlur, onKeyDown, ...rest }, ref,
) {
  const auto = useId(); const fid = id ?? auto;
  const clean = (v: string) => v.replace(/\D/g, "").slice(0, CODE_LENGTH);
  const [inner, setInner] = useState(clean(defaultValue ?? ""));
  const code = value !== undefined ? clean(value) : inner;
  const [focused, setFocused] = useState(false);
  const [editing, setEditing] = useState<number | null>(null);   // a completed digit being corrected
  const input = useRef<HTMLInputElement | null>(null);
  const last = useRef(code);
  const setRef = (el: HTMLInputElement | null) => {
    input.current = el;
    if (typeof ref === "function") ref(el); else if (ref) ref.current = el;
  };
  const commit = (next: string) => {
    if (value === undefined) setInner(next);
    onChange?.(next);
    if (next.length === CODE_LENGTH && next !== last.current) onComplete?.(next);
    last.current = next;
  };
  const feedback = error ? "invalid" : valid ? "valid" : "default";
  const message = error ?? (valid ? "Code vérifié." : hint === false ? null : hint ?? "Colle le code ou saisis-le chiffre par chiffre.");
  const cells = Array.from({ length: CODE_LENGTH }, (_, i) => {
    const done = i < code.length;
    const state = focused && editing === i && done ? "focus-completed"
      : done ? "completed"
      : focused && editing === null && i === code.length ? "focus" : "empty";
    return (
      <span key={i} className="m-input__code-cell" data-state={state} aria-hidden="true"
        onMouseDown={(e) => {
          if (disabled) return;
          e.preventDefault();
          input.current?.focus();
          setEditing(i < code.length ? i : null);    // a completed cell: correct this digit · an empty one: go on typing
        }}>
        <span className="m-input__code-content">
          {state === "focus" ? <span className="m-input__caret" /> : done ? code[i] : null}
        </span>
      </span>
    );
  });
  return (
    <div className={cx("m-input", className)} data-component="code-field" data-size={size}
      data-feedback={feedback !== "default" ? feedback : undefined} data-inactive={disabled || undefined}>
      <div className={cx("m-input__label-row", labelHidden && "m-visually-hidden")}>
        <label className="m-input__label" htmlFor={fid}>{label}</label>
      </div>
      <div className="m-input__cells">
        <input ref={setRef} id={fid} className="m-input__code-input" type="text" inputMode="numeric" pattern="[0-9]*"
          autoComplete="one-time-code" value={code} disabled={disabled}
          aria-invalid={error ? true : undefined} aria-describedby={message ? `${fid}-hint` : undefined}
          onFocus={(e) => { setFocused(true); onFocus?.(e); }}
          onBlur={(e) => { setFocused(false); setEditing(null); onBlur?.(e); }}
          onKeyDown={(e) => {
            onKeyDown?.(e);
            if (editing === null || e.defaultPrevented) return;
            if (/^\d$/.test(e.key)) {                       // replace the digit being corrected, then move on
              e.preventDefault();
              commit(code.slice(0, editing) + e.key + code.slice(editing + 1));
              setEditing(editing + 1 < code.length ? editing + 1 : null);
            } else if (e.key === "ArrowLeft") { e.preventDefault(); setEditing(Math.max(0, editing - 1)); }
            else if (e.key === "ArrowRight") { e.preventDefault(); setEditing(editing + 1 < code.length ? editing + 1 : null); }
            else if (e.key === "Escape") setEditing(null);
          }}
          onChange={(e) => { setEditing(null); commit(clean(e.target.value)); }} {...rest} />
        {cells}
      </div>
      {message ? (
        <div className="m-input__hint" id={`${fid}-hint`} aria-live={error || valid ? "polite" : undefined}>
          <Icon name={valid && !error ? "check-circle" : "info-circle"} />
          <span className="m-input__hint-text">{message}</span>
        </div>
      ) : null}
    </div>
  );
});
