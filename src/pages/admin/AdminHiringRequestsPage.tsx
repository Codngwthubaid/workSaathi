import { useMemo, useState } from "react";
import {
  BriefcaseBusiness,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  Clock3,
  Eye,
  IndianRupee,
  MapPin,
  Pencil,
  Plus,
  Store,
  Trash2,
  UserRound,
  UsersRound,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import type { HiringRequest, HiringStatus, User } from "@/types";
import { useDataStore } from "@/stores/dataStore";
import {
  HIRING_STATUSES,
  HIRING_TYPES,
  WORKER_CATEGORIES,
  WORKING_DAYS,
  WORKING_HOURS_OPTIONS,
} from "@/constants";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { StatusBadge } from "@/components/common/StatusBadge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AdminPageHeader,
  AdminSearch,
  AdminTable,
  AdminTableCard,
  ConfirmAction,
  ExportCsvButton,
  FormField,
  TableEmpty,
  TablePagination,
  Td,
  Th,
  usePagedRows,
} from "@/components/admin/AdminUI";
import { formatDate, formatINR } from "@/lib/utils";
import { todayIso } from "@/lib/booking";

const OPEN_STATUSES: HiringStatus[] = ["Requested", "Under Review", "Accepted", "Worker Assigned"];

interface HiringFormState {
  userId: string;
  shopName: string;
  businessType: string;
  shopAddress: string;
  ownerName: string;
  contactNumber: string;
  workerCategory: string;
  workersNeeded: string;
  hiringType: string;
  startDate: string;
  endDate: string;
  workingHours: string;
  workingDays: string[];
  wages: string;
  responsibilities: string;
  instructions: string;
}

const DEFAULT_RESPONSIBILITIES =
  "Assist walk-in customers and support daily shop operations\nKeep shelves, counters and stock areas tidy\nFollow shop timings and report to the owner or manager";

const emptyForm = (owner?: User): HiringFormState => ({
  userId: owner?.id ?? "",
  shopName: owner?.businessProfile?.shopName ?? "",
  businessType: owner?.businessProfile?.businessType ?? "",
  shopAddress: owner?.businessProfile
    ? `${owner.businessProfile.address}, ${owner.businessProfile.locality}, Rampur`
    : "",
  ownerName: owner?.businessProfile?.ownerName ?? owner?.fullName ?? "",
  contactNumber: owner?.businessProfile?.phone ?? owner?.phone ?? "",
  workerCategory: WORKER_CATEGORIES[0],
  workersNeeded: "1",
  hiringType: "Full-time",
  startDate: todayIso(),
  endDate: "",
  workingHours: "09:00 AM – 06:00 PM",
  workingDays: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
  wages: "450",
  responsibilities: DEFAULT_RESPONSIBILITIES,
  instructions: "",
});

