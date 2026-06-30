export default function Loading() {
  return (
    <div
      className="flex min-h-dvh items-center justify-center bg-background"
      role="status"
      aria-live="polite"
      aria-label="Loading page"
    >
      <div className="flex items-center gap-3 text-sm text-(--muted-fg)">
        <span
          className="h-4 w-4 animate-spin rounded-full border-2 border-current border-b-transparent"
          aria-hidden="true"
        />
        Loading...
      </div>
    </div>
  );
}
