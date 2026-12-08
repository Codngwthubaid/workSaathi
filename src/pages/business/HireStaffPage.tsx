import { useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowRight,
  BadgeCheck,
  Banknote,
  BriefcaseBusiness,
  Building2,
  CheckCircle2,
  Filter,
  MapPin,
  Search,
  ShieldCheck,
  Sparkles,
  Store,
  UsersRound,
  Wrench,
} from "lucide-react";
import { HIRING_TYPES, RAM_PUR_LOCALITIES, WORKER_CATEGORIES } from "@/constants";
import { useDataStore } from "@/stores/dataStore";
import { useCurrentUser } from "@/stores/authStore";
import { PageHeader } from "@/components/common/PageHeader";
import { EmptyState } from "@/components/common/EmptyState";
import { SafeImage } from "@/components/common/SafeImage";
import { WorkerCard } from "@/components/workers/WorkerCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { formatINR, slugify } from "@/lib/utils";

const categoryBenefits: Record<string, string> = {
  "Shop Helper": "Keep your shop tidy, shelves stocked and customers attended during busy hours.",
  "Sales Assistant": "Support daily sales, product display and billing so no customer waits.",
  Cashier: "Handle billing and cash reconciliation reliably during peak market hours.",
  Storekeeper: "Maintain stock records, organise the godown and support dispatch.",
  "Packing Assistant": "Keep orders packed, labelled and ready for pickup or delivery.",
  "Delivery Assistant": "Reach customers across Rampur with dependable local route knowledge.",
  "Inventory Assistant": "Track stock accurately and prevent avoidable shortages.",
  "Office Assistant": "Keep files, errands and daily coordination moving smoothly.",
  "Computer Operator": "Handle billing software, printing and everyday office computer work.",
  "Data Entry Operator": "Clear pending records and keep your reports up to date.",
  Receptionist: "Welcome customers, manage calls and keep appointments organised.",
  "Restaurant Helper": "Support service during meal rushes while maintaining a clean dining area.",
  "Kitchen Assistant": "Assist with prep, hygiene and utensil handling during busy kitchen hours.",
  "Cleaning Staff": "Keep your shop, office or restaurant clean and presentable every day.",
  "Security Guard": "Protect your premises with experienced gate duty and visitor logging.",
  "Warehouse Helper": "Load, move and arrange stock without delaying dispatches.",
};

const workerCategorySlug = (category: string) => slugify(category);
const categoryFromSlug = (slug?: string) =>
  WORKER_CATEGORIES.find((category) => workerCategorySlug(category) === slug);

