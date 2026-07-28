import { ChevronLeft, ChevronRight } from "lucide-react";
import { cx } from "utils";

interface PaginationProps {
  currentPage: number;
  pageCount: number;
  onPrev: () => void;
  onNext: () => void;
  rangeStart?: number;
  rangeEnd?: number;
  total?: number;
  className?: string;
}

const navButtonClass =
  "flex size-8 items-center justify-center rounded-lg border border-border text-ink-600 hover:bg-muted-bg disabled:pointer-events-none disabled:opacity-40";

const Pagination = ({
  currentPage,
  pageCount,
  onPrev,
  onNext,
  rangeStart,
  rangeEnd,
  total,
  className,
}: PaginationProps) => {
  if (pageCount <= 1) return null;

  const hasRange = rangeStart !== undefined && rangeEnd !== undefined && total !== undefined;
  const pageLabel = (
    <span className="text-sm text-ink-600">
      Page {currentPage} of {pageCount}
    </span>
  );

  return (
    <div className={cx("flex items-center justify-between", className)}>
      {hasRange ? (
        <p className="text-sm text-ink-500">
          Showing <span className="font-medium text-ink-900">{rangeStart}</span>–
          <span className="font-medium text-ink-900">{rangeEnd}</span> of{" "}
          <span className="font-medium text-ink-900">{total}</span>
        </p>
      ) : (
        pageLabel
      )}
      <div className="flex items-center gap-2">
        <button
          onClick={onPrev}
          disabled={currentPage === 1}
          className={navButtonClass}
          aria-label="Previous page"
        >
          <ChevronLeft className="size-4" strokeWidth={2} />
        </button>
        {hasRange && pageLabel}
        <button
          onClick={onNext}
          disabled={currentPage === pageCount}
          className={navButtonClass}
          aria-label="Next page"
        >
          <ChevronRight className="size-4" strokeWidth={2} />
        </button>
      </div>
    </div>
  );
};

export default Pagination;
