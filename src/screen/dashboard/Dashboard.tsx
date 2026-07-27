import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import Badge from "components/common/Badge";
import Button from "components/common/Button";
import ConfirmDialog from "components/common/ConfirmDialog";
import EmptyState from "components/common/EmptyState";
import Spinner from "components/common/Spinner";
import { tests as testsApi } from "config/apiCall";
import { debounce, formatDate, getErrorMessage } from "utils";
import { buildRoute, ROUTES } from "utils/routes";
import type { Test } from "utils/types";

const Dashboard = () => {
  const navigate = useNavigate();
  const [tests, setTests] = useState<Test[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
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

  const applySearch = useMemo(() => debounce((value: string) => setSearch(value), 250), []);

  const handleSearchChange = (value: string) => {
    setSearchInput(value);
    applySearch(value);
  };

  const filteredTests = tests.filter((test) =>
    test.name.toLowerCase().includes(search.trim().toLowerCase()),
  );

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
    <div className="mx-auto max-w-6xl">
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold text-ink-900">Tests</h1>
          <p className="mt-1 text-sm text-ink-500">Create, manage, and publish your tests.</p>
        </div>
        <Button onClick={() => navigate(ROUTES.TEST_CREATE)}>
          <span aria-hidden="true">+</span> Create New Test
        </Button>
      </div>

      <div className="mb-5 max-w-sm">
        <div className="relative">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-ink-500"
          >
            <circle cx="11" cy="11" r="7" />
            <path d="m21 21-4.3-4.3" strokeLinecap="round" />
          </svg>
          <input
            className="field-input pl-10"
            placeholder="Search tests by name..."
            value={searchInput}
            onChange={(event) => handleSearchChange(event.target.value)}
            aria-label="Search tests"
          />
        </div>
      </div>

      {error && <p className="field-error mb-4">{error}</p>}

      {isLoading ? (
        <div className="flex items-center justify-center py-24">
          <Spinner size="lg" className="text-primary-500" />
        </div>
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
          <div className="hidden overflow-x-auto rounded-xl border border-border bg-surface md:block">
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
                {filteredTests.map((test) => (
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
                      <div className="flex justify-end gap-4 text-sm font-medium">
                        <button
                          className="text-primary-500 hover:underline"
                          onClick={() =>
                            navigate(buildRoute(ROUTES.TEST_PREVIEW, { testId: test.id }))
                          }
                        >
                          View
                        </button>
                        <button
                          className="text-primary-500 hover:underline"
                          onClick={() =>
                            navigate(buildRoute(ROUTES.TEST_EDIT, { testId: test.id }))
                          }
                        >
                          Edit
                        </button>
                        <button
                          className="text-danger-600 hover:underline"
                          onClick={() => setDeleteTarget(test)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex flex-col gap-4 md:hidden">
            {filteredTests.map((test) => (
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
                <div className="flex gap-4 text-sm font-medium">
                  <button
                    className="text-primary-500 hover:underline"
                    onClick={() => navigate(buildRoute(ROUTES.TEST_PREVIEW, { testId: test.id }))}
                  >
                    View
                  </button>
                  <button
                    className="text-primary-500 hover:underline"
                    onClick={() => navigate(buildRoute(ROUTES.TEST_EDIT, { testId: test.id }))}
                  >
                    Edit
                  </button>
                  <button
                    className="text-danger-600 hover:underline"
                    onClick={() => setDeleteTarget(test)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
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
