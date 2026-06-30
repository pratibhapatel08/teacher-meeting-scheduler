"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { apiClient } from "../../../../lib/api/client";
import { setStoredAuth } from "../../../../lib/auth/token";
import { useAppDispatch } from "../../../../store/hooks";
import { setAuth } from "../../../../store/slices/authSlice";
import { Card, CardContent, CardHeader, CardTitle } from "../../../../components";

function GoogleCallbackContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const dispatch = useAppDispatch();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const token = searchParams.get("token");
    const oauthError = searchParams.get("error");

    if (oauthError) {
      setError(oauthError);
      return;
    }

    if (!token) {
      setError("Missing authentication token. Please try signing in again.");
      return;
    }

    const completeSignIn = async () => {
      try {
        const response = await apiClient.get("/auth/me", {
          headers: { Authorization: `Bearer ${token}` },
        });

        const user = response.data?.data?.user as
          | {
              id: string;
              name: string;
              email: string;
              role: string;
              profileImage?: string;
            }
          | undefined;

        if (!user) {
          setError("Failed to load your profile. Please try again.");
          return;
        }

        setStoredAuth(token, user, true);
        dispatch(setAuth({ token, user }));
        router.replace("/dashboard");
      } catch {
        setError("Failed to complete Google sign-in. Please try again.");
      }
    };

    void completeSignIn();
  }, [dispatch, router, searchParams]);

  if (error) {
    return (
      <main className="flex min-h-dvh items-center justify-center bg-background p-4">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle>Google sign-in failed</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-red-600" role="alert">
              {error}
            </p>
            <Link
              href="/login"
              className="inline-flex h-10 w-full items-center justify-center rounded-xl bg-(--primary) px-4 text-sm font-medium text-(--primary-fg) shadow-sm hover:opacity-95"
            >
              Back to login
            </Link>
          </CardContent>
        </Card>
      </main>
    );
  }

  return (
    <main className="flex min-h-dvh items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Signing you in…</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-(--muted-fg)">
            Completing Google authentication. You will be redirected shortly.
          </p>
        </CardContent>
      </Card>
    </main>
  );
}

export default function GoogleCallbackPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-dvh items-center justify-center bg-background p-4">
          <p className="text-sm text-(--muted-fg)">Loading…</p>
        </main>
      }
    >
      <GoogleCallbackContent />
    </Suspense>
  );
}
