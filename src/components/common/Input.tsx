import { forwardRef, type InputHTMLAttributes } from "react";
import { cx } from "utils";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  required?: boolean;
  hint?: string;
}

const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, required, hint, id, className, ...rest }, ref) => {
    const inputId = id || rest.name;

    return (
      <div>
        {label && (
          <label className="field-label" htmlFor={inputId}>
            {label}
            {required && <span className="text-danger-600 ml-0.5">*</span>}
          </label>
        )}
        <input
          ref={ref}
          id={inputId}
          className={cx("field-input", error && "has-error", className)}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${inputId}-error` : undefined}
          {...rest}
        />
        {error && (
          <p className="field-error" id={`${inputId}-error`}>
            {error}
          </p>
        )}
        {!error && hint && <p className="field-hint">{hint}</p>}
      </div>
    );
  },
);

Input.displayName = "Input";

export default Input;
