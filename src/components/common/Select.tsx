import { ChevronDown } from "lucide-react";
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
            {...rest}
          >
            {placeholder && (
              <option value="" disabled>
                {placeholder}
              </option>
            )}
            {children}
          </select>
          <ChevronDown
            className="pointer-events-none absolute top-1/2 right-3.5 size-4 -translate-y-1/2 text-ink-500"
            strokeWidth={2}
          />
        </div>
        {error && <p className="field-error">{error}</p>}
      </div>
    );
  },
);

Select.displayName = "Select";

export default Select;
