import { cn } from "../../lib/utils/cn";

export function LoadingSkeleton({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "animate-pulse rounded-xl bg-slate-900/5 dark:bg-white/10",
        className
      )}
      {...props}
    />
  );
}

