"use client";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body className="min-h-dvh bg-white text-slate-900 antialiased">
        <main className="flex min-h-dvh items-center justify-center p-4">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm">
            <h1 className="text-lg font-semibold">Application error</h1>
            <p className="mt-2 text-sm text-slate-600">
              A critical error occurred. Please refresh the page or try again.
            </p>
            <button
              type="button"
              onClick={reset}
              className="mt-5 inline-flex h-10 items-center justify-center rounded-xl bg-slate-900 px-4 text-sm font-medium text-white hover:bg-slate-800"
            >
              Try again
            </button>
            {process.env.NODE_ENV !== "production" && error.message ? (
              <p className="mt-4 text-left text-xs text-red-600">{error.message}</p>
            ) : null}
          </div>
        </main>
      </body>
    </html>
  );
}
