import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cx } from "utils";

type ButtonVariant = "primary" | "secondary" | "outline" | "danger-ghost";
type ButtonSize = "md" | "sm";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  block?: boolean;
  isLoading?: boolean;
  children: ReactNode;
}

const Button = ({
  variant = "primary",
  size = "md",
  block = false,
  isLoading = false,
  disabled,
  className,
  children,
  ...rest
}: ButtonProps) => (
  <button
    className={cx(
      "btn",
      `btn--${variant}`,
      size === "sm" && "btn--sm",
      block && "btn--block",
      className,
    )}
    disabled={disabled || isLoading}
    {...rest}
  >
    {isLoading && <span className="spinner" aria-hidden="true" />}
    {children}
  </button>
);

export default Button;
