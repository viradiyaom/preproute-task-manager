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
import "./login.scss";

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
    <div className="login-page">
      <div className="login-page__illustration">
        <LoginIllustration />
      </div>

      <div className="login-page__form-col">
        <div className="login-page__form-wrap">
          <Logo className="login-page__logo" />

          <h1 className="login-page__title">Login</h1>
          <p className="login-page__subtitle">Use your company provided Login credentials</p>

          <form className="login-page__form" onSubmit={handleSubmit(onSubmit)} noValidate>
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

            <a className="login-page__forgot" href="#forgot-password">
              Forgot password?
            </a>

            {error && <p className="login-page__error">{error}</p>}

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
