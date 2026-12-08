import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Banknote,
  CalendarDays,
  Check,
  CheckCircle2,
  ClipboardList,
  Clock,
  CreditCard,
  LockKeyhole,
  MapPin,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Trash2,
  UserRound,
} from "lucide-react";
import { toast } from "sonner";
import type { Address, Booking } from "@/types";
import { TIME_SLOTS, UNSUPPORTED_LOCATION_MESSAGE } from "@/constants";
import { useDataStore } from "@/stores/dataStore";
import { useAuthStore, useCurrentUser } from "@/stores/authStore";
import { useCartStore } from "@/stores/cartStore";
import { PageHeader } from "@/components/common/PageHeader";
import { EmptyState } from "@/components/common/EmptyState";
import { SafeImage } from "@/components/common/SafeImage";
import { AddressForm } from "@/components/account/AddressForm";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { bookingDateOptions, composeAddress, isSlotInPast, todayIso } from "@/lib/booking";
import { formatINR } from "@/lib/utils";

const steps = [
  { title: "Select services", icon: ShoppingBag },
  { title: "Review cart", icon: ClipboardList },
  { title: "Login or register", icon: UserRound },
  { title: "Service address", icon: MapPin },
  { title: "Booking date", icon: CalendarDays },
  { title: "Time slot", icon: Clock },
  { title: "Instructions", icon: Sparkles },
  { title: "Review details", icon: CheckCircle2 },
  { title: "Payment", icon: CreditCard },
  { title: "Confirm", icon: Check },
] as const;

