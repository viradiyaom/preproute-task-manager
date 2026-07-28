import axios from "axios";
import { toast } from "react-toastify";
import { AUTH_TOKEN_KEY, AUTH_USER_KEY, ENV } from "utils/constants";
import { ROUTES } from "utils/routes";

export const api = axios.create({
  baseURL: ENV.API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(AUTH_TOKEN_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error?.response?.status === 401) {
      localStorage.removeItem(AUTH_TOKEN_KEY);
      localStorage.removeItem(AUTH_USER_KEY);
      if (window.location.pathname !== ROUTES.LOGIN) {
        window.location.href = ROUTES.LOGIN;
      }
    }

    error.message = "Something went wrong. Please try again.";

    const data = error?.response?.data;
    if (data?.errors?.length > 0) {
      error.message = data.errors
        .map((i: { msg?: string }) => i?.msg)
        .join(", ")
        .trim();
    } else if (data?.message) {
      error.message = data.message;
    }

    toast.error(error.message);
    return Promise.reject(error);
  },
);
