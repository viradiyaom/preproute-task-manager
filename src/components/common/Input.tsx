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
      <div className="form-group">
        {label && (
          <label className="form-label" htmlFor={inputId}>
            {label}
            {required && <span className="required">*</span>}
          </label>
        )}
        <input
          ref={ref}
          id={inputId}
          className={cx("form-input", error && "has-error", className)}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${inputId}-error` : undefined}
          {...rest}
        />
        {error && (
          <span className="form-error" id={`${inputId}-error`}>
            {error}
          </span>
        )}
        {!error && hint && <span className="form-hint">{hint}</span>}
      </div>
    );
  },
);

Input.displayName = "Input";

export default Input;
