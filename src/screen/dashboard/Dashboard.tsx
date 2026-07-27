import { ChevronLeft, ChevronRight, Eye, Plus, Search, SquarePen, Trash2 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import Badge from "components/common/Badge";
import Button from "components/common/Button";
import ConfirmDialog from "components/common/ConfirmDialog";
import EmptyState from "components/common/EmptyState";
import Skeleton from "components/common/Skeleton";
import Tooltip from "components/common/Tooltip";
import { tests as testsApi } from "config/apiCall";
import { debounce, formatDate, getErrorMessage } from "utils";
import { buildRoute, ROUTES } from "utils/routes";
import type { Test } from "utils/types";

const PAGE_SIZE = 8;

const nameWidths = ["w-40", "w-32", "w-48", "w-36", "w-44", "w-28"];
const subjectWidths = ["w-24", "w-20", "w-28", "w-16", "w-24", "w-20"];

const TableSkeleton = () => (
  <div className="hidden overflow-hidden rounded-xl border border-border bg-surface md:block">
    <div className="grid grid-cols-[1fr_1fr_100px_120px_140px] gap-4 border-b border-border px-5 py-4">
      <Skeleton className="h-3 w-16" />
      <Skeleton className="h-3 w-16" />
      <Skeleton className="h-3 w-14" />
      <Skeleton className="h-3 w-16" />
      <Skeleton className="ml-auto h-3 w-16" />
    </div>
    {Array.from({ length: 6 }).map((_, row) => (
      <div
        key={row}
        className="grid grid-cols-[1fr_1fr_100px_120px_140px] items-center gap-4 border-b border-border px-5 py-4 last:border-none"
      >
        <Skeleton className={`h-4 ${nameWidths[row % nameWidths.length]}`} />
        <Skeleton className={`h-4 ${subjectWidths[row % subjectWidths.length]}`} />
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

const RowActions = ({
  onView,
  onEdit,
  onDelete,
}: {
  onView: () => void;
  onEdit: () => void;
  onDelete: () => void;
}) => (
  <div className="flex justify-end gap-1.5">
    <Tooltip label="View">
      <button
        onClick={onView}
        className="flex size-8 items-center justify-center rounded-lg text-ink-500 hover:bg-muted-bg hover:text-ink-900"
        aria-label="View test"
      >
        <Eye className="size-4" strokeWidth={2} />
      </button>
    </Tooltip>
    <Tooltip label="Edit">
      <button
        onClick={onEdit}
        className="flex size-8 items-center justify-center rounded-lg text-ink-500 hover:bg-muted-bg hover:text-ink-900"
        aria-label="Edit test"
      >
        <SquarePen className="size-4" strokeWidth={2} />
      </button>
    </Tooltip>
    <Tooltip label="Delete">
      <button
        onClick={onDelete}
        className="flex size-8 items-center justify-center rounded-lg text-danger-600 hover:bg-danger-50"
        aria-label="Delete test"
      >
        <Trash2 className="size-4" strokeWidth={2} />
      </button>
    </Tooltip>
  </div>
);

const Dashboard = () => {
  const navigate = useNavigate();
  const [tests, setTests] = useState<Test[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [deleteTarget, setDeleteTarget] = useState<Test | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    setIsLoading(true);
    testsApi
      .getAll()
      .then((response) => setTests(response.data.data))
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setIsLoading(false));
  }, []);

  const applySearch = useMemo(
    () =>
      debounce((value: string) => {
        setSearch(value);
        setPage(1);
      }, 250),
    [],
  );

  const handleSearchChange = (value: string) => {
    setSearchInput(value);
    applySearch(value);
  };

  const filteredTests = tests.filter((test) =>
    test.name.toLowerCase().includes(search.trim().toLowerCase()),
  );

  const pageCount = Math.max(1, Math.ceil(filteredTests.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount);
  const paginatedTests = filteredTests.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );
  const rangeStart = filteredTests.length === 0 ? 0 : (currentPage - 1) * PAGE_SIZE + 1;
  const rangeEnd = Math.min(currentPage * PAGE_SIZE, filteredTests.length);

  const handleDeleteConfirm = () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    testsApi
      .remove(deleteTarget.id)
      .then(() => {
        setTests((prev) => prev.filter((test) => test.id !== deleteTarget.id));
        setDeleteTarget(null);
      })
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setIsDeleting(false));
  };

  return (
    <div>
      <div className="flex justify-between">
        <div className="mb-6">
          <h1 className="text-xl font-semibold text-ink-900">Tests</h1>
          <p className="mt-1 text-sm text-ink-500">Create, manage, and publish your tests.</p>
        </div>
        <div className="mb-5 flex items-center justify-between gap-3">
          <div className="relative w-full max-w-sm">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-ink-500"
              strokeWidth={2}
            />
            <input
              className="field-input pl-10"
              placeholder="Search tests by name..."
              value={searchInput}
              onChange={(event) => handleSearchChange(event.target.value)}
              aria-label="Search tests"
            />
          </div>
          <Button onClick={() => navigate(ROUTES.TEST_CREATE)}>
            <Plus className="size-4" strokeWidth={2.5} /> Create New Test
          </Button>
        </div>
      </div>

      {error && <p className="field-error mb-4">{error}</p>}

      {isLoading ? (
        <>
          <TableSkeleton />
          <CardSkeleton />
        </>
      ) : filteredTests.length === 0 ? (
        <EmptyState
          icon="📋"
          title={tests.length === 0 ? "No tests yet" : "No matching tests"}
          description={
            tests.length === 0
              ? "Create your first test to start building question banks and publish them for students."
              : "Try a different search term."
          }
          action={
            tests.length === 0 ? (
              <Button onClick={() => navigate(ROUTES.TEST_CREATE)}>Create New Test</Button>
            ) : undefined
          }
        />
      ) : (
        <>
          <div className="hidden rounded-xl border border-border bg-surface md:block">
            <div className="overflow-hidden">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border text-left text-xs font-medium tracking-wide text-ink-500 uppercase">
                    <th className="px-5 py-4">Name</th>
                    <th className="px-5 py-4">Subject</th>
                    <th className="px-5 py-4">Status</th>
                    <th className="px-5 py-4">Created</th>
                    <th className="px-5 py-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedTests.map((test) => (
                    <tr
                      key={test.id}
                      className="border-b border-border last:border-none hover:bg-muted-bg"
                    >
                      <td className="px-5 py-4 font-medium text-ink-900">{test.name}</td>
                      <td className="px-5 py-4 text-ink-600">{test.subject}</td>
                      <td className="px-5 py-4">
                        <Badge variant={test.status === "live" ? "success" : "neutral"}>
                          {test.status === "live" ? "Live" : "Draft"}
                        </Badge>
                      </td>
                      <td className="px-5 py-4 text-ink-600">
                        {test.created_at ? formatDate(test.created_at) : "—"}
                      </td>
                      <td className="px-5 py-4">
                        <RowActions
                          onView={() =>
                            navigate(buildRoute(ROUTES.TEST_PREVIEW, { testId: test.id }))
                          }
                          onEdit={() => navigate(buildRoute(ROUTES.TEST_EDIT, { testId: test.id }))}
                          onDelete={() => setDeleteTarget(test)}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {pageCount > 1 && (
              <div className="flex items-center justify-between border-t border-border px-5 py-4">
                <p className="text-sm text-ink-500">
                  Showing <span className="font-medium text-ink-900">{rangeStart}</span>–
                  <span className="font-medium text-ink-900">{rangeEnd}</span> of{" "}
                  <span className="font-medium text-ink-900">{filteredTests.length}</span>
                </p>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                    className="flex size-8 items-center justify-center rounded-lg border border-border text-ink-600 hover:bg-muted-bg disabled:pointer-events-none disabled:opacity-40"
                    aria-label="Previous page"
                  >
                    <ChevronLeft className="size-4" strokeWidth={2} />
                  </button>
                  <span className="text-sm text-ink-600">
                    Page {currentPage} of {pageCount}
                  </span>
                  <button
                    onClick={() => setPage((p) => Math.min(pageCount, p + 1))}
                    disabled={currentPage === pageCount}
                    className="flex size-8 items-center justify-center rounded-lg border border-border text-ink-600 hover:bg-muted-bg disabled:pointer-events-none disabled:opacity-40"
                    aria-label="Next page"
                  >
                    <ChevronRight className="size-4" strokeWidth={2} />
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="flex flex-col gap-4 md:hidden">
            {paginatedTests.map((test) => (
              <div key={test.id} className="card p-5">
                <div className="mb-2 flex items-center justify-between gap-3">
                  <span className="font-semibold text-ink-900">{test.name}</span>
                  <Badge variant={test.status === "live" ? "success" : "neutral"}>
                    {test.status === "live" ? "Live" : "Draft"}
                  </Badge>
                </div>
                <div className="mb-4 flex justify-between text-sm text-ink-500">
                  <span>{test.subject}</span>
                  <span>{test.created_at ? formatDate(test.created_at) : "—"}</span>
                </div>
                <RowActions
                  onView={() => navigate(buildRoute(ROUTES.TEST_PREVIEW, { testId: test.id }))}
                  onEdit={() => navigate(buildRoute(ROUTES.TEST_EDIT, { testId: test.id }))}
                  onDelete={() => setDeleteTarget(test)}
                />
              </div>
            ))}

            {pageCount > 1 && (
              <div className="card flex items-center justify-between p-4">
                <span className="text-sm text-ink-600">
                  Page {currentPage} of {pageCount}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                    className="flex size-8 items-center justify-center rounded-lg border border-border text-ink-600 disabled:pointer-events-none disabled:opacity-40"
                    aria-label="Previous page"
                  >
                    <ChevronLeft className="size-4" strokeWidth={2} />
                  </button>
                  <button
                    onClick={() => setPage((p) => Math.min(pageCount, p + 1))}
                    disabled={currentPage === pageCount}
                    className="flex size-8 items-center justify-center rounded-lg border border-border text-ink-600 disabled:pointer-events-none disabled:opacity-40"
                    aria-label="Next page"
                  >
                    <ChevronRight className="size-4" strokeWidth={2} />
                  </button>
                </div>
              </div>
            )}
          </div>
        </>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete this test?"
        description={`"${deleteTarget?.name}" will be permanently removed. This cannot be undone.`}
        confirmLabel="Delete"
        tone="danger"
        isLoading={isDeleting}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};

export default Dashboard;
