export const ENV = {
  API_BASE_URL: import.meta.env.VITE_API_BASE_URL as string,
};

export const AUTH_TOKEN_KEY = "preproute_token";
export const AUTH_USER_KEY = "preproute_user";
export const SIDEBAR_COLLAPSED_KEY = "preproute_sidebar_collapsed";

export const DIFFICULTY_LEVELS = ["easy", "medium", "difficult"] as const;

export const DIFFICULTY_LABELS: Record<(typeof DIFFICULTY_LEVELS)[number], string> = {
  easy: "Easy",
  medium: "Medium",
  difficult: "Difficult",
};

export const DIFFICULTY_BADGE_VARIANT: Record<
  (typeof DIFFICULTY_LEVELS)[number],
  "success" | "yellow" | "danger"
> = {
  easy: "success",
  medium: "yellow",
  difficult: "danger",
};

export const TEST_TYPES = ["chapterwise", "pyq", "mock"] as const;

export const TEST_TYPE_LABELS: Record<(typeof TEST_TYPES)[number], string> = {
  chapterwise: "Chapterwise",
  pyq: "PYQ",
  mock: "Mock Test",
};

export const TEST_STATUS = {
  DRAFT: "draft",
  LIVE: "live",
} as const;
