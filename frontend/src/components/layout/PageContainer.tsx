import { cn } from "../../lib/utils/cn";

export function PageContainer({
  title,
  description,
  actions,
  children,
  className,
}: {
  title?: string;
  description?: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("mx-auto w-full max-w-7xl px-4 py-6 sm:px-6", className)}>
      {(title || actions) && (
        <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            {title ? (
              <h1 className="text-xl font-semibold tracking-tight sm:text-2xl">
                {title}
              </h1>
            ) : null}
            {description ? (
              <p className="mt-1 text-sm text-(--muted-fg)">{description}</p>
            ) : null}
          </div>
          {actions ? <div className="shrink-0">{actions}</div> : null}
        </div>
      )}

      {children}
    </div>
  );
}