export default function AdminHiringRequestsPage() {
  const hiringRequests = useDataStore((state) => state.hiringRequests);
  const workers = useDataStore((state) => state.workers);
  const users = useDataStore((state) => state.users);
  const addHiringRequest = useDataStore((state) => state.addHiringRequest);
  const updateHiringRequest = useDataStore((state) => state.updateHiringRequest);
  const deleteHiringRequest = useDataStore((state) => state.deleteHiringRequest);

  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [managedId, setManagedId] = useState<string | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const workerById = useMemo(() => new Map(workers.map((worker) => [worker.id, worker])), [workers]);
  const userById = useMemo(() => new Map(users.map((user) => [user.id, user])), [users]);
  const shopOwners = useMemo(() => users.filter((user) => user.role === "shop_owner"), [users]);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return [...hiringRequests]
      .filter((request) => (statusFilter === "all" ? true : request.status === statusFilter))
      .filter((request) => (categoryFilter === "all" ? true : request.workerCategory === categoryFilter))
      .filter((request) => {
        if (!needle) return true;
        const owner = userById.get(request.userId);
        const worker = request.workerId ? workerById.get(request.workerId) : undefined;
        return (
          request.id.toLowerCase().includes(needle) ||
          request.shopName.toLowerCase().includes(needle) ||
          request.businessType.toLowerCase().includes(needle) ||
          request.ownerName.toLowerCase().includes(needle) ||
          request.contactNumber.includes(needle) ||
          request.workerCategory.toLowerCase().includes(needle) ||
          owner?.email.toLowerCase().includes(needle) ||
          worker?.fullName.toLowerCase().includes(needle)
        );
      })
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [hiringRequests, statusFilter, categoryFilter, query, userById, workerById]);

  const { paged, page, setPage, pageCount, from, to } = usePagedRows(filtered);

  const managed = managedId ? hiringRequests.find((request) => request.id === managedId) ?? null : null;
  const editing = editingId ? hiringRequests.find((request) => request.id === editingId) ?? null : null;

  const stats = useMemo(
    () => ({
      total: hiringRequests.length,
      open: hiringRequests.filter((request) => OPEN_STATUSES.includes(request.status)).length,
      active: hiringRequests.filter((request) => request.status === "Active").length,
      completed: hiringRequests.filter((request) => request.status === "Completed").length,
      cancelled: hiringRequests.filter((request) => request.status === "Cancelled").length,
      workersNeeded: hiringRequests
        .filter((request) => OPEN_STATUSES.includes(request.status))
        .reduce((sum, request) => sum + request.workersNeeded, 0),
    }),
    [hiringRequests],
  );

  const exportRows = filtered.map((request) => {
    const owner = userById.get(request.userId);
    const worker = request.workerId ? workerById.get(request.workerId) : undefined;
    return {
      id: request.id,
      shopName: request.shopName,
      businessType: request.businessType,
      ownerName: request.ownerName,
      contactNumber: request.contactNumber,
      accountEmail: owner?.email ?? "",
      workerCategory: request.workerCategory,
      workersNeeded: request.workersNeeded,
      hiringType: request.hiringType,
      startDate: request.startDate,
      endDate: request.endDate ?? "",
      workingHours: request.workingHours,
      workingDays: request.workingDays.join(", "),
      wages: request.wages,
      status: request.status,
      assignedWorker: worker?.fullName ?? "Unassigned",
      createdAt: formatDate(request.createdAt),
    };
  });

  const handleDelete = (request: HiringRequest) => {
    const result = deleteHiringRequest(request.id);
    if (result.success) toast.success(result.message);
    else toast.error(result.message);
  };

  return (
    <>
      <AdminPageHeader
        eyebrow="Operations"
        title="Hiring request management"
        description="Review shop staffing requests, move them through the hiring workflow, assign local workers and keep both shop owners and workers informed."
        meta={
          <>
            <Badge variant="outline" className="border-line bg-white text-[9px]">
              <ClipboardList className="h-3 w-3" /> {stats.total} requests
            </Badge>
            <Badge variant="outline" className="border-amber-200 bg-amber-50 text-[9px] text-amber-800">
              <Clock3 className="h-3 w-3" /> {stats.open} open
            </Badge>
            <Badge variant="outline" className="border-green-200 bg-green-50 text-[9px] text-green-700">
              <CheckCircle2 className="h-3 w-3" /> {stats.active} active · {stats.completed} completed
            </Badge>
            <Badge variant="outline" className="border-red-200 bg-red-50 text-[9px] text-red-700">
              <XCircle className="h-3 w-3" /> {stats.cancelled} cancelled
            </Badge>
            <Badge variant="outline" className="border-brand-200 bg-brand-50 text-[9px] text-brand-800">
              <UsersRound className="h-3 w-3" /> {stats.workersNeeded} workers required
            </Badge>
          </>
        }
        actions={
          <>
            <ExportCsvButton filename="worksaathi-hiring-requests" rows={exportRows} />
            <Button size="sm" onClick={() => setCreateOpen(true)} disabled={shopOwners.length === 0}>
              <Plus className="h-3.5 w-3.5" /> Create request
            </Button>
          </>
        }
      />

      <AdminTableCard
        footer={
          <TablePagination
            page={page}
            pageCount={pageCount}
            from={from}
            to={to}
            total={filtered.length}
            onPageChange={setPage}
            label="requests"
          />
        }
      >
        <div className="flex flex-col gap-3 border-b border-line p-4 xl:flex-row xl:items-center">
          <AdminSearch
            value={query}
            onChange={(value) => {
              setQuery(value);
              setPage(1);
            }}
            placeholder="Search request ID, shop, owner, contact or role…"
            className="xl:max-w-sm xl:flex-1"
          />
          <div className="flex flex-wrap items-center gap-2">
            <Select
              value={statusFilter}
              onValueChange={(value) => {
                setStatusFilter(value);
                setPage(1);
              }}
            >
              <SelectTrigger className="h-10 w-44 text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All hiring statuses</SelectItem>
                {HIRING_STATUSES.map((status) => (
                  <SelectItem key={status} value={status}>
                    {status}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select
              value={categoryFilter}
              onValueChange={(value) => {
                setCategoryFilter(value);
                setPage(1);
              }}
            >
              <SelectTrigger className="h-10 w-48 text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All worker roles</SelectItem>
                {WORKER_CATEGORIES.map((category) => (
                  <SelectItem key={category} value={category}>
                    {category}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => {
                setQuery("");
                setStatusFilter("all");
                setCategoryFilter("all");
                setPage(1);
              }}
            >
              Clear
            </Button>
          </div>
          <p className="text-[10px] text-muted xl:ml-auto">
            {filtered.length} of {hiringRequests.length} · {stats.open} awaiting action
          </p>
        </div>

        <AdminTable minWidth="min-w-[1160px]">
          <thead>
            <tr>
              <Th>Request</Th>
              <Th>Shop / owner</Th>
              <Th>Requirement</Th>
              <Th>Schedule</Th>
              <Th className="text-right">Wages</Th>
              <Th>Assigned worker</Th>
              <Th>Status</Th>
              <Th className="text-right">Actions</Th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <TableEmpty
                colSpan={8}
                title="No hiring requests match these filters"
                description="Try a different status, worker role or search term. Open new requests appear under the Requested status."
                action={
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setQuery("");
                      setStatusFilter("all");
                      setCategoryFilter("all");
                    }}
                  >
                    Clear filters
                  </Button>
                }
              />
            ) : (
              paged.map((request) => {
                const owner = userById.get(request.userId);
                const worker = request.workerId ? workerById.get(request.workerId) : undefined;
                return (
                  <tr key={request.id} className="transition-colors hover:bg-[#FCFCFD]">
                    <Td>
                      <p className="font-mono text-[10px] font-extrabold text-brand-800">{request.id}</p>
                      <p className="mt-0.5 text-[9px] text-muted">{formatDate(request.createdAt)}</p>
                      <p className="text-[8px] text-muted/70">{request.businessType}</p>
                    </Td>
                    <Td>
                      <div className="flex items-center gap-2">
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-700">
                          <Store className="h-3.5 w-3.5" />
                        </span>
                        <div className="min-w-0">
                          <p className="max-w-[150px] truncate text-[10px] font-bold">{request.shopName}</p>
                          <p className="max-w-[150px] truncate text-[9px] text-muted">
                            {request.ownerName} · {request.contactNumber}
                          </p>
                          <p className="max-w-[150px] truncate text-[8px] text-muted/70">
                            {owner?.email ?? "No linked account"}
                          </p>
                        </div>
                      </div>
                    </Td>
                    <Td>
                      <p className="text-[10px] font-semibold">{request.workerCategory}</p>
                      <p className="text-[9px] text-muted">
                        {request.workersNeeded} worker(s) · {request.hiringType}
                      </p>
                    </Td>
                    <Td>
                      <p className="flex items-center gap-1 text-[10px] font-semibold">
                        <CalendarDays className="h-2.5 w-2.5 text-muted" /> {formatDate(request.startDate)}
                        {request.endDate ? ` → ${formatDate(request.endDate)}` : ""}
                      </p>
                      <p className="mt-0.5 flex items-center gap-1 text-[9px] text-muted">
                        <Clock3 className="h-2.5 w-2.5" /> {request.workingHours}
                      </p>
                    </Td>
                    <Td className="text-right">
                      <p className="text-[11px] font-extrabold">{formatINR(request.wages)}</p>
                      <p className="text-[8px] text-muted">per worker</p>
                    </Td>
                    <Td>
                      {worker ? (
                        <div>
                          <p className="max-w-[120px] truncate text-[10px] font-semibold">{worker.fullName}</p>
                          <p className="text-[9px] text-muted">
                            {worker.locality} · {worker.availability}
                          </p>
                        </div>
                      ) : (
                        <span className="text-[9px] text-muted">Unassigned</span>
                      )}
                    </Td>
                    <Td>
                      <StatusBadge status={request.status} className="px-2 py-0.5 text-[9px]" />
                    </Td>
                    <Td>
                      <div className="flex items-center justify-end gap-1">
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          onClick={() => setManagedId(request.id)}
                          aria-label={`Manage hiring request ${request.id}`}
                          title="Review and update request"
                        >
                          <Eye className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          onClick={() => setEditingId(request.id)}
                          aria-label={`Edit hiring request ${request.id}`}
                          title="Edit request details"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </Button>
                        <ConfirmAction
                          title={`Delete hiring request ${request.id}?`}
                          description="This permanently removes the request from the demo LocalStorage data. The linked shop owner account and worker profiles remain. This action cannot be undone."
                          actionLabel="Delete request"
                          onConfirm={() => handleDelete(request)}
                        >
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            aria-label={`Delete hiring request ${request.id}`}
                            className="text-red-600 hover:bg-red-50 hover:text-red-700"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </ConfirmAction>
                      </div>
                    </Td>
                  </tr>
                );
              })
            )}
          </tbody>
        </AdminTable>
      </AdminTableCard>

      <p className="mt-3 flex items-start gap-1.5 text-[9px] leading-4 text-muted">
        <span className="mt-0.5 inline-flex h-3 w-3 shrink-0 items-center justify-center rounded-full bg-brand-50 text-[8px] font-extrabold text-brand-700">
          i
        </span>
        Wages are paid directly in cash between the shop owner and the worker. Status updates create a demo notification for
        the shop owner. Mark Active only after a worker has been assigned.
      </p>

      {managed && <HiringManageDialog key={managed.id} request={managed} onClose={() => setManagedId(null)} />}

      <HiringRequestDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        editing={null}
        shopOwners={shopOwners}
        onSave={(form) => {
          const owner = shopOwners.find((user) => user.id === form.userId);
          if (!owner) {
            toast.error("Select a valid shop owner account.");
            return;
          }
          const request = addHiringRequest({
            userId: owner.id,
            shopName: form.shopName.trim(),
            businessType: form.businessType.trim(),
            shopAddress: form.shopAddress.trim(),
            ownerName: form.ownerName.trim(),
            contactNumber: form.contactNumber.trim(),
            workerCategory: form.workerCategory,
            workersNeeded: Number(form.workersNeeded),
            hiringType: form.hiringType,
            startDate: form.startDate,
            endDate: form.endDate || undefined,
            workingHours: form.workingHours,
            workingDays: form.workingDays,
            wages: Number(form.wages),
            responsibilities: form.responsibilities.trim(),
            instructions: form.instructions.trim(),
          });
          toast.success(`Hiring request ${request.id} created on behalf of ${owner.fullName}.`);
          setCreateOpen(false);
          setManagedId(request.id);
        }}
      />

      {editing && (
        <HiringRequestDialog
          key={editing.id}
          open
          onOpenChange={(open) => !open && setEditingId(null)}
          editing={editing}
          shopOwners={shopOwners}
          onSave={(form) => {
            updateHiringRequest(editing.id, {
              userId: form.userId,
              shopName: form.shopName.trim(),
              businessType: form.businessType.trim(),
              shopAddress: form.shopAddress.trim(),
              ownerName: form.ownerName.trim(),
              contactNumber: form.contactNumber.trim(),
              workerCategory: form.workerCategory,
              workersNeeded: Number(form.workersNeeded),
              hiringType: form.hiringType,
              startDate: form.startDate,
              endDate: form.endDate || undefined,
              workingHours: form.workingHours,
              workingDays: form.workingDays,
              wages: Number(form.wages),
              responsibilities: form.responsibilities.trim(),
              instructions: form.instructions.trim(),
            });
            toast.success(`Hiring request ${editing.id} updated.`);
            setEditingId(null);
          }}
        />
      )}
    </>
  );
}

