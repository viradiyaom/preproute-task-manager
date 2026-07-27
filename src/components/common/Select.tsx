import { forwardRef, type ReactNode, type SelectHTMLAttributes } from "react";
import { cx } from "utils";

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  required?: boolean;
  placeholder?: string;
  children: ReactNode;
}

const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({ label, error, required, placeholder, id, className, children, ...rest }, ref) => {
    const selectId = id || rest.name;

    return (
      <div>
        {label && (
          <label className="field-label" htmlFor={selectId}>
            {label}
            {required && <span className="text-danger-600 ml-0.5">*</span>}
          </label>
        )}
        <div className="relative">
          <select
            ref={ref}
            id={selectId}
            className={cx("field-input appearance-none pr-10", error && "has-error", className)}
            aria-invalid={Boolean(error)}
            defaultValue={rest.defaultValue ?? ""}
            {...rest}
          >
            {placeholder && (
              <option value="" disabled>
                {placeholder}
              </option>
            )}
            {children}
          </select>
          <svg
            className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 size-4 text-ink-500"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <polyline points="6 9 12 15 18 9" />
          </svg>
        </div>
        {error && <p className="field-error">{error}</p>}
      </div>
    );
  },
);

Select.displayName = "Select";

export default Select;
