import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cx } from "utils";

type ButtonVariant = "primary" | "secondary" | "outline" | "danger-ghost";
type ButtonSize = "md" | "sm";

const variantClass: Record<ButtonVariant, string> = {
  primary: "btn-primary",
  secondary: "btn-secondary",
  outline: "btn-outline",
  "danger-ghost": "btn-danger-ghost",
};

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
      variantClass[variant],
      size === "sm" && "h-9 px-4 text-sm",
      block && "w-full",
      className,
    )}
    disabled={disabled || isLoading}
    {...rest}
  >
    {isLoading && (
      <span
        className="size-4 rounded-full border-2 border-current/30 border-t-current animate-spin"
        aria-hidden="true"
      />
    )}
    {children}
  </button>
);

export default Button;
