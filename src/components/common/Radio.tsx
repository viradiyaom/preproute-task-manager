import { forwardRef, type InputHTMLAttributes } from "react";
import { cx } from "utils";

interface RadioProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
}

const Radio = forwardRef<HTMLInputElement, RadioProps>(({ label, id, className, ...rest }, ref) => {
  const radioId = id || `${rest.name}-${rest.value}`;

  return (
    <label
      htmlFor={radioId}
      className={cx(
        "inline-flex items-center gap-2 text-sm text-ink-900 cursor-pointer select-none",
        className,
      )}
    >
      <input
        ref={ref}
        type="radio"
        id={radioId}
        className="size-4.5 border-border-strong text-primary-500 focus:ring-2 focus:ring-primary-100"
        {...rest}
      />
      {label}
    </label>
  );
});

Radio.displayName = "Radio";

export default Radio;
