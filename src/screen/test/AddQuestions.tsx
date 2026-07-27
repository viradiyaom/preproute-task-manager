import {
  Award,
  Check,
  ChevronRight,
  Clock,
  ListChecks,
  Plus,
  SquarePen,
  Trash2,
} from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Badge from "components/common/Badge";
import Button from "components/common/Button";
import Card from "components/common/Card";
import ConfirmDialog from "components/common/ConfirmDialog";
import Input from "components/common/Input";
import Radio from "components/common/Radio";
import Select from "components/common/Select";
import Skeleton from "components/common/Skeleton";
import Textarea from "components/common/Textarea";
import { subTopics as subTopicsApi, topics as topicsApi } from "config/apiCall";
import { useAppDispatch, useAppSelector } from "store";
import {
  addDraftQuestion,
  fetchTestForEdit,
  removeDraftQuestion,
  saveQuestions,
  updateDraftQuestion,
} from "store/slices/testDraftSlice";
import {
  DIFFICULTY_BADGE_VARIANT,
  DIFFICULTY_LABELS,
  DIFFICULTY_LEVELS,
  TEST_TYPE_LABELS,
} from "utils/constants";
import { cx, getErrorMessage } from "utils";
import { buildRoute, ROUTES } from "utils/routes";
import type { CorrectOption, Question, SubTopic, Topic } from "utils/types";

const emptyQuestion: Question = {
  type: "mcq",
  question: "",
  option1: "",
  option2: "",
  option3: "",
  option4: "",
  correct_option: "option1",
  explanation: "",
  difficulty: undefined,
  topic: undefined,
  sub_topic: undefined,
  media_url: "",
};

const optionKeys: CorrectOption[] = ["option1", "option2", "option3", "option4"];

