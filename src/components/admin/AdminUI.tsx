import { useEffect, useMemo, useState, type ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { ChevronLeft, ChevronRight, Download, Search } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { cn, downloadFile, toCsv } from "@/lib/utils";

/* ---------------------------------- Page header --------------------------------- */

export function AdminPageHeader({
  eyebrow,
  title,
  description,
  actions,
  meta,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  actions?: ReactNode;
  meta?: ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
      <div className="min-w-0">
        {eyebrow && <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-brand-700">{eyebrow}</p>}
        <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-ink sm:text-[28px]">{title}</h1>
        {description && <p className="mt-1.5 max-w-2xl text-xs leading-5 text-muted sm:text-[13px]">{description}</p>}
        {meta && <div className="mt-3 flex flex-wrap items-center gap-2">{meta}</div>}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

/* ---------------------------------- Stat cards ---------------------------------- */

const statTones = {
  brand: "bg-brand-50 text-brand-700",
  green: "bg-green-50 text-green-700",
  amber: "bg-amber-50 text-amber-700",
  blue: "bg-blue-50 text-blue-700",
  rose: "bg-rose-50 text-rose-700",
  slate: "bg-slate-100 text-slate-600",
} as const;

export function AdminStatCard({
  label,
  value,
  hint,
  icon: Icon,
  tone = "brand",
  className,
}: {
  label: string;
  value: string | number;
  hint?: string;
  icon: LucideIcon;
  tone?: keyof typeof statTones;
  className?: string;
}) {
  return (
    <div className={cn("rounded-2xl border border-line bg-white p-4 shadow-sm", className)}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-[10px] font-extrabold uppercase tracking-wide text-muted">{label}</p>
          <p className="mt-1.5 text-2xl font-extrabold leading-none tracking-tight text-ink">{value}</p>
          {hint && <p className="mt-1.5 line-clamp-2 text-[10px] leading-4 text-muted">{hint}</p>}
        </div>
        <span className={cn("flex h-9 w-9 shrink-0 items-center justify-center rounded-xl", statTones[tone])}>
          <Icon className="h-4 w-4" />
        </span>
      </div>
    </div>
  );
}

/* ---------------------------------- Table shell --------------------------------- */

export function AdminTableCard({
  children,
  footer,
  className,
}: {
  children: ReactNode;
  footer?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("overflow-hidden rounded-2xl border border-line bg-white shadow-sm", className)}>
      {children}
      {footer && <div className="border-t border-line bg-white px-4 py-3">{footer}</div>}
    </div>
  );
}

export function AdminTable({
  children,
  minWidth = "min-w-[880px]",
}: {
  children: ReactNode;
  minWidth?: string;
}) {
  return (
    <div className="w-full overflow-x-auto">
      <table className={cn("w-full border-collapse text-left text-xs", minWidth)}>{children}</table>
    </div>
  );
}

export function Th({ children, className }: { children?: ReactNode; className?: string }) {
  return (
    <th
      scope="col"
      className={cn(
        "whitespace-nowrap border-b border-line bg-[#FAFAFC] px-4 py-3 text-[9px] font-extrabold uppercase tracking-[0.1em] text-muted",
        className,
      )}
    >
      {children}
    </th>
  );
}

export function Td({ children, className }: { children?: ReactNode; className?: string }) {
  return <td className={cn("border-b border-line px-4 py-3 align-middle last:border-0", className)}>{children}</td>;
}

export function TableEmpty({
  colSpan,
  title,
  description,
  action,
}: {
  colSpan: number;
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <tr>
      <td colSpan={colSpan} className="px-4 py-14 text-center">
        <div className="mx-auto max-w-sm">
          <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-surface text-muted">
            <Search className="h-5 w-5" />
          </span>
          <p className="mt-3 text-sm font-extrabold text-ink">{title}</p>
          <p className="mt-1 text-[11px] leading-5 text-muted">{description}</p>
          {action && <div className="mt-4 flex justify-center">{action}</div>}
        </div>
      </td>
    </tr>
  );
}

/* ----------------------------------- Toolbar ------------------------------------ */

export function AdminSearch({
  value,
  onChange,
  placeholder = "Search records…",
  className,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
}) {
  return (
    <div className={cn("relative", className)}>
      <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
      <Input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="h-10 pl-9 text-xs"
        aria-label={placeholder}
      />
    </div>
  );
}

/* --------------------------------- Pagination ----------------------------------- */

export const ADMIN_PAGE_SIZE = 8;

export function usePagedRows<T>(rows: T[], pageSize = ADMIN_PAGE_SIZE) {
  const [page, setPage] = useState(1);
  const pageCount = Math.max(1, Math.ceil(rows.length / pageSize));

  useEffect(() => {
    setPage((current) => Math.min(current, pageCount));
  }, [pageCount]);

  const paged = useMemo(() => rows.slice((page - 1) * pageSize, page * pageSize), [rows, page, pageSize]);
  const from = rows.length === 0 ? 0 : (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, rows.length);

  return { page, setPage, pageCount, paged, from, to, pageSize };
}

export function TablePagination({
  page,
  pageCount,
  from,
  to,
  total,
  onPageChange,
  label = "records",
}: {
  page: number;
  pageCount: number;
  from: number;
  to: number;
  total: number;
  onPageChange: (page: number) => void;
  label?: string;
}) {
  const pages = Array.from({ length: pageCount }, (_, index) => index + 1).filter(
    (candidate) =>
      candidate === 1 ||
      candidate === pageCount ||
      Math.abs(candidate - page) <= 1,
  );

  return (
    <div className="flex flex-col items-center justify-between gap-3 sm:flex-row">
      <p className="text-[10px] font-semibold text-muted">
        Showing <span className="text-ink">{from}</span>–<span className="text-ink">{to}</span> of{" "}
        <span className="text-ink">{total}</span> {label}
      </p>
      <div className="flex items-center gap-1">
        <Button
          type="button"
          variant="outline"
          size="icon-sm"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
          aria-label="Previous page"
        >
          <ChevronLeft className="h-3.5 w-3.5" />
        </Button>
        {pages.map((candidate, index) => (
          <span key={candidate} className="flex items-center gap-1">
            {index > 0 && candidate - pages[index - 1] > 1 && <span className="px-1 text-[10px] text-muted">…</span>}
            <Button
              type="button"
              variant={candidate === page ? "default" : "outline"}
              size="icon-sm"
              onClick={() => onPageChange(candidate)}
              aria-current={candidate === page ? "page" : undefined}
              aria-label={`Page ${candidate}`}
              className="text-[10px]"
            >
              {candidate}
            </Button>
          </span>
        ))}
        <Button
          type="button"
          variant="outline"
          size="icon-sm"
          disabled={page >= pageCount}
          onClick={() => onPageChange(page + 1)}
          aria-label="Next page"
        >
          <ChevronRight className="h-3.5 w-3.5" />
        </Button>
      </div>
    </div>
  );
}

/* ---------------------------------- CSV export ---------------------------------- */

export function ExportCsvButton({
  filename,
  rows,
  label = "Export CSV",
  size = "sm",
}: {
  filename: string;
  rows: Record<string, unknown>[];
  label?: string;
  size?: "sm" | "default";
}) {
  const handleExport = () => {
    if (!rows.length) {
      toast.error("There are no records to export with the current filters.");
      return;
    }
    downloadFile(`${filename}.csv`, `\ufeff${toCsv(rows)}`);
    toast.success(`${rows.length} ${rows.length === 1 ? "record" : "records"} exported as CSV.`);
  };

  return (
    <Button type="button" variant="outline" size={size} onClick={handleExport}>
      <Download className="h-3.5 w-3.5" /> {label}
    </Button>
  );
}

/* -------------------------------- Confirm action -------------------------------- */

export function ConfirmAction({
  title,
  description,
  actionLabel = "Delete",
  onConfirm,
  children,
  tone = "destructive",
}: {
  title: string;
  description: string;
  actionLabel?: string;
  onConfirm: () => void;
  children: ReactNode;
  tone?: "destructive" | "default";
}) {
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>{children}</AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction
            onClick={onConfirm}
            className={tone === "destructive" ? "bg-red-600 text-white hover:bg-red-700" : undefined}
          >
            {actionLabel}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

/* --------------------------------- Form helpers --------------------------------- */

export function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return <p className="text-[10px] font-semibold text-red-600">{message}</p>;
}

export function FormField({
  label,
  htmlFor,
  error,
  hint,
  children,
  className,
}: {
  label: string;
  htmlFor?: string;
  error?: string;
  hint?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("space-y-1.5", className)}>
      <label htmlFor={htmlFor} className="text-[11px] font-bold text-ink">
        {label}
      </label>
      {children}
      {hint && !error && <p className="text-[10px] leading-4 text-muted">{hint}</p>}
      <FieldError message={error} />
    </div>
  );
}
