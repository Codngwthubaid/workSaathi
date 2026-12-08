import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";

export const Logo = ({ className, inverted = false }: { className?: string; inverted?: boolean }) => (
  <Link to="/" className={cn("inline-flex shrink-0 items-center gap-2.5", className)} aria-label="WorkSaathi home">
    <img src="/logo.svg" alt="" className="h-9 w-9 rounded-xl" />
    <span className="flex flex-col leading-none">
      <span className={cn("text-[21px] font-extrabold tracking-tight", inverted ? "text-white" : "text-ink")}>
        Work<span className="text-brand-700">Saathi</span>
      </span>
      <span
        className={cn(
          "mt-0.5 hidden text-[9px] font-bold uppercase tracking-[0.16em] sm:block",
          inverted ? "text-white/60" : "text-muted",
        )}
      >
        Rampur · Apne log
      </span>
    </span>
  </Link>
);