export default function HireStaffPage() {
  const { category: categorySlug } = useParams();
  const navigate = useNavigate();
  const user = useCurrentUser();
  const workers = useDataStore((state) => state.workers);
  const hiringRequests = useDataStore((state) => state.hiringRequests);
  const [query, setQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [locality, setLocality] = useState("all");
  const [availability, setAvailability] = useState("all");
  const [sort, setSort] = useState("rating");
  const [visible, setVisible] = useState(12);

  const activeCategory = categoryFromSlug(categorySlug);
  const invalidCategory = Boolean(categorySlug) && !activeCategory;

  const scopedWorkers = useMemo(
    () => (activeCategory ? workers.filter((worker) => worker.category === activeCategory) : workers),
    [workers, activeCategory],
  );

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    workers.forEach((worker) => {
      counts[worker.category] = (counts[worker.category] ?? 0) + 1;
    });
    return counts;
  }, [workers]);

  const filteredWorkers = useMemo(() => {
    const needle = query.trim().toLowerCase();
    const filtered = scopedWorkers.filter((worker) => {
      if (categoryFilter !== "all" && worker.category !== categoryFilter) return false;
      if (locality !== "all" && worker.locality !== locality) return false;
      if (availability !== "all" && worker.availability !== availability) return false;
      if (needle) {
        const haystack = `${worker.fullName} ${worker.category} ${worker.skills.join(" ")} ${worker.locality}`.toLowerCase();
        if (!haystack.includes(needle)) return false;
      }
      return true;
    });
    return filtered.sort((a, b) => {
      switch (sort) {
        case "wage-low":
          return a.expectedWage - b.expectedWage;
        case "wage-high":
          return b.expectedWage - a.expectedWage;
        case "experience":
          return b.experienceYears - a.experienceYears;
        default:
          return b.rating - a.rating || b.reviewCount - a.reviewCount;
      }
    });
  }, [scopedWorkers, query, categoryFilter, locality, availability, sort]);

  if (invalidCategory) {
    return (
      <>
        <PageHeader
          title="Worker category not found"
          breadcrumbs={[{ label: "Home", href: "/" }, { label: "Hire staff", href: "/hire-staff" }, { label: "Not found" }]}
        />
        <div className="container-page py-12">
          <EmptyState
            icon={BriefcaseBusiness}
            title="This worker category does not exist"
            description="Choose from the 16 supported shop staff categories, including shop helpers, cashiers, sales assistants and more."
            actionLabel="Browse all workers"
            onAction={() => navigate("/hire-staff")}
          />
        </div>
      </>
    );
  }

  const availableCount = filteredWorkers.filter((worker) => worker.availability === "Available").length;

  return (
    <>
      {activeCategory ? (
        <PageHeader
          title={`Hire ${activeCategory} in Rampur`}
          subtitle={`${scopedWorkers.length} verified demo ${activeCategory.toLowerCase()} profiles available for shops and businesses across Rampur. Wages are paid directly in cash.`}
          eyebrow="WorkSaathi for Business"
          breadcrumbs={[
            { label: "Home", href: "/" },
            { label: "Hire staff", href: "/hire-staff" },
            { label: activeCategory },
          ]}
          action={
            <Button asChild variant="outline" size="sm">
              <Link to={`/hire-staff/checkout?category=${encodeURIComponent(activeCategory)}`}>
                Post a hiring request <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </Button>
          }
        />
      ) : (
        <>
          <section className="relative overflow-hidden border-b border-line bg-surface">
            <div className="absolute inset-0 bg-hero-grid opacity-60" aria-hidden />
            <div className="container-page relative py-10 sm:py-14">
              <nav className="mb-5 flex items-center gap-1.5 text-xs text-muted" aria-label="Breadcrumb">
                <Link to="/" className="hover:text-brand-700">
                  Home
                </Link>
                <span>/</span>
                <span className="font-semibold text-ink">Hire staff</span>
              </nav>
              <div className="grid items-center gap-8 lg:grid-cols-[1.15fr_1fr]">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-brand-200 bg-white px-3 py-1 text-[10px] font-extrabold uppercase tracking-wide text-brand-800">
                    <Store className="h-3.5 w-3.5" /> WorkSaathi for Business
                  </span>
                  <h1 className="heading-xl mt-4">
                    Great shops need <span className="text-brand-700">great local people.</span>
                  </h1>
                  <p className="mt-3 max-w-xl text-sm leading-6 text-muted">
                    Find shop helpers, cashiers, sales assistants and more from your own neighbourhood. Post a hiring
                    request, review suitable workers and agree wages directly in cash.
                  </p>
                  <div className="mt-5 flex flex-wrap items-center gap-2">
                    <Button
                      size="lg"
                      onClick={() =>
                        navigate(
                          user?.role === "shop_owner"
                            ? "/hire-staff/checkout"
                            : "/login?next=/hire-staff/checkout",
                        )
                      }
                    >
                      <UsersRound className="h-4 w-4" /> Post a hiring request
                    </Button>
                    <Button asChild variant="outline" size="lg">
                      <a href="#available-workers">Browse workers</a>
                    </Button>
                  </div>
                  <div className="mt-6 grid max-w-lg grid-cols-3 gap-3">
                    {[
                      { value: `${workers.length}`, label: "Local workers" },
                      { value: `${WORKER_CATEGORIES.length}`, label: "Staff categories" },
                      { value: `${RAM_PUR_LOCALITIES.length}`, label: "Rampur localities" },
                    ].map((stat) => (
                      <div key={stat.label} className="rounded-xl border border-line bg-white/80 p-3 backdrop-blur">
                        <p className="text-xl font-extrabold">{stat.value}</p>
                        <p className="text-[9px] font-bold uppercase tracking-wide text-muted">{stat.label}</p>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="relative hidden lg:block">
                  <div className="overflow-hidden rounded-3xl border border-line bg-white shadow-lift">
                    <SafeImage src="/images/services/shop-1.jpg" alt="Local shop staff in Rampur" className="h-64 w-full" />
                    <div className="p-4">
                      <p className="text-xs font-extrabold">Built for Rampur businesses</p>
                      <p className="mt-1 text-[11px] leading-5 text-muted">
                        From single-day shop help to monthly staff, find people who understand your customers and your
                        neighbourhood.
                      </p>
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {["Shop Helper", "Cashier", "Sales Assistant", "Delivery Assistant"].map((tag) => (
                          <span key={tag} className="rounded-full bg-surface px-2 py-1 text-[9px] font-semibold text-muted">
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                  <div className="absolute -bottom-4 -left-4 rounded-xl border border-line bg-white p-3 shadow-card">
                    <p className="flex items-center gap-1.5 text-[10px] font-extrabold text-green-700">
                      <BadgeCheck className="h-3.5 w-3.5" /> Verified demo profiles
                    </p>
                    <p className="mt-0.5 text-[9px] text-muted">Clear skills, availability and expected wages</p>
                  </div>
                </div>
              </div>
            </div>
          </section>

          <section className="border-b border-line bg-white">
            <div className="container-page py-7">
              <div className="flex items-end justify-between gap-4">
                <div>
                  <p className="eyebrow mb-1">Browse by role</p>
                  <h2 className="heading-md">Shop staff categories</h2>
                </div>
                <span className="hidden text-[10px] font-bold uppercase tracking-wide text-muted sm:block">
                  {WORKER_CATEGORIES.length} roles
                </span>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
                {WORKER_CATEGORIES.map((category) => (
                  <Link
                    key={category}
                    to={`/hire-staff/${workerCategorySlug(category)}`}
                    className="group flex items-center gap-2.5 rounded-xl border border-line bg-white p-3 transition-all hover:border-brand-300 hover:bg-brand-50/50"
                  >
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-700">
                      <BriefcaseBusiness className="h-3.5 w-3.5" />
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate text-[11px] font-bold">{category}</span>
                      <span className="block text-[9px] text-muted">{categoryCounts[category] ?? 0} workers</span>
                    </span>
                    <ArrowRight className="ml-auto h-3 w-3 shrink-0 text-muted transition-transform group-hover:translate-x-0.5 group-hover:text-brand-700" />
                  </Link>
                ))}
              </div>
            </div>
          </section>
        </>
      )}

      {activeCategory && (
        <section className="border-b border-line bg-white">
          <div className="container-page py-6">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-brand-50 text-brand-700">
                <BriefcaseBusiness className="h-7 w-7" />
              </div>
              <div className="flex-1">
                <p className="text-xs font-bold text-brand-700">Hiring for your shop</p>
                <p className="mt-1 max-w-2xl text-[12px] leading-6 text-muted">
                  {categoryBenefits[activeCategory]}
                </p>
                <div className="mt-2 flex flex-wrap gap-2 text-[9px] font-bold text-muted">
                  <span className="rounded-full bg-surface px-2 py-1">{scopedWorkers.length} profiles</span>
                  <span className="rounded-full bg-surface px-2 py-1">
                    {scopedWorkers.filter((worker) => worker.availability === "Available").length} available now
                  </span>
                  <span className="rounded-full bg-surface px-2 py-1">Wages paid in cash</span>
                </div>
              </div>
              <Button asChild size="sm" className="shrink-0">
                <Link to={`/hire-staff/checkout?category=${encodeURIComponent(activeCategory)}`}>
                  Post request <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </Button>
            </div>
          </div>
        </section>
      )}

      <section className="container-page py-8" id="available-workers">
        <div className="flex flex-col gap-3 border-b border-line pb-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="eyebrow mb-1">Available local workers</p>
            <h2 className="heading-md">{activeCategory ? `${activeCategory} profiles` : "Browse shop staff in Rampur"}</h2>
            <p className="mt-1 text-xs text-muted">
              {filteredWorkers.length} worker{filteredWorkers.length === 1 ? "" : "s"} match your filters · {availableCount}{" "}
              available now. All profiles and contact details are fictional.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setQuery("");
                setCategoryFilter("all");
                setLocality("all");
                setAvailability("all");
                setSort("rating");
              }}
            >
              <Filter className="h-3.5 w-3.5" /> Reset filters
            </Button>
            <Button
              size="sm"
              onClick={() =>
                navigate(
                  user?.role === "shop_owner" ? "/hire-staff/checkout" : "/login?next=/hire-staff/checkout",
                )
              }
            >
              Hire staff <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <div className="relative lg:col-span-2">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <Input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search name, skill or locality"
              className="pl-9"
            />
          </div>
          <div>
            <Label className="sr-only">Category</Label>
            <Select value={categoryFilter} onValueChange={setCategoryFilter} disabled={Boolean(activeCategory)}>
              <SelectTrigger>
                <SelectValue placeholder="All categories" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All categories</SelectItem>
                {WORKER_CATEGORIES.map((category) => (
                  <SelectItem key={category} value={category}>
                    {category}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label className="sr-only">Locality</Label>
            <Select value={locality} onValueChange={setLocality}>
              <SelectTrigger>
                <SelectValue placeholder="All localities" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All localities</SelectItem>
                {RAM_PUR_LOCALITIES.map((entry) => (
                  <SelectItem key={entry} value={entry}>
                    {entry}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <Select value={availability} onValueChange={setAvailability}>
              <SelectTrigger>
                <SelectValue placeholder="Availability" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Any status</SelectItem>
                <SelectItem value="Available">Available</SelectItem>
                <SelectItem value="Busy">Busy</SelectItem>
                <SelectItem value="On Leave">On Leave</SelectItem>
              </SelectContent>
            </Select>
            <Select value={sort} onValueChange={setSort}>
              <SelectTrigger>
                <SelectValue placeholder="Sort" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="rating">Top rated</SelectItem>
                <SelectItem value="experience">Most experience</SelectItem>
                <SelectItem value="wage-low">Wage: low to high</SelectItem>
                <SelectItem value="wage-high">Wage: high to low</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {filteredWorkers.length === 0 ? (
          <div className="mt-6">
            <EmptyState
              icon={Search}
              title="No workers match these filters"
              description="Try another category, a nearby locality or remove the availability filter. New fictional worker profiles are added regularly in the demo data."
              actionLabel="Clear filters"
              onAction={() => {
                setQuery("");
                setCategoryFilter("all");
                setLocality("all");
                setAvailability("all");
                setSort("rating");
              }}
            />
          </div>
        ) : (
          <>
            <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {filteredWorkers.slice(0, visible).map((worker) => (
                <WorkerCard key={worker.id} worker={worker} />
              ))}
            </div>
            {filteredWorkers.length > visible && (
              <div className="mt-6 text-center">
                <Button variant="outline" onClick={() => setVisible((count) => count + 9)}>
                  Show more workers ({filteredWorkers.length - visible} remaining)
                </Button>
              </div>
            )}
          </>
        )}
      </section>

      {!activeCategory && (
        <section className="border-y border-line bg-white">
          <div className="container-page py-10">
            <div className="grid gap-8 lg:grid-cols-2">
              <div>
                <p className="eyebrow mb-2">How it works</p>
                <h2 className="heading-lg">Hire local staff in four clear steps</h2>
                <p className="mt-2 max-w-md text-sm leading-6 text-muted">
                  Hiring on WorkSaathi is a request-and-agreement workflow, not instant guaranteed employment. Both sides
                  agree on duties, schedule and cash wages before work begins.
                </p>
                <div className="mt-5 space-y-3">
                  {[
                    {
                      icon: Search,
                      title: "Browse and shortlist",
                      text: "Filter workers by role, skills, locality, experience and availability.",
                    },
                    {
                      icon: ClipboardIcon,
                      title: "Post your requirements",
                      text: "Share shop details, working hours, duration, responsibilities and proposed wages.",
                    },
                    {
                      icon: UsersRound,
                      title: "Review and assign",
                      text: "WorkSaathi reviews the request and coordinates a suitable local worker.",
                    },
                    {
                      icon: Banknote,
                      title: "Work and pay in cash",
                      text: "Agree terms, begin work and settle wages directly in cash on the agreed schedule.",
                    },
                  ].map((step, index) => (
                    <div key={step.title} className="flex gap-3 rounded-xl border border-line p-3.5">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-700">
                        <step.icon className="h-4 w-4" />
                      </span>
                      <div>
                        <p className="text-xs font-extrabold">
                          {String(index + 1).padStart(2, "0")} · {step.title}
                        </p>
                        <p className="mt-0.5 text-[11px] leading-5 text-muted">{step.text}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <div className="space-y-3">
                <div className="rounded-2xl border border-line bg-surface p-5">
                  <h3 className="flex items-center gap-2 text-sm font-extrabold">
                    <ShieldCheck className="h-4 w-4 text-brand-700" /> Why hire through WorkSaathi?
                  </h3>
                  <ul className="mt-3 space-y-2.5">
                    {[
                      "Local workers who know Rampur markets, localities and customer expectations.",
                      "Clear profiles showing skills, experience, languages, availability and expected wages.",
                      "Temporary, part-time or monthly arrangements for real business needs.",
                      "Direct cash settlement with no salary processing or platform commission in this demo.",
                      "Hiring statuses keep your request trackable from review to completion.",
                    ].map((item) => (
                      <li key={item} className="flex items-start gap-2 text-[11px] leading-5 text-muted">
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-green-600" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="rounded-2xl border border-brand-100 bg-brand-50 p-5">
                  <p className="flex items-center gap-2 text-sm font-extrabold text-brand-900">
                    <Sparkles className="h-4 w-4" /> Hiring types we support
                  </p>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {HIRING_TYPES.map((type) => (
                      <span key={type} className="rounded-full bg-white px-2.5 py-1 text-[10px] font-bold text-brand-800">
                        {type}
                      </span>
                    ))}
                  </div>
                  <p className="mt-3 text-[11px] leading-5 text-brand-800/80">
                    From one-day packing help to monthly storekeepers, describe your need and we will coordinate the
                    request.
                  </p>
                </div>
                <div className="flex items-center justify-between gap-3 rounded-2xl border border-line bg-white p-4">
                  <div>
                    <p className="text-xs font-extrabold">Ready to post a request?</p>
                    <p className="text-[10px] text-muted">Takes about three minutes.</p>
                  </div>
                  <Button asChild size="sm">
                    <Link to={user?.role === "shop_owner" ? "/hire-staff/checkout" : "/login?next=/hire-staff/checkout"}>
                      Start <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {activeCategory && (
        <section className="container-page py-8">
          <div className="rounded-2xl border border-line bg-white p-5">
            <h2 className="text-sm font-extrabold">Explore other shop staff categories</h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {WORKER_CATEGORIES.filter((category) => category !== activeCategory).map((category) => (
                <Link
                  key={category}
                  to={`/hire-staff/${workerCategorySlug(category)}`}
                  className="rounded-full border border-line bg-surface px-3 py-1.5 text-[11px] font-semibold text-muted transition-colors hover:border-brand-300 hover:text-brand-800"
                >
                  {category}
                </Link>
              ))}
            </div>
            <div className="mt-5 grid gap-3 sm:grid-cols-3">
              {[
                { icon: Banknote, title: "Cash wages", text: "Settle wages directly with the worker." },
                { icon: MapPin, title: "Local to Rampur", text: "Workers from supported localities only." },
                { icon: Wrench, title: "Clear skills", text: "Profiles list relevant shop-floor abilities." },
              ].map((item) => (
                <div key={item.title} className="rounded-xl bg-surface p-3">
                  <item.icon className="h-4 w-4 text-brand-700" />
                  <p className="mt-2 text-[11px] font-extrabold">{item.title}</p>
                  <p className="text-[10px] leading-4 text-muted">{item.text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}

function ClipboardIcon(props: React.ComponentProps<"svg">) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <rect width="8" height="4" x="8" y="2" rx="1" />
      <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
      <path d="M12 11h4" />
      <path d="M12 16h4" />
      <path d="M8 11h.01" />
      <path d="M8 16h.01" />
    </svg>
  );
}
