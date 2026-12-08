import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";

export const SectionHeading = ({
  eyebrow,
  title,
  subtitle,
  linkLabel = "View all",
  linkTo,
  align = "left",
  className,
}: {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  linkLabel?: string;
  linkTo?: string;
  align?: "left" | "center";
  className?: string;
}) => (
  <div
    className={cn(
      "mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-end",
      align === "center" && "sm:flex-col sm:items-center sm:text-center",
      className,
    )}
  >
    <div className={cn("max-w-2xl", align === "center" && "mx-auto text-center")}>
      {eyebrow && <p className="eyebrow mb-2">{eyebrow}</p>}
      <h2 className="heading-lg">{title}</h2>
      {subtitle && <p className="mt-2 text-sm leading-6 text-muted sm:text-[15px]">{subtitle}</p>}
    </div>
    {linkTo && (
      <Link
        to={linkTo}
        className="inline-flex shrink-0 items-center gap-1.5 text-sm font-bold text-brand-700 transition-colors hover:text-brand-900"
      >
        {linkLabel} <ArrowRight className="h-4 w-4" />
      </Link>
    )}
  </div>
);
