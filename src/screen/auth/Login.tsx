import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { Navigate, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { z } from "zod";
import Button from "components/common/Button";
import Input from "components/common/Input";
import Logo from "components/common/Logo";
import loginImage from "../../assets/login-image.png";
import { auth as authApi } from "config/apiCall";
import { useAuth } from "hooks/useAuth";
import { setCredentials } from "store/slices/authSlice";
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
  const { isAuthenticated } = useAuth();
  const [isLoggingIn, setIsLoggingIn] = useState(false);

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
    setIsLoggingIn(true);
    authApi
      .login(values)
      .then((response) => response.data.data)
      .then((data) => {
        dispatch(setCredentials(data));
        toast.success("Logged in successfully");
      })
      .catch(() => {})
      .finally(() => setIsLoggingIn(false));
  };

  return (
    <div className="flex min-h-screen flex-col bg-zinc-900 md:flex-row">
      <div className="hidden flex-1 items-center justify-center bg-app-bg p-12 md:flex">
        <img
          src={loginImage}
          alt="Illustration of a person at a desk"
          className="w-full max-w-sm"
        />
      </div>

      <div className="flex flex-1 items-center justify-center bg-surface p-6 sm:p-14">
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

            <Button type="submit" block isLoading={isLoggingIn}>
              Login
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Login;
