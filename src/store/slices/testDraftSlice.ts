import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { Question, Test } from "utils/types";

interface TestDraftState {
  test: Partial<Test> | null;
  questions: Question[];
}

const initialState: TestDraftState = {
  test: null,
  questions: [],
};

const testDraftSlice = createSlice({
  name: "testDraft",
  initialState,
  reducers: {
    setTest(state, action: PayloadAction<Partial<Test> | null>) {
      state.test = action.payload;
    },
    setQuestions(state, action: PayloadAction<Question[]>) {
      state.questions = action.payload;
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
});

export const { setTest, setQuestions, addDraftQuestion, updateDraftQuestion, removeDraftQuestion } =
  testDraftSlice.actions;
export default testDraftSlice.reducer;
