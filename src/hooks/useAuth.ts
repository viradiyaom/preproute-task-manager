import { useAppSelector } from "store";

export const useAuth = () => {
  const { user, token } = useAppSelector((state) => state.auth);
  return { user, token, isAuthenticated: Boolean(token) };
};
