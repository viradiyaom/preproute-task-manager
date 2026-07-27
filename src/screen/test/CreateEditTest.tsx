import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useRef, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { useNavigate, useParams } from "react-router-dom";
import { z } from "zod";
import Button from "components/common/Button";
import Card from "components/common/Card";
import Input from "components/common/Input";
import MultiSelect from "components/common/MultiSelect";
import Radio from "components/common/Radio";
import Select from "components/common/Select";
import Skeleton from "components/common/Skeleton";
import {
  subjects as subjectsApi,
  subTopics as subTopicsApi,
  topics as topicsApi,
} from "config/apiCall";
import { useAppDispatch, useAppSelector } from "store";
import { createTest, fetchTestForEdit, updateTest } from "store/slices/testDraftSlice";
import { DIFFICULTY_LEVELS, TEST_TYPES } from "utils/constants";
import { getErrorMessage } from "utils";
import { buildRoute, ROUTES } from "utils/routes";
import type { Subject, SubTopic, Topic } from "utils/types";

const testTypeLabels: Record<(typeof TEST_TYPES)[number], string> = {
  chapterwise: "Chapterwise",
  pyq: "PYQ",
  mock: "Mock Test",
};

const difficultyLabels: Record<(typeof DIFFICULTY_LEVELS)[number], string> = {
  easy: "Easy",
  medium: "Medium",
  difficult: "Difficult",
};

const testSchema = z.object({
  name: z.string().min(1, "Test name is required"),
  type: z.enum(TEST_TYPES),
  subject: z.string().min(1, "Subject is required"),
  topics: z.array(z.string()).min(1, "Select at least one topic"),
  sub_topics: z.array(z.string()),
  difficulty: z.enum(DIFFICULTY_LEVELS),
  total_time: z.number({ error: "Duration is required" }).min(1, "Duration is required"),
  correct_marks: z.number({ error: "Required" }),
  wrong_marks: z.number({ error: "Required" }),
  unattempt_marks: z.number({ error: "Required" }),
  total_questions: z
    .number({ error: "Number of questions is required" })
    .int("Must be a whole number")
    .positive("Must be at least 1"),
  total_marks: z
    .number({ error: "Total marks is required" })
    .int("Must be a whole number")
    .nonnegative("Must be 0 or more"),
});

type TestFormValues = z.infer<typeof testSchema>;

const defaultValues: TestFormValues = {
  name: "",
  type: "chapterwise",
  subject: "",
  topics: [],
  sub_topics: [],
  difficulty: "medium",
  total_time: 60,
  correct_marks: 4,
  wrong_marks: -1,
  unattempt_marks: 0,
  total_questions: 50,
  total_marks: 200,
};