const AddQuestions = () => {
  const { testId } = useParams<{ testId: string }>();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { test, questions } = useAppSelector((state) => state.testDraft);

  const [isPageLoading, setIsPageLoading] = useState(true);
  const [pageError, setPageError] = useState<string | null>(null);
  const [topicOptions, setTopicOptions] = useState<Topic[]>([]);
  const [subTopicOptions, setSubTopicOptions] = useState<SubTopic[]>([]);

  const [draft, setDraft] = useState<Question>(emptyQuestion);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [deleteIndex, setDeleteIndex] = useState<number | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  useEffect(() => {
    if (!testId) return;
    if (test?.id === testId) {
      setIsPageLoading(false);
      return;
    }
    dispatch(fetchTestForEdit(testId))
      .unwrap()
      .catch((err) => setPageError(getErrorMessage(err)))
      .finally(() => setIsPageLoading(false));
  }, [testId, test?.id, dispatch]);

  useEffect(() => {
    if (!test?.subject || !test.topics?.length) return;
    topicsApi
      .getBySubject(test.subject)
      .then((response) =>
        setTopicOptions(response.data.data.filter((topic) => test.topics?.includes(topic.id))),
      )
      .catch(() => undefined);
    subTopicsApi
      .getByTopics(test.topics)
      .then((response) => setSubTopicOptions(response.data.data))
      .catch(() => undefined);
  }, [test?.subject, test?.topics]);

  const validate = (question: Question) => {
    const nextErrors: Record<string, string> = {};
    if (!question.question.trim()) nextErrors.question = "Question text is required";
    optionKeys.forEach((key) => {
      if (!question[key]?.trim()) nextErrors[key] = "Required";
    });
    setFormErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const resetForm = () => {
    setDraft(emptyQuestion);
    setEditingIndex(null);
    setFormErrors({});
  };

  const handleAddOrUpdate = () => {
    if (!validate(draft)) return;
    if (editingIndex !== null) {
      dispatch(updateDraftQuestion({ index: editingIndex, data: draft }));
    } else {
      dispatch(addDraftQuestion(draft));
    }
    resetForm();
  };

  const handleEdit = (index: number) => {
    setDraft(questions[index]);
    setEditingIndex(index);
    setFormErrors({});
  };

  const handleDeleteConfirm = () => {
    if (deleteIndex === null) return;
    dispatch(removeDraftQuestion(deleteIndex));
    if (editingIndex === deleteIndex) resetForm();
    setDeleteIndex(null);
  };

  const handleSaveContinue = () => {
    if (!testId) return;
    if (questions.length === 0) {
      setSaveError("Add at least one question before continuing.");
      return;
    }
    setIsSaving(true);
    setSaveError(null);
    dispatch(saveQuestions({ testId, questions }))
      .unwrap()
      .then(() => navigate(buildRoute(ROUTES.TEST_PREVIEW, { testId })))
      .catch((err) => setSaveError(getErrorMessage(err) || (err as string)))
      .finally(() => setIsSaving(false));
  };

  if (isPageLoading) {
    return (
      <div>
        <Skeleton className="mb-6 h-40 w-full rounded-xl" />
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[280px_1fr]">
          <Skeleton className="h-64 rounded-xl" />
          <Skeleton className="h-96 rounded-xl" />
        </div>
      </div>
    );
  }

  if (pageError || !test) {
    return <p className="field-error">{pageError || "Test not found."}</p>;
  }

  const topicNames = test.topics?.map(
    (id) => topicOptions.find((topic) => topic.id === id)?.name ?? id,
  );
  const subTopicNames = test.sub_topics?.map(
    (id) => subTopicOptions.find((subTopic) => subTopic.id === id)?.name ?? id,
  );
  const totalSlots = test.total_questions ?? questions.length;
  const activeSlot = editingIndex ?? questions.length;

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="text-sm text-ink-500">
          Test Creation / Create Test /{" "}
          <span className="text-ink-900">{TEST_TYPE_LABELS[test.type ?? "chapterwise"]}</span>
        </div>
        <Button onClick={handleSaveContinue} isLoading={isSaving} disabled={questions.length === 0}>
          Save & Continue
        </Button>
      </div>

      <Card className="mb-6 p-6">
        <div className="mb-4 flex items-start justify-between">
          <span className="badge-dark">{TEST_TYPE_LABELS[test.type ?? "chapterwise"]}</span>
          <button
            onClick={() => navigate(buildRoute(ROUTES.TEST_EDIT, { testId: test.id! }))}
            className="flex size-8 items-center justify-center rounded-lg text-ink-500 hover:bg-muted-bg hover:text-ink-900"
            aria-label="Edit test details"
          >
            <SquarePen className="size-4" strokeWidth={2} />
          </button>
        </div>

        <div className="mb-4 flex flex-wrap items-center gap-3">
          <h1 className="text-lg font-semibold text-ink-900">{test.name}</h1>
          {test.difficulty && (
            <Badge variant={DIFFICULTY_BADGE_VARIANT[test.difficulty]}>
              {DIFFICULTY_LABELS[test.difficulty]}
            </Badge>
          )}
        </div>

        <dl className="flex flex-col gap-2.5 text-sm">
          <div className="flex gap-2">
            <dt className="w-24 shrink-0 text-ink-500">Subject</dt>
            <dd className="text-ink-900">: {test.subject}</dd>
          </div>
          {Boolean(topicNames?.length) && (
            <div className="flex gap-2">
              <dt className="w-24 shrink-0 text-ink-500">Topic</dt>
              <dd className="flex flex-wrap gap-1.5">
                :{" "}
                {topicNames!.map((name) => (
                  <Badge key={name} variant="orange">
                    {name}
                  </Badge>
                ))}
              </dd>
            </div>
          )}
          {Boolean(subTopicNames?.length) && (
            <div className="flex gap-2">
              <dt className="w-24 shrink-0 text-ink-500">Sub Topic</dt>
              <dd className="flex flex-wrap gap-1.5">
                :{" "}
                {subTopicNames!.map((name) => (
                  <Badge key={name} variant="yellow">
                    {name}
                  </Badge>
                ))}
              </dd>
            </div>
          )}
        </dl>

        <div className="mt-4 flex flex-wrap items-center gap-4 border-t border-border pt-4 text-sm text-ink-600">
          <span className="flex items-center gap-1.5">
            <Clock className="size-4 text-ink-500" strokeWidth={2} /> {test.total_time} Min
          </span>
          <span className="text-border">|</span>
          <span className="flex items-center gap-1.5">
            <ListChecks className="size-4 text-ink-500" strokeWidth={2} /> {test.total_questions}{" "}
            Q&apos;s
          </span>
          <span className="text-border">|</span>
          <span className="flex items-center gap-1.5">
            <Award className="size-4 text-ink-500" strokeWidth={2} /> {test.total_marks} Marks
          </span>
        </div>
      </Card>

      <h2 className="mb-4">
        <span className="text-lg font-bold text-ink-900">Question {activeSlot + 1}</span>
        <span className="text-ink-400">/{totalSlots}</span>
      </h2>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[280px_1fr]">
        <Card className="h-fit p-4">
          <div className="mb-1 flex items-center justify-between">
            <p className="text-sm font-semibold text-ink-900">Question creation</p>
          </div>
          <p className="mb-3 text-xs text-ink-500">Total Questions · {totalSlots}</p>

          <ul className="flex max-h-[420px] flex-col gap-1.5 overflow-y-auto">
            {Array.from({ length: totalSlots }).map((_, index) => {
              const isAdded = index < questions.length;
              const isActive = index === activeSlot;
              const isClickable = isAdded || index === questions.length;

              return (
                <li key={index}>
                  <button
                    disabled={!isClickable}
                    onClick={() => (isAdded ? handleEdit(index) : resetForm())}
                    className={cx(
                      "flex w-full items-center gap-2 rounded-full px-3 py-2 text-left text-sm font-medium transition-colors duration-150 ease-out",
                      isAdded && !isActive && "bg-success-600 text-white hover:bg-success-600/90",
                      isActive && "border border-primary-500 text-primary-600",
                      !isAdded && !isActive && "cursor-not-allowed text-ink-400",
                    )}
                  >
                    {isAdded ? (
                      <span className="flex size-4 shrink-0 items-center justify-center rounded-full bg-white/25">
                        <Check className="size-2.5" strokeWidth={3} />
                      </span>
                    ) : (
                      <span className="size-4 shrink-0 rounded-full border border-current" />
                    )}
                    <span className="truncate">Question {index + 1}</span>
                    <ChevronRight
                      className="ml-auto size-3.5 shrink-0 opacity-60"
                      strokeWidth={2}
                    />
                  </button>
                </li>
              );
            })}
          </ul>

          <Button variant="outline" block className="mt-4" onClick={resetForm}>
            <Plus className="size-4" strokeWidth={2.5} /> Add Another Question
          </Button>
        </Card>

        <div className="card">
          <div className="flex items-center justify-between border-b border-border px-5 py-3.5">
            <h3 className="text-sm font-semibold text-ink-900">
              {editingIndex !== null ? `Edit Question ${editingIndex + 1}` : "New Question"}
            </h3>
            {editingIndex !== null && (
              <button
                className="flex items-center gap-1.5 text-sm font-medium text-danger-600 hover:underline"
                onClick={() => setDeleteIndex(editingIndex)}
              >
                <Trash2 className="size-4" strokeWidth={2} /> Delete this question
              </button>
            )}
          </div>

          <div className="flex flex-col gap-5 p-6">
            <Textarea
              label="Question text"
              required
              placeholder="Type the question here"
              value={draft.question}
              error={formErrors.question}
              onChange={(event) => setDraft({ ...draft, question: event.target.value })}
            />

            <div>
              <label className="field-label">
                Options<span className="text-danger-600 ml-0.5">*</span>
              </label>
              <div className="flex flex-col gap-3">
                {optionKeys.map((key, index) => (
                  <div key={key} className="flex items-center gap-3">
                    <Radio
                      label=""
                      name="correct_option"
                      value={key}
                      checked={draft.correct_option === key}
                      onChange={() => setDraft({ ...draft, correct_option: key })}
                    />
                    <div className="flex-1">
                      <Input
                        placeholder={`Option ${index + 1}`}
                        value={draft[key]}
                        error={formErrors[key]}
                        onChange={(event) => setDraft({ ...draft, [key]: event.target.value })}
                      />
                    </div>
                  </div>
                ))}
              </div>
              <p className="field-hint mt-2">Select the radio button next to the correct option.</p>
            </div>

            <Textarea
              label="Explanation"
              placeholder="Explain the answer (optional)"
              value={draft.explanation}
              onChange={(event) => setDraft({ ...draft, explanation: event.target.value })}
            />

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
              <Select
                label="Difficulty"
                placeholder="Select"
                value={draft.difficulty ?? ""}
                onChange={(event) =>
                  setDraft({
                    ...draft,
                    difficulty: (event.target.value || undefined) as Question["difficulty"],
                  })
                }
              >
                {DIFFICULTY_LEVELS.map((level) => (
                  <option key={level} value={level}>
                    {DIFFICULTY_LABELS[level]}
                  </option>
                ))}
              </Select>

              <Select
                label="Topic"
                placeholder="Select"
                value={draft.topic ?? ""}
                onChange={(event) => setDraft({ ...draft, topic: event.target.value || undefined })}
              >
                {topicOptions.map((topic) => (
                  <option key={topic.id} value={topic.id}>
                    {topic.name}
                  </option>
                ))}
              </Select>

              <Select
                label="Sub Topic"
                placeholder="Select"
                value={draft.sub_topic ?? ""}
                onChange={(event) =>
                  setDraft({ ...draft, sub_topic: event.target.value || undefined })
                }
              >
                {subTopicOptions.map((subTopic) => (
                  <option key={subTopic.id} value={subTopic.id}>
                    {subTopic.name}
                  </option>
                ))}
              </Select>
            </div>

            <Input
              label="Media URL"
              placeholder="https://... (optional)"
              value={draft.media_url}
              onChange={(event) => setDraft({ ...draft, media_url: event.target.value })}
            />

            <div className="flex justify-end gap-3 border-t border-border pt-5">
              {editingIndex !== null && (
                <Button variant="outline" onClick={resetForm}>
                  Cancel Edit
                </Button>
              )}
              <Button onClick={handleAddOrUpdate}>
                {editingIndex !== null ? "Update Question" : "Add Question"}
              </Button>
            </div>
          </div>
        </div>
      </div>

      {saveError && <p className="field-error mt-4">{saveError}</p>}

      <ConfirmDialog
        open={deleteIndex !== null}
        title="Delete this question?"
        description="This question will be removed from the test."
        confirmLabel="Delete"
        tone="danger"
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteIndex(null)}
      />
    </div>
  );
};

export default AddQuestions;
