import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowRight,
  BadgeCheck,
  Banknote,
  BriefcaseBusiness,
  CalendarClock,
  CheckCircle2,
  Clock,
  MapPin,
  Phone,
  ShieldCheck,
  Star,
  UsersRound,
  Languages,
} from "lucide-react";
import { toast } from "sonner";
import { useDataStore } from "@/stores/dataStore";
import { useCurrentUser } from "@/stores/authStore";
import { PageHeader } from "@/components/common/PageHeader";
import { EmptyState } from "@/components/common/EmptyState";
import { SafeImage } from "@/components/common/SafeImage";
import { StatusBadge } from "@/components/common/StatusBadge";
import { WorkerCard } from "@/components/workers/WorkerCard";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { formatINR, getInitials } from "@/lib/utils";

export default function WorkerDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const user = useCurrentUser();
  const workers = useDataStore((state) => state.workers);
  const worker = workers.find((entry) => entry.id === id);
  const [showPhone, setShowPhone] = useState(false);

  if (!worker) {
    return (
      <>
        <PageHeader
          title="Worker profile not found"
          breadcrumbs={[{ label: "Home", href: "/" }, { label: "Hire staff", href: "/hire-staff" }, { label: "Not found" }]}
        />
        <div className="container-page py-12">
          <EmptyState
            icon={UsersRound}
            title="This worker profile is unavailable"
            description="The profile may have been removed or the link is incorrect. Browse other verified local shop staff."
            actionLabel="Browse all workers"
            onAction={() => navigate("/hire-staff")}
          />
        </div>
      </>
    );
  }

  const similar = workers
    .filter((entry) => entry.category === worker.category && entry.id !== worker.id)
    .slice(0, 3);
  const available = worker.availability === "Available";
  const hireLink = user?.role === "shop_owner"
    ? `/hire-staff/checkout?worker=${worker.id}&category=${encodeURIComponent(worker.category)}`
    : `/login?next=${encodeURIComponent(`/hire-staff/checkout?worker=${worker.id}&category=${encodeURIComponent(worker.category)}`)}`;

  return (
    <>
      <PageHeader
        title={worker.fullName}
        subtitle={`${worker.category} · ${worker.locality}, Rampur · ${worker.experienceYears} years of local experience`}
        eyebrow="Verified demo worker profile"
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: "Hire staff", href: "/hire-staff" },
          { label: worker.category, href: `/hire-staff/${worker.category.toLowerCase().replace(/\s+/g, "-")}` },
          { label: worker.fullName },
        ]}
        action={<StatusBadge status={worker.availability} />}
      />

      <div className="container-page py-8">
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
          <div className="min-w-0 space-y-5">
            <section className="rounded-2xl border border-line bg-white p-5">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                <div className="h-28 w-28 shrink-0 overflow-hidden rounded-2xl bg-surface">
                  <SafeImage src={worker.avatar} alt={worker.fullName} className="h-full w-full" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h1 className="text-xl font-extrabold">{worker.fullName}</h1>
                    {worker.verified && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-brand-50 px-2 py-0.5 text-[9px] font-extrabold uppercase tracking-wide text-brand-800">
                        <BadgeCheck className="h-3 w-3" /> Verified demo
                      </span>
                    )}
                    <StatusBadge status={worker.availability} />
                  </div>
                  <p className="mt-1 flex flex-wrap items-center gap-2 text-[11px] text-muted">
                    <span className="flex items-center gap-1">
                      <BriefcaseBusiness className="h-3.5 w-3.5" /> {worker.category}
                    </span>
                    <span>·</span>
                    <span className="flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5" /> {worker.locality}
                    </span>
                    <span>·</span>
                    <span className="flex items-center gap-1">
                      <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                      <span className="font-bold text-ink">{worker.rating.toFixed(1)}</span> ({worker.reviewCount} ratings)
                    </span>
                  </p>
                  <p className="mt-3 text-xs leading-6 text-muted">{worker.bio}</p>
                  <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
                    {[
                      { label: "Experience", value: `${worker.experienceYears} yrs` },
                      { label: "Expected wage", value: `${formatINR(worker.expectedWage)}/${worker.wageUnit}` },
                      { label: "Availability", value: worker.availability },
                      { label: "Languages", value: `${worker.languages.length}` },
                    ].map((stat) => (
                      <div key={stat.label} className="rounded-xl bg-surface p-3">
                        <p className="text-sm font-extrabold">{stat.value}</p>
                        <p className="text-[9px] font-bold uppercase tracking-wide text-muted">{stat.label}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </section>

            <section className="rounded-2xl border border-line bg-white p-5">
              <h2 className="heading-md">Skills and work preferences</h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div>
                  <p className="text-[10px] font-extrabold uppercase tracking-wide text-muted">Core skills</p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {worker.skills.map((skill) => (
                      <span key={skill} className="rounded-full border border-brand-100 bg-brand-50 px-2.5 py-1 text-[10px] font-bold text-brand-800">
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="text-[10px] font-extrabold uppercase tracking-wide text-muted">Preferred work types</p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {worker.preferredWorkTypes.map((type) => (
                      <span key={type} className="rounded-full bg-surface px-2.5 py-1 text-[10px] font-semibold text-muted">
                        {type}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
              <Separator className="my-4" />
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="flex items-start gap-2.5">
                  <Languages className="mt-0.5 h-4 w-4 shrink-0 text-brand-700" />
                  <div>
                    <p className="text-xs font-bold">Languages</p>
                    <p className="text-[11px] text-muted">{worker.languages.join(", ")}</p>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <CalendarClock className="mt-0.5 h-4 w-4 shrink-0 text-brand-700" />
                  <div>
                    <p className="text-xs font-bold">Availability</p>
                    <p className="text-[11px] text-muted">
                      {available
                        ? "Available to start after the hiring request is reviewed."
                        : worker.availability === "Busy"
                          ? "Currently busy with another assignment but can be shortlisted."
                          : "On leave. You can still submit a request for a future start date."}
                    </p>
                  </div>
                </div>
              </div>
            </section>

            <section className="rounded-2xl border border-line bg-white p-5">
              <h2 className="heading-md">Hiring terms & expectations</h2>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                {[
                  "Wages are agreed between the shop owner and worker and paid directly in cash.",
                  "WorkSaathi is a discovery and coordination platform in this demo, not an employer.",
                  "Working hours, days, duration and responsibilities are confirmed in the hiring request.",
                  "Either side can discuss changes before work begins; active agreements are closed with admin support.",
                ].map((item) => (
                  <p key={item} className="flex items-start gap-2 rounded-xl bg-surface p-3 text-[11px] leading-5 text-muted">
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-green-600" />
                    {item}
                  </p>
                ))}
              </div>
            </section>

            {similar.length > 0 && (
              <section>
                <div className="flex items-end justify-between">
                  <h2 className="heading-md">Similar {worker.category} profiles</h2>
                  <Link
                    to={`/hire-staff/${worker.category.toLowerCase().replace(/\s+/g, "-")}`}
                    className="text-[11px] font-bold text-brand-700 hover:underline"
                  >
                    View all
                  </Link>
                </div>
                <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {similar.map((entry) => (
                    <WorkerCard key={entry.id} worker={entry} compact />
                  ))}
                </div>
              </section>
            )}
          </div>

          <aside className="space-y-4">
            <div className="sticky top-28 space-y-4">
              <div className="rounded-2xl border border-line bg-white p-5 shadow-card">
                <p className="text-[10px] font-bold uppercase tracking-wide text-muted">Expected wage</p>
                <div className="mt-1 flex items-baseline gap-1.5">
                  <span className="text-3xl font-extrabold">{formatINR(worker.expectedWage)}</span>
                  <span className="text-xs text-muted">/{worker.wageUnit}</span>
                </div>
                <p className="mt-1 text-[10px] leading-4 text-muted">
                  Indicative demo expectation. Final wages are agreed directly with your shop.
                </p>
                <div className="mt-3 space-y-2 rounded-xl bg-surface p-3 text-[11px]">
                  <p className="flex items-center gap-2">
                    <Banknote className="h-3.5 w-3.5 text-green-700" /> Cash settlement, no platform commission
                  </p>
                  <p className="flex items-center gap-2">
                    <ShieldCheck className="h-3.5 w-3.5 text-brand-700" /> Request-and-agreement workflow
                  </p>
                  <p className="flex items-center gap-2">
                    <Clock className="h-3.5 w-3.5 text-brand-700" /> {worker.experienceYears} years experience
                  </p>
                </div>
                <Button asChild className="mt-4 w-full" size="lg" disabled={!available}>
                  <Link to={available ? hireLink : "#"}>
                    Hire {worker.fullName.split(" ")[0]} <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
                {!available && (
                  <p className="mt-2 text-center text-[10px] font-semibold text-amber-700">
                    Currently {worker.availability.toLowerCase()}. You can shortlist this worker for later.
                  </p>
                )}
                <Button
                  variant="outline"
                  className="mt-2 w-full"
                  onClick={() => {
                    setShowPhone(true);
                    toast.info("Demo contact revealed", {
                      description: "This phone number is fictional and for demonstration only.",
                    });
                  }}
                >
                  <Phone className="h-4 w-4" /> {showPhone ? worker.phone : "Show demo contact"}
                </Button>
                <p className="mt-2 text-center text-[9px] leading-4 text-muted">
                  Never share real sensitive information. All worker details are fictional.
                </p>
              </div>

              <div className="rounded-2xl border border-line bg-surface p-4">
                <p className="text-xs font-extrabold">Posting as a shop owner?</p>
                <p className="mt-1 text-[10px] leading-4 text-muted">
                  Your request will include this worker as a preference. WorkSaathi reviews the requirement before any
                  assignment is confirmed.
                </p>
                <Button asChild variant="outline" size="sm" className="mt-2.5 w-full text-xs">
                  <Link to="/hire-staff/checkout">Start a hiring request</Link>
                </Button>
              </div>

              <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4">
                <p className="flex items-center gap-2 text-[11px] font-extrabold text-amber-900">
                  <ShieldCheck className="h-3.5 w-3.5" /> Demo verification
                </p>
                <p className="mt-1 text-[10px] leading-4 text-amber-800">
                  The verified badge is simulated. No identity documents, background checks or real employment
                  verification have been performed for this academic project.
                </p>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </>
  );
}
