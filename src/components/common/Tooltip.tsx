import type { ReactNode } from "react";

const Tooltip = ({ label, children }: { label: string; children: ReactNode }) => (
  <div className="group relative inline-flex">
    {children}
    <span
      role="tooltip"
      className="pointer-events-none absolute left-full top-1/2 z-(--z-tooltip) ml-2 -translate-y-1/2
        rounded-md bg-ink-900 px-2.5 py-1.5 text-xs font-medium whitespace-nowrap text-white opacity-0
        shadow-lg transition-opacity duration-150 ease-out group-hover:opacity-100
        group-focus-within:opacity-100"
    >
      {label}
    </span>
  </div>
);

export default Tooltip;
