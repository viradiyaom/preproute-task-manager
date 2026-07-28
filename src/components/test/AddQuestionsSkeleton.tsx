import Skeleton from "components/common/Skeleton";

const AddQuestionsSkeleton = () => (
  <div>
    <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
      <Skeleton className="h-4 w-56" />
      <Skeleton className="h-10 w-40 rounded-lg" />
    </div>

    <div className="card mb-6 p-6">
      <div className="mb-4 flex items-start justify-between">
        <Skeleton className="h-6 w-28 rounded-full" />
        <Skeleton className="size-8 rounded-lg" />
      </div>
      <Skeleton className="mb-4 h-6 w-64" />
      <div className="flex flex-col gap-2.5">
        <div className="flex gap-2">
          <Skeleton className="h-3.5 w-16" />
          <Skeleton className="h-3.5 w-32" />
        </div>
        <div className="flex gap-2">
          <Skeleton className="h-3.5 w-16" />
          <Skeleton className="h-3.5 w-40" />
        </div>
        <div className="flex gap-2">
          <Skeleton className="h-3.5 w-16" />
          <Skeleton className="h-3.5 w-36" />
        </div>
      </div>
      <div className="mt-4 flex items-center gap-4 border-t border-border pt-4">
        <Skeleton className="h-4 w-20" />
        <Skeleton className="h-4 w-20" />
        <Skeleton className="h-4 w-20" />
      </div>
    </div>

    <Skeleton className="mb-4 h-6 w-40" />

    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[280px_1fr]">
      <div className="card h-fit p-4">
        <Skeleton className="mb-1 h-4 w-32" />
        <Skeleton className="mb-3 h-3 w-24" />
        <div className="flex flex-col gap-1.5">
          {Array.from({ length: 5 }).map((_, index) => (
            <Skeleton key={index} className="h-9 w-full rounded-full" />
          ))}
        </div>
        <Skeleton className="mt-4 h-10 w-full rounded-lg" />
      </div>

      <div className="card">
        <div className="border-b border-border px-5 py-3.5">
          <Skeleton className="h-4 w-32" />
        </div>
        <div className="flex flex-col gap-5 p-6">
          <div>
            <Skeleton className="mb-1.5 h-3.5 w-28" />
            <Skeleton className="h-20 w-full rounded-lg" />
          </div>
          <div>
            <Skeleton className="mb-2 h-3.5 w-16" />
            <div className="flex flex-col gap-3">
              {Array.from({ length: 4 }).map((_, index) => (
                <div key={index} className="flex items-center gap-3">
                  <Skeleton className="size-4.5 rounded-full" />
                  <Skeleton className="h-11 flex-1 rounded-lg" />
                </div>
              ))}
            </div>
          </div>
          <div>
            <Skeleton className="mb-1.5 h-3.5 w-24" />
            <Skeleton className="h-16 w-full rounded-lg" />
          </div>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
            {Array.from({ length: 3 }).map((_, index) => (
              <div key={index}>
                <Skeleton className="mb-1.5 h-3.5 w-16" />
                <Skeleton className="h-11 w-full rounded-lg" />
              </div>
            ))}
          </div>
          <div>
            <Skeleton className="mb-1.5 h-3.5 w-24" />
            <Skeleton className="h-11 w-full rounded-lg" />
          </div>
          <div className="flex justify-end gap-3 border-t border-border pt-5">
            <Skeleton className="h-10 w-32 rounded-lg" />
          </div>
        </div>
      </div>
    </div>
  </div>
);

export default AddQuestionsSkeleton;
