import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { Navigate, useNavigate } from "react-router-dom";
import { z } from "zod";
import Button from "components/common/Button";
import Input from "components/common/Input";
import Logo from "components/common/Logo";
import LoginIllustration from "components/auth/LoginIllustration";
import { useAuth } from "hooks/useAuth";
import { login } from "store/slices/authSlice";
import { useAppDispatch } from "store";
import { ROUTES } from "utils/routes";

const loginSchema = z.object({
  userId: z.string().min(1, "User ID is required"),
  password: z.string().min(1, "Password is required"),
});

type LoginFormValues = z.infer<typeof loginSchema>;

const Login = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { isAuthenticated, status, error } = useAuth();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({ resolver: zodResolver(loginSchema) });

  useEffect(() => {
    if (isAuthenticated) {
      navigate(ROUTES.DASHBOARD, { replace: true });
    }
  }, [isAuthenticated, navigate]);

  if (isAuthenticated) {
    return <Navigate to={ROUTES.DASHBOARD} replace />;
  }

  const onSubmit = (values: LoginFormValues) => {
    dispatch(login(values));
  };

  return (
    <div className="flex min-h-screen bg-app-bg">
      <div className="hidden flex-1 items-center justify-center p-12 md:flex">
        <LoginIllustration className="w-full max-w-sm" />
      </div>

      <div className="flex flex-1 items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-sm">
          <Logo className="mb-10" />

          <h1 className="text-2xl font-semibold text-ink-900">Login</h1>
          <p className="mt-1.5 text-sm text-ink-500">Use your company provided Login credentials</p>

          <form className="mt-7 flex flex-col gap-5" onSubmit={handleSubmit(onSubmit)} noValidate>
            <Input
              label="User ID"
              placeholder="Enter User ID"
              autoComplete="username"
              error={errors.userId?.message}
              {...register("userId")}
            />
            <Input
              label="Password"
              type="password"
              placeholder="Enter Password"
              autoComplete="current-password"
              error={errors.password?.message}
              {...register("password")}
            />

            <a
              className="-mt-2 self-end text-sm font-medium text-primary-500 hover:underline"
              href="#forgot-password"
            >
              Forgot password?
            </a>

            {error && (
              <p className="rounded-lg bg-danger-50 p-3 text-sm text-danger-600">{error}</p>
            )}

            <Button type="submit" block isLoading={status === "loading"}>
              Login
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Login;
