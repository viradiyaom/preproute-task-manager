import type { HTMLAttributes, ReactNode } from "react";
import { cx } from "utils";

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  padding?: "none" | "sm" | "md";
}

const paddingClass: Record<NonNullable<CardProps["padding"]>, string> = {
  none: "",
  sm: "p-4",
  md: "p-6",
};

const Card = ({ children, padding = "md", className, ...rest }: CardProps) => (
  <div className={cx("card", paddingClass[padding], className)} {...rest}>
    {children}
  </div>
);

export default Card;
