import type { ReactNode } from "react";
import { cx } from "utils";

type BadgeVariant = "success" | "danger" | "orange" | "yellow" | "neutral";

const Badge = ({
  variant = "neutral",
  children,
}: {
  variant?: BadgeVariant;
  children: ReactNode;
}) => <span className={cx(`badge-${variant}`)}>{children}</span>;

export default Badge;
