import { CircleCheck } from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import Badge from "components/common/Badge";
import Button from "components/common/Button";
import Card from "components/common/Card";
import ConfirmDialog from "components/common/ConfirmDialog";
import Skeleton from "components/common/Skeleton";
import {
  questions as questionsApi,
  subjects as subjectsApi,
  tests as testsApi,
} from "config/apiCall";
import { useAppDispatch, useAppSelector } from "store";
import { setQuestions, setTest } from "store/slices/testDraftSlice";
import { getNameById } from "utils";
import { buildRoute, ROUTES } from "utils/routes";
import type { CorrectOption, Subject } from "utils/types";

const optionLabels: Record<CorrectOption, string> = {
  option1: "A",
  option2: "B",
  option3: "C",
  option4: "D",
};

const PreviewPublish = () => {
  const { testId } = useParams<{ testId: string }>();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { test, questions } = useAppSelector((state) => state.testDraft);

  const [isPageLoading, setIsPageLoading] = useState(true);
  const [hasPageError, setHasPageError] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);
  const [published, setPublished] = useState(false);
  const [subjects, setSubjects] = useState<Subject[]>([]);

  useEffect(() => {
    if (!testId) return;

    testsApi
      .getById(testId)
      .then((response) => response.data.data)
      .then((fetchedTest) => {
        dispatch(setTest(fetchedTest));
        const questionIds = fetchedTest.questions ?? [];
        if (questionIds.length === 0) {
          dispatch(setQuestions([]));
          return;
        }
        return questionsApi
          .fetchBulk(questionIds)
          .then((response) => dispatch(setQuestions(response.data.data.reverse())));
      })
      .catch(() => setHasPageError(true))
      .finally(() => setIsPageLoading(false));
  }, [testId, dispatch]);

  useEffect(() => {
    subjectsApi
      .getAll()
      .then((response) => setSubjects(response.data.data))
      .catch(() => {});
  }, []);

  const handlePublish = () => {
    if (!testId) return;
    setIsPublishing(true);
    testsApi
      .publish(testId)
      .then((response) => response.data.data)
      .then((publishedTest) => {
        dispatch(setTest(publishedTest));
        toast.success("Test published successfully");
        setConfirmOpen(false);
        setPublished(true);
        setTimeout(() => navigate(ROUTES.DASHBOARD), 1800);
      })
      .catch(() => {})
      .finally(() => setIsPublishing(false));
  };

  if (isPageLoading) {
    return (
      <div>
        <Skeleton className="mb-2 h-4 w-56" />
        <Skeleton className="mb-6 h-7 w-56" />
        <Skeleton className="mb-6 h-40 w-full rounded-xl" />
        <Skeleton className="mb-6 h-5 w-40" />
        <div className="flex flex-col gap-4">
          {Array.from({ length: 3 }).map((_, index) => (
            <Skeleton key={index} className="h-32 w-full rounded-xl" />
          ))}
        </div>
      </div>
    );
  }

  if (hasPageError || !test || !testId) {
    return <p className="field-error">Test not found.</p>;
  }

  const isLive = test.status === "live";

  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <div className="text-sm text-ink-500">
          Test Creation / Create Test / <span className="text-ink-900">Preview &amp; Publish</span>
        </div>
        {isLive && <Badge variant="success">Live</Badge>}
      </div>
      <h1 className="mb-6 text-xl font-semibold text-ink-900">Preview &amp; Publish</h1>

      {published && (
        <div className="mb-6 flex items-center gap-2 rounded-lg bg-success-50 px-4 py-3 text-sm font-medium text-success-600">
          <CircleCheck className="size-4" strokeWidth={2} /> Test published successfully.
          Redirecting to dashboard…
        </div>
      )}

      <Card className="mb-6 p-6">
        <div className="mb-5 flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-ink-900">{test.name}</h2>
            <p className="mt-1 text-sm text-ink-500">
              {getNameById(subjects, test.subject)} · {test.type} · {test.difficulty}
            </p>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate(buildRoute(ROUTES.TEST_EDIT, { testId }))}
          >
            Edit Test
          </Button>
        </div>

        <dl className="grid grid-cols-2 gap-x-6 gap-y-4 border-t border-border pt-5 sm:grid-cols-4">
          <div>
            <dt className="text-xs text-ink-500">Duration</dt>
            <dd className="mt-1 text-sm font-medium text-ink-900">{test.total_time} min</dd>
          </div>
          <div>
            <dt className="text-xs text-ink-500">Questions</dt>
            <dd className="mt-1 text-sm font-medium text-ink-900">{questions.length}</dd>
          </div>
          <div>
            <dt className="text-xs text-ink-500">Correct / Wrong</dt>
            <dd className="mt-1 text-sm font-medium text-ink-900">
              +{test.correct_marks} / {test.wrong_marks}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-ink-500">Unattempted</dt>
            <dd className="mt-1 text-sm font-medium text-ink-900">{test.unattempt_marks}</dd>
          </div>
        </dl>
      </Card>

      <div className="mb-6 flex items-center justify-between">
        <h3 className="text-base font-semibold text-ink-900">Questions ({questions.length})</h3>
        <Button
          variant="outline"
          size="sm"
          onClick={() => navigate(buildRoute(ROUTES.TEST_QUESTIONS, { testId }))}
        >
          Edit Questions
        </Button>
      </div>

      <div className="flex flex-col gap-4">
        {questions.map((question, index) => (
          <Card key={question.id ?? index} className="p-5">
            <div className="mb-3 flex items-start justify-between gap-3">
              <div className="flex gap-1 text-sm font-medium text-ink-900">
                <span>{index + 1}.</span>
                <div
                  className="prose-question"
                  dangerouslySetInnerHTML={{ __html: question.question }}
                />
              </div>
              {question.difficulty && <Badge variant="neutral">{question.difficulty}</Badge>}
            </div>
            {question.media_url && (
              <img
                src={question.media_url}
                alt={`Question ${index + 1} media`}
                className="mb-3 max-h-64 rounded-lg border border-border object-contain"
              />
            )}
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {(["option1", "option2", "option3", "option4"] as CorrectOption[]).map((key) => (
                <div
                  key={key}
                  className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-sm ${
                    question.correct_option === key
                      ? "border-success-600 bg-success-50 text-success-600"
                      : "border-border text-ink-600"
                  }`}
                >
                  <span className="font-semibold">{optionLabels[key]}.</span>
                  {question[key]}
                </div>
              ))}
            </div>
            {question.explanation && (
              <div className="mt-3 flex gap-1 text-sm text-ink-500">
                <span className="shrink-0 font-medium text-ink-900">Explanation:</span>
                <div
                  className="prose-question text-ink-500"
                  dangerouslySetInnerHTML={{ __html: question.explanation }}
                />
              </div>
            )}
          </Card>
        ))}
      </div>

      <div className="mt-8 flex justify-end gap-3 border-t border-border pt-6">
        <Button variant="outline" onClick={() => navigate(ROUTES.DASHBOARD)}>
          Back to Dashboard
        </Button>
        <Button
          onClick={() => setConfirmOpen(true)}
          disabled={isLive || questions.length === 0 || published}
        >
          {isLive ? "Already Live" : "Publish Test"}
        </Button>
      </div>

      <ConfirmDialog
        open={confirmOpen}
        title="Publish this test?"
        description="Once published, the test will be live and available to students."
        confirmLabel="Publish"
        isLoading={isPublishing}
        onConfirm={handlePublish}
        onCancel={() => setConfirmOpen(false)}
      />
    </div>
  );
};

export default PreviewPublish;
