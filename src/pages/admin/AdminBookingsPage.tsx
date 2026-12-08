import { useMemo, useState } from "react";
import {
  Banknote,
  CalendarCheck2,
  CalendarClock,
  CheckCircle2,
  Clock3,
  Eye,
  IndianRupee,
  MapPin,
  Pencil,
  Plus,
  Printer,
  Trash2,
  UserRound,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { addDays, format } from "date-fns";
import type { Booking, BookingStatus, PaymentStatus } from "@/types";
import { useDataStore } from "@/stores/dataStore";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { StatusBadge } from "@/components/common/StatusBadge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { BOOKING_STATUSES, PAYMENT_STATUSES, TIME_SLOTS } from "@/constants";
import { composeAddress, isoDate, maxBookingDateIso, todayIso } from "@/lib/booking";
import { printBookingReceipt } from "@/lib/receipt";
import { formatDate, formatINR, getInitials } from "@/lib/utils";

interface NewBookingFormState {
  userId: string;
  serviceId: string;
  addressId: string;
  date: string;
  timeSlot: string;
  instructions: string;
}

export default function AdminBookingsPage() {
  const bookings = useDataStore((state) => state.bookings);
  const users = useDataStore((state) => state.users);
  const services = useDataStore((state) => state.services);
  const professionals = useDataStore((state) => state.professionals);
  const addresses = useDataStore((state) => state.addresses);
  const addBooking = useDataStore((state) => state.addBooking);
  const deleteBooking = useDataStore((state) => state.deleteBooking);

  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [paymentFilter, setPaymentFilter] = useState("all");
  const [managedId, setManagedId] = useState<string | null>(null);
  const [createOpen, setCreateOpen] = useState(false);

  const customerUsers = useMemo(() => users.filter((user) => user.role !== "admin"), [users]);
  const userById = useMemo(() => new Map(users.map((user) => [user.id, user])), [users]);
  const serviceById = useMemo(() => new Map(services.map((service) => [service.id, service])), [services]);
  const addressById = useMemo(() => new Map(addresses.map((address) => [address.id, address])), [addresses]);
  const professionalById = useMemo(
    () => new Map(professionals.map((professional) => [professional.id, professional])),
    [professionals],
  );

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return [...bookings]
      .filter((booking) => (statusFilter === "all" ? true : booking.status === statusFilter))
      .filter((booking) => (paymentFilter === "all" ? true : booking.paymentStatus === paymentFilter))
      .filter((booking) => {
        if (!needle) return true;
        const customer = userById.get(booking.userId);
        return (
          booking.id.toLowerCase().includes(needle) ||
          booking.services.some((item) => item.name.toLowerCase().includes(needle)) ||
          customer?.fullName.toLowerCase().includes(needle) ||
          customer?.phone.includes(needle) ||
          customer?.email.toLowerCase().includes(needle)
        );
      })
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [bookings, statusFilter, paymentFilter, query, userById]);

  const { paged, page, setPage, pageCount, from, to } = usePagedRows(filtered);

  const managed = managedId ? bookings.find((booking) => booking.id === managedId) ?? null : null;

  const stats = useMemo(
    () => ({
      total: bookings.length,
      pending: bookings.filter((booking) => booking.status === "Pending").length,
      completed: bookings.filter((booking) => booking.status === "Completed").length,
      cancelled: bookings.filter((booking) => booking.status === "Cancelled").length,
      unpaid: bookings.filter((booking) => booking.paymentStatus === "Unpaid").length,
      cash: bookings.filter((booking) => booking.paymentStatus === "Paid").reduce((sum, booking) => sum + booking.total, 0),
    }),
    [bookings],
  );

  const exportRows = filtered.map((booking) => ({
    id: booking.id,
    customer: userById.get(booking.userId)?.fullName ?? "Deleted user",
    customerEmail: userById.get(booking.userId)?.email ?? "",
    customerPhone: userById.get(booking.userId)?.phone ?? "",
    services: booking.services.map((item) => `${item.name} x${item.quantity}`).join(" | "),
    date: booking.date,
    timeSlot: booking.timeSlot,
    professional: booking.professionalId ? professionalById.get(booking.professionalId)?.name ?? "" : "Unassigned",
    status: booking.status,
    paymentStatus: booking.paymentStatus,
    paymentMethod: booking.paymentMethod,
    total: booking.total,
    createdAt: formatDate(booking.createdAt),
  }));

  const handleDelete = (booking: Booking) => {
    const result = deleteBooking(booking.id);
    if (result.success) {
      toast.success(result.message);
      if (managedId === booking.id) setManagedId(null);
    } else {
      toast.error(result.message);
    }
  };

  return (
    <>
      <AdminPageHeader
        eyebrow="Operations"
        title="Booking management"
        description="Update simulated booking statuses, assign professionals, record cash payments and manage the complete service request lifecycle."
        meta={
          <>
            <Badge variant="outline" className="border-line bg-white text-[9px]">
              <CalendarCheck2 className="h-3 w-3" /> {stats.total} bookings
            </Badge>
            <Badge variant="outline" className="border-amber-200 bg-amber-50 text-[9px] text-amber-800">
              <CalendarClock className="h-3 w-3" /> {stats.pending} pending
            </Badge>
            <Badge variant="outline" className="border-green-200 bg-green-50 text-[9px] text-green-700">
              <CheckCircle2 className="h-3 w-3" /> {stats.completed} completed
            </Badge>
            <Badge variant="outline" className="border-red-200 bg-red-50 text-[9px] text-red-700">
              <XCircle className="h-3 w-3" /> {stats.cancelled} cancelled
            </Badge>
            <Badge variant="outline" className="border-brand-200 bg-brand-50 text-[9px] text-brand-800">
              <Banknote className="h-3 w-3" /> {formatINR(stats.cash)} cash recorded
            </Badge>
          </>
        }
        actions={
          <>
            <ExportCsvButton filename="worksaathi-bookings" rows={exportRows} />
            <Button size="sm" onClick={() => setCreateOpen(true)}>
              <Plus className="h-3.5 w-3.5" /> Create booking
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
            label="bookings"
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
            placeholder="Search booking ID, customer, phone or service…"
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
                <SelectItem value="all">All booking statuses</SelectItem>
                {BOOKING_STATUSES.map((status) => (
                  <SelectItem key={status} value={status}>
                    {status}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select
              value={paymentFilter}
              onValueChange={(value) => {
                setPaymentFilter(value);
                setPage(1);
              }}
            >
              <SelectTrigger className="h-10 w-36 text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All payments</SelectItem>
                {PAYMENT_STATUSES.map((status) => (
                  <SelectItem key={status} value={status}>
                    {status}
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
                setPaymentFilter("all");
                setPage(1);
              }}
            >
              Clear
            </Button>
          </div>
          <p className="text-[10px] text-muted xl:ml-auto">
            {filtered.length} of {bookings.length} · {stats.unpaid} unpaid
          </p>
        </div>

        <AdminTable minWidth="min-w-[1120px]">
          <thead>
            <tr>
              <Th>Booking</Th>
              <Th>Customer</Th>
              <Th>Services</Th>
              <Th>Schedule</Th>
              <Th>Professional</Th>
              <Th>Status</Th>
              <Th>Payment</Th>
              <Th className="text-right">Total</Th>
              <Th className="text-right">Actions</Th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <TableEmpty
                colSpan={9}
                title="No bookings match these filters"
                description="Try a different booking status, payment status or search term."
                action={
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setQuery("");
                      setStatusFilter("all");
                      setPaymentFilter("all");
                    }}
                  >
                    Clear filters
                  </Button>
                }
              />
            ) : (
              paged.map((booking) => {
                const customer = userById.get(booking.userId);
                const professional = booking.professionalId ? professionalById.get(booking.professionalId) : undefined;
                return (
                  <tr key={booking.id} className="transition-colors hover:bg-[#FCFCFD]">
                    <Td>
                      <p className="font-mono text-[10px] font-extrabold text-brand-800">{booking.id}</p>
                      <p className="mt-0.5 text-[9px] text-muted">{formatDate(booking.createdAt)}</p>
                      <p className="text-[8px] text-muted/70">Cash After Service</p>
                    </Td>
                    <Td>
                      <div className="flex items-center gap-2">
                        <Avatar className="h-7 w-7">
                          <AvatarImage src={customer?.avatar} alt={customer?.fullName ?? "Customer"} />
                          <AvatarFallback className="text-[8px]">{getInitials(customer?.fullName ?? "WS")}</AvatarFallback>
                        </Avatar>
                        <div className="min-w-0">
                          <p className="max-w-[120px] truncate text-[10px] font-bold">{customer?.fullName ?? "Deleted user"}</p>
                          <p className="text-[9px] text-muted">{customer?.phone ?? "—"}</p>
                        </div>
                      </div>
                    </Td>
                    <Td>
                      <p className="max-w-[180px] truncate text-[10px] font-semibold">
                        {booking.services.map((item) => item.name).join(", ")}
                      </p>
                      <p className="text-[9px] text-muted">
                        {booking.services.reduce((sum, item) => sum + item.quantity, 0)} item(s) ·{" "}
                        {addressById.get(booking.addressId)?.locality ?? "Address missing"}
                      </p>
                    </Td>
                    <Td>
                      <p className="flex items-center gap-1 text-[10px] font-semibold">
                        <CalendarClock className="h-2.5 w-2.5 text-muted" /> {formatDate(booking.date)}
                      </p>
                      <p className="mt-0.5 flex items-center gap-1 text-[9px] text-muted">
                        <Clock3 className="h-2.5 w-2.5" /> {booking.timeSlot}
                      </p>
                    </Td>
                    <Td>
                      {professional ? (
                        <p className="max-w-[110px] truncate text-[10px] font-semibold">{professional.name}</p>
                      ) : (
                        <span className="text-[9px] text-muted">Unassigned</span>
                      )}
                    </Td>
                    <Td>
                      <StatusBadge status={booking.status} className="px-2 py-0.5 text-[9px]" />
                    </Td>
                    <Td>
                      <StatusBadge status={booking.paymentStatus} className="px-2 py-0.5 text-[9px]" />
                    </Td>
                    <Td className="text-right text-[11px] font-extrabold">{formatINR(booking.total)}</Td>
                    <Td>
                      <div className="flex items-center justify-end gap-1">
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          onClick={() => setManagedId(booking.id)}
                          aria-label={`Manage booking ${booking.id}`}
                          title="Manage booking"
                        >
                          <Eye className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          onClick={() => setManagedId(booking.id)}
                          aria-label={`Edit booking ${booking.id}`}
                          title="Edit status, payment and assignment"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </Button>
                        <ConfirmAction
                          title={`Delete booking ${booking.id}?`}
                          description="This permanently removes the booking along with any reviews linked to it. The linked customer, address and service records remain. This action cannot be undone."
                          actionLabel="Delete booking"
                          onConfirm={() => handleDelete(booking)}
                        >
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            aria-label={`Delete booking ${booking.id}`}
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
        <ShieldNote /> Payment can only be marked Paid after a booking is Completed. Cancelling a booking sets its
        payment status to Cancelled unless cash was already recorded. Every status update writes a notification and a
        status-history entry to LocalStorage.
      </p>

      {managed && (
        <BookingManageDialog
          key={managed.id}
          booking={managed}
          onClose={() => setManagedId(null)}
        />
      )}

      <CreateBookingDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        customers={customerUsers}
        services={services.filter((service) => service.available)}
        addresses={addresses}
        onCreated={(booking) => {
          toast.success(`Booking ${booking.id} created.`);
          setCreateOpen(false);
          setManagedId(booking.id);
        }}
        addBooking={addBooking}
      />
    </>
  );
}

function ShieldNote() {
  return <span className="mt-0.5 inline-flex h-3 w-3 shrink-0 items-center justify-center rounded-full bg-brand-50 text-[8px] font-extrabold text-brand-700">i</span>;
}

function BookingManageDialog({ booking, onClose }: { booking: Booking; onClose: () => void }) {
  const users = useDataStore((state) => state.users);
  const addresses = useDataStore((state) => state.addresses);
  const services = useDataStore((state) => state.services);
  const professionals = useDataStore((state) => state.professionals);
  const updateBooking = useDataStore((state) => state.updateBooking);
  const updateBookingStatus = useDataStore((state) => state.updateBookingStatus);
  const updatePaymentStatus = useDataStore((state) => state.updatePaymentStatus);
  const rescheduleBooking = useDataStore((state) => state.rescheduleBooking);
  const cancelBooking = useDataStore((state) => state.cancelBooking);

  const customer = users.find((user) => user.id === booking.userId) ?? null;
  const address = addresses.find((entry) => entry.id === booking.addressId);
  const serviceMap = new Map(services.map((service) => [service.id, service]));
  const categoryIds = new Set(
    booking.services
      .map((item) => serviceMap.get(item.serviceId)?.categoryId)
      .filter((value): value is string => Boolean(value)),
  );
  const relevantProfessionals = professionals.filter((professional) => categoryIds.has(professional.categoryId));
  const professionalOptions = relevantProfessionals.length > 0 ? relevantProfessionals : professionals;

  const [newStatus, setNewStatus] = useState<BookingStatus>(booking.status);
  const [statusNote, setStatusNote] = useState("");
  const [newDate, setNewDate] = useState(booking.date);
  const [newSlot, setNewSlot] = useState(booking.timeSlot);
  const [cancelReason, setCancelReason] = useState("Cancelled by administrator after customer confirmation.");

  const locked = booking.status === "Completed" || booking.status === "Cancelled";

  const applyStatus = () => {
    if (newStatus === booking.status) {
      toast.info("Select a different status to apply an update.");
      return;
    }
    if (newStatus === "Cancelled") {
      const result = cancelBooking(booking.id, cancelReason.trim() || "Cancelled by administrator.");
      if (result.success) {
        toast.success(result.message);
        setStatusNote("");
      } else {
        toast.error(result.message);
      }
      return;
    }
    const result = updateBookingStatus(booking.id, newStatus, statusNote.trim() || undefined);
    if (result.success) {
      toast.success(result.message);
      setStatusNote("");
      setNewStatus(newStatus);
    } else {
      toast.error(result.message);
      setNewStatus(booking.status);
    }
  };

  const assignProfessional = (value: string) => {
    if (value === "none") {
      updateBooking(booking.id, { professionalId: undefined });
      toast.success("Professional unassigned.");
      return;
    }
    updateBooking(booking.id, { professionalId: value });
    if (["Pending", "Confirmed"].includes(booking.status)) {
      updateBookingStatus(booking.id, "Professional Assigned", "Professional assigned by administrator.");
    }
    const pro = professionals.find((entry) => entry.id === value);
    toast.success(`${pro?.name ?? "Professional"} assigned to ${booking.id}.`);
  };

  const applySchedule = () => {
    const result = rescheduleBooking(booking.id, newDate, newSlot);
    if (result.success) toast.success(result.message);
    else toast.error(result.message);
  };

  const handlePayment = (value: string) => {
    const result = updatePaymentStatus(booking.id, value as PaymentStatus);
    if (result.success) toast.success(result.message);
    else toast.error(result.message);
  };

  const handlePrint = () => {
    const opened = printBookingReceipt(booking, address, customer);
    if (!opened) toast.error("The receipt window was blocked. Allow pop-ups and try again.");
  };

  const assignedProfessional = booking.professionalId
    ? professionals.find((professional) => professional.id === booking.professionalId)
    : undefined;

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-4xl">
        <DialogHeader>
          <DialogTitle className="flex flex-wrap items-center gap-2">
            Booking {booking.id}
            <StatusBadge status={booking.status} className="text-[9px]" />
            <StatusBadge status={booking.paymentStatus} className="text-[9px]" />
          </DialogTitle>
          <DialogDescription>
            Placed {formatDate(booking.createdAt, "dd MMM yyyy, h:mm a")} · Cash After Service · Total{" "}
            <strong className="text-ink">{formatINR(booking.total)}</strong>
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-4 md:grid-cols-2">
          <section className="rounded-xl border border-line p-4">
            <h3 className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wide text-muted">
              <UserRound className="h-3.5 w-3.5" /> Customer
            </h3>
            <div className="mt-3 flex items-center gap-2.5">
              <Avatar className="h-10 w-10">
                <AvatarImage src={customer?.avatar} alt={customer?.fullName ?? "Customer"} />
                <AvatarFallback className="text-[10px]">{getInitials(customer?.fullName ?? "WS")}</AvatarFallback>
              </Avatar>
              <div className="min-w-0">
                <p className="text-xs font-extrabold">{customer?.fullName ?? "Deleted user"}</p>
                <p className="truncate text-[10px] text-muted">{customer?.email ?? "No email"}</p>
                <p className="text-[10px] text-muted">{customer?.phone ?? "No phone"}</p>
              </div>
            </div>
            <Separator className="my-3" />
            <h4 className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-wide text-muted">
              <MapPin className="h-3 w-3" /> Service address
            </h4>
            {address ? (
              <div className="mt-1.5 text-[10px] leading-5">
                <p className="font-bold">{address.label} · {address.type}</p>
                <p className="text-muted">{composeAddress(address)}</p>
                <p className="mt-1 text-muted">Contact: {address.contactName} · {address.contactPhone}</p>
              </div>
            ) : (
              <p className="mt-1.5 text-[10px] text-red-600">The linked address no longer exists.</p>
            )}
          </section>

          <section className="rounded-xl border border-line p-4">
            <h3 className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wide text-muted">
              <CalendarClock className="h-3.5 w-3.5" /> Schedule
            </h3>
            <div className="mt-2 grid grid-cols-2 gap-2 text-[10px]">
              <div className="rounded-lg bg-surface p-2">
                <p className="text-[8px] font-bold uppercase text-muted">Date</p>
                <p className="mt-0.5 font-bold">{formatDate(booking.date, "EEE, dd MMM yyyy")}</p>
              </div>
              <div className="rounded-lg bg-surface p-2">
                <p className="text-[8px] font-bold uppercase text-muted">Time slot</p>
                <p className="mt-0.5 font-bold">{booking.timeSlot}</p>
              </div>
            </div>
            <div className="mt-3 grid gap-2 sm:grid-cols-[1fr_auto]">
              <Input
                type="date"
                value={newDate}
                min={todayIso()}
                max={maxBookingDateIso()}
                onChange={(event) => setNewDate(event.target.value)}
                disabled={locked}
                className="h-9 text-xs"
                aria-label="Reschedule date"
              />
              <Select value={newSlot} onValueChange={setNewSlot} disabled={locked}>
                <SelectTrigger className="h-9 text-[10px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {TIME_SLOTS.map((slot) => (
                    <SelectItem key={slot} value={slot}>
                      {slot}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button type="button" size="sm" variant="outline" onClick={applySchedule} disabled={locked} className="sm:col-span-2">
                Update schedule
              </Button>
            </div>
            <p className="mt-2 text-[9px] text-muted">
              Completed and cancelled bookings cannot be rescheduled. Past dates are not permitted.
            </p>
          </section>

          <section className="rounded-xl border border-line p-4">
            <h3 className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wide text-muted">
              <CheckCircle2 className="h-3.5 w-3.5" /> Booking status
            </h3>
            <div className="mt-2 flex flex-wrap gap-2">
              <Select value={newStatus} onValueChange={(value) => setNewStatus(value as BookingStatus)} disabled={locked}>
                <SelectTrigger className="h-9 flex-1 text-[10px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {BOOKING_STATUSES.map((status) => (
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
              placeholder="Optional note for the status history / notification"
              className="mt-2 h-9 text-[10px]"
              disabled={locked}
              maxLength={160}
            />
            {newStatus === "Cancelled" && !locked && (
              <Input
                value={cancelReason}
                onChange={(event) => setCancelReason(event.target.value)}
                placeholder="Cancellation reason"
                className="mt-2 h-9 text-[10px]"
                maxLength={160}
              />
            )}
            <p className="mt-2 text-[9px] text-muted">
              Changing status creates a customer notification and appends to the history timeline.
            </p>
          </section>

          <section className="rounded-xl border border-line p-4">
            <h3 className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wide text-muted">
              <UserRound className="h-3.5 w-3.5" /> Professional & payment
            </h3>
            <Select
              value={booking.professionalId ?? "none"}
              onValueChange={assignProfessional}
              disabled={booking.status === "Cancelled"}
            >
              <SelectTrigger className="mt-2 h-9 text-[10px]">
                <SelectValue placeholder="Assign professional" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">No professional assigned</SelectItem>
                {professionalOptions.map((professional) => (
                  <SelectItem key={professional.id} value={professional.id}>
                    {professional.name} · {professional.locality} · {professional.available ? "Available" : "Busy"}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <p className="mt-1 text-[9px] text-muted">
              {assignedProfessional
                ? `Currently assigned to ${assignedProfessional.name} (${assignedProfessional.categoryId.replace("cat_", "")}).`
                : "No professional is currently assigned."}
            </p>
            <Separator className="my-3" />
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="text-[10px] font-bold">Cash payment status</p>
                <p className="text-[9px] text-muted">Paid is only allowed after completion.</p>
              </div>
              <Select value={booking.paymentStatus} onValueChange={handlePayment} disabled={booking.status === "Cancelled"}>
                <SelectTrigger className="h-8 w-28 text-[9px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {PAYMENT_STATUSES.map((status) => (
                    <SelectItem key={status} value={status} disabled={status === "Paid" && booking.status !== "Completed"}>
                      {status}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="mt-3 w-full"
              disabled={booking.paymentStatus !== "Paid"}
              onClick={handlePrint}
            >
              <Printer className="h-3.5 w-3.5" /> Print paid receipt
            </Button>
          </section>

          <section className="rounded-xl border border-line p-4 md:col-span-2">
            <h3 className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wide text-muted">
              <IndianRupee className="h-3.5 w-3.5" /> Services requested
            </h3>
            <div className="mt-2 space-y-1.5">
              {booking.services.map((item, index) => (
                <div key={`${item.serviceId}-${index}`} className="flex items-center justify-between gap-3 rounded-lg bg-surface px-3 py-2 text-[10px]">
                  <div className="min-w-0">
                    <p className="truncate font-bold">{item.name}</p>
                    <p className="text-[9px] text-muted">Qty {item.quantity} · {item.duration}</p>
                  </div>
                  <p className="shrink-0 font-extrabold">{formatINR(item.price * item.quantity)}</p>
                </div>
              ))}
              <div className="flex items-center justify-between border-t border-line pt-2 text-xs font-extrabold">
                <span>Total payable in cash</span>
                <span>{formatINR(booking.total)}</span>
              </div>
            </div>
            {booking.instructions && (
              <div className="mt-3 rounded-lg border border-line p-2.5">
                <p className="text-[9px] font-bold uppercase tracking-wide text-muted">Customer instructions</p>
                <p className="mt-0.5 text-[10px] leading-5">{booking.instructions}</p>
              </div>
            )}
            {booking.cancelReason && (
              <div className="mt-3 rounded-lg border border-red-200 bg-red-50 p-2.5 text-[10px] text-red-800">
                <strong>Cancellation reason:</strong> {booking.cancelReason}
              </div>
            )}
          </section>

          <section className="rounded-xl border border-line p-4 md:col-span-2">
            <h3 className="text-[11px] font-extrabold uppercase tracking-wide text-muted">Status history</h3>
            <ol className="mt-3 space-y-2">
              {[...booking.statusHistory].reverse().map((entry, index) => (
                <li key={`${entry.status}-${entry.at}-${index}`} className="flex gap-2.5">
                  <span className="mt-1 flex h-2 w-2 shrink-0 rounded-full bg-brand-500" />
                  <div className="min-w-0">
                    <p className="text-[10px] font-bold">
                      {entry.status}
                      <span className="ml-2 font-normal text-muted">{formatDate(entry.at, "dd MMM yyyy, h:mm a")}</span>
                    </p>
                    {entry.note && <p className="text-[9px] leading-4 text-muted">{entry.note}</p>}
                  </div>
                </li>
              ))}
            </ol>
          </section>
        </div>

        <DialogFooter className="items-center justify-between gap-2 sm:justify-between">
          <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
            {!locked && (
              <ConfirmAction
                title={`Cancel booking ${booking.id}?`}
                description={`This cancels the booking with the reason “${cancelReason || "Cancelled by administrator."}”. The customer receives a demo notification.`}
                actionLabel="Cancel booking"
                onConfirm={() => {
                  const result = cancelBooking(booking.id, cancelReason.trim() || "Cancelled by administrator.");
                  if (result.success) toast.success(result.message);
                  else toast.error(result.message);
                }}
              >
                <Button type="button" variant="outline" size="sm" className="text-red-600 hover:bg-red-50">
                  Cancel booking
                </Button>
              </ConfirmAction>
            )}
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

function CreateBookingDialog({
  open,
  onOpenChange,
  customers,
  services,
  addresses,
  onCreated,
  addBooking,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  customers: ReturnType<typeof useDataStore.getState>["users"];
  services: ReturnType<typeof useDataStore.getState>["services"];
  addresses: ReturnType<typeof useDataStore.getState>["addresses"];
  onCreated: (booking: Booking) => void;
  addBooking: ReturnType<typeof useDataStore.getState>["addBooking"];
}) {
  const firstCustomer = customers[0];
  const firstAddress = addresses.find((address) => address.userId === firstCustomer?.id);
  const [form, setForm] = useState<NewBookingFormState>({
    userId: firstCustomer?.id ?? "",
    serviceId: services[0]?.id ?? "",
    addressId: firstAddress?.id ?? "",
    date: isoDate(addDays(new Date(), 1)),
    timeSlot: TIME_SLOTS[0],
    instructions: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const selectedService = services.find((service) => service.id === form.serviceId);
  const customerAddresses = addresses.filter((address) => address.userId === form.userId);

  const selectCustomer = (userId: string) => {
    const defaultAddress =
      addresses.find((address) => address.userId === userId && address.isDefault) ??
      addresses.find((address) => address.userId === userId);
    setForm((current) => ({ ...current, userId, addressId: defaultAddress?.id ?? "" }));
  };

  const submit = () => {
    const next: Record<string, string> = {};
    if (!form.userId) next.userId = "Select a customer.";
    if (!form.serviceId) next.serviceId = "Select a service.";
    if (!form.addressId) next.addressId = "Select a saved address for this customer.";
    if (!form.date) next.date = "Select a booking date.";
    if (form.date < todayIso()) next.date = "Past dates cannot be booked.";
    if (form.date > maxBookingDateIso()) next.date = "Date must be within the next 45 days.";
    if (!form.timeSlot) next.timeSlot = "Select a time slot.";
    setErrors(next);
    if (Object.keys(next).length > 0 || !selectedService) return;

    const booking = addBooking({
      userId: form.userId,
      services: [
        {
          serviceId: selectedService.id,
          name: selectedService.name,
          price: selectedService.price,
          quantity: 1,
          duration: selectedService.duration,
        },
      ],
      addressId: form.addressId,
      date: form.date,
      timeSlot: form.timeSlot,
      instructions: form.instructions.trim(),
      total: selectedService.price,
    });
    onCreated(booking);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Create a booking</DialogTitle>
          <DialogDescription>
            Create a demo booking on behalf of an existing customer. The booking starts as Pending / Unpaid and uses Cash
            After Service only.
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-4 sm:grid-cols-2">
          <FormField label="Customer" htmlFor="admin-booking-customer" error={errors.userId}>
            <Select value={form.userId} onValueChange={selectCustomer}>
              <SelectTrigger id="admin-booking-customer">
                <SelectValue placeholder="Select customer" />
              </SelectTrigger>
              <SelectContent>
                {customers.map((customer) => (
                  <SelectItem key={customer.id} value={customer.id}>
                    {customer.fullName} · {customer.phone}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </FormField>
          <FormField label="Service" htmlFor="admin-booking-service" error={errors.serviceId}>
            <Select value={form.serviceId} onValueChange={(value) => setForm((current) => ({ ...current, serviceId: value }))}>
              <SelectTrigger id="admin-booking-service">
                <SelectValue placeholder="Select service" />
              </SelectTrigger>
              <SelectContent>
                {services.slice(0, 60).map((service) => (
                  <SelectItem key={service.id} value={service.id}>
                    {service.name} · {formatINR(service.price)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </FormField>
          <FormField label="Service address" htmlFor="admin-booking-address" error={errors.addressId} className="sm:col-span-2">
            <Select value={form.addressId} onValueChange={(value) => setForm((current) => ({ ...current, addressId: value }))}>
              <SelectTrigger id="admin-booking-address">
                <SelectValue placeholder={customerAddresses.length ? "Select address" : "No saved addresses"} />
              </SelectTrigger>
              <SelectContent>
                {customerAddresses.map((address) => (
                  <SelectItem key={address.id} value={address.id}>
                    {address.label} · {composeAddress(address)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {customerAddresses.length === 0 && (
              <p className="text-[10px] font-semibold text-amber-700">
                This customer has no saved address. Choose another customer; admin-created bookings require an existing
                address.
              </p>
            )}
          </FormField>
          <FormField label="Preferred date" htmlFor="admin-booking-date" error={errors.date}>
            <Input
              id="admin-booking-date"
              type="date"
              value={form.date}
              min={todayIso()}
              max={maxBookingDateIso()}
              onChange={(event) => setForm((current) => ({ ...current, date: event.target.value }))}
            />
          </FormField>
          <FormField label="Time slot" htmlFor="admin-booking-slot" error={errors.timeSlot}>
            <Select value={form.timeSlot} onValueChange={(value) => setForm((current) => ({ ...current, timeSlot: value }))}>
              <SelectTrigger id="admin-booking-slot">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {TIME_SLOTS.map((slot) => (
                  <SelectItem key={slot} value={slot}>
                    {slot}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </FormField>
          <FormField label="Instructions" htmlFor="admin-booking-instructions" className="sm:col-span-2" hint="Optional, max 300 characters.">
            <Textarea
              id="admin-booking-instructions"
              rows={2}
              maxLength={300}
              value={form.instructions}
              onChange={(event) => setForm((current) => ({ ...current, instructions: event.target.value }))}
              placeholder="Access notes or special requests for the professional."
            />
          </FormField>
        </div>

        {selectedService && (
          <div className="flex items-center justify-between rounded-xl bg-surface px-4 py-3 text-xs">
            <div>
              <p className="font-extrabold">{selectedService.name}</p>
              <p className="text-[10px] text-muted">{selectedService.duration} · Cash after service</p>
            </div>
            <p className="text-base font-extrabold">{formatINR(selectedService.price)}</p>
          </div>
        )}

        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button type="button" onClick={submit}>
            <Plus className="h-4 w-4" /> Create booking
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