function HiringManageDialog({ request, onClose }: { request: HiringRequest; onClose: () => void }) {
  const users = useDataStore((state) => state.users);
  const workers = useDataStore((state) => state.workers);
  const updateHiringStatus = useDataStore((state) => state.updateHiringStatus);
  const updateHiringRequest = useDataStore((state) => state.updateHiringRequest);
  const cancelHiringRequest = useDataStore((state) => state.cancelHiringRequest);
  const deleteHiringRequest = useDataStore((state) => state.deleteHiringRequest);

  const owner = users.find((user) => user.id === request.userId) ?? null;
  const assignedWorker = request.workerId ? workers.find((worker) => worker.id === request.workerId) : undefined;
  const matchingWorkers = workers.filter((worker) => worker.category === request.workerCategory);
  const workerOptions = matchingWorkers.length > 0 ? matchingWorkers : workers;

  const [newStatus, setNewStatus] = useState<HiringStatus>(request.status);
  const [statusNote, setStatusNote] = useState("");
  const [cancelReason, setCancelReason] = useState("Cancelled by administrator after discussing with the shop owner.");
  const [error, setError] = useState("");

  const locked = request.status === "Completed" || request.status === "Cancelled";

  const assignWorker = (value: string) => {
    if (value === "none") {
      updateHiringRequest(request.id, { workerId: undefined });
      toast.success("Worker unassigned from the request.");
      return;
    }
    updateHiringRequest(request.id, { workerId: value });
    if (["Requested", "Under Review", "Accepted"].includes(request.status)) {
      updateHiringStatus(request.id, "Worker Assigned", value, "Worker assigned by administrator.");
    }
    const worker = workers.find((entry) => entry.id === value);
    toast.success(`${worker?.fullName ?? "Worker"} assigned to ${request.id}.`);
  };

  const applyStatus = () => {
    setError("");
    if (newStatus === request.status) {
      toast.info("Select a different status to apply an update.");
      return;
    }
    if (newStatus === "Cancelled") {
      const result = cancelHiringRequest(request.id, cancelReason.trim() || "Cancelled by administrator.");
      if (result.success) toast.success(result.message);
      else toast.error(result.message);
      return;
    }
    if (["Worker Assigned", "Active", "Completed"].includes(newStatus) && !request.workerId) {
      setError("Assign a worker before moving this request to Worker Assigned, Active or Completed.");
      return;
    }
    const result = updateHiringStatus(request.id, newStatus, undefined, statusNote.trim() || undefined);
    if (result.success) {
      toast.success(result.message);
      setStatusNote("");
    } else {
      toast.error(result.message);
      setNewStatus(request.status);
    }
  };

  const handleDelete = () => {
    const result = deleteHiringRequest(request.id);
    if (result.success) {
      toast.success(result.message);
      onClose();
    } else {
      toast.error(result.message);
    }
  };

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-4xl">
        <DialogHeader>
          <DialogTitle className="flex flex-wrap items-center gap-2">
            Hiring request {request.id}
            <StatusBadge status={request.status} className="text-[9px]" />
          </DialogTitle>
          <DialogDescription>
            Submitted {formatDate(request.createdAt, "dd MMM yyyy, h:mm a")} · Wages paid in cash directly to the worker ·{" "}
            <strong className="text-ink">{formatINR(request.wages)}</strong> per worker
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-4 md:grid-cols-2">
          <section className="rounded-xl border border-line p-4">
            <h3 className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wide text-muted">
              <Store className="h-3.5 w-3.5" /> Shop & owner
            </h3>
            <p className="mt-2 text-sm font-extrabold">{request.shopName}</p>
            <p className="text-[10px] text-muted">{request.businessType}</p>
            <Separator className="my-2.5" />
            <div className="space-y-1 text-[10px] leading-5">
              <p className="flex items-center gap-1.5">
                <UserRound className="h-3 w-3 text-muted" /> <span className="font-bold">{request.ownerName}</span>
              </p>
              <p className="flex items-center gap-1.5 text-muted">
                <IndianRupee className="h-3 w-3" /> {request.contactNumber}
              </p>
              <p className="flex items-start gap-1.5 text-muted">
                <MapPin className="mt-1 h-3 w-3 shrink-0" /> {request.shopAddress}
              </p>
              {owner && (
                <p className="text-[9px] text-muted">
                  Account: {owner.fullName} · {owner.email}
                </p>
              )}
            </div>
          </section>

          <section className="rounded-xl border border-line p-4">
            <h3 className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wide text-muted">
              <BriefcaseBusiness className="h-3.5 w-3.5" /> Requirement
            </h3>
            <div className="mt-2 grid grid-cols-2 gap-2 text-[10px]">
              <div className="rounded-lg bg-surface p-2">
                <p className="text-[8px] font-bold uppercase text-muted">Worker role</p>
                <p className="mt-0.5 font-bold">{request.workerCategory}</p>
              </div>
              <div className="rounded-lg bg-surface p-2">
                <p className="text-[8px] font-bold uppercase text-muted">Workers needed</p>
                <p className="mt-0.5 font-bold">
                  {request.workersNeeded} · {request.hiringType}
                </p>
              </div>
              <div className="rounded-lg bg-surface p-2">
                <p className="text-[8px] font-bold uppercase text-muted">Start date</p>
                <p className="mt-0.5 font-bold">{formatDate(request.startDate)}</p>
              </div>
              <div className="rounded-lg bg-surface p-2">
                <p className="text-[8px] font-bold uppercase text-muted">End date</p>
                <p className="mt-0.5 font-bold">{request.endDate ? formatDate(request.endDate) : "Ongoing"}</p>
              </div>
              <div className="rounded-lg bg-surface p-2">
                <p className="text-[8px] font-bold uppercase text-muted">Working hours</p>
                <p className="mt-0.5 font-bold">{request.workingHours}</p>
              </div>
              <div className="rounded-lg bg-surface p-2">
                <p className="text-[8px] font-bold uppercase text-muted">Proposed wages</p>
                <p className="mt-0.5 font-bold">{formatINR(request.wages)}</p>
              </div>
            </div>
            <p className="mt-2 text-[9px] leading-4 text-muted">
              Working days: <strong className="text-ink">{request.workingDays.join(", ") || "Not specified"}</strong>
            </p>
          </section>

          <section className="rounded-xl border border-line p-4">
            <h3 className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wide text-muted">
              <UsersRound className="h-3.5 w-3.5" /> Worker assignment
            </h3>
            <Select
              value={request.workerId ?? "none"}
              onValueChange={assignWorker}
              disabled={request.status === "Cancelled" || request.status === "Completed"}
            >
              <SelectTrigger className="mt-2 h-9 text-[10px]">
                <SelectValue placeholder="Assign a worker" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">No worker assigned</SelectItem>
                {workerOptions.map((worker) => (
                  <SelectItem key={worker.id} value={worker.id}>
                    {worker.fullName} · {worker.locality} · {worker.availability}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <p className="mt-1.5 text-[9px] leading-4 text-muted">
              {assignedWorker
                ? `Assigned to ${assignedWorker.fullName} (${assignedWorker.experienceYears} yrs experience, ${assignedWorker.availability.toLowerCase()}).`
                : matchingWorkers.length > 0
                  ? `${matchingWorkers.length} workers match this role. Assignment automatically moves new requests to Worker Assigned.`
                  : "No worker matches this role yet. All worker profiles are shown as a fallback."}
            </p>
            {assignedWorker && (
              <div className="mt-3 rounded-lg bg-surface p-2.5 text-[9px] leading-4">
                <p className="font-bold text-ink">{assignedWorker.fullName}</p>
                <p className="text-muted">
                  {assignedWorker.phone} · {assignedWorker.languages.join(", ")}
                </p>
                <p className="mt-1 text-muted">{assignedWorker.bio}</p>
              </div>
            )}
          </section>

          <section className="rounded-xl border border-line p-4">
            <h3 className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wide text-muted">
              <CheckCircle2 className="h-3.5 w-3.5" /> Request status
            </h3>
            <div className="mt-2 flex flex-wrap gap-2">
              <Select
                value={newStatus}
                onValueChange={(value) => {
                  setNewStatus(value as HiringStatus);
                  setError("");
                }}
                disabled={locked}
              >
                <SelectTrigger className="h-9 flex-1 text-[10px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {HIRING_STATUSES.filter((status) => status !== "Cancelled").map((status) => (
                    <SelectItem key={status} value={status}>
                      {status}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button type="button" size="sm" onClick={applyStatus} disabled={locked}>
                Apply status
              </Button>
            </div>
            <Input
              value={statusNote}
              onChange={(event) => setStatusNote(event.target.value)}
              placeholder="Optional note for the shop owner notification"
              className="mt-2 h-9 text-[10px]"
              maxLength={160}
              disabled={locked}
            />
            {error && <p className="mt-1.5 text-[10px] font-semibold text-red-600">{error}</p>}
            {newStatus === "Cancelled" && !locked && (
              <Input
                value={cancelReason}
                onChange={(event) => setCancelReason(event.target.value)}
                placeholder="Cancellation reason"
                className="mt-2 h-9 text-[10px]"
                maxLength={160}
              />
            )}
            <p className="mt-2 text-[9px] leading-4 text-muted">
              Moving a request through Requested → Under Review → Accepted → Worker Assigned → Active → Completed sends a demo
              notification to the shop owner.
            </p>
          </section>

          <section className="rounded-xl border border-line p-4 md:col-span-2">
            <h3 className="text-[11px] font-extrabold uppercase tracking-wide text-muted">Responsibilities & instructions</h3>
            <p className="mt-2 whitespace-pre-line text-[10px] leading-5">{request.responsibilities || "No responsibilities recorded."}</p>
            {request.instructions && (
              <div className="mt-2.5 rounded-lg border border-line p-2.5 text-[10px] leading-5">
                <p className="text-[9px] font-bold uppercase tracking-wide text-muted">Additional instructions</p>
                <p className="mt-0.5">{request.instructions}</p>
              </div>
            )}
            {request.cancelReason && (
              <div className="mt-2.5 rounded-lg border border-red-200 bg-red-50 p-2.5 text-[10px] text-red-800">
                <strong>Cancellation reason:</strong> {request.cancelReason}
              </div>
            )}
            <p className="mt-3 text-[9px] text-muted">
              Last updated {formatDate(request.updatedAt, "dd MMM yyyy, h:mm a")} ·{" "}
              {request.workerId ? `Worker ID ${request.workerId}` : "No worker ID linked"}
            </p>
          </section>
        </div>

        <DialogFooter className="items-center justify-between gap-2 sm:justify-between">
          <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
            {!locked && (
              <ConfirmAction
                title={`Cancel hiring request ${request.id}?`}
                description={`The request will be marked Cancelled with the reason “${cancelReason || "Cancelled by administrator."}”. The shop owner receives a demo notification. Active agreements cannot be cancelled here.`}
                actionLabel="Cancel request"
                onConfirm={() => {
                  const result = cancelHiringRequest(request.id, cancelReason.trim() || "Cancelled by administrator.");
                  if (result.success) toast.success(result.message);
                  else toast.error(result.message);
                }}
              >
                <Button type="button" variant="outline" size="sm" className="text-red-600 hover:bg-red-50">
                  Cancel request
                </Button>
              </ConfirmAction>
            )}
            <ConfirmAction
              title={`Delete hiring request ${request.id}?`}
              description="This permanently removes the request from LocalStorage. Linked shop owner and worker records remain. This action cannot be undone."
              actionLabel="Delete request"
              onConfirm={handleDelete}
            >
              <Button type="button" variant="ghost" size="sm" className="text-red-600 hover:bg-red-50">
                <Trash2 className="h-3.5 w-3.5" /> Delete
              </Button>
            </ConfirmAction>
            <Button type="button" variant="outline" size="sm" onClick={onClose}>
              Close
            </Button>
          </div>
          <p className="text-[9px] text-muted">All changes are saved to LocalStorage instantly.</p>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function HiringRequestDialog({
  open,
  onOpenChange,
  editing,
  shopOwners,
  onSave,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editing: HiringRequest | null;
  shopOwners: User[];
  onSave: (form: HiringFormState) => void;
}) {
  const initialOwner = editing
    ? shopOwners.find((owner) => owner.id === editing.userId)
    : shopOwners[0];
  const [form, setForm] = useState<HiringFormState>(() => {
    if (editing) {
      return {
        userId: editing.userId,
        shopName: editing.shopName,
        businessType: editing.businessType,
        shopAddress: editing.shopAddress,
        ownerName: editing.ownerName,
        contactNumber: editing.contactNumber,
        workerCategory: editing.workerCategory,
        workersNeeded: String(editing.workersNeeded),
        hiringType: editing.hiringType,
        startDate: editing.startDate,
        endDate: editing.endDate ?? "",
        workingHours: editing.workingHours,
        workingDays: editing.workingDays,
        wages: String(editing.wages),
        responsibilities: editing.responsibilities,
        instructions: editing.instructions,
      };
    }
    return emptyForm(initialOwner);
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const update = <K extends keyof HiringFormState>(key: K, value: HiringFormState[K]) =>
    setForm((current) => ({ ...current, [key]: value }));

  const selectOwner = (userId: string) => {
    const owner = shopOwners.find((entry) => entry.id === userId);
    const base = emptyForm(owner);
    setForm((current) => ({
      ...current,
      userId,
      shopName: base.shopName || current.shopName,
      businessType: base.businessType || current.businessType,
      shopAddress: base.shopAddress || current.shopAddress,
      ownerName: base.ownerName || current.ownerName,
      contactNumber: base.contactNumber || current.contactNumber,
    }));
  };

  const toggleDay = (day: string) => {
    setForm((current) => ({
      ...current,
      workingDays: current.workingDays.includes(day)
        ? current.workingDays.filter((entry) => entry !== day)
        : [...current.workingDays, day],
    }));
  };

  const submit = () => {
    const next: Record<string, string> = {};
    if (!form.userId) next.userId = "Select the shop owner account.";
    if (form.shopName.trim().length < 2) next.shopName = "Enter the shop name.";
    if (form.businessType.trim().length < 2) next.businessType = "Enter the business type.";
    if (form.shopAddress.trim().length < 8) next.shopAddress = "Enter the complete shop address.";
    if (form.ownerName.trim().length < 3) next.ownerName = "Enter the owner or manager name.";
    if (!/^(\+91[\s-]?)?[6-9]\d{9}$/.test(form.contactNumber.trim())) {
      next.contactNumber = "Enter a valid 10-digit Indian mobile number.";
    }
    if (!WORKER_CATEGORIES.includes(form.workerCategory as (typeof WORKER_CATEGORIES)[number])) {
      next.workerCategory = "Select a worker role.";
    }
    const workersNeeded = Number(form.workersNeeded);
    if (!Number.isInteger(workersNeeded) || workersNeeded < 1 || workersNeeded > 25) {
      next.workersNeeded = "Enter between 1 and 25 workers.";
    }
    if (!HIRING_TYPES.includes(form.hiringType as (typeof HIRING_TYPES)[number])) {
      next.hiringType = "Select a hiring type.";
    }
    if (!form.startDate) next.startDate = "Select a start date.";
    else if (!editing && form.startDate < todayIso()) next.startDate = "Start date cannot be in the past.";
    if (form.endDate && form.endDate < form.startDate) next.endDate = "End date cannot be before the start date.";
    if (!WORKING_HOURS_OPTIONS.includes(form.workingHours as (typeof WORKING_HOURS_OPTIONS)[number])) {
      next.workingHours = "Select working hours.";
    }
    if (form.workingDays.length === 0) next.workingDays = "Select at least one working day.";
    const wages = Number(form.wages);
    if (!Number.isFinite(wages) || wages < 100) next.wages = "Proposed wages must be at least ₹100.";
    if (form.responsibilities.trim().length < 15) next.responsibilities = "Describe responsibilities in at least 15 characters.";
    if (form.instructions.length > 300) next.instructions = "Instructions cannot exceed 300 characters.";
    setErrors(next);
    if (Object.keys(next).length > 0) return;
    onSave(form);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] max-w-3xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{editing ? `Edit hiring request ${editing.id}` : "Create a hiring request"}</DialogTitle>
          <DialogDescription>
            {editing
              ? "Update the staffing requirements agreed with the shop owner. Status and worker assignment are managed separately."
              : "Create a staffing request on behalf of an existing shop owner account. The request starts as Requested and wages are paid in cash."}
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-4 sm:grid-cols-2">
          <FormField label="Shop owner account" htmlFor="hire-owner" error={errors.userId} className="sm:col-span-2">
            <Select value={form.userId} onValueChange={selectOwner}>
              <SelectTrigger id="hire-owner">
                <SelectValue placeholder="Select a shop owner" />
              </SelectTrigger>
              <SelectContent>
                {shopOwners.map((owner) => (
                  <SelectItem key={owner.id} value={owner.id}>
                    {owner.fullName} · {owner.businessProfile?.shopName ?? owner.email}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </FormField>

          <FormField label="Shop name" htmlFor="hire-shop-name" error={errors.shopName}>
            <Input
              id="hire-shop-name"
              value={form.shopName}
              onChange={(event) => update("shopName", event.target.value)}
              placeholder="e.g. Gupta General Store"
            />
          </FormField>
          <FormField label="Business type" htmlFor="hire-business-type" error={errors.businessType}>
            <Input
              id="hire-business-type"
              value={form.businessType}
              onChange={(event) => update("businessType", event.target.value)}
              placeholder="e.g. Grocery retail"
            />
          </FormField>
          <FormField label="Shop address" htmlFor="hire-shop-address" error={errors.shopAddress} className="sm:col-span-2">
            <Input
              id="hire-shop-address"
              value={form.shopAddress}
              onChange={(event) => update("shopAddress", event.target.value)}
              placeholder="Shop number, street, locality, Rampur"
            />
          </FormField>
          <FormField label="Owner / manager name" htmlFor="hire-owner-name" error={errors.ownerName}>
            <Input
              id="hire-owner-name"
              value={form.ownerName}
              onChange={(event) => update("ownerName", event.target.value)}
            />
          </FormField>
          <FormField label="Contact number" htmlFor="hire-contact" error={errors.contactNumber}>
            <Input
              id="hire-contact"
              value={form.contactNumber}
              onChange={(event) => update("contactNumber", event.target.value)}
              placeholder="10-digit mobile number"
            />
          </FormField>

          <FormField label="Worker role" htmlFor="hire-category" error={errors.workerCategory}>
            <Select value={form.workerCategory} onValueChange={(value) => update("workerCategory", value)}>
              <SelectTrigger id="hire-category">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {WORKER_CATEGORIES.map((category) => (
                  <SelectItem key={category} value={category}>
                    {category}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </FormField>
          <FormField label="Workers needed" htmlFor="hire-workers" error={errors.workersNeeded} hint="Between 1 and 25 workers.">
            <Input
              id="hire-workers"
              type="number"
              min={1}
              max={25}
              value={form.workersNeeded}
              onChange={(event) => update("workersNeeded", event.target.value)}
            />
          </FormField>
          <FormField label="Hiring type" htmlFor="hire-type" error={errors.hiringType}>
            <Select value={form.hiringType} onValueChange={(value) => update("hiringType", value)}>
              <SelectTrigger id="hire-type">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {HIRING_TYPES.map((type) => (
                  <SelectItem key={type} value={type}>
                    {type}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </FormField>
          <FormField label="Proposed wages (₹)" htmlFor="hire-wages" error={errors.wages} hint="Cash paid directly to each worker.">
            <Input
              id="hire-wages"
              type="number"
              min={100}
              value={form.wages}
              onChange={(event) => update("wages", event.target.value)}
            />
          </FormField>
          <FormField label="Start date" htmlFor="hire-start" error={errors.startDate}>
            <Input
              id="hire-start"
              type="date"
              value={form.startDate}
              min={editing ? undefined : todayIso()}
              onChange={(event) => update("startDate", event.target.value)}
            />
          </FormField>
          <FormField label="End date" htmlFor="hire-end" error={errors.endDate} hint="Leave blank for ongoing arrangements.">
            <Input
              id="hire-end"
              type="date"
              value={form.endDate}
              min={form.startDate || todayIso()}
              onChange={(event) => update("endDate", event.target.value)}
            />
          </FormField>
          <FormField label="Working hours" htmlFor="hire-hours" error={errors.workingHours}>
            <Select value={form.workingHours} onValueChange={(value) => update("workingHours", value)}>
              <SelectTrigger id="hire-hours">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {WORKING_HOURS_OPTIONS.map((hours) => (
                  <SelectItem key={hours} value={hours}>
                    {hours}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </FormField>

          <div className="sm:col-span-2">
            <FormField label="Working days" error={errors.workingDays}>
              <div className="flex flex-wrap gap-2">
                {WORKING_DAYS.map((day) => (
                  <label
                    key={day}
                    className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-line px-2.5 py-1.5 text-[10px] font-semibold transition-colors hover:bg-surface"
                  >
                    <Checkbox checked={form.workingDays.includes(day)} onCheckedChange={() => toggleDay(day)} />
                    {day}
                  </label>
                ))}
              </div>
            </FormField>
          </div>

          <FormField
            label="Responsibilities"
            htmlFor="hire-responsibilities"
            error={errors.responsibilities}
            className="sm:col-span-2"
            hint="Describe the day-to-day work expected from the worker."
          >
            <Textarea
              id="hire-responsibilities"
              rows={4}
              maxLength={500}
              value={form.responsibilities}
              onChange={(event) => update("responsibilities", event.target.value)}
            />
          </FormField>
          <FormField
            label="Additional instructions"
            htmlFor="hire-instructions"
            error={errors.instructions}
            className="sm:col-span-2"
            hint="Optional, max 300 characters."
          >
            <Textarea
              id="hire-instructions"
              rows={2}
              maxLength={300}
              value={form.instructions}
              onChange={(event) => update("instructions", event.target.value)}
              placeholder="Dress code, reporting person, documents required, etc."
            />
          </FormField>
        </div>

        <div className="flex items-center justify-between rounded-xl bg-surface px-4 py-3 text-xs">
          <div>
            <p className="font-extrabold">{form.workerCategory}</p>
            <p className="text-[10px] text-muted">
              {form.workersNeeded || 0} worker(s) · {form.hiringType} · {form.workingHours}
            </p>
          </div>
          <div className="text-right">
            <p className="text-base font-extrabold">{formatINR(Number(form.wages) || 0)}</p>
            <p className="text-[9px] text-muted">per worker, paid in cash</p>
          </div>
        </div>

        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button type="button" onClick={submit}>
            {editing ? <Pencil className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
            {editing ? "Save changes" : "Create request"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
