import {
  Award,
  Check,
  ChevronRight,
  Clock,
  ListChecks,
  Lock,
  SquarePen,
  Trash2,
  Upload,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import Badge from "components/common/Badge";
import Button from "components/common/Button";
import Card from "components/common/Card";
import ConfirmDialog from "components/common/ConfirmDialog";
import Input from "components/common/Input";
import Radio from "components/common/Radio";
import RichTextEditor from "components/common/RichTextEditor";
import Select from "components/common/Select";
import {
  questions as questionsApi,
  subjects as subjectsApi,
  subTopics as subTopicsApi,
  tests as testsApi,
  topics as topicsApi,
} from "config/apiCall";
import { useAppDispatch, useAppSelector } from "store";
import {
  addDraftQuestion,
  removeDraftQuestion,
  setQuestions,
  setTest,
  updateDraftQuestion,
} from "store/slices/testDraftSlice";
import {
  DIFFICULTY_BADGE_VARIANT,
  DIFFICULTY_LABELS,
  DIFFICULTY_LEVELS,
  TEST_TYPE_LABELS,
} from "utils/constants";
import { cx, getNameById } from "utils";
import { buildRoute, ROUTES } from "utils/routes";
import type { CorrectOption, Question, Subject, SubTopic, Topic } from "utils/types";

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

const parseCsvLine = (line: string): string[] => {
  const cells: string[] = [];
  let current = "";
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    if (inQuotes) {
      if (char === '"' && line[i + 1] === '"') {
        current += '"';
        i++;
      } else if (char === '"') {
        inQuotes = false;
      } else {
        current += char;
      }
    } else if (char === '"') {
      inQuotes = true;
    } else if (char === ",") {
      cells.push(current);
      current = "";
    } else {
      current += char;
    }
  }
  cells.push(current);
  return cells;
};

const escapeHtml = (value: string) =>
  value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

const parseQuestionsCsv = (text: string): Question[] => {
  const lines = text.split(/\r?\n/).filter((line) => line.trim().length > 0);
  if (lines.length < 2) return [];

  const headers = parseCsvLine(lines[0]).map((header) => header.trim().toLowerCase());
  const rows = lines.slice(1).map(parseCsvLine);

  return rows
    .map((row) => {
      const record: Record<string, string> = {};
      headers.forEach((header, index) => {
        record[header] = (row[index] ?? "").trim();
      });

      const correctOption = optionKeys.includes(record.correct_option as CorrectOption)
        ? (record.correct_option as CorrectOption)
        : "option1";

      const question: Question = {
        type: "mcq",
        question: record.question ? `<p>${escapeHtml(record.question)}</p>` : "",
        option1: record.option1 ?? "",
        option2: record.option2 ?? "",
        option3: record.option3 ?? "",
        option4: record.option4 ?? "",
        correct_option: correctOption,
        explanation: record.explanation ? `<p>${escapeHtml(record.explanation)}</p>` : "",
        difficulty: (record.difficulty || undefined) as Question["difficulty"],
        topic: undefined,
        sub_topic: undefined,
        media_url: record.media_url ?? "",
      };
      return question;
    })
    .filter(
      (question) => question.question.trim() && optionKeys.every((key) => question[key]?.trim()),
    );
};

