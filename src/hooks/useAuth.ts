import { useAppSelector } from "store";

export const useAuth = () => {
  const { user, token, status, error } = useAppSelector((state) => state.auth);
  return { user, token, isAuthenticated: Boolean(token), status, error };
};
