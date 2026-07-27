import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { auth as authApi } from "config/apiCall";
import { AUTH_TOKEN_KEY, AUTH_USER_KEY } from "utils/constants";
import { getErrorMessage } from "utils";
import type { User } from "utils/types";

interface AuthState {
  user: User | null;
  token: string | null;
  status: "idle" | "loading" | "failed";
  error: string | null;
}

const initialState: AuthState = {
  user: JSON.parse(localStorage.getItem(AUTH_USER_KEY) || "null"),
  token: localStorage.getItem(AUTH_TOKEN_KEY),
  status: "idle",
  error: null,
};

export const login = createAsyncThunk(
  "auth/login",
  (credentials: { userId: string; password: string }, { rejectWithValue }) =>
    authApi
      .login(credentials)
      .then((response) => response.data.data)
      .catch((error) => rejectWithValue(getErrorMessage(error))),
);

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    logout(state) {
      state.user = null;
      state.token = null;
      localStorage.removeItem(AUTH_TOKEN_KEY);
      localStorage.removeItem(AUTH_USER_KEY);
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(login.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(login.fulfilled, (state, action) => {
        state.status = "idle";
        state.user = action.payload.user;
        state.token = action.payload.token;
        localStorage.setItem(AUTH_TOKEN_KEY, action.payload.token);
        localStorage.setItem(AUTH_USER_KEY, JSON.stringify(action.payload.user));
      })
      .addCase(login.rejected, (state, action) => {
        state.status = "failed";
        state.error = (action.payload as string) || "Login failed";
      });
  },
});

export const { logout } = authSlice.actions;
export default authSlice.reducer;
