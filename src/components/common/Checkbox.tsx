import { forwardRef, type InputHTMLAttributes } from "react";
import { cx } from "utils";

interface CheckboxProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
}

const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(
  ({ label, id, className, ...rest }, ref) => {
    const checkboxId = id || rest.name;

    return (
      <label
        htmlFor={checkboxId}
        className={cx(
          "inline-flex items-center gap-2 text-sm text-ink-900 cursor-pointer select-none",
          className,
        )}
      >
        <input
          ref={ref}
          type="checkbox"
          id={checkboxId}
          className="size-4.5 rounded-[4px] border-border-strong text-primary-500 focus:ring-2 focus:ring-primary-100"
          {...rest}
        />
        {label}
      </label>
    );
  },
);

Checkbox.displayName = "Checkbox";

export default Checkbox;
