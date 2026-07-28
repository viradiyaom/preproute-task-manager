import { useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";

const Tooltip = ({ label, children }: { label: string; children: ReactNode }) => {
  const triggerRef = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState<{ top: number; left: number } | null>(null);

  const show = () => {
    const rect = triggerRef.current?.getBoundingClientRect();
    if (!rect) return;
    setPosition({ top: rect.top - 8, left: rect.left + rect.width / 2 });
  };

  const hide = () => setPosition(null);

  return (
    <div
      ref={triggerRef}
      className="inline-flex"
      onMouseEnter={show}
      onMouseLeave={hide}
      onFocus={show}
      onBlur={hide}
    >
      {children}
      {position &&
        createPortal(
          <span
            role="tooltip"
            style={{ top: position.top, left: position.left }}
            className="pointer-events-none fixed z-(--z-tooltip) -translate-x-1/2 -translate-y-full
              rounded-md bg-ink-900 px-2.5 py-1.5 text-xs font-medium whitespace-nowrap text-white
              shadow-lg"
          >
            {label}
          </span>,
          document.body,
        )}
    </div>
  );
};

export default Tooltip;
