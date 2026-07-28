import Skeleton from "components/common/Skeleton";

const nameWidths = ["w-40", "w-32", "w-48", "w-36", "w-44", "w-28"];
const subjectWidths = ["w-24", "w-20", "w-28", "w-16", "w-24", "w-20"];

const TableSkeleton = () => (
  <div className="hidden overflow-hidden rounded-xl border border-border bg-surface md:block">
    <div className="grid grid-cols-[1fr_1fr_90px_100px_120px_140px] gap-4 border-b border-border px-5 py-4">
      <Skeleton className="h-3 w-16" />
      <Skeleton className="h-3 w-16" />
      <Skeleton className="h-3 w-20" />
      <Skeleton className="h-3 w-14" />
      <Skeleton className="h-3 w-16" />
      <Skeleton className="ml-auto h-3 w-16" />
    </div>
    {Array.from({ length: 6 }).map((_, row) => (
      <div
        key={row}
        className="grid grid-cols-[1fr_1fr_90px_100px_120px_140px] items-center gap-4 border-b border-border px-5 py-4 last:border-none"
      >
        <Skeleton className={`h-4 ${nameWidths[row % nameWidths.length]}`} />
        <Skeleton className={`h-4 ${subjectWidths[row % subjectWidths.length]}`} />
        <Skeleton className="h-4 w-10" />
        <Skeleton className="h-6 w-16 rounded-full" />
        <Skeleton className="h-4 w-20" />
        <div className="ml-auto flex gap-2">
          <Skeleton className="size-8 rounded-lg" />
          <Skeleton className="size-8 rounded-lg" />
          <Skeleton className="size-8 rounded-lg" />
        </div>
      </div>
    ))}
  </div>
);

export default TableSkeleton;
