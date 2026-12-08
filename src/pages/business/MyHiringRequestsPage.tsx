import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  BadgeCheck,
  Banknote,
  BriefcaseBusiness,
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  MapPin,
  Phone,
  Plus,
  Store,
  UsersRound,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import type { HiringRequest } from "@/types";
import { useCurrentUser } from "@/stores/authStore";
import { useDataStore } from "@/stores/dataStore";
import { PageHeader } from "@/components/common/PageHeader";
import { EmptyState } from "@/components/common/EmptyState";
import { StatusBadge } from "@/components/common/StatusBadge";
import { SafeImage } from "@/components/common/SafeImage";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { formatDate, formatINR, getInitials } from "@/lib/utils";

type HiringTab = "all" | "open" | "active" | "completed" | "cancelled";

const openStatuses: HiringRequest["status"][] = ["Requested", "Under Review", "Accepted", "Worker Assigned"];

export default function MyHiringRequestsPage() {
  const navigate = useNavigate();
  const user = useCurrentUser();
  const hiringRequests = useDataStore((state) => state.hiringRequests);
  const workers = useDataStore((state) => state.workers);
  const cancelHiringRequest = useDataStore((state) => state.cancelHiringRequest);
  const [tab, setTab] = useState<HiringTab>("all");
  const [expanded, setExpanded] = useState<string | null>(null);
  const [cancelRequest, setCancelRequest] = useState<HiringRequest | null>(null);
  const [reason, setReason] = useState("");
  const [reasonError, setReasonError] = useState("");

  const myRequests = useMemo(
    () =>
      hiringRequests
        .filter((request) => request.userId === user?.id)
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()),
    [hiringRequests, user?.id],
  );

  const counts = {
    all: myRequests.length,
    open: myRequests.filter((request) => openStatuses.includes(request.status)).length,
    active: myRequests.filter((request) => request.status === "Active").length,
    completed: myRequests.filter((request) => request.status === "Completed").length,
    cancelled: myRequests.filter((request) => request.status === "Cancelled").length,
  };

  const filtered = myRequests.filter((request) => {
    if (tab === "open" && !openStatuses.includes(request.status)) return false;
    if (tab === "active" && request.status !== "Active") return false;
    if (tab === "completed" && request.status !== "Completed") return false;
    if (tab === "cancelled" && request.status !== "Cancelled") return false;
    return true;
  });

  const activeWageCommitment = myRequests
    .filter((request) => request.status === "Active")
    .reduce((sum, request) => sum + request.wages * request.workersNeeded, 0);

  const submitCancel = () => {
    if (!cancelRequest) return;
    if (reason.trim().length < 5) {
      setReasonError("Please share a short reason (at least 5 characters).");
      return;
    }
    const result = cancelHiringRequest(cancelRequest.id, reason.trim());
    if (!result.success) {
      toast.error(result.message);
      return;
    }
    toast.success("Hiring request cancelled.", { description: `${cancelRequest.id} has been cancelled.` });
    setCancelRequest(null);
    setReason("");
  };

  return (
    <>
      <PageHeader
        title="My hiring requests"
        subtitle="Track shop staff requests, review assigned workers and manage agreements. Hiring is a request-and-agreement workflow."
        eyebrow="WorkSaathi for Business"
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Hire staff", href: "/hire-staff" }, { label: "My hiring requests" }]}
        action={
          <Button asChild size="sm">
            <Link to="/hire-staff/checkout">
              <Plus className="h-3.5 w-3.5" /> New hiring request
            </Link>
          </Button>
        }
      />

      <div className="container-page py-8">
        <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {[
            { label: "Total requests", value: counts.all, icon: BriefcaseBusiness, tone: "bg-brand-50 text-brand-700" },
            { label: "In progress", value: counts.open, icon: Clock, tone: "bg-blue-50 text-blue-700" },
            { label: "Active agreements", value: counts.active, icon: UsersRound, tone: "bg-green-50 text-green-700" },
            {
              label: "Active monthly wages",
              value: formatINR(activeWageCommitment),
              icon: Banknote,
              tone: "bg-amber-50 text-amber-700",
            },
          ].map((stat) => (
            <div key={stat.label} className="rounded-2xl border border-line bg-white p-4">
              <span className={`flex h-8 w-8 items-center justify-center rounded-lg ${stat.tone}`}>
                <stat.icon className="h-4 w-4" />
              </span>
              <p className="mt-2.5 text-lg font-extrabold">{stat.value}</p>
              <p className="text-[10px] font-bold uppercase tracking-wide text-muted">{stat.label}</p>
            </div>
          ))}
        </div>

        <div className="flex flex-col gap-3 border-b border-line pb-4 sm:flex-row sm:items-center sm:justify-between">
          <Tabs value={tab} onValueChange={(value) => setTab(value as HiringTab)}>
            <TabsList className="h-auto w-full flex-wrap justify-start bg-surface p-1 sm:w-auto">
              {[
                { value: "all", label: "All", count: counts.all },
                { value: "open", label: "Open", count: counts.open },
                { value: "active", label: "Active", count: counts.active },
                { value: "completed", label: "Completed", count: counts.completed },
                { value: "cancelled", label: "Cancelled", count: counts.cancelled },
              ].map((entry) => (
                <TabsTrigger key={entry.value} value={entry.value} className="gap-1.5 px-3 text-xs">
                  {entry.label}
                  <span className="rounded-full bg-white px-1.5 text-[9px] font-extrabold text-muted">{entry.count}</span>
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
          <Button asChild variant="outline" size="sm">
            <Link to="/hire-staff">
              <UsersRound className="h-3.5 w-3.5" /> Browse workers
            </Link>
          </Button>
        </div>

        <div className="mt-5 space-y-4">
          {filtered.length === 0 ? (
            <EmptyState
              icon={BriefcaseBusiness}
              title={tab === "all" ? "No hiring requests yet" : `No ${tab} hiring requests`}
              description="Post a hiring request to find shop helpers, cashiers, sales assistants and other local staff. No payment is needed to submit a request."
              actionLabel="Post a hiring request"
              onAction={() => navigate("/hire-staff/checkout")}
              secondaryAction={
                <Button asChild variant="outline">
                  <Link to="/hire-staff">Browse workers</Link>
                </Button>
              }
            />
          ) : (
            filtered.map((request) => {
              const worker = workers.find((entry) => entry.id === request.workerId);
              const canCancel = ["Requested", "Under Review", "Accepted", "Worker Assigned"].includes(request.status);
              const isExpanded = expanded === request.id;
              return (
                <article key={request.id} className="rounded-2xl border border-line bg-white p-4 transition-shadow hover:shadow-card sm:p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-sm font-extrabold">{request.id}</p>
                        <StatusBadge status={request.status} />
                        <span className="rounded-full bg-surface px-2 py-1 text-[10px] font-bold text-muted">
                          {request.hiringType}
                        </span>
                      </div>
                      <p className="mt-1.5 text-[11px] font-semibold text-muted">
                        Posted {formatDate(request.createdAt)} · {request.shopName}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-extrabold">
                        {formatINR(request.wages)}
                        <span className="text-[10px] font-semibold text-muted"> per worker</span>
                      </p>
                      <p className="text-[10px] text-muted">{request.workersNeeded} worker(s) · cash wages</p>
                    </div>
                  </div>

                  <div className="mt-4 grid gap-3 rounded-xl bg-surface p-3 sm:grid-cols-3">
                    <div>
                      <p className="text-[10px] font-extrabold uppercase tracking-wide text-muted">Staff required</p>
                      <p className="mt-0.5 text-xs font-bold">{request.workerCategory}</p>
                      <p className="mt-0.5 text-[10px] text-muted">
                        {request.workingHours} · {request.workingDays.length} days/week
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] font-extrabold uppercase tracking-wide text-muted">Schedule</p>
                      <p className="mt-0.5 flex items-center gap-1 text-xs font-bold">
                        <CalendarDays className="h-3 w-3 text-brand-700" />
                        {formatDate(request.startDate, "dd MMM yyyy")}
                        {request.endDate ? ` – ${formatDate(request.endDate, "dd MMM yyyy")}` : " · Ongoing"}
                      </p>
                      <p className="mt-0.5 flex items-center gap-1 text-[10px] text-muted">
                        <MapPin className="h-3 w-3" /> {request.shopAddress.slice(0, 42)}
                        {request.shopAddress.length > 42 ? "…" : ""}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] font-extrabold uppercase tracking-wide text-muted">Assigned worker</p>
                      {worker ? (
                        <Link to={`/workers/${worker.id}`} className="mt-1 flex items-center gap-2">
                          <div className="h-7 w-7 overflow-hidden rounded-full bg-white">
                            <SafeImage src={worker.avatar} alt={worker.fullName} className="h-full w-full" />
                          </div>
                          <span className="min-w-0">
                            <span className="flex items-center gap-1 truncate text-[11px] font-bold">
                              {worker.fullName}
                              {worker.verified && <BadgeCheck className="h-3 w-3 text-brand-600" />}
                            </span>
                            <span className="block text-[9px] text-muted">
                              {worker.category} · {worker.locality}
                            </span>
                          </span>
                        </Link>
                      ) : (
                        <p className="mt-1 text-[11px] text-muted">Awaiting assignment</p>
                      )}
                    </div>
                  </div>

                  {isExpanded && (
                    <div className="mt-3 space-y-3 rounded-xl border border-line p-3.5">
                      <div>
                        <p className="text-[10px] font-extrabold uppercase tracking-wide text-muted">Responsibilities</p>
                        <p className="mt-1 text-[11px] leading-5 text-muted">{request.responsibilities}</p>
                      </div>
                      {request.instructions && (
                        <div>
                          <p className="text-[10px] font-extrabold uppercase tracking-wide text-muted">Additional instructions</p>
                          <p className="mt-1 text-[11px] leading-5 text-muted">{request.instructions}</p>
                        </div>
                      )}
                      <div className="grid gap-3 sm:grid-cols-2">
                        <div>
                          <p className="text-[10px] font-extrabold uppercase tracking-wide text-muted">Shop & contact</p>
                          <p className="mt-1 text-[11px] font-bold">{request.shopName}</p>
                          <p className="text-[11px] text-muted">{request.shopAddress}</p>
                          <p className="mt-0.5 text-[10px] text-muted">
                            {request.ownerName} · {request.contactNumber}
                          </p>
                        </div>
                        <div>
                          <p className="text-[10px] font-extrabold uppercase tracking-wide text-muted">Working days</p>
                          <div className="mt-1 flex flex-wrap gap-1">
                            {request.workingDays.map((day) => (
                              <span key={day} className="rounded-full bg-surface px-2 py-0.5 text-[9px] font-semibold text-muted">
                                {day}
                              </span>
                            ))}
                          </div>
                          {request.cancelReason && (
                            <p className="mt-2 rounded-lg bg-red-50 p-2 text-[10px] leading-4 text-red-700">
                              Cancelled: {request.cancelReason}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="mt-4 flex flex-wrap items-center gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      className="h-9 text-xs"
                      onClick={() => setExpanded(isExpanded ? null : request.id)}
                    >
                      {isExpanded ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
                      {isExpanded ? "Hide details" : "View details"}
                    </Button>
                    {worker && (
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-9 text-xs"
                        onClick={() =>
                          toast.info("Demo worker contact", {
                            description: `${worker.fullName}: ${worker.phone}. This number is fictional.`,
                          })
                        }
                      >
                        <Phone className="h-3.5 w-3.5" /> Demo contact
                      </Button>
                    )}
                    {canCancel && (
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-9 text-xs text-red-600 hover:bg-red-50 hover:text-red-700"
                        onClick={() => {
                          setCancelRequest(request);
                          setReason("");
                          setReasonError("");
                        }}
                      >
                        <XCircle className="h-3.5 w-3.5" /> Cancel request
                      </Button>
                    )}
                    {request.status === "Completed" && (
                      <Button asChild size="sm" variant="ghost" className="h-9 text-xs">
                        <Link to={`/hire-staff/checkout?category=${encodeURIComponent(request.workerCategory)}`}>
                          <Plus className="h-3.5 w-3.5" /> Hire again
                        </Link>
                      </Button>
                    )}
                    <span className="ml-auto flex items-center gap-1 text-[10px] font-semibold text-muted">
                      <Banknote className="h-3 w-3" /> Wages paid directly in cash
                    </span>
                  </div>
                </article>
              );
            })
          )}
        </div>

        {filtered.length > 0 && (
          <p className="mt-6 text-center text-[10px] text-muted">
            Showing {filtered.length} of {myRequests.length} hiring requests. Hiring is subject to review and mutual
            agreement.
          </p>
        )}

        <div className="mt-8 grid gap-3 rounded-2xl border border-line bg-surface p-5 sm:grid-cols-3">
          {[
            { icon: ShieldCheckIcon, title: "Request, not instant hire", text: "Every request is reviewed before assignment." },
            { icon: CheckCircle2, title: "Track every stage", text: "Requested through Active and Completed." },
            { icon: Banknote, title: "Direct cash wages", text: "No salary processing or platform fee." },
          ].map((item) => (
            <div key={item.title} className="flex items-start gap-2">
              <item.icon className="mt-0.5 h-4 w-4 shrink-0 text-brand-700" />
              <div>
                <p className="text-[11px] font-extrabold">{item.title}</p>
                <p className="text-[10px] leading-4 text-muted">{item.text}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <Dialog
        open={Boolean(cancelRequest)}
        onOpenChange={(open) => {
          if (!open) {
            setCancelRequest(null);
            setReason("");
            setReasonError("");
          }
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Cancel hiring request {cancelRequest?.id}?</DialogTitle>
            <DialogDescription>
              This cannot be undone. Active agreements cannot be cancelled here and must be closed with administrator
              support. The request will remain in your history as Cancelled.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-1.5">
            <Label htmlFor="hiring-cancel-reason">Reason for cancellation</Label>
            <Textarea
              id="hiring-cancel-reason"
              value={reason}
              onChange={(event) => {
                setReason(event.target.value);
                setReasonError("");
              }}
              rows={3}
              maxLength={200}
              placeholder="e.g. The requirement changed and I will post a fresh request later."
            />
            {reasonError && <p className="text-[11px] font-semibold text-red-600">{reasonError}</p>}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCancelRequest(null)}>
              Keep request
            </Button>
            <Button variant="destructive" onClick={submitCancel}>
              Cancel request
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

function ShieldCheckIcon(props: React.ComponentProps<"svg">) {
  return <CheckCircle2 {...props} />;
}
