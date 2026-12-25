import { createContext, useContext, useId, type ComponentProps, type ReactNode } from "react";
import { cx } from "./cx";

export type Tone = "neutral" | "blue" | "green" | "red" | "yellow" | "cyan" | "purple" | "orange" | "magenta";

export interface ButtonProps extends ComponentProps<"button"> {
  tone?: Tone;
  variant?: "outline" | "solid" | "ghost";
  size?: "sm" | "xs";
  /** Disables the button and shows a spinner in place of `leading`. */
  loading?: boolean;
  /** Stretch to the container width, like the desktop sidebar workflow buttons. */
  block?: boolean;
  leading?: ReactNode;
}

export function Button({
  tone = "neutral", variant = "outline", size = "sm", loading = false, block,
  leading, disabled, type = "button", className, children, ...props
}: ButtonProps) {
  return (
    <button {...props} type={type} disabled={disabled || loading} aria-busy={loading || undefined}
      data-tone={tone} data-variant={variant} data-size={size}
      className={cx("tr-button", block && "tr-button-block", className)}>
      {loading ? <span className="tr-spinner" aria-hidden="true" /> : leading}
      {children}
    </button>
  );
}

export interface IconButtonProps extends ButtonProps {
  "aria-label": string;
}

export function IconButton({ className, ...props }: IconButtonProps) {
  return <Button {...props} className={cx("tr-icon-button", className)} />;
}

interface FieldContextValue {
  id: string;
  describedBy?: string;
  invalid: boolean;
}
const FieldContext = createContext<FieldContextValue | null>(null);

export interface FieldProps extends Omit<ComponentProps<"div">, "id"> {
  label: ReactNode;
  /** Id for the wrapped control; generated when omitted. */
  controlId?: string;
  description?: ReactNode;
  error?: ReactNode;
  required?: boolean;
}

/** Labels one control and wires its description and error with ARIA. */
export function Field({ controlId, label, description, error, required, className, children, ...props }: FieldProps) {
  const generated = useId();
  const id = controlId ?? generated;
  const descriptionId = description ? `${id}-description` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  return (
    <div {...props} className={cx("tr-field", className)}>
      <label htmlFor={id} className="tr-field-label">
        {label}
        {required && <span aria-hidden="true" className="tr-field-required"> *</span>}
      </label>
      <FieldContext.Provider value={{
        id, invalid: !!error,
        describedBy: [descriptionId, errorId].filter(Boolean).join(" ") || undefined,
      }}>
        {children}
      </FieldContext.Provider>
      {description && <p id={descriptionId} className="tr-field-description">{description}</p>}
      {error && <p id={errorId} className="tr-field-error" role="alert">{error}</p>}
    </div>
  );
}

type FieldControlProps = Pick<ComponentProps<"input">, "id" | "aria-describedby" | "aria-invalid" | "required">;

function useFieldControl<T extends FieldControlProps>(props: T): T {
  const field = useContext(FieldContext);
  if (!field) return props;
  return {
    ...props,
    id: props.id ?? field.id,
    "aria-invalid": props["aria-invalid"] ?? (field.invalid || undefined),
    "aria-describedby": [props["aria-describedby"], field.describedBy].filter(Boolean).join(" ") || undefined,
  };
}

export function TextInput({ className, type = "text", ...props }: ComponentProps<"input">) {
  return <input {...useFieldControl(props)} type={type} className={cx("tr-input", className)} />;
}

export function TextArea({ className, ...props }: ComponentProps<"textarea">) {
  return <textarea {...useFieldControl(props)} className={cx("tr-input", "tr-textarea", className)} />;
}

export function Select({ className, ...props }: ComponentProps<"select">) {
  return <select {...useFieldControl(props)} className={cx("tr-input", "tr-select", className)} />;
}

export interface CheckboxProps extends Omit<ComponentProps<"input">, "type" | "children"> {
  /** Inline label rendered next to the box. */
  children?: ReactNode;
}

export function Checkbox({ children, className, ...props }: CheckboxProps) {
  const input = <input {...useFieldControl(props)} type="checkbox" className={cx("tr-checkbox-input", className)} />;
  return children ? <label className="tr-checkbox">{input}<span>{children}</span></label> : input;
}