const AddQuestions = () => {
  const { testId } = useParams<{ testId: string }>();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { test, questions } = useAppSelector((state) => state.testDraft);

  const [, setIsTestLoading] = useState(true);
  const [, setIsNamesLoading] = useState(true);
  const [hasPageError, setHasPageError] = useState(false);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [topicOptions, setTopicOptions] = useState<Topic[]>([]);
  const [subTopicOptions, setSubTopicOptions] = useState<SubTopic[]>([]);

  const [draft, setDraft] = useState<Question>(emptyQuestion);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [deleteIndex, setDeleteIndex] = useState<number | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [formVersion, setFormVersion] = useState(0);
  const csvInputRef = useRef<HTMLInputElement>(null);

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
          .then((response) => dispatch(setQuestions(response.data.data)));
      })
      .catch(() => setHasPageError(true))
      .finally(() => setIsTestLoading(false));
  }, [testId, dispatch]);

  useEffect(() => {
    if (!test?.subject) {
      setIsNamesLoading(false);
      return;
    }
    setIsNamesLoading(true);
    subjectsApi
      .getAll()
      .then((response) => {
        setSubjects(response.data.data);
        const subjectFound = response.data.data.find((item) => item.name === test.subject);
        if (!subjectFound || !test.topics || test.topics.length === 0) return;

        return topicsApi.getBySubject(subjectFound.id).then((response) => {
          const matchedTopics = response.data.data.filter((topic) =>
            test.topics?.includes(topic.name),
          );
          setTopicOptions(matchedTopics);
          const topicIds = matchedTopics.map((topic) => topic.id);
          if (topicIds.length === 0) return;

          return subTopicsApi.getByTopics(topicIds).then((response) => {
            const matchedSubTopics = response.data.data.filter((subTopic) =>
              test.sub_topics?.includes(subTopic.name),
            );
            setSubTopicOptions(matchedSubTopics);
          });
        });
      })
      .catch(() => {})
      .finally(() => setIsNamesLoading(false));
  }, [test?.subject, test?.topics, test?.sub_topics]);

  const validate = (question: Question) => {
    const nextErrors: Record<string, string> = {};
    const questionText = question.question.replace(/<[^>]*>/g, "").trim();
    if (!questionText) nextErrors.question = "Question text is required";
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
    setFormVersion((version) => version + 1);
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
    if (questions[index]?.id) return;
    setDraft(questions[index]);
    setEditingIndex(index);
    setFormErrors({});
    setFormVersion((version) => version + 1);
  };

  const handleCsvImport = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    file.text().then((text) => {
      const imported = parseQuestionsCsv(text);
      if (imported.length === 0) {
        toast.error("No valid questions found in CSV.");
        return;
      }
      imported.forEach((question) => dispatch(addDraftQuestion(question)));
      toast.success(
        `Imported ${imported.length} question${imported.length > 1 ? "s" : ""} from CSV`,
      );
    });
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
      toast.error("Add at least one question before continuing.");
      return;
    }
    setIsSaving(true);
    questionsApi
      .bulkCreate(
        questions
          .filter((i) => !i.id)
          .map((q) => ({
            type: q.type,
            question: q.question,
            option1: q.option1,
            option2: q.option2,
            option3: q.option3,
            option4: q.option4,
            correct_option: q.correct_option,
            explanation: q.explanation || undefined,
            difficulty: q.difficulty || undefined,
            topic: q.topic || undefined,
            sub_topic: q.sub_topic || undefined,
            media_url: q.media_url || undefined,
            test_id: testId,
            subject: test?.subject,
          })),
      )
      .then((response) => response.data.data)
      .then((saved) => {
        dispatch(setQuestions(saved));
        toast.success("Questions saved");
        navigate(buildRoute(ROUTES.TEST_PREVIEW, { testId }));
      })
      .catch(() => {})
      .finally(() => setIsSaving(false));
  };

  const topicNames = test?.topics;
  const subTopicNames = test?.sub_topics;
  const totalSlots = useMemo(
    () => test?.total_questions ?? questions.length,
    [test?.total_questions, questions.length],
  );
  const activeSlot = useMemo(
    () => editingIndex ?? questions.length,
    [editingIndex, questions.length],
  );

  if (hasPageError || !test) {
    return <p className="field-error">Test not found.</p>;
  }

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
            <dd className="text-ink-900">: {getNameById(subjects, test.subject)}</dd>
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

          <input
            ref={csvInputRef}
            type="file"
            accept=".csv"
            className="hidden"
            onChange={handleCsvImport}
          />
          <Button
            variant="outline"
            block
            className="mb-3"
            onClick={() => csvInputRef.current?.click()}
          >
            <Upload className="size-4" strokeWidth={2} /> Import from CSV
          </Button>

          <ul className="flex max-h-[420px] flex-col gap-1.5 overflow-y-auto">
            {Array.from({ length: totalSlots }).map((_, index) => {
              const isAdded = index < questions.length;
              const isSaved = Boolean(questions[index]?.id);
              const isActive = index === activeSlot;
              const isClickable = (isAdded && !isSaved) || index === questions.length;

              return (
                <li key={index}>
                  <button
                    disabled={!isClickable}
                    onClick={() => (isAdded ? handleEdit(index) : resetForm())}
                    className={cx(
                      "flex w-full items-center gap-2 rounded-full px-3 py-2 text-left text-sm font-medium transition-colors duration-150 ease-out",
                      isAdded && !isActive && "bg-success-600 text-white",
                      isAdded && !isActive && !isSaved && "hover:bg-success-600/90",
                      isAdded && isSaved && "cursor-default",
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
                    {isSaved ? (
                      <Lock className="ml-auto size-3.5 shrink-0 opacity-60" strokeWidth={2} />
                    ) : (
                      <ChevronRight
                        className="ml-auto size-3.5 shrink-0 opacity-60"
                        strokeWidth={2}
                      />
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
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
            <RichTextEditor
              key={`question-${formVersion}`}
              label="Question text"
              required
              placeholder="Type here"
              value={draft.question}
              error={formErrors.question}
              onChange={(html) => setDraft({ ...draft, question: html })}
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

            <RichTextEditor
              key={`explanation-${formVersion}`}
              label="Explanation"
              placeholder="Explain the answer (optional)"
              value={draft.explanation ?? ""}
              onChange={(html) => setDraft({ ...draft, explanation: html })}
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
