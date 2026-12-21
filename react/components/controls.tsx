// checkbox, radio, switch (v2) — follow contracts/{checkbox,radio,switch}.contract.yaml and the Figma
// page « Controls ». Styles: build/controls.css. Class names = Figma layer names.
// Figma « state » comes from the browser and attributes: hover and focus from the browser,
// inactive = disabled, feedback=invalid = invalid (aria-invalid). The native input stays in the DOM.
import { createContext, forwardRef, useContext, useEffect, useId, useImperativeHandle, useRef, type FieldsetHTMLAttributes, type InputHTMLAttributes, type ReactNode } from "react";
import { cx } from "../cx";
import { UiIconCheck } from "../ui-icons";

export type ControlSize = "lg" | "md" | "sm";

interface ControlBase extends Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "size" | "children"> {
  /** The option, in the positive (« Recevoir un rappel »). */
  label: ReactNode;
  /** A second line under the label (Figma show-description). Becomes the input's description. */
  description?: ReactNode;
  /** Figma feedback=invalid: red rim; the description should say what to do. */
  invalid?: boolean;
  /** Leave empty to follow the responsive mode. Never sm on a touch screen. */
  size?: ControlSize;
}

function useDescription(description: ReactNode, id?: string) {
  const auto = useId();
  const inputId = id ?? auto;
  return { inputId, descId: description ? `${inputId}-description` : undefined };
}

// ---------------------------------------------------------------- checkbox
export interface CheckboxProps extends ControlBase {
  /** Figma value=indeterminate: a parent box whose children are partly ticked. Set by JS on the input. */
  indeterminate?: boolean;
}

/** Choose one or more independent options, or accept a statement. */
export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(function Checkbox(
  { label, description, invalid, size, indeterminate = false, className, id, ...rest }, ref,
) {
  const inner = useRef<HTMLInputElement>(null);
  useImperativeHandle(ref, () => inner.current as HTMLInputElement);
  useEffect(() => { if (inner.current) inner.current.indeterminate = indeterminate; }, [indeterminate]);
  const { inputId, descId } = useDescription(description, id);
  return (
    <label className={cx("m-checkbox", className)} data-component="checkbox" data-size={size} htmlFor={inputId}>
      <input ref={inner} id={inputId} type="checkbox" className="m-checkbox__input"
        aria-invalid={invalid || undefined} aria-describedby={descId} {...rest} />
      <span className="m-checkbox__control-slot" aria-hidden="true">
        <span className="m-checkbox__control">
          <span className="m-checkbox__glyph"><UiIconCheck /></span>
          <span className="m-checkbox__dash" />
        </span>
      </span>
      <span className="m-checkbox__text">
        <span className="m-checkbox__label">{label}</span>
        {description && <span className="m-checkbox__description" id={descId}>{description}</span>}
      </span>
    </label>
  );
});

// ---------------------------------------------------------------- radio
interface GroupCtx { name: string; size?: ControlSize; invalid?: boolean; value?: string; onChange?: (value: string) => void; disabled?: boolean }
const RadioGroupContext = createContext<GroupCtx | null>(null);

export interface RadioProps extends ControlBase {
  /** Required outside a RadioGroup; inside, the group gives it. */
  name?: string;
  value?: string;
}

/** Pick exactly one option among 2 to 5. Always inside a RadioGroup (fieldset + legend). */
export const Radio = forwardRef<HTMLInputElement, RadioProps>(function Radio(
  { label, description, invalid, size, className, id, name, value, checked, onChange, disabled, ...rest }, ref,
) {
  const g = useContext(RadioGroupContext);
  const { inputId, descId } = useDescription(description, id);
  const controlled = g?.value !== undefined && value !== undefined;
  return (
    <label className={cx("m-radio", className)} data-component="radio" data-size={size ?? g?.size} htmlFor={inputId}>
      <input ref={ref} id={inputId} type="radio" className="m-radio__input"
        name={name ?? g?.name} value={value}
        checked={controlled ? g!.value === value : checked}
        onChange={(e) => { onChange?.(e); if (g?.onChange && value !== undefined) g.onChange(value); }}
        disabled={disabled ?? g?.disabled}
        aria-invalid={(invalid ?? g?.invalid) || undefined} aria-describedby={descId} {...rest} />
      <span className="m-radio__control-slot" aria-hidden="true">
        <span className="m-radio__control"><span className="m-radio__glyph" /></span>
      </span>
      <span className="m-radio__text">
        <span className="m-radio__label">{label}</span>
        {description && <span className="m-radio__description" id={descId}>{description}</span>}
      </span>
    </label>
  );
});

export interface RadioGroupProps extends Omit<FieldsetHTMLAttributes<HTMLFieldSetElement>, "onChange"> {
  /** The question, shown as the legend (« Ton niveau »). */
  legend: ReactNode;
  name?: string;
  /** Controlled value; leave empty and use defaultChecked on a Radio for an uncontrolled group. */
  value?: string;
  onChange?: (value: string) => void;
  size?: ControlSize;
  /** A column by default; row only for 2 or 3 short answers (Oui / Non). */
  direction?: "column" | "row";
  /** Error message shown under the group; also turns every radio to feedback=invalid. */
  error?: ReactNode;
  children: ReactNode;
}

export function RadioGroup({ legend, name, value, onChange, size, direction = "column", error, disabled, className, children, ...rest }: RadioGroupProps) {
  const auto = useId();
  const errId = error ? `${auto}-error` : undefined;
  return (
    <fieldset className={cx("m-radio-group", className)} data-direction={direction === "row" ? "row" : undefined}
      aria-invalid={error ? true : undefined} aria-describedby={errId} disabled={disabled} {...rest}>
      <legend className="m-radio-group__legend">{legend}</legend>
      <RadioGroupContext.Provider value={{ name: name ?? auto, size, invalid: !!error, value, onChange, disabled }}>
        {children}
      </RadioGroupContext.Provider>
      {error && <p className="m-radio-group__error" id={errId}>{error}</p>}
    </fieldset>
  );
}

// ---------------------------------------------------------------- switch
export interface SwitchProps extends ControlBase {
  /** Figma show-label=false: the row around it carries the name (pass aria-label or aria-labelledby). */
  hideLabel?: boolean;
}

/** Turn a setting on or off with immediate effect. Never in a form with an « Enregistrer » button. */
export const Switch = forwardRef<HTMLInputElement, SwitchProps>(function Switch(
  { label, description, invalid, size, hideLabel = false, className, id, ...rest }, ref,
) {
  const { inputId, descId } = useDescription(description, id);
  return (
    <label className={cx("m-switch", className)} data-component="switch" data-size={size} htmlFor={inputId}>
      <input ref={ref} id={inputId} type="checkbox" role="switch" className="m-switch__input"
        aria-invalid={invalid || undefined} aria-describedby={descId}
        aria-label={hideLabel && typeof label === "string" ? label : undefined} {...rest} />
      <span className="m-switch__control-slot" aria-hidden="true">
        <span className="m-switch__track"><span className="m-switch__thumb" /></span>
      </span>
      {!hideLabel && (
        <span className="m-switch__text">
          <span className="m-switch__label">{label}</span>
          {description && <span className="m-switch__description" id={descId}>{description}</span>}
        </span>
      )}
    </label>
  );
});
