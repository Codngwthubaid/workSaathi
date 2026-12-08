import { Link, useNavigate } from "react-router-dom";
import { BadgeCheck, BriefcaseBusiness, Clock, MapPin, Star } from "lucide-react";
import type { Worker } from "@/types";
import { SafeImage } from "@/components/common/SafeImage";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/common/StatusBadge";
import { formatINR, getInitials } from "@/lib/utils";

interface WorkerCardProps {
  worker: Worker;
  compact?: boolean;
}

export const WorkerCard = ({ worker, compact = false }: WorkerCardProps) => {
  const navigate = useNavigate();
  const available = worker.availability === "Available";
  return (
    <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-white shadow-card transition-all duration-300 hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-lift">
      <div className="flex items-start gap-3 p-4">
        <div className="relative shrink-0">
          <div className="h-16 w-16 overflow-hidden rounded-2xl bg-surface">
            {worker.avatar ? (
              <SafeImage src={worker.avatar} alt={worker.fullName} className="h-full w-full" />
            ) : (
              <span className="flex h-full w-full items-center justify-center text-lg font-extrabold text-brand-700">
                {getInitials(worker.fullName)}
              </span>
            )}
          </div>
          <span
            className={`absolute -bottom-0.5 -right-0.5 h-3.5 w-3.5 rounded-full border-2 border-white ${
              available ? "bg-green-500" : worker.availability === "Busy" ? "bg-amber-500" : "bg-neutral-400"
            }`}
          />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-1">
            <h3 className="truncate text-sm font-extrabold">
              <Link to={`/workers/${worker.id}`} className="hover:text-brand-700">
                {worker.fullName}
              </Link>
            </h3>
            {worker.verified && <BadgeCheck className="h-4 w-4 shrink-0 text-brand-600" aria-label="Verified demo worker" />}
          </div>
          <p className="mt-0.5 flex items-center gap-1 text-[10px] font-bold uppercase tracking-wide text-brand-700">
            <BriefcaseBusiness className="h-3 w-3" /> {worker.category}
          </p>
          <div className="mt-1 flex items-center gap-2 text-[10px] text-muted">
            <span className="flex items-center gap-1">
              <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
              <span className="font-bold text-ink">{worker.rating.toFixed(1)}</span> ({worker.reviewCount})
            </span>
            <span>·</span>
            <span>{worker.experienceYears} yrs exp.</span>
          </div>
        </div>
      </div>

      <div className="flex flex-1 flex-col px-4">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] text-muted">
          <span className="flex items-center gap-1">
            <MapPin className="h-3 w-3" /> {worker.locality}
          </span>
          <span className="flex items-center gap-1">
            <Clock className="h-3 w-3" /> {worker.languages.join(", ")}
          </span>
        </div>
        {!compact && <p className="mt-2 line-clamp-2 text-[11px] leading-5 text-muted">{worker.bio}</p>}
        <div className="mt-2 flex flex-wrap gap-1.5">
          {worker.skills.slice(0, 3).map((skill) => (
            <span key={skill} className="rounded-full bg-surface px-2 py-0.5 text-[9px] font-semibold text-muted">
              {skill}
            </span>
          ))}
          {worker.skills.length > 3 && (
            <span className="rounded-full bg-surface px-2 py-0.5 text-[9px] font-semibold text-muted">
              +{worker.skills.length - 3}
            </span>
          )}
        </div>
      </div>

      <div className="mt-3 flex items-end justify-between gap-2 border-t border-line p-4">
        <div>
          <p className="text-sm font-extrabold">
            {formatINR(worker.expectedWage)}
            <span className="text-[10px] font-semibold text-muted">/{worker.wageUnit}</span>
          </p>
          <p className="text-[9px] font-semibold text-muted">Expected wage · paid in cash</p>
          <div className="mt-1">
            <StatusBadge status={worker.availability} />
          </div>
        </div>
        <div className="flex shrink-0 flex-col gap-1.5">
          <Button asChild variant="outline" size="sm" className="h-8 text-[11px]">
            <Link to={`/workers/${worker.id}`}>View Profile</Link>
          </Button>
          <Button
            size="sm"
            className="h-8 text-[11px]"
            disabled={!available}
            onClick={() => navigate(`/hire-staff/checkout?worker=${worker.id}&category=${encodeURIComponent(worker.category)}`)}
          >
            Hire Now
          </Button>
        </div>
      </div>
    </article>
  );
};