const CreateEditTest = () => {
  const { testId } = useParams<{ testId: string }>();
  const isEditMode = Boolean(testId);
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const questionCount = useAppSelector((state) => state.testDraft.questions.length);

  const [subjectOptions, setSubjectOptions] = useState<Subject[]>([]);
  const [topicOptions, setTopicOptions] = useState<Topic[]>([]);
  const [subTopicOptions, setSubTopicOptions] = useState<SubTopic[]>([]);
  const [isTopicsLoading, setIsTopicsLoading] = useState(false);
  const [isSubTopicsLoading, setIsSubTopicsLoading] = useState(false);
  const [isPageLoading, setIsPageLoading] = useState(isEditMode);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSavingDraft, setIsSavingDraft] = useState(false);
  const [isSavingNext, setIsSavingNext] = useState(false);

  const {
    register,
    handleSubmit,
    control,
    watch,
    setValue,
    reset,
    formState: { errors, dirtyFields },
  } = useForm<TestFormValues>({ resolver: zodResolver(testSchema), defaultValues });

  const selectedSubject = watch("subject");
  const selectedTopics = watch("topics");
  const hasLoadedSubTopicsOnce = useRef(false);

  useEffect(() => {
    subjectsApi
      .getAll()
      .then((response) => setSubjectOptions(response.data.data))
      .catch((err) => setSubmitError(getErrorMessage(err)));
  }, []);

  useEffect(() => {
    if (!isEditMode || !testId) return;
    dispatch(fetchTestForEdit(testId))
      .unwrap()
      .then(({ test }) => {
        reset({
          name: test.name ?? "",
          type: test.type ?? "chapterwise",
          subject: test.subject ?? "",
          topics: test.topics ?? [],
          sub_topics: test.sub_topics ?? [],
          difficulty: test.difficulty ?? "medium",
          total_time: test.total_time ?? 60,
          correct_marks: test.correct_marks ?? 4,
          wrong_marks: test.wrong_marks ?? -1,
          unattempt_marks: test.unattempt_marks ?? 0,
          total_questions: test.total_questions ?? 50,
          total_marks: test.total_marks ?? 200,
        });
      })
      .catch((err) => setSubmitError(getErrorMessage(err)))
      .finally(() => setIsPageLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isEditMode, testId]);

  useEffect(() => {
    if (!selectedSubject) {
      setTopicOptions([]);
      return;
    }
    setIsTopicsLoading(true);
    topicsApi
      .getBySubject(selectedSubject)
      .then((response) => setTopicOptions(response.data.data))
      .catch((err) => setSubmitError(getErrorMessage(err)))
      .finally(() => setIsTopicsLoading(false));

    if (dirtyFields.subject) {
      setValue("topics", []);
      setValue("sub_topics", []);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedSubject]);

  useEffect(() => {
    if (!selectedTopics || selectedTopics.length === 0) {
      setSubTopicOptions([]);
      return;
    }
    setIsSubTopicsLoading(true);
    subTopicsApi
      .getByTopics(selectedTopics)
      .then((response) => {
        setSubTopicOptions(response.data.data);
        const validIds = new Set(response.data.data.map((item) => item.id));
        if (hasLoadedSubTopicsOnce.current) {
          const currentSubTopics = watch("sub_topics");
          setValue(
            "sub_topics",
            currentSubTopics.filter((id) => validIds.has(id)),
          );
        }
        hasLoadedSubTopicsOnce.current = true;
      })
      .catch((err) => setSubmitError(getErrorMessage(err)))
      .finally(() => setIsSubTopicsLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedTopics]);

  const persist = (values: TestFormValues) => {
    setSubmitError(null);
    return isEditMode && testId
      ? dispatch(updateTest({ id: testId, data: values })).unwrap()
      : dispatch(createTest(values)).unwrap();
  };

  const handleSaveDraft = handleSubmit((values) => {
    setIsSavingDraft(true);
    persist(values)
      .then(() => navigate(ROUTES.DASHBOARD))
      .catch((err) => setSubmitError(getErrorMessage(err) || (err as string)))
      .finally(() => setIsSavingDraft(false));
  });

  const handleNext = handleSubmit((values) => {
    setIsSavingNext(true);
    persist(values)
      .then((test) => navigate(buildRoute(ROUTES.TEST_QUESTIONS, { testId: test.id })))
      .catch((err) => setSubmitError(getErrorMessage(err) || (err as string)))
      .finally(() => setIsSavingNext(false));
  });

  if (isPageLoading) {
    return (
      <div>
        <Skeleton className="mb-2 h-4 w-40" />
        <Skeleton className="mb-6 h-7 w-48" />
        <Skeleton className="mb-6 h-11 w-72 rounded-lg" />
        <div className="card p-6">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            {Array.from({ length: 6 }).map((_, index) => (
              <div key={index}>
                <Skeleton className="mb-1.5 h-3.5 w-24" />
                <Skeleton className="h-11 w-full rounded-lg" />
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-2 text-sm text-ink-500">
        Test Creation / <span className="text-ink-900">Create Test</span>
      </div>
      <h1 className="mb-6 text-xl font-semibold text-ink-900">
        {isEditMode ? "Edit Test" : "Create Test"}
      </h1>

      <div className="mb-6 inline-flex rounded-lg bg-muted-bg p-1">
        {TEST_TYPES.map((type) => (
          <button
            key={type}
            type="button"
            onClick={() => setValue("type", type, { shouldDirty: true })}
            className={`rounded-md px-4 py-2 text-sm font-medium transition-colors duration-150 ease-out ${
              watch("type") === type
                ? "bg-surface text-primary-600 shadow-sm"
                : "text-ink-600 hover:text-ink-900"
            }`}
          >
            {testTypeLabels[type]}
          </button>
        ))}
      </div>

      <Card className="p-6">
        <form className="flex flex-col gap-6" onSubmit={(event) => event.preventDefault()}>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <Select
              label="Subject"
              placeholder="Choose from Drop-down"
              required
              error={errors.subject?.message}
              {...register("subject")}
            >
              {subjectOptions.map((subject) => (
                <option key={subject.id} value={subject.id}>
                  {subject.name}
                </option>
              ))}
            </Select>

            <Input
              label="Name of Test"
              placeholder="Enter name of Test"
              required
              error={errors.name?.message}
              {...register("name")}
            />

            <Controller
              control={control}
              name="topics"
              render={({ field }) => (
                <MultiSelect
                  label="Topic"
                  required
                  placeholder={selectedSubject ? "Choose from Drop-down" : "Select a subject first"}
                  options={topicOptions.map((topic) => ({ id: topic.id, name: topic.name }))}
                  selected={field.value}
                  onChange={field.onChange}
                  disabled={!selectedSubject || isTopicsLoading}
                  error={errors.topics?.message}
                  emptyMessage={isTopicsLoading ? "Loading topics…" : "No topics for this subject"}
                />
              )}
            />

            <Controller
              control={control}
              name="sub_topics"
              render={({ field }) => (
                <MultiSelect
                  label="Sub Topic"
                  placeholder={
                    selectedTopics?.length ? "Choose from Drop-down" : "Select a topic first"
                  }
                  options={subTopicOptions.map((subTopic) => ({
                    id: subTopic.id,
                    name: subTopic.name,
                  }))}
                  selected={field.value}
                  onChange={field.onChange}
                  disabled={!selectedTopics?.length || isSubTopicsLoading}
                  emptyMessage={
                    isSubTopicsLoading ? "Loading sub-topics…" : "No sub-topics for these topics"
                  }
                />
              )}
            />

            <Input
              label="Duration (Minutes)"
              type="number"
              min={1}
              required
              placeholder="Enter the time"
              error={errors.total_time?.message}
              {...register("total_time", { valueAsNumber: true })}
            />

            <div>
              <label className="field-label">
                Test Difficulty Level<span className="text-danger-600 ml-0.5">*</span>
              </label>
              <div className="flex h-11 items-center gap-6">
                {DIFFICULTY_LEVELS.map((level) => (
                  <Radio
                    key={level}
                    label={difficultyLabels[level]}
                    value={level}
                    checked={watch("difficulty") === level}
                    onChange={() => setValue("difficulty", level, { shouldDirty: true })}
                  />
                ))}
              </div>
            </div>
          </div>

          <div>
            <p className="mb-3 text-sm font-medium text-ink-900">Marking Scheme</p>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
              <Input
                label="Wrong Answer"
                type="number"
                step={0.5}
                {...register("wrong_marks", { valueAsNumber: true })}
              />
              <Input
                label="Unattempted"
                type="number"
                step={0.5}
                {...register("unattempt_marks", { valueAsNumber: true })}
              />
              <Input
                label="Correct Answer"
                type="number"
                step={0.5}
                {...register("correct_marks", { valueAsNumber: true })}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <Input
              label="No of Questions"
              type="number"
              min={1}
              required
              placeholder="Ex: 50"
              error={errors.total_questions?.message}
              hint={
                questionCount > 0
                  ? `${questionCount} question${questionCount === 1 ? "" : "s"} added so far`
                  : undefined
              }
              {...register("total_questions", { valueAsNumber: true })}
            />
            <Input
              label="Total Marks"
              type="number"
              min={0}
              required
              placeholder="Ex: 250"
              error={errors.total_marks?.message}
              {...register("total_marks", { valueAsNumber: true })}
            />
          </div>

          {submitError && (
            <p className="rounded-lg bg-danger-50 p-3 text-sm text-danger-600">{submitError}</p>
          )}

          <div className="flex justify-end gap-3 border-t border-border pt-6">
            <Button
              type="button"
              variant="outline"
              onClick={() => navigate(ROUTES.DASHBOARD)}
              disabled={isSavingDraft || isSavingNext}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="secondary"
              onClick={handleSaveDraft}
              isLoading={isSavingDraft}
              disabled={isSavingNext}
            >
              Save as Draft
            </Button>
            <Button
              type="button"
              onClick={handleNext}
              isLoading={isSavingNext}
              disabled={isSavingDraft}
            >
              Next: Add Questions
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
};

export default CreateEditTest;
