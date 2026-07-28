import { Plus, Search } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import Button from "components/common/Button";
import ConfirmDialog from "components/common/ConfirmDialog";
import EmptyState from "components/common/EmptyState";
import Table, { type TableColumn } from "components/common/Table";
import Badge from "components/common/Badge";
import { subjects as subjectsApi, tests as testsApi } from "config/apiCall";
import CardSkeleton from "components/dashboard/CardSkeleton";
import Pagination from "components/dashboard/Pagination";
import RowActions, { type RowActionType } from "components/dashboard/RowActions";
import TableSkeleton from "components/dashboard/TableSkeleton";
import TestCard from "components/dashboard/TestCard";
import { formatDate, getNameById } from "utils";
import { buildRoute, ROUTES } from "utils/routes";
import type { Subject, Test } from "utils/types";

const PAGE_SIZE = 8;
const SEARCH_DEBOUNCE_MS = 250;

const Dashboard = () => {
  const navigate = useNavigate();
  const [tests, setTests] = useState<Test[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [isLoading, setIsLoading] = useState(true);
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
      .catch(() => {})
      .finally(() => setIsLoading(false));
  }, []);

  useEffect(() => {
    subjectsApi
      .getAll()
      .then((response) => setSubjects(response.data.data))
      .catch(() => {});
  }, []);

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      setSearch(searchInput);
      setPage(1);
    }, SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(timeoutId);
  }, [searchInput]);

  const { filteredTests, paginatedTests, pageCount, currentPage, rangeStart, rangeEnd } =
    useMemo(() => {
      const filtered = tests.filter((test) =>
        test.name.toLowerCase().includes(search.trim().toLowerCase()),
      );
      const count = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
      const current = Math.min(page, count);
      const paginated = filtered.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);
      const start = filtered.length === 0 ? 0 : (current - 1) * PAGE_SIZE + 1;
      const end = Math.min(current * PAGE_SIZE, filtered.length);

      return {
        filteredTests: filtered,
        paginatedTests: paginated,
        pageCount: count,
        currentPage: current,
        rangeStart: start,
        rangeEnd: end,
      };
    }, [tests, search, page]);

  const handleDeleteConfirm = () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    testsApi
      .remove(deleteTarget.id)
      .then(() => {
        toast.success("Test deleted");
        setTests((prev) => prev.filter((test) => test.id !== deleteTarget.id));
        setDeleteTarget(null);
      })
      .catch(() => {})
      .finally(() => setIsDeleting(false));
  };

  const handleRowAction = (type: RowActionType, test: Test) => {
    if (type === "view") navigate(buildRoute(ROUTES.TEST_PREVIEW, { testId: test.id }));
    if (type === "edit") navigate(buildRoute(ROUTES.TEST_EDIT, { testId: test.id }));
    if (type === "delete") setDeleteTarget(test);
  };

  const columns: TableColumn<Test>[] = [
    { key: "name", header: "Name", render: (test) => test.name },
    { key: "subject", header: "Subject", render: (test) => getNameById(subjects, test.subject) },
    { key: "questions", header: "Questions", render: (test) => test.questions?.length || 0 },
    {
      key: "status",
      header: "Status",
      render: (test) => (
        <Badge variant={test.status === "live" ? "success" : "neutral"}>
          {test.status === "live" ? "Live" : "Draft"}
        </Badge>
      ),
    },
    {
      key: "created",
      header: "Created",
      render: (test) => (test.created_at ? formatDate(test.created_at) : "—"),
    },
    {
      key: "actions",
      header: "Actions",
      align: "right",
      render: (test) => <RowActions onAction={(type) => handleRowAction(type, test)} />,
    },
  ];

  return (
    <div>
      <div className="flex justify-between flex-wrap">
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
              onChange={(event) => setSearchInput(event.target.value)}
              aria-label="Search tests"
            />
          </div>
          <Button onClick={() => navigate(ROUTES.TEST_CREATE)}>
            <Plus className="size-4" strokeWidth={2.5} /> Create New Test
          </Button>
        </div>
      </div>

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
          <Table
            columns={columns}
            data={paginatedTests}
            rowKey={(test) => test.id}
            footer={
              pageCount > 1 && (
                <Pagination
                  currentPage={currentPage}
                  pageCount={pageCount}
                  onPrev={() => setPage((p) => Math.max(1, p - 1))}
                  onNext={() => setPage((p) => Math.min(pageCount, p + 1))}
                  rangeStart={rangeStart}
                  rangeEnd={rangeEnd}
                  total={filteredTests.length}
                />
              )
            }
          />

          <div className="flex flex-col gap-4 md:hidden">
            {paginatedTests.map((test) => (
              <TestCard
                key={test.id}
                test={test}
                subjectName={getNameById(subjects, test.subject)}
                onAction={handleRowAction}
              />
            ))}

            <Pagination
              className="card p-4"
              currentPage={currentPage}
              pageCount={pageCount}
              onPrev={() => setPage((p) => Math.max(1, p - 1))}
              onNext={() => setPage((p) => Math.min(pageCount, p + 1))}
            />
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
