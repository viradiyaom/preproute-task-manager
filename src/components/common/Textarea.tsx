import { forwardRef, type TextareaHTMLAttributes } from "react";
import { cx } from "utils";

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  required?: boolean;
  hint?: string;
}

const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ label, error, required, hint, id, className, rows = 4, ...rest }, ref) => {
    const textareaId = id || rest.name;

    return (
      <div>
        {label && (
          <label className="field-label" htmlFor={textareaId}>
            {label}
            {required && <span className="text-danger-600 ml-0.5">*</span>}
          </label>
        )}
        <textarea
          ref={ref}
          id={textareaId}
          rows={rows}
          className={cx("field-input h-auto py-3 resize-y", error && "has-error", className)}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${textareaId}-error` : undefined}
          {...rest}
        />
        {error && (
          <p className="field-error" id={`${textareaId}-error`}>
            {error}
          </p>
        )}
        {!error && hint && <p className="field-hint">{hint}</p>}
      </div>
    );
  },
);

Textarea.displayName = "Textarea";

export default Textarea;