export default function CheckoutPage() {
  const navigate = useNavigate();
  const user = useCurrentUser();
  const cartItems = useCartStore((state) => state.items);
  const increment = useCartStore((state) => state.increment);
  const decrement = useCartStore((state) => state.decrement);
  const removeItem = useCartStore((state) => state.removeItem);
  const clearCart = useCartStore((state) => state.clear);
  const services = useDataStore((state) => state.services);
  const categories = useDataStore((state) => state.categories);
  const addresses = useDataStore((state) => state.addresses);
  const addBooking = useDataStore((state) => state.addBooking);
  const login = useAuthStore((state) => state.login);

  const [step, setStep] = useState(1);
  const [addressId, setAddressId] = useState("");
  const [date, setDate] = useState(todayIso());
  const [timeSlot, setTimeSlot] = useState("");
  const [instructions, setInstructions] = useState("");
  const [confirmed, setConfirmed] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [addressDialogOpen, setAddressDialogOpen] = useState(false);
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [loginBusy, setLoginBusy] = useState(false);

  const lines = useMemo(
    () =>
      cartItems
        .map((item) => {
          const service = services.find((entry) => entry.id === item.serviceId);
          return service ? { ...item, service } : null;
        })
        .filter(Boolean) as { serviceId: string; quantity: number; service: (typeof services)[number] }[],
    [cartItems, services],
  );

  const userAddresses = useMemo(
    () => addresses.filter((address) => address.userId === user?.id),
    [addresses, user?.id],
  );
  const selectedAddress = userAddresses.find((address) => address.id === addressId);

  useEffect(() => {
    if (!addressId && userAddresses.length > 0) {
      const preferred = userAddresses.find((address) => address.isDefault) ?? userAddresses[0];
      setAddressId(preferred.id);
    }
  }, [userAddresses, addressId]);

  useEffect(() => {
    if (user && step === 3) setStep(4);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [step]);

  const availableLines = lines.filter((line) => line.service.available);
  const originalTotal = availableLines.reduce((sum, line) => sum + line.service.originalPrice * line.quantity, 0);
  const subtotal = availableLines.reduce((sum, line) => sum + line.service.price * line.quantity, 0);
  const savings = Math.max(originalTotal - subtotal, 0);
  const total = subtotal;

  const dateOptions = bookingDateOptions(7);

  const goNext = () => setStep((current) => Math.min(current + 1, 10));
  const goBack = () => setStep((current) => Math.max(current - 1, 1));

  const requireLogin = () => {
    if (!user) {
      toast.info("Please sign in to continue.");
      setStep(3);
      return false;
    }
    return true;
  };

  const validateStep = () => {
    if (step === 1 && availableLines.length === 0) {
      toast.error("Select at least one available service.");
      return false;
    }
    if (step === 3 && !requireLogin()) return false;
    if (step === 4 && !selectedAddress) {
      toast.error("Select a service address.");
      return false;
    }
    if (step === 5 && (!date || date < todayIso())) {
      toast.error("Choose a valid future date.");
      return false;
    }
    if (step === 6 && !timeSlot) {
      toast.error("Choose a time slot.");
      return false;
    }
    return true;
  };

  const handleNext = () => {
    if (!validateStep()) return;
    goNext();
  };

  const handleLogin = () => {
    if (!identifier.trim() || !password) {
      setLoginError("Enter your email or mobile number and password.");
      return;
    }
    setLoginBusy(true);
    window.setTimeout(() => {
      const result = login(identifier, password);
      setLoginBusy(false);
      if (!result.success) {
        setLoginError(result.message);
        return;
      }
      toast.success(`Welcome, ${result.user?.fullName.split(" ")[0]}!`);
      setLoginError("");
      setPassword("");
      setStep(4);
    }, 350);
  };

  const handleConfirm = () => {
    if (!user) {
      setStep(3);
      return;
    }
    if (!selectedAddress) {
      setStep(4);
      return;
    }
    if (!date || date < todayIso()) {
      setStep(5);
      return;
    }
    if (!timeSlot || isSlotInPast(date, timeSlot)) {
      setStep(6);
      return;
    }
    if (!confirmed) {
      toast.error("Please confirm that your booking details are correct.");
      return;
    }
    if (availableLines.length === 0) {
      toast.error("Your cart no longer contains available services.");
      return;
    }
    setSubmitting(true);
    const booking: Booking = addBooking({
      userId: user.id,
      services: availableLines.map((line) => ({
        serviceId: line.service.id,
        name: line.service.name,
        price: line.service.price,
        quantity: line.quantity,
        duration: line.service.duration,
      })),
      addressId: selectedAddress.id,
      date,
      timeSlot,
      instructions: instructions.trim(),
      total,
    });
    clearCart();
    toast.success("Booking confirmed!", {
      description: `Your booking ID is ${booking.id}. Pay cash after the service.`,
    });
    navigate(`/booking/success/${booking.id}`, { replace: true });
  };

  if (lines.length === 0) {
    return (
      <>
        <PageHeader title="Checkout" breadcrumbs={[{ label: "Home", href: "/" }, { label: "Cart", href: "/cart" }, { label: "Checkout" }]} />
        <div className="container-page py-12">
          <EmptyState
            icon={ShoppingBag}
            title="Nothing to check out"
            description="Your cart is empty. Add a service first, then return here to choose an address, date and time."
            actionLabel="Browse services"
            onAction={() => navigate("/services")}
          />
        </div>
      </>
    );
  }

  return (
    <>
      <PageHeader
        title="Checkout"
        subtitle="Eleven simple steps, including the final confirmation. Book now and pay cash only after the service is completed."
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Cart", href: "/cart" }, { label: "Checkout" }]}
        action={
          <Button variant="outline" size="sm" onClick={() => navigate("/cart")}>
            <ArrowLeft className="h-3.5 w-3.5" /> Back to cart
          </Button>
        }
      />

      <div className="container-page py-8">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_350px]">
          <div className="min-w-0">
            <ol className="no-scrollbar mb-6 flex gap-1.5 overflow-x-auto pb-1" aria-label="Checkout progress">
              {steps.map((entry, index) => {
                const number = index + 1;
                const completed = number < step;
                const current = number === step;
                const clickable = completed && number !== 3;
                return (
                  <li key={entry.title} className="shrink-0">
                    <button
                      type="button"
                      disabled={!clickable}
                      onClick={() => clickable && setStep(number)}
                      className={`flex items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-[10px] font-bold transition-colors ${
                        current
                          ? "border-brand-600 bg-brand-700 text-white"
                          : completed
                            ? "border-brand-200 bg-brand-50 text-brand-800"
                            : "border-line bg-white text-muted"
                      } ${clickable ? "hover:border-brand-400" : "cursor-default"}`}
                    >
                      <span
                        className={`flex h-4 w-4 items-center justify-center rounded-full text-[8px] ${
                          current ? "bg-white/20" : completed ? "bg-brand-200" : "bg-surface"
                        }`}
                      >
                        {completed ? <Check className="h-2.5 w-2.5" /> : number}
                      </span>
                      {entry.title}
                    </button>
                  </li>
                );
              })}
            </ol>

            <div className="rounded-2xl border border-line bg-white p-5 shadow-card sm:p-6">
              <div className="mb-5 flex items-start gap-3 border-b border-line pb-4">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
                  {(() => {
                    const Icon = steps[step - 1].icon;
                    return <Icon className="h-5 w-5" />;
                  })()}
                </span>
                <div>
                  <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-brand-700">
                    Step {step} of 10
                  </p>
                  <h2 className="text-lg font-extrabold">{steps[step - 1].title}</h2>
                  <p className="text-[11px] leading-5 text-muted">
                    {step === 1 && "Adjust quantities or remove services before continuing."}
                    {step === 2 && "Check your service charges, discounts and total payable."}
                    {step === 3 && "Sign in to link this booking to your WorkSaathi account."}
                    {step === 4 && "Choose where the professional should visit in Rampur."}
                    {step === 5 && "Select an available date. Past dates cannot be booked."}
                    {step === 6 && "Pick a preferred two-hour slot. Same-day slots follow current time."}
                    {step === 7 && "Optional notes help the professional prepare for the visit."}
                    {step === 8 && "Review everything before selecting a payment method."}
                    {step === 9 && "Cash After Service is the only payment option."}
                    {step === 10 && "Confirm your booking and receive a unique WorkSaathi ID."}
                  </p>
                </div>
              </div>

              {step === 1 && (
                <div className="space-y-3">
                  {lines.map((line) => {
                    const category = categories.find((entry) => entry.id === line.service.categoryId);
                    return (
                      <div key={line.serviceId} className="flex gap-3 rounded-xl border border-line p-3">
                        <Link
                          to={`/services/${line.service.slug}`}
                          className="h-20 w-24 shrink-0 overflow-hidden rounded-lg"
                        >
                          <SafeImage src={line.service.image} alt={line.service.name} className="h-full w-full" />
                        </Link>
                        <div className="flex min-w-0 flex-1 flex-col justify-between">
                          <div>
                            <p className="text-[9px] font-extrabold uppercase tracking-wide text-brand-700">
                              {category?.shortName}
                            </p>
                            <p className="truncate text-xs font-extrabold">{line.service.name}</p>
                            <p className="text-[10px] text-muted">
                              {formatINR(line.service.price)} · {line.service.duration}
                              {!line.service.available && <span className="ml-1 font-bold text-red-600">· Unavailable</span>}
                            </p>
                          </div>
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center rounded-lg border border-line">
                              <button
                                type="button"
                                onClick={() => decrement(line.serviceId)}
                                aria-label="Decrease quantity"
                                className="flex h-7 w-7 items-center justify-center text-muted hover:bg-surface"
                              >
                                <Minus className="h-3 w-3" />
                              </button>
                              <span className="flex h-7 min-w-7 items-center justify-center border-x border-line text-[11px] font-extrabold">
                                {line.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() => increment(line.serviceId)}
                                aria-label="Increase quantity"
                                className="flex h-7 w-7 items-center justify-center text-muted hover:bg-surface"
                              >
                                <Plus className="h-3 w-3" />
                              </button>
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-extrabold">{formatINR(line.service.price * line.quantity)}</span>
                              <button
                                type="button"
                                aria-label="Remove service"
                                onClick={() => removeItem(line.serviceId)}
                                className="rounded p-1 text-muted hover:bg-red-50 hover:text-red-600"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                  <Button asChild variant="outline" size="sm">
                    <Link to="/services">Add more services</Link>
                  </Button>
                </div>
              )}

              {step === 2 && (
                <div className="space-y-4">
                  <div className="rounded-xl border border-line">
                    {availableLines.map((line) => (
                      <div
                        key={line.serviceId}
                        className="flex items-center justify-between gap-3 border-b border-line px-3.5 py-3 last:border-0"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-xs font-bold">{line.service.name}</p>
                          <p className="text-[10px] text-muted">
                            {line.quantity} × {formatINR(line.service.price)} · {line.service.duration}
                          </p>
                        </div>
                        <span className="text-xs font-extrabold">{formatINR(line.service.price * line.quantity)}</span>
                      </div>
                    ))}
                  </div>
                  <div className="space-y-2 rounded-xl bg-surface p-4 text-xs">
                    <div className="flex justify-between">
                      <span className="text-muted">Original service value</span>
                      <span className="font-bold">{formatINR(originalTotal)}</span>
                    </div>
                    {savings > 0 && (
                      <div className="flex justify-between text-green-700">
                        <span>Demo savings</span>
                        <span className="font-bold">−{formatINR(savings)}</span>
                      </div>
                    )}
                    <div className="flex justify-between">
                      <span className="text-muted">Platform and visit fee</span>
                      <span className="font-bold text-green-700">₹0</span>
                    </div>
                    <Separator />
                    <div className="flex items-baseline justify-between">
                      <span className="font-extrabold">Total payable in cash</span>
                      <span className="text-lg font-extrabold">{formatINR(total)}</span>
                    </div>
                  </div>
                  <p className="text-[11px] leading-5 text-muted">
                    Final material or spare-part costs, if needed, are explained and approved before any extra work
                    begins. No online payment is collected on WorkSaathi.
                  </p>
                </div>
              )}

              {step === 3 && (
                <div className="space-y-4">
                  {user ? (
                    <div className="rounded-xl border border-green-200 bg-green-50 p-4">
                      <p className="flex items-center gap-2 text-sm font-extrabold text-green-800">
                        <CheckCircle2 className="h-4 w-4" /> Signed in as {user.fullName}
                      </p>
                      <p className="mt-1 text-[11px] text-green-700">
                        {user.email} · {user.phone}
                      </p>
                    </div>
                  ) : (
                    <>
                      <div className="rounded-xl bg-surface p-4">
                        <p className="text-xs font-extrabold">Returning customer</p>
                        <p className="mt-1 text-[11px] leading-5 text-muted">
                          Sign in with your email or 10-digit mobile number. New here?{" "}
                          <Link to="/register?next=/checkout" className="font-bold text-brand-700 hover:underline">
                            Create an account
                          </Link>
                          .
                        </p>
                      </div>
                      <div className="space-y-3">
                        <div>
                          <Label htmlFor="checkout-identifier">Email or mobile number</Label>
                          <Input
                            id="checkout-identifier"
                            value={identifier}
                            onChange={(event) => {
                              setIdentifier(event.target.value);
                              setLoginError("");
                            }}
                            placeholder="customer@worksaathi.example"
                            className="mt-1.5"
                          />
                        </div>
                        <div>
                          <Label htmlFor="checkout-password">Password</Label>
                          <Input
                            id="checkout-password"
                            type="password"
                            value={password}
                            onChange={(event) => {
                              setPassword(event.target.value);
                              setLoginError("");
                            }}
                            onKeyDown={(event) => event.key === "Enter" && handleLogin()}
                            placeholder="Your demo password"
                            className="mt-1.5"
                          />
                        </div>
                        {loginError && <p className="text-xs font-semibold text-red-600">{loginError}</p>}
                        <Button onClick={handleLogin} disabled={loginBusy}>
                          {loginBusy ? "Signing in…" : "Sign in and continue"} <LockKeyhole className="h-4 w-4" />
                        </Button>
                        <div className="rounded-xl border border-brand-100 bg-brand-50/60 p-3">
                          <p className="text-[10px] font-extrabold uppercase tracking-wide text-brand-800">Demo login</p>
                          <p className="mt-1 text-[11px] text-brand-900">
                            customer@worksaathi.example · Demo@123
                          </p>
                          <Button
                            variant="link"
                            size="sm"
                            className="h-auto p-0 text-[11px]"
                            onClick={() => {
                              setIdentifier("customer@worksaathi.example");
                              setPassword("Demo@123");
                            }}
                          >
                            Fill demo credentials
                          </Button>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              )}

              {step === 4 && (
                <div className="space-y-3">
                  {userAddresses.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-line p-6 text-center">
                      <MapPin className="mx-auto h-6 w-6 text-muted" />
                      <p className="mt-2 text-sm font-extrabold">No saved address yet</p>
                      <p className="mt-1 text-xs text-muted">
                        Add a supported Rampur address to continue. Only PIN codes 244901, 244921 and 244922 are served.
                      </p>
                      <Button className="mt-4" size="sm" onClick={() => setAddressDialogOpen(true)}>
                        Add service address
                      </Button>
                    </div>
                  ) : (
                    userAddresses.map((address) => (
                      <label
                        key={address.id}
                        className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition-colors ${
                          addressId === address.id
                            ? "border-brand-400 bg-brand-50/70 ring-2 ring-brand-100"
                            : "border-line hover:border-brand-200"
                        }`}
                      >
                        <input
                          type="radio"
                          name="address"
                          checked={addressId === address.id}
                          onChange={() => setAddressId(address.id)}
                          className="mt-1 h-4 w-4 accent-brand-700"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-xs font-extrabold">{address.label}</span>
                            <span className="rounded-full bg-white px-2 py-0.5 text-[9px] font-bold text-muted">
                              {address.type}
                            </span>
                            {address.isDefault && (
                              <span className="rounded-full bg-green-50 px-2 py-0.5 text-[9px] font-bold text-green-700">
                                Default
                              </span>
                            )}
                          </div>
                          <p className="mt-1 text-[11px] leading-5 text-muted">
                            {composeAddress(address)}
                          </p>
                          <p className="mt-0.5 text-[10px] text-muted">
                            {address.contactName} · {address.contactPhone}
                          </p>
                        </div>
                      </label>
                    ))
                  )}
                  <div className="flex flex-wrap gap-2">
                    <Button variant="outline" size="sm" onClick={() => setAddressDialogOpen(true)}>
                      <Plus className="h-3.5 w-3.5" /> Add new address
                    </Button>
                    <Button asChild variant="ghost" size="sm">
                      <Link to="/profile/addresses">Manage addresses</Link>
                    </Button>
                  </div>
                  <p className="rounded-lg bg-surface p-3 text-[10px] leading-4 text-muted">
                    Serving selected Rampur localities only. {UNSUPPORTED_LOCATION_MESSAGE}
                  </p>
                </div>
              )}

              {step === 5 && (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                    {dateOptions.map((option) => (
                      <button
                        key={option.iso}
                        type="button"
                        onClick={() => {
                          setDate(option.iso);
                          if (timeSlot && isSlotInPast(option.iso, timeSlot)) setTimeSlot("");
                        }}
                        className={`rounded-xl border px-2 py-3 text-center transition-colors ${
                          date === option.iso
                            ? "border-brand-600 bg-brand-50 text-brand-800 ring-2 ring-brand-100"
                            : "border-line bg-white text-muted hover:border-brand-300"
                        }`}
                      >
                        <span className="block text-[10px] font-bold uppercase">{option.isToday ? "Today" : option.day}</span>
                        <span className="mt-0.5 block text-xs font-extrabold text-ink">{option.date}</span>
                      </button>
                    ))}
                  </div>
                  <div className="max-w-xs">
                    <Label htmlFor="checkout-date">Or choose another date</Label>
                    <Input
                      id="checkout-date"
                      type="date"
                      min={todayIso()}
                      value={date}
                      onChange={(event) => {
                        setDate(event.target.value);
                        if (timeSlot && isSlotInPast(event.target.value, timeSlot)) setTimeSlot("");
                      }}
                      className="mt-1.5"
                    />
                  </div>
                  <p className="flex items-center gap-2 rounded-lg bg-surface p-3 text-[11px] text-muted">
                    <CalendarDays className="h-4 w-4 text-brand-700" /> Selected date:{" "}
                    <span className="font-bold text-ink">{date || "Not selected"}</span>
                  </p>
                </div>
              )}

              {step === 6 && (
                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                    {TIME_SLOTS.map((slot) => {
                      const disabled = isSlotInPast(date, slot);
                      return (
                        <button
                          key={slot}
                          type="button"
                          disabled={disabled}
                          onClick={() => setTimeSlot(slot)}
                          className={`rounded-xl border px-2 py-3 text-[11px] font-bold transition-colors ${
                            timeSlot === slot
                              ? "border-brand-600 bg-brand-50 text-brand-800 ring-2 ring-brand-100"
                              : "border-line bg-white text-muted hover:border-brand-300"
                          } ${disabled ? "cursor-not-allowed opacity-40" : ""}`}
                        >
                          {slot}
                          {disabled && <span className="mt-0.5 block text-[9px] font-medium">Past for today</span>}
                        </button>
                      );
                    })}
                  </div>
                  <p className="text-[11px] leading-5 text-muted">
                    Slots are two hours long. The professional will call before arrival. Same-day bookings depend on local
                    availability.
                  </p>
                </div>
              )}

              {step === 7 && (
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="checkout-instructions">Service instructions (optional)</Label>
                    <Textarea
                      id="checkout-instructions"
                      value={instructions}
                      onChange={(event) => setInstructions(event.target.value.slice(0, 300))}
                      rows={5}
                      placeholder="Share access details, parking notes or the specific issue you want checked."
                      className="mt-1.5"
                    />
                    <p className="mt-1 text-[11px] text-muted">{instructions.length}/300 characters</p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {[
                      "Please call before arriving.",
                      "An adult will be available at home.",
                      "The lane is narrow; park near the main gate.",
                    ].map((suggestion) => (
                      <button
                        key={suggestion}
                        type="button"
                        onClick={() => setInstructions((current) => `${current}${current ? " " : ""}${suggestion}`.slice(0, 300))}
                        className="rounded-full border border-line bg-white px-2.5 py-1 text-[10px] font-semibold text-muted hover:border-brand-300 hover:text-brand-800"
                      >
                        + {suggestion}
                      </button>
                    ))}
                  </div>
                  <p className="rounded-lg bg-brand-50/70 p-3 text-[10px] leading-4 text-brand-900">
                    Do not share passwords, bank details or other sensitive information. This is an academic demo booking.
                  </p>
                </div>
              )}

              {step === 8 && (
                <div className="space-y-4">
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="rounded-xl border border-line p-4">
                      <p className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-wide text-muted">
                        <MapPin className="h-3 w-3" /> Service address
                      </p>
                      <p className="mt-2 text-xs font-extrabold">{selectedAddress?.label}</p>
                      <p className="mt-1 text-[11px] leading-5 text-muted">{selectedAddress ? composeAddress(selectedAddress) : "Not selected"}</p>
                      <button type="button" onClick={() => setStep(4)} className="mt-2 text-[10px] font-bold text-brand-700 hover:underline">
                        Change address
                      </button>
                    </div>
                    <div className="rounded-xl border border-line p-4">
                      <p className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-wide text-muted">
                        <Clock className="h-3 w-3" /> Date & time
                      </p>
                      <p className="mt-2 text-xs font-extrabold">{date}</p>
                      <p className="mt-1 text-[11px] text-muted">{timeSlot || "No slot selected"}</p>
                      <button type="button" onClick={() => setStep(5)} className="mt-2 text-[10px] font-bold text-brand-700 hover:underline">
                        Change schedule
                      </button>
                    </div>
                  </div>
                  <div className="rounded-xl border border-line">
                    <div className="border-b border-line bg-surface px-4 py-2.5 text-[10px] font-extrabold uppercase tracking-wide text-muted">
                      Services in this booking
                    </div>
                    {availableLines.map((line) => (
                      <div key={line.serviceId} className="flex items-center justify-between gap-3 border-b border-line px-4 py-3 last:border-0">
                        <div>
                          <p className="text-xs font-bold">{line.service.name}</p>
                          <p className="text-[10px] text-muted">
                            Qty {line.quantity} · {line.service.duration} · Cash after service
                          </p>
                        </div>
                        <span className="text-xs font-extrabold">{formatINR(line.service.price * line.quantity)}</span>
                      </div>
                    ))}
                  </div>
                  {instructions && (
                    <div className="rounded-xl border border-line p-4">
                      <p className="text-[10px] font-extrabold uppercase tracking-wide text-muted">Your instructions</p>
                      <p className="mt-1.5 text-[11px] leading-5 text-muted">{instructions}</p>
                    </div>
                  )}
                  <div className="flex items-center justify-between rounded-xl bg-surface px-4 py-3">
                    <span className="text-xs font-extrabold">Total payable in cash</span>
                    <span className="text-lg font-extrabold">{formatINR(total)}</span>
                  </div>
                </div>
              )}

              {step === 9 && (
                <div className="space-y-3">
                  <label className="flex cursor-pointer items-start gap-3 rounded-xl border-2 border-brand-500 bg-brand-50/70 p-4 ring-2 ring-brand-100">
                    <input type="radio" checked readOnly className="mt-1 h-4 w-4 accent-brand-700" />
                    <div className="flex-1">
                      <p className="flex items-center gap-2 text-sm font-extrabold">
                        <Banknote className="h-4 w-4 text-green-700" /> Cash After Service
                      </p>
                      <p className="mt-1 text-[11px] leading-5 text-muted">
                        Pay your service professional in cash after the work is successfully completed. This is the only
                        payment method available on WorkSaathi.
                      </p>
                    </div>
                    <span className="rounded-full bg-green-100 px-2 py-0.5 text-[9px] font-extrabold text-green-800">
                      Selected
                    </span>
                  </label>
                  <div className="rounded-xl border border-dashed border-line bg-surface p-4">
                    <p className="flex items-center gap-2 text-xs font-extrabold text-muted">
                      <LockKeyhole className="h-4 w-4" /> Online payment is intentionally disabled
                    </p>
                    <p className="mt-1.5 text-[11px] leading-5 text-muted">
                      UPI, cards, net banking and wallets are not supported in this frontend-only demonstration. No
                      advance payment is required to place a booking.
                    </p>
                  </div>
                  <div className="rounded-xl border border-line p-4">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold">Amount to pay after service</span>
                      <span className="text-lg font-extrabold">{formatINR(total)}</span>
                    </div>
                  </div>
                </div>
              )}

              {step === 10 && (
                <div className="space-y-4">
                  <div className="rounded-xl border border-line p-4">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-wide text-muted">Booking total</p>
                        <p className="text-2xl font-extrabold">{formatINR(total)}</p>
                      </div>
                      <span className="rounded-full bg-green-50 px-2.5 py-1 text-[10px] font-extrabold text-green-700">
                        Pay in cash later
                      </span>
                    </div>
                    <div className="mt-3 space-y-1.5 text-[11px] text-muted">
                      <p className="flex items-start gap-1.5">
                        <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                        {selectedAddress ? composeAddress(selectedAddress) : "Address not selected"}
                      </p>
                      <p className="flex items-center gap-1.5">
                        <CalendarDays className="h-3.5 w-3.5" /> {date} · {timeSlot}
                      </p>
                      <p className="flex items-center gap-1.5">
                        <Banknote className="h-3.5 w-3.5" /> Cash After Service
                      </p>
                    </div>
                  </div>
                  <label className="flex cursor-pointer items-start gap-2.5 rounded-xl bg-surface p-3">
                    <Checkbox checked={confirmed} onCheckedChange={(checked) => setConfirmed(checked === true)} className="mt-0.5" />
                    <span className="text-[11px] leading-5 text-muted">
                      I confirm that the services, address, date and time slot are correct. I understand that this is a
                      demo booking, that payment is in cash after service, and that the professional may confirm the final
                      scope on site.
                    </span>
                  </label>
                  <Button size="lg" className="w-full" onClick={handleConfirm} disabled={submitting || !confirmed}>
                    {submitting ? "Confirming…" : "Confirm booking"} <ArrowRight className="h-4 w-4" />
                  </Button>
                  <p className="text-center text-[10px] text-muted">
                    By confirming you accept our{" "}
                    <Link to="/terms-and-conditions" className="font-bold text-brand-700 hover:underline">
                      terms
                    </Link>{" "}
                    and{" "}
                    <Link to="/cancellation-policy" className="font-bold text-brand-700 hover:underline">
                      cancellation policy
                    </Link>
                    .
                  </p>
                </div>
              )}

              <div className="mt-6 flex items-center justify-between border-t border-line pt-4">
                <Button variant="outline" onClick={goBack} disabled={step === 1}>
                  <ArrowLeft className="h-4 w-4" /> Back
                </Button>
                {step < 10 ? (
                  <Button onClick={handleNext}>
                    Continue <ArrowRight className="h-4 w-4" />
                  </Button>
                ) : (
                  <span className="flex items-center gap-1.5 text-[10px] font-bold text-muted">
                    <ShieldCheck className="h-3.5 w-3.5" /> Final step
                  </span>
                )}
              </div>
            </div>
          </div>

          <aside>
            <div className="sticky top-28 space-y-4">
              <div className="rounded-2xl border border-line bg-white p-5 shadow-card">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-extrabold">Your booking</h2>
                  <span className="rounded-full bg-surface px-2 py-0.5 text-[9px] font-bold text-muted">
                    {availableLines.length} service{availableLines.length === 1 ? "" : "s"}
                  </span>
                </div>
                <div className="mt-3 max-h-56 space-y-2 overflow-y-auto pr-1">
                  {availableLines.map((line) => (
                    <div key={line.serviceId} className="flex justify-between gap-2 text-[11px]">
                      <span className="min-w-0 truncate text-muted">
                        {line.quantity} × {line.service.name}
                      </span>
                      <span className="shrink-0 font-bold">{formatINR(line.service.price * line.quantity)}</span>
                    </div>
                  ))}
                </div>
                <Separator className="my-3" />
                <div className="space-y-2 text-[11px]">
                  {savings > 0 && (
                    <div className="flex justify-between text-green-700">
                      <span>Savings</span>
                      <span className="font-bold">−{formatINR(savings)}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-muted">Visit & platform fee</span>
                    <span className="font-bold text-green-700">₹0</span>
                  </div>
                  <div className="flex items-baseline justify-between pt-1">
                    <span className="text-sm font-extrabold">Total</span>
                    <span className="text-xl font-extrabold">{formatINR(total)}</span>
                  </div>
                  <p className="text-[10px] leading-4 text-muted">Pay in cash after service. No advance payment.</p>
                </div>
              </div>

              <div className="rounded-2xl border border-line bg-surface p-4">
                <p className="text-[10px] font-extrabold uppercase tracking-wide text-muted">Current selections</p>
                <ul className="mt-2.5 space-y-2 text-[11px]">
                  <li className="flex items-start gap-2">
                    <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand-700" />
                    <span className="text-muted">
                      {selectedAddress ? `${selectedAddress.label}, ${selectedAddress.locality}` : "Address not selected"}
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CalendarDays className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand-700" />
                    <span className="text-muted">{date ? `${date}${timeSlot ? ` · ${timeSlot}` : ""}` : "Date not selected"}</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Banknote className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand-700" />
                    <span className="text-muted">Cash After Service</span>
                  </li>
                </ul>
              </div>

              <p className="px-1 text-[10px] leading-4 text-muted">
                Need help? Call {`+91 90000 24490`} between 7:00 AM and 9:00 PM. All bookings, names and payments in this
                application are fictional.
              </p>
            </div>
          </aside>
        </div>
      </div>

      <Dialog open={addressDialogOpen} onOpenChange={setAddressDialogOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>Add a service address</DialogTitle>
          </DialogHeader>
          {user && (
            <AddressForm
              userId={user.id}
              submitLabel="Save and use this address"
              onCancel={() => setAddressDialogOpen(false)}
              onSaved={(address: Address) => {
                setAddressId(address.id);
                setAddressDialogOpen(false);
              }}
            />
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
