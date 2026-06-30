import { cn } from "../../lib/utils/cn";

export function Table({
  className,
  ...props
}: React.TableHTMLAttributes<HTMLTableElement>) {
  return (
    <div className="w-full overflow-x-auto rounded-2xl border border-(--border) bg-(--card) shadow-sm shadow-black/5">
      <table
        className={cn("w-full min-w-[720px] text-sm", className)}
        {...props}
      />
    </div>
  );
}

export function Th({
  className,
  ...props
}: React.ThHTMLAttributes<HTMLTableCellElement>) {
  return (
    <th
      className={cn(
        "whitespace-nowrap border-b border-(--border) px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-(--muted-fg)",
        className
      )}
      {...props}
    />
  );
}

export function Td({
  className,
  ...props
}: React.TdHTMLAttributes<HTMLTableCellElement>) {
  return (
    <td
      className={cn(
        "border-b border-(--border) px-4 py-3 text-(--card-fg)",
        className
      )}
      {...props}
    />
  );
}

