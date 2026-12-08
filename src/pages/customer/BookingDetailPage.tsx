import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  BadgeCheck,
  Banknote,
  CalendarDays,
  CheckCircle2,
  Clock,
  Download,
  MapPin,
  MessageSquareQuote,
  Phone,
  RotateCcw,
  ShieldCheck,
  ShoppingBag,
  Star,
  User,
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
import { Rating } from "@/components/common/Rating";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { CancelBookingDialog, RescheduleBookingDialog, ReviewDialog } from "@/components/booking/BookingDialogs";
import { composeAddress } from "@/lib/booking";
import { printBookingReceipt } from "@/lib/receipt";
import { formatDate, formatINR, getInitials } from "@/lib/utils";

const upcomingStatuses: Booking["status"][] = [
  "Pending",
  "Confirmed",
  "Professional Assigned",
  "On the Way",
  "In Progress",
];

export default function BookingDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const user = useCurrentUser();
  const bookings = useDataStore((state) => state.bookings);
  const addresses = useDataStore((state) => state.addresses);
  const professionals = useDataStore((state) => state.professionals);
  const reviews = useDataStore((state) => state.reviews);
  const services = useDataStore((state) => state.services);
  const addItem = useCartStore((state) => state.addItem);
  const [cancelOpen, setCancelOpen] = useState(false);
  const [rescheduleOpen, setRescheduleOpen] = useState(false);
  const [reviewOpen, setReviewOpen] = useState(false);

  const booking = bookings.find((entry) => entry.id === id);

  if (!booking) {
    return (
      <>
        <PageHeader title="Booking not found" breadcrumbs={[{ label: "Home", href: "/" }, { label: "My bookings", href: "/my-bookings" }, { label: "Not found" }]} />
        <div className="container-page py-12">
          <EmptyState
            icon={ShoppingBag}
            title="We could not find this booking"
            description="The booking may have been removed or the link is incorrect. Check My Bookings for your available records."
            actionLabel="Back to My Bookings"
            onAction={() => navigate("/my-bookings")}
          />
        </div>
      </>
    );
  }

  if (user && booking.userId !== user.id) {
    return (
      <>
        <PageHeader title="Booking not available" breadcrumbs={[{ label: "Home", href: "/" }, { label: "My bookings", href: "/my-bookings" }]} />
        <div className="container-page py-12">
          <EmptyState
            icon={ShieldCheck}
            title="This booking belongs to another account"
            description="Sign in with the account that placed this booking to view its details, receipts and actions."
            actionLabel="My bookings"
            onAction={() => navigate("/my-bookings")}
          />
        </div>
      </>
    );
  }

  const address = addresses.find((entry) => entry.id === booking.addressId);
  const professional = professionals.find((entry) => entry.id === booking.professionalId);
  const bookingReviews = reviews.filter((review) => review.bookingId === booking.id);
  const upcoming = upcomingStatuses.includes(booking.status);
  const unreviewed = booking.services.filter(
    (item) => !bookingReviews.some((review) => review.serviceId === item.serviceId),
  );

  const bookAgain = () => {
    booking.services.forEach((item) => addItem(item.serviceId, item.quantity));
    toast.success("Services added to cart");
    navigate("/cart");
  };

  const statusHistory = [...booking.statusHistory].sort(
    (a, b) => new Date(a.at).getTime() - new Date(b.at).getTime(),
  );

  return (
    <>
      <PageHeader
        title={`Booking ${booking.id}`}
        subtitle={`Placed on ${formatDate(booking.createdAt, "dd MMM yyyy, h:mm a")} · Cash after service`}
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: "My bookings", href: "/my-bookings" },
          { label: booking.id },
        ]}
        action={
          <div className="flex flex-wrap gap-2">
            <StatusBadge status={booking.status} />
            <span
              className={`rounded-full border px-2.5 py-1 text-[11px] font-bold ${
                booking.paymentStatus === "Paid"
                  ? "border-green-200 bg-green-50 text-green-700"
                  : booking.paymentStatus === "Cancelled"
                    ? "border-line bg-surface text-muted"
                    : "border-amber-200 bg-amber-50 text-amber-700"
              }`}
            >
              Payment: {booking.paymentStatus}
            </span>
          </div>
        }
      />

      <div className="container-page py-8">
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
          <div className="min-w-0 space-y-5">
            <section className="rounded-2xl border border-line bg-white p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="heading-md">Booking status</h2>
                  <p className="mt-1 text-xs text-muted">
                    {booking.status === "Cancelled"
                      ? "This booking was cancelled. The slot was released."
                      : booking.status === "Completed"
                        ? "The service has been completed. You may review it and, once paid, print your receipt."
                        : "This is a simulated status. The administrator updates booking progress in the demo."}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-[10px] font-bold uppercase tracking-wide text-muted">Total</p>
                  <p className="text-2xl font-extrabold">{formatINR(booking.total)}</p>
                </div>
              </div>

              <ol className="mt-5 grid gap-0 sm:grid-cols-2">
                {statusHistory.map((entry, index) => (
                  <li key={`${entry.status}-${entry.at}`} className="relative flex gap-3 pb-5">
                    <span className="relative flex flex-col items-center">
                      <span
                        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 ${
                          entry.status === "Cancelled"
                            ? "border-red-200 bg-red-50 text-red-600"
                            : index === statusHistory.length - 1
                              ? "border-brand-600 bg-brand-700 text-white"
                              : "border-green-200 bg-green-50 text-green-700"
                        }`}
                      >
                        {entry.status === "Cancelled" ? <XCircle className="h-3.5 w-3.5" /> : <CheckCircle2 className="h-3.5 w-3.5" />}
                      </span>
                      {index < statusHistory.length - 1 && <span className="mt-1 h-full w-px flex-1 bg-line" />}
                    </span>
                    <div className="min-w-0 pb-1">
                      <p className="text-xs font-extrabold">{entry.status}</p>
                      <p className="text-[10px] text-muted">{formatDate(entry.at, "dd MMM yyyy, h:mm a")}</p>
                      {entry.note && <p className="mt-1 text-[10px] leading-4 text-muted">{entry.note}</p>}
                    </div>
                  </li>
                ))}
              </ol>

              {booking.cancelReason && (
                <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-[11px] leading-5 text-red-700">
                  <span className="font-extrabold">Cancellation reason: </span>
                  {booking.cancelReason}
                </div>
              )}
            </section>

            <section className="rounded-2xl border border-line bg-white p-5">
              <div className="flex items-center justify-between">
                <h2 className="heading-md">Services booked</h2>
                <span className="text-[10px] font-bold uppercase tracking-wide text-muted">
                  {booking.services.length} line item(s)
                </span>
              </div>
              <div className="mt-3">
                {booking.services.map((item) => {
                  const service = services.find((entry) => entry.id === item.serviceId);
                  return (
                    <div key={item.serviceId} className="flex items-center justify-between gap-3 border-b border-line py-3 last:border-0">
                      <div className="min-w-0">
                        {service ? (
                          <Link to={`/services/${service.slug}`} className="text-xs font-extrabold hover:text-brand-700">
                            {item.name}
                          </Link>
                        ) : (
                          <p className="text-xs font-extrabold">{item.name}</p>
                        )}
                        <p className="mt-0.5 text-[10px] text-muted">
                          Qty {item.quantity} · {item.duration} · {formatINR(item.price)} each
                        </p>
                      </div>
                      <span className="text-xs font-extrabold">{formatINR(item.price * item.quantity)}</span>
                    </div>
                  );
                })}
              </div>
              <div className="mt-3 space-y-2 rounded-xl bg-surface p-3 text-[11px]">
                <div className="flex justify-between">
                  <span className="text-muted">Service subtotal</span>
                  <span className="font-bold">{formatINR(booking.total)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted">Platform fee</span>
                  <span className="font-bold text-green-700">₹0</span>
                </div>
                <Separator />
                <div className="flex justify-between text-xs font-extrabold">
                  <span>Total payable</span>
                  <span>{formatINR(booking.total)}</span>
                </div>
              </div>
              {booking.instructions && (
                <div className="mt-4 rounded-xl border border-line p-3.5">
                  <p className="text-[10px] font-extrabold uppercase tracking-wide text-muted">Your instructions</p>
                  <p className="mt-1 text-[11px] leading-5 text-muted">{booking.instructions}</p>
                </div>
              )}
            </section>

            <section className="rounded-2xl border border-line bg-white p-5">
              <h2 className="heading-md">Reviews for this booking</h2>
              {bookingReviews.length === 0 ? (
                <div className="mt-3 flex flex-col items-start gap-3 rounded-xl border border-dashed border-line p-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="text-xs font-extrabold">
                      {booking.status === "Completed" ? "Share your experience" : "Reviews open after completion"}
                    </p>
                    <p className="mt-1 text-[11px] leading-5 text-muted">
                      {booking.status === "Completed"
                        ? `You can review ${unreviewed.length} service(s) from this completed booking.`
                        : "Only completed bookings can be reviewed. This keeps WorkSaathi ratings verified."}
                    </p>
                  </div>
                  {booking.status === "Completed" && unreviewed.length > 0 && (
                    <Button size="sm" onClick={() => setReviewOpen(true)}>
                      <Star className="h-3.5 w-3.5" /> Write a review
                    </Button>
                  )}
                </div>
              ) : (
                <div className="mt-3 space-y-3">
                  {bookingReviews.map((review) => {
                    const service = services.find((entry) => entry.id === review.serviceId);
                    return (
                      <div key={review.id} className="rounded-xl border border-line p-3.5">
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <p className="text-xs font-extrabold">{service?.name ?? "Service"}</p>
                            <div className="mt-1">
                              <Rating rating={review.rating} />
                            </div>
                          </div>
                          <p className="text-[10px] text-muted">{formatDate(review.createdAt)}</p>
                        </div>
                        {review.title && <p className="mt-2 text-[11px] font-bold">{review.title}</p>}
                        <p className="mt-1 text-[11px] leading-5 text-muted">{review.comment}</p>
                      </div>
                    );
                  })}
                  {unreviewed.length > 0 && (
                    <Button size="sm" variant="outline" onClick={() => setReviewOpen(true)}>
                      <MessageSquareQuote className="h-3.5 w-3.5" /> Review another service
                    </Button>
                  )}
                </div>
              )}
            </section>
          </div>

          <aside className="space-y-4">
            <div className="rounded-2xl border border-line bg-white p-5 shadow-card">
              <h2 className="text-sm font-extrabold">Appointment</h2>
              <div className="mt-3 space-y-3 text-[11px]">
                <p className="flex items-start gap-2">
                  <CalendarDays className="mt-0.5 h-4 w-4 shrink-0 text-brand-700" />
                  <span>
                    <span className="block font-extrabold">{formatDate(booking.date, "EEEE, dd MMM yyyy")}</span>
                    <span className="text-muted">{booking.timeSlot}</span>
                  </span>
                </p>
                <p className="flex items-start gap-2">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand-700" />
                  <span>
                    <span className="block font-extrabold">{address?.label ?? "Service address"}</span>
                    <span className="block leading-5 text-muted">
                      {address ? composeAddress(address) : "Address linked to this booking"}
                    </span>
                    {address && (
                      <span className="mt-0.5 block text-[10px] text-muted">
                        Contact: {address.contactName} · {address.contactPhone}
                      </span>
                    )}
                  </span>
                </p>
                <p className="flex items-start gap-2">
                  <Banknote className="mt-0.5 h-4 w-4 shrink-0 text-brand-700" />
                  <span>
                    <span className="block font-extrabold">Cash After Service</span>
                    <span className="text-muted">
                      {booking.paymentStatus === "Paid"
                        ? `Paid on ${formatDate(booking.paidAt ?? "", "dd MMM yyyy, h:mm a")}`
                        : booking.paymentStatus === "Cancelled"
                          ? "Payment cancelled with booking"
                          : `${formatINR(booking.total)} due after completion`}
                    </span>
                  </span>
                </p>
              </div>

              <div className="mt-4 grid gap-2">
                {upcoming && (
                  <>
                    <Button variant="outline" size="sm" onClick={() => setRescheduleOpen(true)}>
                      <RotateCcw className="h-3.5 w-3.5" /> Reschedule booking
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-red-600 hover:bg-red-50 hover:text-red-700"
                      onClick={() => setCancelOpen(true)}
                    >
                      <XCircle className="h-3.5 w-3.5" /> Cancel booking
                    </Button>
                  </>
                )}
                {booking.status === "Completed" && (
                  <Button size="sm" variant="outline" onClick={bookAgain}>
                    <ShoppingBag className="h-3.5 w-3.5" /> Book again
                  </Button>
                )}
              </div>
            </div>

            {professional && (
              <div className="rounded-2xl border border-line bg-white p-4">
                <p className="text-[10px] font-extrabold uppercase tracking-wide text-muted">Your professional</p>
                <div className="mt-2.5 flex items-start gap-3">
                  <Avatar className="h-12 w-12">
                    <AvatarImage src={professional.avatar} alt={professional.name} />
                    <AvatarFallback>{getInitials(professional.name)}</AvatarFallback>
                  </Avatar>
                  <div className="min-w-0 flex-1">
                    <p className="flex items-center gap-1 text-xs font-extrabold">
                      {professional.name}
                      {professional.verified && <BadgeCheck className="h-3.5 w-3.5 text-brand-600" />}
                    </p>
                    <p className="mt-0.5 text-[10px] text-muted">
                      {professional.experienceYears} yrs experience · {professional.completedJobs} jobs
                    </p>
                    <Rating rating={professional.rating} reviewCount={professional.reviewCount} />
                    <p className="mt-1 text-[10px] text-muted">
                      {professional.locality} · {professional.languages.join(", ")}
                    </p>
                  </div>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  className="mt-3 w-full text-xs"
                  onClick={() =>
                    toast.info("Demo contact", {
                      description: `${professional.name}: ${professional.phone}. This phone number is fictional.`,
                    })
                  }
                >
                  <Phone className="h-3.5 w-3.5" /> View demo contact
                </Button>
              </div>
            )}

            {booking.paymentStatus === "Paid" && (
              <div className="rounded-2xl border border-green-200 bg-green-50 p-4">
                <p className="flex items-center gap-2 text-xs font-extrabold text-green-800">
                  <CheckCircle2 className="h-4 w-4" /> Cash payment recorded
                </p>
                <p className="mt-1 text-[10px] leading-4 text-green-700">
                  Your printable receipt is ready. It is a demo document, not a GST invoice.
                </p>
                <Button
                  size="sm"
                  className="mt-3 w-full bg-green-700 hover:bg-green-800"
                  onClick={() => {
                    const opened = printBookingReceipt(booking, address, user);
                    if (!opened) toast.error("Allow pop-ups to open the printable receipt.");
                  }}
                >
                  <Download className="h-3.5 w-3.5" /> Print receipt
                </Button>
              </div>
            )}

            {booking.paymentStatus === "Unpaid" && booking.status !== "Cancelled" && (
              <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4">
                <p className="flex items-center gap-2 text-xs font-extrabold text-amber-800">
                  <Clock className="h-4 w-4" /> Cash payment pending
                </p>
                <p className="mt-1 text-[10px] leading-4 text-amber-700">
                  Keep {formatINR(booking.total)} ready in cash. The administrator records payment only after the booking
                  is completed.
                </p>
              </div>
            )}

            <div className="rounded-2xl border border-line bg-surface p-4">
              <p className="flex items-center gap-2 text-xs font-extrabold">
                <User className="h-4 w-4 text-brand-700" /> Need help with this booking?
              </p>
              <p className="mt-1.5 text-[10px] leading-4 text-muted">
                Contact demo support with your booking ID. Our team can help with rescheduling and service questions.
              </p>
              <Button asChild variant="outline" size="sm" className="mt-2.5 w-full text-xs">
                <Link to="/contact">Contact support</Link>
              </Button>
            </div>
          </aside>
        </div>
      </div>

      <CancelBookingDialog booking={booking} open={cancelOpen} onOpenChange={setCancelOpen} />
      <RescheduleBookingDialog booking={booking} open={rescheduleOpen} onOpenChange={setRescheduleOpen} />
      <ReviewDialog booking={booking} open={reviewOpen} onOpenChange={setReviewOpen} />
    </>
  );
}
