"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { motion } from "framer-motion";
import { useRouter, useSearchParams } from "next/navigation";
import axios from "axios";
import { FiEye, FiEyeOff, FiLock, FiMail, FiShield } from "react-icons/fi";
import { FcGoogle } from "react-icons/fc";
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Input,
} from "../../components";
import { apiClient } from "../../lib/api/client";
import { setStoredAuth } from "../../lib/auth/token";
import { resetSessionExpiryGuard } from "../../lib/auth/session";
import { useAppDispatch, useAppSelector } from "../../store/hooks";
import { setAuth } from "../../store/slices/authSlice";

type LoginFormValues = {
  email: string;
  password: string;
  rememberMe: boolean;
};

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-dvh items-center justify-center bg-background p-4">
          <p className="text-sm text-(--muted-fg)">Loading...</p>
        </main>
      }
    >
      <LoginPageContent />
    </Suspense>
  );
}

function LoginPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const dispatch = useAppDispatch();
  const { isAuthenticated, hydrated } = useAppSelector((s) => s.auth);
  const sessionReason = searchParams.get("reason");
  const returnUrl = searchParams.get("returnUrl");
  const [showPassword, setShowPassword] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [googleError, setGoogleError] = useState<string | null>(null);

  const handleGoogleLogin = () => {
    setGoogleError(null);
    setGoogleLoading(true);

    const apiBase =
      process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api";
    const backendRoot = apiBase.replace(/\/api\/?$/, "");

    window.location.href = `${backendRoot}/api/auth/google`;
  };

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    mode: "onBlur",
    defaultValues: {
      email: "",
      password: "",
      rememberMe: true,
    },
  });

  const onSubmit = async (values: LoginFormValues) => {
    try {
      const response = await apiClient.post("/auth/login", {
        email: values.email,
        password: values.password,
      });

      const payload = response.data?.data;
      const token = payload?.token as string | undefined;
      const user = payload?.user as
        | {
            id: string;
            name: string;
            email: string;
            role: string;
            profileImage?: string;
          }
        | undefined;

      if (!token || !user) {
        setError("root.serverError", {
          type: "server",
          message: "Unexpected response from server. Please try again.",
        });
        return;
      }

      setStoredAuth(token, user, values.rememberMe);
      dispatch(setAuth({ token, user }));
      resetSessionExpiryGuard();
      router.replace(returnUrl?.startsWith("/") ? returnUrl : "/dashboard");
    } catch (error) {
      if (axios.isAxiosError(error)) {
        if (!error.response) {
          setError("root.serverError", {
            type: "network",
            message:
              "Unable to reach server. Check your internet connection and try again.",
          });
          return;
        }

        const status = error.response.status;
        const message =
          (error.response.data as { message?: string } | undefined)?.message ??
          "Login failed. Please try again.";

        if (status === 400 || status === 401 || status === 403) {
          setError("password", {
            type: "server",
            message,
          });
          return;
        }

        setError("root.serverError", {
          type: "server",
          message,
        });
        return;
      }

      setError("root.serverError", {
        type: "server",
        message: "Something went wrong. Please try again.",
      });
    }
  };

  useEffect(() => {
    if (hydrated && isAuthenticated) {
      router.replace(returnUrl?.startsWith("/") ? returnUrl : "/dashboard");
    }
  }, [hydrated, isAuthenticated, returnUrl, router]);

  return (
    <main className="min-h-dvh bg-background">
      <div className="grid min-h-dvh grid-cols-1 lg:grid-cols-2">
        <motion.section
          className="relative hidden overflow-hidden border-r border-(--border) bg-linear-to-br from-blue-600 via-indigo-600 to-violet-700 p-8 text-white lg:flex"
          initial={{ opacity: 0, x: -24 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="absolute -left-20 -top-20 h-72 w-72 rounded-full bg-white/10 blur-3xl" />
          <div className="absolute -bottom-16 right-0 h-72 w-72 rounded-full bg-cyan-300/20 blur-3xl" />

          <div className="relative z-10 m-auto flex w-full max-w-xl flex-col justify-between gap-10">
            <div>
              <div className="inline-flex items-center gap-2 rounded-xl bg-white/15 px-3 py-1.5 text-sm font-medium backdrop-blur">
                <FiShield />
                Enterprise Ready
              </div>
              <h1 className="mt-6 text-4xl font-semibold leading-tight">
                Teacher Meeting Scheduler
              </h1>
              <p className="mt-3 max-w-md text-sm text-blue-50/90">
                Streamline interview scheduling, attendance, and decision
                workflows with a premium dashboard built for modern teams.
              </p>
            </div>

            <div className="rounded-3xl border border-white/20 bg-white/10 p-6 backdrop-blur">
              <p className="text-sm font-medium text-white/95">Illustration Placeholder</p>
              <div className="mt-4 grid grid-cols-3 gap-3">
                <div className="h-20 rounded-2xl bg-white/15" />
                <div className="h-20 rounded-2xl bg-white/20" />
                <div className="h-20 rounded-2xl bg-white/15" />
              </div>
            </div>
          </div>
        </motion.section>

        <motion.section
          className="flex items-center justify-center p-4 sm:p-8"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.1 }}
        >
          <Card className="w-full max-w-md border-(--border) shadow-xl shadow-black/10">
            <CardHeader className="pb-4">
              <CardTitle className="text-2xl">Welcome back</CardTitle>
              <CardDescription>
                Sign in to access your meeting dashboard.
              </CardDescription>
            </CardHeader>

            <CardContent>
              {sessionReason === "expired" ? (
                <p className="mb-4 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800" role="alert">
                  Your session has expired. Please sign in again.
                </p>
              ) : null}
              <form className="space-y-4" onSubmit={handleSubmit(onSubmit)} noValidate>
                <div className="relative">
                  <Input
                    type="email"
                    label="Email"
                    placeholder="you@company.com"
                    autoComplete="email"
                    error={errors.email?.message}
                    {...register("email", {
                      required: "Email is required",
                      pattern: {
                        value: /^\S+@\S+\.\S+$/,
                        message: "Please enter a valid email address",
                      },
                    })}
                  />
                  <FiMail className="pointer-events-none absolute right-3 top-[2.45rem] text-(--muted-fg)" />
                </div>

                <div className="relative">
                  <Input
                    type={showPassword ? "text" : "password"}
                    label="Password"
                    placeholder="Enter your password"
                    autoComplete="current-password"
                    error={errors.password?.message}
                    className="pr-10"
                    {...register("password", {
                      required: "Password is required",
                      minLength: {
                        value: 8,
                        message: "Password must be at least 8 characters",
                      },
                    })}
                  />
                  <FiLock className="pointer-events-none absolute right-10 top-[2.45rem] text-(--muted-fg)" />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-2 top-[2.15rem] rounded-lg p-1.5 text-(--muted-fg) transition hover:bg-slate-900/5 hover:text-foreground dark:hover:bg-white/10"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? <FiEyeOff /> : <FiEye />}
                  </button>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-(--muted-fg)">
                    <input
                      type="checkbox"
                      className="h-4 w-4 rounded border-(--border) text-(--primary) focus:ring-(--ring)"
                      {...register("rememberMe")}
                    />
                    Remember me
                  </label>

                  <Link
                    href="#"
                    className="text-sm font-medium text-(--primary) transition hover:opacity-80"
                  >
                    Forgot password?
                  </Link>
                </div>

                <Button type="submit" className="w-full" isLoading={isSubmitting}>
                  {isSubmitting ? "Signing in..." : "Sign in"}
                </Button>
                {errors.root?.serverError?.message ? (
                  <p className="text-sm text-red-600" role="alert">
                    {errors.root.serverError.message}
                  </p>
                ) : null}

                <div className="relative py-1">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-(--border)" />
                  </div>
                  <div className="relative flex justify-center text-xs">
                    <span className="bg-(--card) px-2 text-(--muted-fg)">or</span>
                  </div>
                </div>

                <Button
                  type="button"
                  variant="secondary"
                  className="w-full"
                  onClick={handleGoogleLogin}
                  isLoading={googleLoading}
                  disabled={googleLoading || isSubmitting}
                >
                  <FcGoogle className="text-lg" />
                  {googleLoading ? "Redirecting to Google…" : "Continue with Google"}
                </Button>
                {googleError ? (
                  <p className="text-sm text-red-600" role="alert">
                    {googleError}
                  </p>
                ) : null}
              </form>
            </CardContent>
          </Card>
        </motion.section>
      </div>
    </main>
  );
}

