import { useEffect, useRef, useState } from "react";
import { cx } from "utils";

export interface MultiSelectOption {
  id: string;
  name: string;
}

interface MultiSelectProps {
  label?: string;
  placeholder?: string;
  options: MultiSelectOption[];
  selected: string[];
  onChange: (ids: string[]) => void;
  disabled?: boolean;
  error?: string;
  required?: boolean;
  emptyMessage?: string;
}

const MultiSelect = ({
  label,
  placeholder = "Select options",
  options,
  selected,
  onChange,
  disabled = false,
  error,
  required,
  emptyMessage = "No options available",
}: MultiSelectProps) => {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const toggleOption = (id: string) => {
    onChange(selected.includes(id) ? selected.filter((item) => item !== id) : [...selected, id]);
  };

  const selectedOptions = options.filter((option) => selected.includes(option.id));

  return (
    <div ref={containerRef} className="relative">
      {label && (
        <label className="field-label">
          {label}
          {required && <span className="text-danger-600 ml-0.5">*</span>}
        </label>
      )}

      <button
        type="button"
        disabled={disabled}
        onClick={() => setOpen((value) => !value)}
        className={cx(
          "field-input h-auto min-h-11 py-2 flex flex-wrap items-center gap-1.5 text-left",
          error && "has-error",
        )}
        aria-haspopup="listbox"
        aria-expanded={open}
      >
        {selectedOptions.length === 0 ? (
          <span className="text-ink-500">{placeholder}</span>
        ) : (
          selectedOptions.map((option) => (
            <span
              key={option.id}
              className="inline-flex items-center gap-1 rounded-full bg-primary-50 px-2.5 py-1 text-xs font-medium text-primary-600"
            >
              {option.name}
              <span
                role="button"
                tabIndex={-1}
                onClick={(event) => {
                  event.stopPropagation();
                  toggleOption(option.id);
                }}
                className="cursor-pointer text-primary-600/70 hover:text-primary-700"
                aria-label={`Remove ${option.name}`}
              >
                ×
              </span>
            </span>
          ))
        )}
        <svg
          className="ml-auto size-4 shrink-0 text-ink-500"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </button>

      {error && <p className="field-error">{error}</p>}

      {open && (
        <div
          role="listbox"
          className="absolute z-(--z-dropdown) mt-1.5 max-h-64 w-full overflow-y-auto rounded-lg border border-border bg-surface py-1.5 shadow-lg"
        >
          {options.length === 0 ? (
            <p className="px-4 py-3 text-sm text-ink-500">{emptyMessage}</p>
          ) : (
            options.map((option) => {
              const isSelected = selected.includes(option.id);
              return (
                <label
                  key={option.id}
                  className="flex cursor-pointer items-center gap-2.5 px-4 py-2 text-sm text-ink-900 hover:bg-muted-bg"
                >
                  <input
                    type="checkbox"
                    checked={isSelected}
                    onChange={() => toggleOption(option.id)}
                    className="size-4 rounded-[4px] border-border-strong text-primary-500 focus:ring-2 focus:ring-primary-100"
                  />
                  {option.name}
                </label>
              );
            })
          )}
        </div>
      )}
    </div>
  );
};

export default MultiSelect;
