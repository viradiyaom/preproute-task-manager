import { Check, Plus } from "lucide-react";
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
import { DIFFICULTY_LEVELS } from "utils/constants";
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
        <Skeleton className="mb-6 h-16 w-full rounded-xl" />
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[280px_1fr]">
          <Skeleton className="h-48 rounded-xl" />
          <Skeleton className="h-96 rounded-xl" />
        </div>
      </div>
    );
  }

  if (pageError || !test) {
    return <p className="field-error">{pageError || "Test not found."}</p>;
  }

  return (
    <div>
      <div className="mb-2 text-sm text-ink-500">
        Test Creation / Create Test / <span className="text-ink-900">Add Questions</span>
      </div>

      <Card className="mb-6 flex flex-wrap items-center justify-between gap-4 p-5">
        <div>
          <h1 className="text-lg font-semibold text-ink-900">{test.name}</h1>
          <p className="mt-1 text-sm text-ink-500">
            {test.subject} · {test.total_time} min · {questions.length} question
            {questions.length === 1 ? "" : "s"} added
          </p>
        </div>
        <Badge variant="neutral">{test.type}</Badge>
      </Card>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[280px_1fr]">
        <Card className="h-fit p-4">
          <p className="mb-3 px-1 text-sm font-semibold text-ink-900">
            Questions ({questions.length})
          </p>
          {questions.length === 0 ? (
            <p className="px-1 text-sm text-ink-500">No questions added yet.</p>
          ) : (
            <ul className="flex flex-col gap-1">
              {questions.map((question, index) => (
                <li key={index}>
                  <button
                    onClick={() => handleEdit(index)}
                    className={cx(
                      "flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm",
                      editingIndex === index
                        ? "bg-primary-50 text-primary-600"
                        : "text-ink-600 hover:bg-muted-bg",
                    )}
                  >
                    <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-success-50 text-success-600">
                      <Check className="size-3" strokeWidth={3} />
                    </span>
                    <span className="truncate">
                      {index + 1}. {question.question || "Untitled question"}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
          <Button variant="outline" block className="mt-4" onClick={resetForm}>
            <Plus className="size-4" strokeWidth={2.5} /> Add Another Question
          </Button>
        </Card>

        <Card className="p-6">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-base font-semibold text-ink-900">
              {editingIndex !== null ? `Edit Question ${editingIndex + 1}` : "New Question"}
            </h2>
            {editingIndex !== null && (
              <button
                className="text-danger-600 text-sm font-medium hover:underline"
                onClick={() => setDeleteIndex(editingIndex)}
              >
                Delete this question
              </button>
            )}
          </div>

          <div className="flex flex-col gap-5">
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
                    {level.charAt(0).toUpperCase() + level.slice(1)}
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
        </Card>
      </div>

      {saveError && <p className="field-error mt-4">{saveError}</p>}

      <div className="mt-6 flex justify-end gap-3">
        <Button variant="outline" onClick={() => navigate(ROUTES.DASHBOARD)}>
          Back to Dashboard
        </Button>
        <Button onClick={handleSaveContinue} isLoading={isSaving} disabled={questions.length === 0}>
          Save & Continue
        </Button>
      </div>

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
