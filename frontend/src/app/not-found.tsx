import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "../components";

export default function NotFound() {
  return (
    <main className="flex min-h-dvh items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Page not found</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-(--muted-fg)">
            The page you are looking for does not exist or may have been moved.
          </p>
          <div className="flex flex-col gap-2 sm:flex-row">
            <Link
              href="/dashboard"
              className="inline-flex h-10 items-center justify-center rounded-xl bg-(--primary) px-4 text-sm font-medium text-(--primary-fg) shadow-sm hover:opacity-95"
            >
              Go to dashboard
            </Link>
            <Link
              href="/login"
              className="inline-flex h-10 items-center justify-center rounded-xl bg-(--muted) px-4 text-sm font-medium text-(--app-fg) hover:bg-slate-200/70 dark:hover:bg-white/10"
            >
              Sign in
            </Link>
          </div>
        </CardContent>
      </Card>
    </main>
  );
}
