import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Banknote,
  CalendarDays,
  CalendarRange,
  CheckCircle2,
  Clock,
  MapPin,
  MessageSquareQuote,
  MoreHorizontal,
  RotateCcw,
  Search,
  ShoppingBag,
  Star,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import type { Booking } from "@/types";
import { useCurrentUser } from "@/stores/authStore";
import { useDataStore } from "@/stores/dataStore";
import { useCartStore } from "@/stores/cartStore";
import { PageHeader } from "@/components/common/PageHeader";
import { EmptyState } from "@/components/common/EmptyState";
import { StatusBadge } from "@/components/common/StatusBadge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { CancelBookingDialog, RescheduleBookingDialog, ReviewDialog } from "@/components/booking/BookingDialogs";
import { composeAddress } from "@/lib/booking";
import { formatDate, formatINR } from "@/lib/utils";

type BookingTab = "all" | "upcoming" | "completed" | "cancelled";

const upcomingStatuses: Booking["status"][] = [
  "Pending",
  "Confirmed",
  "Professional Assigned",
  "On the Way",
  "In Progress",
];

export default function MyBookingsPage() {
  const navigate = useNavigate();
  const user = useCurrentUser();
  const bookings = useDataStore((state) => state.bookings);
  const addresses = useDataStore((state) => state.addresses);
  const reviews = useDataStore((state) => state.reviews);
  const addItem = useCartStore((state) => state.addItem);
  const [tab, setTab] = useState<BookingTab>("all");
  const [query, setQuery] = useState("");
  const [cancelBooking, setCancelBooking] = useState<Booking | null>(null);
  const [rescheduleBooking, setRescheduleBooking] = useState<Booking | null>(null);
  const [reviewBooking, setReviewBooking] = useState<Booking | null>(null);

  const myBookings = useMemo(
    () =>
      bookings
        .filter((booking) => booking.userId === user?.id)
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()),
    [bookings, user?.id],
  );

  const counts = {
    all: myBookings.length,
    upcoming: myBookings.filter((booking) => upcomingStatuses.includes(booking.status)).length,
    completed: myBookings.filter((booking) => booking.status === "Completed").length,
    cancelled: myBookings.filter((booking) => booking.status === "Cancelled").length,
  };

  const totalPaid = myBookings
    .filter((booking) => booking.paymentStatus === "Paid")
    .reduce((sum, booking) => sum + booking.total, 0);

  const filtered = myBookings.filter((booking) => {
    if (tab === "upcoming" && !upcomingStatuses.includes(booking.status)) return false;
    if (tab === "completed" && booking.status !== "Completed") return false;
    if (tab === "cancelled" && booking.status !== "Cancelled") return false;
    const needle = query.trim().toLowerCase();
    if (needle) {
      const haystack = `${booking.id} ${booking.services.map((item) => item.name).join(" ")} ${booking.status}`.toLowerCase();
      if (!haystack.includes(needle)) return false;
    }
    return true;
  });

  const hasUnreviewed = (booking: Booking) =>
    booking.services.some(
      (item) => !reviews.some((review) => review.bookingId === booking.id && review.serviceId === item.serviceId),
    );

  const bookAgain = (booking: Booking) => {
    booking.services.forEach((item) => addItem(item.serviceId, item.quantity));
    toast.success("Services added to your cart", { description: "Review your cart and choose a new slot." });
    navigate("/cart");
  };

  return (
    <>
      <PageHeader
        title="My bookings"
        subtitle="Track every WorkSaathi booking, reschedule upcoming visits, cancel plans and review completed services."
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "My bookings" }]}
        action={
          <Button asChild size="sm">
            <Link to="/services">
              <ShoppingBag className="h-3.5 w-3.5" /> Book a service
            </Link>
          </Button>
        }
      />

      <div className="container-page py-8">
        <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {[
            { label: "Total bookings", value: counts.all, icon: CalendarRange, tone: "bg-brand-50 text-brand-700" },
            { label: "Upcoming visits", value: counts.upcoming, icon: Clock, tone: "bg-blue-50 text-blue-700" },
            { label: "Completed", value: counts.completed, icon: CheckCircle2, tone: "bg-green-50 text-green-700" },
            {
              label: "Cash paid",
              value: formatINR(totalPaid),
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

        <div className="flex flex-col gap-4 border-b border-line pb-4 lg:flex-row lg:items-center lg:justify-between">
          <Tabs value={tab} onValueChange={(value) => setTab(value as BookingTab)}>
            <TabsList className="h-auto w-full flex-wrap justify-start bg-surface p-1 lg:w-auto">
              {[
                { value: "all", label: "All", count: counts.all },
                { value: "upcoming", label: "Upcoming", count: counts.upcoming },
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
          <div className="relative w-full lg:max-w-xs">
            <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted" />
            <Input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search booking ID or service"
              className="h-10 pl-9 text-xs"
            />
          </div>
        </div>

        <div className="mt-5 space-y-4">
          {filtered.length === 0 ? (
            <EmptyState
              icon={CalendarDays}
              title={query ? "No bookings match your search" : tab === "all" ? "No bookings yet" : `No ${tab} bookings`}
              description={
                query
                  ? `We could not find a booking for “${query}”. Try a different booking ID or service name.`
                  : "When you book a service, it will appear here with its status, schedule and payment details."
              }
              actionLabel="Browse services"
              onAction={() => navigate("/services")}
            />
          ) : (
            filtered.map((booking) => {
              const address = addresses.find((entry) => entry.id === booking.addressId);
              const upcoming = upcomingStatuses.includes(booking.status);
              const reviewedServices = reviews.filter((review) => review.bookingId === booking.id).length;
              return (
                <article key={booking.id} className="rounded-2xl border border-line bg-white p-4 transition-shadow hover:shadow-card sm:p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <Link to={`/my-bookings/${booking.id}`} className="text-sm font-extrabold hover:text-brand-700">
                          {booking.id}
                        </Link>
                        <StatusBadge status={booking.status} />
                        <span
                          className={`rounded-full border px-2 py-1 text-[10px] font-bold ${
                            booking.paymentStatus === "Paid"
                              ? "border-green-200 bg-green-50 text-green-700"
                              : booking.paymentStatus === "Cancelled"
                                ? "border-line bg-surface text-muted"
                                : "border-amber-200 bg-amber-50 text-amber-700"
                          }`}
                        >
                          {booking.paymentStatus === "Unpaid" ? "Cash due after service" : booking.paymentStatus}
                        </span>
                      </div>
                      <p className="mt-1.5 text-[10px] font-semibold text-muted">
                        Booked on {formatDate(booking.createdAt)} · {booking.paymentMethod}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-extrabold">{formatINR(booking.total)}</p>
                      <p className="text-[10px] text-muted">
                        {booking.services.reduce((sum, item) => sum + item.quantity, 0)} service item(s)
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 grid gap-3 rounded-xl bg-surface p-3 sm:grid-cols-3">
                    <div className="sm:col-span-2">
                      <p className="text-[10px] font-extrabold uppercase tracking-wide text-muted">Services</p>
                      <p className="mt-0.5 line-clamp-2 text-xs font-semibold leading-5">
                        {booking.services.map((item) => item.name).join(" · ")}
                      </p>
                    </div>
                    <div className="space-y-1.5 text-[11px] text-muted">
                      <p className="flex items-center gap-1.5">
                        <CalendarDays className="h-3.5 w-3.5 shrink-0 text-brand-700" />
                        {formatDate(booking.date, "dd MMM yyyy")} · {booking.timeSlot}
                      </p>
                      <p className="flex items-start gap-1.5">
                        <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand-700" />
                        <span className="line-clamp-1">{address ? `${address.label}, ${address.locality}` : "Address unavailable"}</span>
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center gap-2">
                    <Button asChild size="sm" variant="outline" className="h-9 text-xs">
                      <Link to={`/my-bookings/${booking.id}`}>View details</Link>
                    </Button>
                    {upcoming && (
                      <>
                        <Button
                          size="sm"
                          variant="outline"
                          className="h-9 text-xs"
                          onClick={() => setRescheduleBooking(booking)}
                        >
                          <RotateCcw className="h-3.5 w-3.5" /> Reschedule
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-9 text-xs text-red-600 hover:bg-red-50 hover:text-red-700"
                          onClick={() => setCancelBooking(booking)}
                        >
                          <XCircle className="h-3.5 w-3.5" /> Cancel
                        </Button>
                      </>
                    )}
                    {booking.status === "Completed" && (
                      <Button
                        size="sm"
                        className="h-9 text-xs"
                        onClick={() => {
                          if (!hasUnreviewed(booking)) {
                            toast.info("You have already reviewed every service in this booking.");
                            return;
                          }
                          setReviewBooking(booking);
                        }}
                      >
                        <Star className="h-3.5 w-3.5" /> {reviewedServices > 0 ? "Review another service" : "Rate service"}
                      </Button>
                    )}
                    {(booking.status === "Completed" || booking.status === "Cancelled") && (
                      <Button size="sm" variant="ghost" className="h-9 text-xs" onClick={() => bookAgain(booking)}>
                        <ShoppingBag className="h-3.5 w-3.5" /> Book again
                      </Button>
                    )}
                    {booking.status === "Completed" && booking.paymentStatus === "Paid" && (
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button size="icon-sm" variant="ghost" aria-label="More booking actions">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuLabel>Receipt</DropdownMenuLabel>
                          <DropdownMenuItem asChild>
                            <Link to={`/my-bookings/${booking.id}`}>
                              <Banknote className="h-4 w-4" /> Printable receipt
                            </Link>
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    )}
                    {booking.status === "Completed" && (
                      <span className="ml-auto inline-flex items-center gap-1 text-[10px] font-semibold text-muted">
                        <MessageSquareQuote className="h-3 w-3" />
                        {reviewedServices} review(s) submitted
                      </span>
                    )}
                  </div>
                </article>
              );
            })
          )}
        </div>

        {filtered.length > 0 && (
          <p className="mt-6 text-center text-[10px] text-muted">
            Showing {filtered.length} of {myBookings.length} bookings. All records are stored locally in your browser.
          </p>
        )}
      </div>

      {cancelBooking && (
        <CancelBookingDialog
          booking={cancelBooking}
          open={Boolean(cancelBooking)}
          onOpenChange={(open) => !open && setCancelBooking(null)}
        />
      )}
      {rescheduleBooking && (
        <RescheduleBookingDialog
          booking={rescheduleBooking}
          open={Boolean(rescheduleBooking)}
          onOpenChange={(open) => !open && setRescheduleBooking(null)}
        />
      )}
      {reviewBooking && (
        <ReviewDialog
          booking={reviewBooking}
          open={Boolean(reviewBooking)}
          onOpenChange={(open) => !open && setReviewBooking(null)}
        />
      )}
    </>
  );
}
