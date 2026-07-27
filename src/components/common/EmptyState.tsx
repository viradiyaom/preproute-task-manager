import type { ReactNode } from "react";

interface EmptyStateProps {
  icon?: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
}

const EmptyState = ({ icon, title, description, action }: EmptyStateProps) => (
  <div className="card flex flex-col items-center gap-3 px-6 py-16 text-center">
    {icon && <div className="text-3xl">{icon}</div>}
    <p className="text-base font-semibold text-ink-900">{title}</p>
    {description && <p className="max-w-sm text-sm text-ink-500">{description}</p>}
    {action && <div className="mt-2">{action}</div>}
  </div>
);

export default EmptyState;
