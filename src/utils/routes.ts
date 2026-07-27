export const ROUTES = {
  LOGIN: "/login",
  DASHBOARD: "/dashboard",
  TEST_CREATE: "/tests/create",
  TEST_EDIT: "/tests/:testId/edit",
  TEST_QUESTIONS: "/tests/:testId/questions",
  TEST_PREVIEW: "/tests/:testId/preview",
};

export const buildRoute = (route: string, params: Record<string, string>): string =>
  Object.entries(params).reduce((acc, [key, value]) => acc.replace(`:${key}`, value), route);
