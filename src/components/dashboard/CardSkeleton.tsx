import Skeleton from "components/common/Skeleton";

const nameWidths = ["w-40", "w-32", "w-48", "w-36", "w-44", "w-28"];

const CardSkeleton = () => (
  <div className="flex flex-col gap-4 md:hidden">
    {Array.from({ length: 4 }).map((_, index) => (
      <div key={index} className="card p-5">
        <div className="mb-3 flex items-center justify-between gap-3">
          <Skeleton className={`h-4 ${nameWidths[index % nameWidths.length]}`} />
          <Skeleton className="h-6 w-14 rounded-full" />
        </div>
        <div className="mb-4 flex justify-between">
          <Skeleton className="h-3 w-20" />
          <Skeleton className="h-3 w-20" />
        </div>
        <div className="flex gap-2">
          <Skeleton className="size-8 rounded-lg" />
          <Skeleton className="size-8 rounded-lg" />
          <Skeleton className="size-8 rounded-lg" />
        </div>
      </div>
    ))}
  </div>
);

export default CardSkeleton;
