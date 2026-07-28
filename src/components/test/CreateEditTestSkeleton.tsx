import Skeleton from "components/common/Skeleton";

const fieldWidths = ["w-16", "w-20", "w-14", "w-20", "w-24"];

const CreateEditTestSkeleton = () => (
  <div>
    <Skeleton className="mb-2 h-4 w-56" />

    <div className="mb-4 mt-2 inline-flex gap-1 rounded-lg bg-muted-bg p-1">
      <Skeleton className="h-9 w-28 rounded-md" />
      <Skeleton className="h-9 w-20 rounded-md" />
      <Skeleton className="h-9 w-24 rounded-md" />
    </div>

    <div className="card p-6">
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        {fieldWidths.map((width, index) => (
          <div key={index}>
            <Skeleton className={`mb-1.5 h-3.5 ${width}`} />
            <Skeleton className="h-11 w-full rounded-lg" />
          </div>
        ))}
        <div>
          <Skeleton className="mb-1.5 h-3.5 w-36" />
          <div className="flex h-11 items-center gap-6">
            <Skeleton className="h-4 w-14 rounded-full" />
            <Skeleton className="h-4 w-16 rounded-full" />
            <Skeleton className="h-4 w-20 rounded-full" />
          </div>
        </div>
      </div>

      <div className="mt-6">
        <Skeleton className="mb-3 h-3.5 w-32" />
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <div key={index}>
              <Skeleton className="mb-1.5 h-3.5 w-24" />
              <Skeleton className="h-11 w-full rounded-lg" />
            </div>
          ))}
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
        {Array.from({ length: 2 }).map((_, index) => (
          <div key={index}>
            <Skeleton className="mb-1.5 h-3.5 w-24" />
            <Skeleton className="h-11 w-full rounded-lg" />
          </div>
        ))}
      </div>

      <div className="mt-6 flex justify-end gap-3 border-t border-border pt-6">
        <Skeleton className="h-10 w-24 rounded-lg" />
        <Skeleton className="h-10 w-28 rounded-lg" />
        <Skeleton className="h-10 w-40 rounded-lg" />
      </div>
    </div>
  </div>
);

export default CreateEditTestSkeleton;
