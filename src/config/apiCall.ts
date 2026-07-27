import { api } from "config/api";
import type { AuthResponse, Question, Subject, SubTopic, Test, Topic } from "utils/types";
import type { ApiResponse } from "utils/types";

export const auth = {
  login: (data: { userId: string; password: string }) =>
    api.post<ApiResponse<AuthResponse>>("/auth/login", data),
};

export const subjects = {
  getAll: () => api.get<ApiResponse<Subject[]>>("/subjects"),
};

export const topics = {
  getBySubject: (subjectId: string) =>
    api.get<ApiResponse<Topic[]>>(`/topics/subject/${subjectId}`),
};

export const subTopics = {
  getByTopic: (topicId: string) => api.get<ApiResponse<SubTopic[]>>(`/sub-topics/topic/${topicId}`),
  getByTopics: (topicIds: string[]) =>
    api.post<ApiResponse<SubTopic[]>>("/sub-topics/multi-topics", { topicIds }),
};

export const tests = {
  getAll: () => api.get<ApiResponse<Test[]>>("/tests"),
  getById: (id: string) => api.get<ApiResponse<Test>>(`/tests/${id}`),
  create: (data: Partial<Test>) => api.post<ApiResponse<Test>>("/tests", data),
  update: (id: string, data: Partial<Test>) => api.put<ApiResponse<Test>>(`/tests/${id}`, data),
  publish: (id: string) => api.put<ApiResponse<Test>>(`/tests/${id}`, { status: "live" }),
  remove: (id: string) => api.delete<ApiResponse<null>>(`/tests/${id}`),
};

export const questions = {
  bulkCreate: (data: Question[]) =>
    api.post<ApiResponse<Question[]>>("/questions/bulk", { questions: data }),
  fetchBulk: (questionIds: string[]) =>
    api.post<ApiResponse<Question[]>>("/questions/fetchBulk", { question_ids: questionIds }),
};
