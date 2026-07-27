import { createAsyncThunk, createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { questions as questionsApi, tests as testsApi } from "config/apiCall";
import { getErrorMessage } from "utils";
import type { Question, Test } from "utils/types";

interface TestDraftState {
  test: Partial<Test> | null;
  questions: Question[];
  status: "idle" | "loading" | "failed";
  error: string | null;
}

const initialState: TestDraftState = {
  test: null,
  questions: [],
  status: "idle",
  error: null,
};

export const createTest = createAsyncThunk(
  "testDraft/create",
  (data: Partial<Test>, { rejectWithValue }) =>
    testsApi
      .create(data)
      .then((response) => response.data.data)
      .catch((error) => rejectWithValue(getErrorMessage(error))),
);

export const updateTest = createAsyncThunk(
  "testDraft/update",
  ({ id, data }: { id: string; data: Partial<Test> }, { rejectWithValue }) =>
    testsApi
      .update(id, data)
      .then((response) => response.data.data)
      .catch((error) => rejectWithValue(getErrorMessage(error))),
);

export const fetchTestForEdit = createAsyncThunk(
  "testDraft/fetchForEdit",
  (id: string, { rejectWithValue }) =>
    testsApi
      .getById(id)
      .then((response) => response.data.data)
      .then((test) => {
        if (!test.questions || test.questions.length === 0) {
          return { test, questions: [] as Question[] };
        }
        return questionsApi
          .fetchBulk(test.questions)
          .then((response) => ({ test, questions: response.data.data }));
      })
      .catch((error) => rejectWithValue(getErrorMessage(error))),
);

export const saveQuestions = createAsyncThunk(
  "testDraft/saveQuestions",
  (
    { testId, questions: draftQuestions }: { testId: string; questions: Question[] },
    { rejectWithValue },
  ) =>
    questionsApi
      .bulkCreate(draftQuestions.map((q) => ({ ...q, test_id: testId })))
      .then((response) => response.data.data)
      .catch((error) => rejectWithValue(getErrorMessage(error))),
);

export const publishTest = createAsyncThunk(
  "testDraft/publish",
  (id: string, { rejectWithValue }) =>
    testsApi
      .publish(id)
      .then((response) => response.data.data)
      .catch((error) => rejectWithValue(getErrorMessage(error))),
);

const testDraftSlice = createSlice({
  name: "testDraft",
  initialState,
  reducers: {
    resetDraft(state) {
      state.test = null;
      state.questions = [];
      state.status = "idle";
      state.error = null;
    },
    setDraftField(state, action: PayloadAction<Partial<Test>>) {
      state.test = { ...state.test, ...action.payload };
    },
    addDraftQuestion(state, action: PayloadAction<Question>) {
      state.questions.push(action.payload);
    },
    updateDraftQuestion(state, action: PayloadAction<{ index: number; data: Question }>) {
      state.questions[action.payload.index] = action.payload.data;
    },
    removeDraftQuestion(state, action: PayloadAction<number>) {
      state.questions.splice(action.payload, 1);
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(createTest.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(createTest.fulfilled, (state, action) => {
        state.status = "idle";
        state.test = action.payload;
      })
      .addCase(createTest.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload as string;
      })
      .addCase(updateTest.fulfilled, (state, action) => {
        state.test = { ...state.test, ...action.payload };
      })
      .addCase(fetchTestForEdit.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(fetchTestForEdit.fulfilled, (state, action) => {
        state.status = "idle";
        state.test = action.payload.test;
        state.questions = action.payload.questions;
      })
      .addCase(fetchTestForEdit.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload as string;
      })
      .addCase(saveQuestions.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(saveQuestions.fulfilled, (state, action) => {
        state.status = "idle";
        state.questions = action.payload;
      })
      .addCase(saveQuestions.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload as string;
      })
      .addCase(publishTest.fulfilled, (state, action) => {
        state.test = { ...state.test, ...action.payload };
      });
  },
});

export const {
  resetDraft,
  setDraftField,
  addDraftQuestion,
  updateDraftQuestion,
  removeDraftQuestion,
} = testDraftSlice.actions;
export default testDraftSlice.reducer;
