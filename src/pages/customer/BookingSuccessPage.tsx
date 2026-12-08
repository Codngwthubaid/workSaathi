import { Link, useNavigate, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Banknote,
  CalendarDays,
  Check,
  CheckCircle2,
  Clock,
  MapPin,
  Printer,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
} from "lucide-react";
import { useDataStore } from "@/stores/dataStore";
import { useCurrentUser } from "@/stores/authStore";
import { EmptyState } from "@/components/common/EmptyState";
import { PageHeader } from "@/components/common/PageHeader";
import { StatusBadge } from "@/components/common/StatusBadge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { composeAddress } from "@/lib/booking";
import { formatDate, formatINR } from "@/lib/utils";

export default function BookingSuccessPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const user = useCurrentUser();
  const bookings = useDataStore((state) => state.bookings);
  const addresses = useDataStore((state) => state.addresses);
  const booking = bookings.find((entry) => entry.id === id);

  if (!booking) {
    return (
      <>
        <PageHeader title="Booking not found" breadcrumbs={[{ label: "Home", href: "/" }, { label: "Booking" }]} />
        <div className="container-page py-12">
          <EmptyState
            icon={ShoppingBag}
            title="We could not find that booking"
            description="The booking ID may be incorrect, or the booking belongs to a different demo account. Open My Bookings to see your records."
            actionLabel="Go to My Bookings"
            onAction={() => navigate("/my-bookings")}
          />
        </div>
      </>
    );
  }

  if (user && booking.userId !== user.id) {
    return (
      <>
        <PageHeader title="Booking not available" breadcrumbs={[{ label: "Home", href: "/" }, { label: "Booking" }]} />
        <div className="container-page py-12">
          <EmptyState
            icon={ShieldCheck}
            title="This booking belongs to another account"
            description="Sign in with the account that placed this booking to view its details."
            actionLabel="Open My Bookings"
            onAction={() => navigate("/my-bookings")}
          />
        </div>
      </>
    );
  }

  const address = addresses.find((entry) => entry.id === booking.addressId);

  return (
    <>
      <PageHeader
        title="Booking confirmed"
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Checkout", href: "/checkout" }, { label: "Confirmation" }]}
      />
      <div className="container-page py-8">
        <div className="mx-auto max-w-3xl">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="overflow-hidden rounded-3xl border border-line bg-white shadow-card"
          >
            <div className="bg-gradient-to-br from-brand-700 to-brand-900 px-6 py-8 text-center text-white sm:px-10">
              <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-white/15 ring-8 ring-white/10">
                <Check className="h-8 w-8" strokeWidth={3} />
              </span>
              <p className="mt-4 text-[10px] font-extrabold uppercase tracking-[0.2em] text-brand-200">
                Step 11 of 11 · Confirmation
              </p>
              <h1 className="mt-1 text-2xl font-extrabold sm:text-3xl">Your booking is placed!</h1>
              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-white/75">
                {booking.id} has been added to your account. The WorkSaathi team will review and assign a local
                professional for your selected slot.
              </p>
              <div className="mx-auto mt-5 inline-flex items-center gap-2 rounded-xl bg-white/10 px-4 py-2.5 backdrop-blur">
                <span className="text-[10px] font-bold uppercase tracking-wide text-white/60">Booking ID</span>
                <span className="text-lg font-extrabold tracking-wide">{booking.id}</span>
              </div>
            </div>

            <div className="p-5 sm:p-7">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wide text-muted">Current status</p>
                  <div className="mt-1.5">
                    <StatusBadge status={booking.status} />
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-[10px] font-bold uppercase tracking-wide text-muted">Amount to pay in cash</p>
                  <p className="text-2xl font-extrabold">{formatINR(booking.total)}</p>
                </div>
              </div>

              <Separator className="my-5" />

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-xl bg-surface p-4">
                  <p className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-wide text-muted">
                    <CalendarDays className="h-3.5 w-3.5 text-brand-700" /> Scheduled for
                  </p>
                  <p className="mt-1.5 text-sm font-extrabold">{formatDate(booking.date, "EEEE, dd MMMM yyyy")}</p>
                  <p className="mt-0.5 flex items-center gap-1.5 text-[11px] text-muted">
                    <Clock className="h-3 w-3" /> {booking.timeSlot}
                  </p>
                </div>
                <div className="rounded-xl bg-surface p-4">
                  <p className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-wide text-muted">
                    <MapPin className="h-3.5 w-3.5 text-brand-700" /> Service address
                  </p>
                  <p className="mt-1.5 text-xs font-extrabold">{address?.label ?? "Saved address"}</p>
                  <p className="mt-0.5 text-[11px] leading-5 text-muted">
                    {address ? composeAddress(address) : "Address linked to this booking"}
                  </p>
                </div>
              </div>

              <div className="mt-4 rounded-xl border border-line">
                {booking.services.map((item) => (
                  <div key={item.serviceId} className="flex items-center justify-between gap-3 border-b border-line px-4 py-3 last:border-0">
                    <div>
                      <p className="text-xs font-bold">{item.name}</p>
                      <p className="text-[10px] text-muted">
                        Qty {item.quantity} · {item.duration}
                      </p>
                    </div>
                    <span className="text-xs font-extrabold">{formatINR(item.price * item.quantity)}</span>
                  </div>
                ))}
              </div>

              <div className="mt-4 rounded-xl border border-green-200 bg-green-50 p-4">
                <p className="flex items-center gap-2 text-xs font-extrabold text-green-800">
                  <Banknote className="h-4 w-4" /> Pay cash after the work is completed
                </p>
                <p className="mt-1 text-[11px] leading-5 text-green-700">
                  No online payment was taken. Keep {formatINR(booking.total)} ready in cash for the professional. A
                  printable receipt becomes available after the administrator records your payment as Paid.
                </p>
              </div>

              {booking.instructions && (
                <div className="mt-4 rounded-xl border border-line p-4">
                  <p className="text-[10px] font-extrabold uppercase tracking-wide text-muted">Your instructions</p>
                  <p className="mt-1 text-[11px] leading-5 text-muted">{booking.instructions}</p>
                </div>
              )}

              <div className="mt-5 flex flex-col gap-2 sm:flex-row">
                <Button asChild className="flex-1">
                  <Link to={`/my-bookings/${booking.id}`}>
                    View booking details <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
                <Button asChild variant="outline" className="flex-1">
                  <Link to="/my-bookings">All my bookings</Link>
                </Button>
                <Button asChild variant="outline">
                  <Link to="/services">
                    <ShoppingBag className="h-4 w-4" /> Keep shopping
                  </Link>
                </Button>
              </div>
            </div>
          </motion.div>

          <div className="mt-5 grid gap-3 sm:grid-cols-3">
            {[
              { icon: CheckCircle2, title: "Booking saved", text: "Survives page refresh via LocalStorage." },
              { icon: Clock, title: "Track status", text: "Updates appear under My Bookings." },
              { icon: Sparkles, title: "Review later", text: "Rate the service after completion." },
            ].map((item) => (
              <div key={item.title} className="rounded-xl border border-line bg-white p-4">
                <item.icon className="h-4 w-4 text-brand-700" />
                <p className="mt-2 text-xs font-extrabold">{item.title}</p>
                <p className="mt-0.5 text-[10px] leading-4 text-muted">{item.text}</p>
              </div>
            ))}
          </div>

          <p className="no-print mt-5 text-center text-[10px] leading-4 text-muted">
            This is a fictional academic demonstration booking. No professional visit, payment or service will take place.
          </p>
        </div>
      </div>
    </>
  );
}
