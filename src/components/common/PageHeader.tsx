import { Link } from "react-router-dom";
import { ArrowLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  breadcrumbs?: BreadcrumbItem[];
  eyebrow?: string;
  action?: React.ReactNode;
  className?: string;
}

export const PageHeader = ({ title, subtitle, breadcrumbs, eyebrow, action, className }: PageHeaderProps) => (
  <div className={cn("border-b border-line bg-surface", className)}>
    <div className="container-page py-7 sm:py-9">
      {breadcrumbs && breadcrumbs.length > 0 && (
        <nav aria-label="Breadcrumb" className="mb-4 flex flex-wrap items-center gap-1.5 text-xs text-muted">
          {breadcrumbs.map((crumb, index) => (
            <span key={`${crumb.label}-${index}`} className="inline-flex items-center gap-1.5">
              {index > 0 && <ChevronRight className="h-3 w-3" />}
              {crumb.href ? (
                <Link to={crumb.href} className="transition-colors hover:text-brand-700">
                  {crumb.label}
                </Link>
              ) : (
                <span className="font-semibold text-ink">{crumb.label}</span>
              )}
            </span>
          ))}
        </nav>
      )}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div className="max-w-3xl">
          {eyebrow && <p className="eyebrow mb-2">{eyebrow}</p>}
          <h1 className="heading-lg">{title}</h1>
          {subtitle && <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">{subtitle}</p>}
        </div>
        {action}
      </div>
    </div>
  </div>
);

export const BackLink = ({ to = -1, label = "Back" }: { to?: string | number; label?: string }) => {
  if (typeof to === "number") {
    return (
      <button
        type="button"
        onClick={() => window.history.back()}
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted transition-colors hover:text-ink"
      >
        <ArrowLeft className="h-4 w-4" /> {label}
      </button>
    );
  }
  return (
    <Link
      to={to}
      className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted transition-colors hover:text-ink"
    >
      <ArrowLeft className="h-4 w-4" /> {label}
    </Link>
  );
};
