import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowRight,
  BadgeCheck,
  Banknote,
  CalendarCheck,
  Check,
  CheckCircle2,
  ChevronRight,
  Clock,
  Heart,
  Home,
  Info,
  MapPin,
  MessageSquareQuote,
  PackageCheck,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Star,
  Truck,
  UserCheck,
  UsersRound,
  X,
  XCircle,
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { toast } from "sonner";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { SafeImage } from "@/components/common/SafeImage";
import { Rating } from "@/components/common/Rating";
import { EmptyState } from "@/components/common/EmptyState";
import { ServiceCard } from "@/components/services/ServiceCard";
import { useDataStore } from "@/stores/dataStore";
import { useCartStore } from "@/stores/cartStore";
import { useFavouriteStore } from "@/stores/favouriteStore";
import { useRecentlyViewedStore } from "@/stores/recentStore";
import {
  formatDate,
  formatINR,
  getDiscountPercent,
  getInitials,
} from "@/lib/utils";

const workSteps = [
  {
    title: "Booking & confirmation",
    description: "Choose a date and time slot, share service notes and receive your WorkSaathi booking ID.",
  },
  {
    title: "Pre-visit contact",
    description: "Your assigned professional calls before arriving and confirms the reported issue and scope.",
  },
  {
    title: "Inspection & approval",
    description: "The professional inspects the job, explains any extras and gets your approval before proceeding.",
  },
  {
    title: "Completion & payment",
    description: "Work is completed, tested and shown to you. Then you pay the agreed amount in cash after service.",
  },
];

const safetyPoints = [
  "Professionals switch off the relevant power or water supply before beginning work.",
  "Children and pets should be kept away from the immediate work area.",
  "Any additional cost for parts or materials must be approved by you first.",
  "WorkSaathi demo bookings are fictional and no real home visit takes place.",
];

const categoryFaq: Record<string, { q: string; a: string }[]> = {
  cat_cleaning: [
    { q: "Do I need to arrange cleaning supplies?", a: "No. Standard cleaning supplies are included in the listed scope. If you require a specific chemical or machine for heavy stains, mention it in your booking notes for an updated quote." },
    { q: "How much area does one booking cover?", a: "Each service page lists the typical scope and duration. For larger homes, multiple units or combined services, add the appropriate quantity or book a custom cleaning service." },
  ],
  cat_electrical: [
    { q: "Will the professional bring spare parts?", a: "Basic tools and fasteners are included. Fixtures, fans, switches, MCBs and replacement wire are charged separately after inspection and your approval." },
    { q: "Is it safe to book an electrical repair?", a: "Our demo professionals follow a safety-first process. For real-world electrical work, always use a licensed electrician. This application is for demonstration only." },
  ],
  cat_plumbing: [
    { q: "Are spare parts included?", a: "Labour and standard sealing materials are included. Taps, pipes, valves and other replacement parts are extra and approved before work begins." },
    { q: "Can you fix concealed pipe leaks?", a: "This service covers accessible leaks. Concealed pipeline work may require a specialist inspection and small civil work, which is excluded from the listed price." },
  ],
  cat_appliance: [
    { q: "Is the inspection fee adjusted in the repair bill?", a: "The listed starting price includes a diagnostic visit and standard labour. Spare parts are extra. Any adjustment depends on the final approved repair scope." },
    { q: "Do you offer a warranty on spare parts?", a: "Labour workmanship is covered by the stated demo warranty. Spare parts carry the applicable manufacturer warranty where provided." },
  ],
  cat_carpentry: [
    { q: "Can the carpenter bring new wood or hardware?", a: "The visit includes standard labour and basic fasteners. New wood, laminate, hinges, channels and decorative hardware are quoted separately." },
    { q: "Can I book multiple furniture repairs in one visit?", a: "Yes, add multiple quantities of this service or book a handyman visit. Share photos in the notes so the team can plan the right tools." },
  ],
  cat_painting: [
    { q: "Is paint included in the price?", a: "The listed price is a labour starting estimate. Paint, primer, putty and specialty materials are usually charged separately based on the chosen brand and area." },
    { q: "How long does painting take?", a: "A single room usually takes one working day after surface preparation. Larger homes take multiple days and require access during daytime hours." },
  ],
  cat_pest: [
    { q: "How long should we stay outside after treatment?", a: "We recommend vacating treated rooms for 2–4 hours and following the technician's demo advisory. Keep food, utensils and pets covered." },
    { q: "Does one treatment eliminate every pest?", a: "Results depend on the infestation and treatment. A follow-up may be recommended after 30 days. WorkSaathi demo terms are clearly displayed." },
  ],
  cat_maintenance: [
    { q: "What tools does the handyman bring?", a: "The professional brings basic hand tools, a drill and standard fasteners. Specialty parts, fixtures and materials should be arranged by you or quoted separately." },
    { q: "Can I combine small tasks?", a: "Yes. Add multiple quantities or describe up to three quick tasks in the booking notes. The professional will confirm what can be completed in the selected slot." },
  ],
  cat_installation: [
    { q: "What if my wall cannot support the installation?", a: "Safe mounting requires a suitable wall and fixing points. If the installation cannot proceed safely, the visit fee may still apply and alternative mounting may be quoted." },
    { q: "Is the product included?", a: "No. The appliance, fixture or product must be purchased separately. The price shown includes standard installation labour only." },
  ],
};

export default function ServiceDetailPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const services = useDataStore((state) => state.services);
  const categories = useDataStore((state) => state.categories);
  const reviews = useDataStore((state) => state.reviews);
  const professionals = useDataStore((state) => state.professionals);
  const bookings = useDataStore((state) => state.bookings);
  const service = services.find((entry) => entry.slug === slug);
  const addItem = useCartStore((state) => state.addItem);
  const cartItems = useCartStore((state) => state.items);
  const toggleFavourite = useFavouriteStore((state) => state.toggle);
  const isFavourite = useFavouriteStore((state) => state.serviceIds.includes(service?.id ?? ""));
  const addRecentlyViewed = useRecentlyViewedStore((state) => state.add);
  const [activeImage, setActiveImage] = useState(0);
  const [reviewLimit, setReviewLimit] = useState(4);

  useEffect(() => {
    if (service) {
      addRecentlyViewed(service.id);
      setActiveImage(0);
      setReviewLimit(4);
    }
  }, [service, addRecentlyViewed]);

  const category = categories.find((entry) => entry.id === service?.categoryId);
  const serviceReviews = useMemo(
    () =>
      reviews
        .filter((review) => review.serviceId === service?.id)
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()),
    [reviews, service?.id],
  );
  const relatedServices = useMemo(
    () =>
      services
        .filter((entry) => entry.categoryId === service?.categoryId && entry.id !== service?.id)
        .slice(0, 4),
    [services, service],
  );
  const categoryProfessionals = useMemo(
    () => professionals.filter((professional) => professional.categoryId === service?.categoryId).slice(0, 3),
    [professionals, service?.categoryId],
  );
  const bookedCount = useMemo(
    () => bookings.reduce((count, booking) => count + booking.services.filter((item) => item.serviceId === service?.id).length, 0),
    [bookings, service?.id],
  );

  if (!service) {
    return (
      <div className="container-page py-16">
        <EmptyState
          icon={PackageCheck}
          title="Service not found"
          description="This service may have been removed or the link is incorrect. Explore other trusted services available in Rampur."
          actionLabel="Browse all services"
          onAction={() => navigate("/services")}
        />
      </div>
    );
  }

  const discount = getDiscountPercent(service.originalPrice, service.price);
  const inCart = cartItems.some((item) => item.serviceId === service.id);
  const faqs = [
    ...(categoryFaq[service.categoryId] ?? []),
    {
      q: "What is the cancellation policy?",
      a: "You can cancel an upcoming booking from My Bookings before it is completed. Completed bookings cannot be cancelled. See our cancellation policy for demo terms.",
    },
    {
      q: "How do I pay for this service?",
      a: "Cash After Service is the only payment method. Pay the professional directly in cash after inspecting the completed work. No online payment is accepted in this demo.",
    },
    {
      q: "Which areas of Rampur are covered?",
      a: "Service is available in selected Rampur localities only. Choose a supported address with PIN code 244901, 244921 or 244922 at checkout.",
    },
  ];

  const handleAdd = () => {
    if (!service.available) {
      toast.error("This service is currently unavailable.");
      return;
    }
    addItem(service.id);
    toast.success(inCart ? "Quantity updated in cart" : `${service.name} added to cart`);
  };

  const handleBookNow = () => {
    if (!service.available) {
      toast.error("This service is currently unavailable.");
      return;
    }
    if (!inCart) addItem(service.id);
    navigate("/checkout");
  };

  return (
    <>
      <div className="border-b border-line bg-white">
        <div className="container-page py-3">
          <nav className="flex flex-wrap items-center gap-1.5 text-[11px] text-muted" aria-label="Breadcrumb">
            <Link to="/" className="inline-flex items-center gap-1 hover:text-brand-700">
              <Home className="h-3 w-3" /> Home
            </Link>
            <ChevronRight className="h-3 w-3" />
            <Link to="/services" className="hover:text-brand-700">
              Services
            </Link>
            <ChevronRight className="h-3 w-3" />
            {category && (
              <>
                <Link to={`/services/category/${category.slug}`} className="hover:text-brand-700">
                  {category.name}
                </Link>
                <ChevronRight className="h-3 w-3" />
              </>
            )}
            <span className="truncate font-semibold text-ink">{service.name}</span>
          </nav>
        </div>
      </div>

      <div className="container-page py-6 lg:py-8">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_360px]">
          <div className="min-w-0">
            <div className="grid gap-2 sm:grid-cols-[1.55fr_1fr]">
              <Dialog>
                <DialogTrigger asChild>
                  <button
                    type="button"
                    className="group relative aspect-[16/11] overflow-hidden rounded-2xl bg-surface text-left sm:aspect-auto sm:h-[370px]"
                    aria-label="Open service image gallery"
                  >
                    <SafeImage
                      src={service.images[activeImage] || service.image}
                      alt={`${service.name} service image ${activeImage + 1}`}
                      className="h-full w-full transition-transform duration-500 group-hover:scale-[1.02]"
                    />
                    <span className="absolute bottom-3 right-3 rounded-lg bg-ink/75 px-2.5 py-1 text-[10px] font-bold text-white backdrop-blur">
                      View gallery ({service.images.length})
                    </span>
                  </button>
                </DialogTrigger>
                <DialogContent className="max-w-4xl p-2 sm:p-3">
                  <DialogTitle className="sr-only">{service.name} gallery</DialogTitle>
                  <div className="space-y-2">
                    <SafeImage
                      src={service.images[activeImage] || service.image}
                      alt={service.name}
                      className="max-h-[70vh] w-full rounded-xl object-contain bg-surface"
                    />
                    <div className="flex gap-2 overflow-x-auto p-1">
                      {service.images.map((image, index) => (
                        <button
                          key={image + index}
                          type="button"
                          onClick={() => setActiveImage(index)}
                          className={`h-14 w-20 shrink-0 overflow-hidden rounded-lg border-2 ${
                            activeImage === index ? "border-brand-600" : "border-transparent"
                          }`}
                        >
                          <SafeImage src={image} alt={`Thumbnail ${index + 1}`} className="h-full w-full" />
                        </button>
                      ))}
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
              <div className="hidden grid-rows-2 gap-2 sm:grid">
                {service.images.slice(1, 3).map((image, index) => (
                  <button
                    key={image + index}
                    type="button"
                    onClick={() => setActiveImage(index + 1)}
                    className="relative h-[181px] overflow-hidden rounded-2xl"
                  >
                    <SafeImage src={image} alt={`${service.name} detail ${index + 2}`} className="h-full w-full" />
                    {index === 1 && (
                      <span className="absolute inset-0 flex items-center justify-center bg-ink/35 text-xs font-extrabold text-white">
                        +{Math.max(service.images.length - 3, 0)} more photos
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-5 flex flex-col gap-3 border-b border-line pb-6 sm:flex-row sm:items-start sm:justify-between">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  {category && (
                    <Link
                      to={`/services/category/${category.slug}`}
                      className="rounded-full bg-brand-50 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wide text-brand-700"
                    >
                      {category.shortName}
                    </Link>
                  )}
                  {service.popular && (
                    <Badge className="gap-1">
                      <Sparkles className="h-3 w-3" /> Popular in Rampur
                    </Badge>
                  )}
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-bold ${
                      service.available ? "bg-green-50 text-green-700" : "bg-red-50 text-red-700"
                    }`}
                  >
                    <span className={`h-1.5 w-1.5 rounded-full ${service.available ? "bg-green-600" : "bg-red-600"}`} />
                    {service.available ? "Available for booking" : "Currently unavailable"}
                  </span>
                </div>
                <h1 className="mt-3 text-2xl font-extrabold tracking-tight sm:text-3xl">{service.name}</h1>
                <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">{service.shortDescription}</p>
                <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-muted">
                  <span className="flex items-center gap-1.5 font-semibold">
                    <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                    <span className="font-extrabold text-ink">{service.rating}</span> ({service.reviewCount} ratings)
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5" /> {service.duration}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <CalendarCheck className="h-3.5 w-3.5" /> {bookedCount} demo bookings
                  </span>
                  {bookingCountLabel(bookedCount) && (
                    <span className="flex items-center gap-1.5">
                      <UsersRound className="h-3.5 w-3.5" /> {bookingCountLabel(bookedCount)}
                    </span>
                  )}
                </div>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  const added = toggleFavourite(service.id);
                  toast.success(added ? "Saved to favourites" : "Removed from favourites");
                }}
                className={isFavourite ? "border-red-200 bg-red-50 text-red-600" : ""}
              >
                <Heart className={`h-3.5 w-3.5 ${isFavourite ? "fill-red-500" : ""}`} />
                {isFavourite ? "Saved" : "Save"}
              </Button>
            </div>

            <div className="mt-6 grid gap-3 sm:grid-cols-3">
              {[
                { icon: ShieldCheck, title: "Background-verified demo pro", text: "Clear verification status" },
                { icon: Banknote, title: "Cash after service", text: "No online payment" },
                { icon: ShieldCheck, title: "Workmanship warranty", text: service.warranty },
              ].map((item) => (
                <div key={item.title} className="rounded-xl border border-line bg-surface/60 p-3">
                  <item.icon className="h-4 w-4 text-brand-700" />
                  <p className="mt-2 text-xs font-extrabold">{item.title}</p>
                  <p className="mt-0.5 text-[10px] leading-4 text-muted">{item.text}</p>
                </div>
              ))}
            </div>

            <section className="mt-8" id="overview">
              <h2 className="heading-md">About this service</h2>
              <p className="mt-3 text-sm leading-7 text-muted">{service.description}</p>
              <div className="mt-4 rounded-xl border border-brand-100 bg-brand-50/60 p-4">
                <p className="flex items-start gap-2 text-xs leading-5 text-brand-900">
                  <Info className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>
                    <span className="font-extrabold">Pricing note:</span> {service.priceNote}. Starting prices are
                    illustrative for Rampur and may change after on-site inspection.
                  </span>
                </p>
              </div>
            </section>

            <div className="mt-7 grid gap-4 sm:grid-cols-2">
              <section className="rounded-2xl border border-line bg-white p-4">
                <h2 className="flex items-center gap-2 text-sm font-extrabold">
                  <CheckCircle2 className="h-4 w-4 text-green-600" /> What's included
                </h2>
                <ul className="mt-3 space-y-2.5">
                  {service.includedWork.map((item) => (
                    <li key={item} className="flex items-start gap-2 text-xs leading-5 text-muted">
                      <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-green-600" />
                      {item}
                    </li>
                  ))}
                </ul>
              </section>
              <section className="rounded-2xl border border-line bg-white p-4">
                <h2 className="flex items-center gap-2 text-sm font-extrabold">
                  <XCircle className="h-4 w-4 text-red-500" /> Not included
                </h2>
                <ul className="mt-3 space-y-2.5">
                  {service.excludedWork.map((item) => (
                    <li key={item} className="flex items-start gap-2 text-xs leading-5 text-muted">
                      <X className="mt-0.5 h-3.5 w-3.5 shrink-0 text-red-500" />
                      {item}
                    </li>
                  ))}
                </ul>
              </section>
            </div>

            <section className="mt-7">
              <h2 className="heading-md">How the visit works</h2>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {workSteps.map((step, index) => (
                  <div key={step.title} className="flex gap-3 rounded-xl border border-line p-3.5">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-[11px] font-extrabold text-brand-700">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <div>
                      <p className="text-xs font-extrabold">{step.title}</p>
                      <p className="mt-1 text-[11px] leading-5 text-muted">{step.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section className="mt-7 grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-line bg-white p-4">
                <h2 className="flex items-center gap-2 text-sm font-extrabold">
                  <Info className="h-4 w-4 text-brand-700" /> Before the visit
                </h2>
                <ul className="mt-3 space-y-2">
                  {service.instructions.map((item) => (
                    <li key={item} className="flex items-start gap-2 text-xs leading-5 text-muted">
                      <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-brand-500" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4">
                <h2 className="flex items-center gap-2 text-sm font-extrabold text-amber-900">
                  <ShieldCheck className="h-4 w-4" /> Safety information
                </h2>
                <ul className="mt-3 space-y-2">
                  {safetyPoints.map((item) => (
                    <li key={item} className="flex items-start gap-2 text-xs leading-5 text-amber-800">
                      <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-amber-600" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </section>

            <section className="mt-8">
              <div className="flex items-center justify-between">
                <h2 className="heading-md">Available professionals</h2>
                <span className="text-[10px] font-bold uppercase tracking-wide text-muted">Demo profiles</span>
              </div>
              <p className="mt-1 text-xs text-muted">Professionals currently available for this category in Rampur.</p>
              <div className="mt-4 grid gap-3 sm:grid-cols-3">
                {categoryProfessionals.map((professional) => (
                  <div key={professional.id} className="rounded-2xl border border-line bg-white p-4">
                    <div className="flex items-start gap-3">
                      <div className="relative">
                        <Avatar className="h-12 w-12">
                          <AvatarImage src={professional.avatar} alt={professional.name} />
                          <AvatarFallback>{getInitials(professional.name)}</AvatarFallback>
                        </Avatar>
                        <span
                          className={`absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-white ${
                            professional.available ? "bg-emerald-500" : "bg-neutral-400"
                          }`}
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1">
                          <p className="truncate text-xs font-extrabold">{professional.name}</p>
                          {professional.verified && <BadgeCheck className="h-3.5 w-3.5 shrink-0 text-brand-600" />}
                        </div>
                        <p className="mt-0.5 text-[10px] text-muted">
                          {professional.experienceYears} yrs · {professional.completedJobs} jobs
                        </p>
                        <Rating rating={professional.rating} reviewCount={professional.reviewCount} />
                      </div>
                    </div>
                    <div className="mt-3 flex items-center justify-between gap-2 border-t border-line pt-2.5">
                      <span className="flex items-center gap-1 text-[10px] text-muted">
                        <MapPin className="h-3 w-3" /> {professional.locality}
                      </span>
                      <span
                        className={`text-[10px] font-bold ${
                          professional.available ? "text-green-700" : "text-muted"
                        }`}
                      >
                        {professional.available ? "Available" : "Busy"}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section className="mt-8" id="reviews">
              <div className="flex flex-col gap-4 rounded-2xl border border-line bg-surface p-5 sm:flex-row sm:items-center">
                <div className="text-center sm:w-40 sm:border-r sm:border-line">
                  <p className="text-4xl font-extrabold">{service.rating.toFixed(1)}</p>
                  <div className="mt-1 flex justify-center gap-0.5">
                    {Array.from({ length: 5 }).map((_, index) => (
                      <Star
                        key={index}
                        className={`h-4 w-4 ${
                          index < Math.round(service.rating) ? "fill-amber-400 text-amber-400" : "text-neutral-300"
                        }`}
                      />
                    ))}
                  </div>
                  <p className="mt-1 text-[10px] text-muted">{service.reviewCount} demo ratings</p>
                </div>
                <div className="flex-1">
                  <h2 className="text-sm font-extrabold">Customer reviews</h2>
                  <p className="mt-1 text-xs leading-5 text-muted">
                    Reviews are collected only after a completed booking. Seed reviews below are fictional and linked to
                    completed demo bookings.
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2 text-[10px] font-semibold text-muted">
                    <span className="rounded-full bg-white px-2 py-1">{serviceReviews.length} written reviews</span>
                    <span className="rounded-full bg-white px-2 py-1">Verified booking reviews</span>
                  </div>
                </div>
              </div>

              <div className="mt-4 space-y-3">
                {serviceReviews.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-line p-6 text-center">
                    <MessageSquareQuote className="mx-auto h-6 w-6 text-muted" />
                    <p className="mt-2 text-sm font-bold">No written reviews yet</p>
                    <p className="mt-1 text-xs text-muted">
                      This service has aggregate demo ratings but no written review in the current seed set. Be the first
                      after your completed booking.
                    </p>
                  </div>
                ) : (
                  serviceReviews.slice(0, reviewLimit).map((review) => (
                    <div key={review.id} className="rounded-2xl border border-line bg-white p-4">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-2.5">
                          <Avatar className="h-9 w-9">
                            <AvatarImage src={review.userAvatar} alt={review.userName} />
                            <AvatarFallback>{getInitials(review.userName)}</AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="text-xs font-extrabold">{review.userName}</p>
                            <p className="text-[10px] text-muted">
                              {formatDistanceToNow(new Date(review.createdAt), { addSuffix: true })}
                            </p>
                          </div>
                        </div>
                        <div className="flex gap-0.5">
                          {Array.from({ length: 5 }).map((_, index) => (
                            <Star
                              key={index}
                              className={`h-3 w-3 ${
                                index < review.rating ? "fill-amber-400 text-amber-400" : "text-neutral-300"
                              }`}
                            />
                          ))}
                        </div>
                      </div>
                      {review.title && <p className="mt-3 text-xs font-extrabold">{review.title}</p>}
                      <p className="mt-1.5 text-xs leading-6 text-muted">{review.comment}</p>
                      <p className="mt-2 flex items-center gap-1 text-[10px] font-semibold text-green-700">
                        <BadgeCheck className="h-3 w-3" /> Verified demo booking · {review.bookingId}
                      </p>
                    </div>
                  ))
                )}
                {serviceReviews.length > reviewLimit && (
                  <Button variant="outline" className="w-full" onClick={() => setReviewLimit((limit) => limit + 5)}>
                    Show more reviews
                  </Button>
                )}
              </div>
            </section>

            <section className="mt-8">
              <h2 className="heading-md">Frequently asked questions</h2>
              <div className="mt-3 rounded-2xl border border-line bg-white px-4">
                <Accordion type="single" collapsible>
                  {faqs.map((faq, index) => (
                    <AccordionItem key={faq.q} value={`faq-${index}`}>
                      <AccordionTrigger>{faq.q}</AccordionTrigger>
                      <AccordionContent>{faq.a}</AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
              </div>
            </section>

            <section className="mt-8">
              <div className="flex items-end justify-between">
                <h2 className="heading-md">You may also like</h2>
                <Link
                  to={category ? `/services/category/${category.slug}` : "/services"}
                  className="text-xs font-bold text-brand-700"
                >
                  View category
                </Link>
              </div>
              <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {relatedServices.map((related) => (
                  <ServiceCard key={related.id} service={related} compact categoryName={category?.shortName} />
                ))}
              </div>
            </section>
          </div>

          <aside className="relative">
            <div className="sticky top-28 space-y-4">
              <div className="rounded-2xl border border-line bg-white p-5 shadow-lift">
                <div className="flex items-baseline justify-between gap-2">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-muted">Starting price</p>
                    <div className="mt-1 flex items-baseline gap-2">
                      <span className="text-3xl font-extrabold text-ink">{formatINR(service.price)}</span>
                      {service.originalPrice > service.price && (
                        <span className="text-sm text-muted line-through">{formatINR(service.originalPrice)}</span>
                      )}
                    </div>
                  </div>
                  {discount > 0 && <Badge variant="success">{discount}% off</Badge>}
                </div>
                <p className="mt-1 text-[10px] font-medium text-muted">{service.priceNote}</p>

                <div className="mt-4 space-y-2.5 rounded-xl bg-surface p-3">
                  <div className="flex items-center justify-between gap-2 text-[11px]">
                    <span className="text-muted">Service base price</span>
                    <span className="font-bold">{formatINR(service.price)}</span>
                  </div>
                  {service.originalPrice > service.price && (
                    <div className="flex items-center justify-between gap-2 text-[11px]">
                      <span className="text-muted">Demo discount</span>
                      <span className="font-bold text-green-700">-{formatINR(service.originalPrice - service.price)}</span>
                    </div>
                  )}
                  <div className="flex items-center justify-between gap-2 text-[11px]">
                    <span className="text-muted">Platform fee</span>
                    <span className="font-bold text-green-700">₹0</span>
                  </div>
                  <Separator />
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-extrabold">Estimated total</span>
                    <span className="font-extrabold">{formatINR(service.price)}</span>
                  </div>
                  <p className="text-[9px] leading-4 text-muted">
                    Materials and spare parts are extra. Taxes included in demo prices. Final scope confirmed after
                    inspection.
                  </p>
                </div>

                <div className="mt-4 space-y-2">
                  <div className="flex items-center gap-2 text-[11px] text-muted">
                    <Clock className="h-3.5 w-3.5 text-brand-700" /> Estimated duration: <span className="font-bold text-ink">{service.duration}</span>
                  </div>
                  <div className="flex items-center gap-2 text-[11px] text-muted">
                    <Banknote className="h-3.5 w-3.5 text-brand-700" /> Cash After Service only
                  </div>
                  <div className="flex items-center gap-2 text-[11px] text-muted">
                    <ShieldCheck className="h-3.5 w-3.5 text-brand-700" /> {service.warranty}
                  </div>
                </div>

                <Button className="mt-5 w-full" size="lg" onClick={handleBookNow} disabled={!service.available}>
                  Book Now <ArrowRight className="h-4 w-4" />
                </Button>
                <Button
                  variant="outline"
                  className="mt-2 w-full"
                  onClick={handleAdd}
                  disabled={!service.available}
                >
                  <ShoppingBag className="h-4 w-4" /> {inCart ? "Add another" : "Add to Cart"}
                </Button>
                <p className="mt-3 text-center text-[10px] text-muted">
                  No advance payment. Pay your professional in cash after service.
                </p>
              </div>

              <div className="rounded-2xl border border-line bg-surface p-4">
                <p className="flex items-center gap-2 text-xs font-extrabold">
                  <UserCheck className="h-4 w-4 text-brand-700" /> What happens next?
                </p>
                <ol className="mt-3 space-y-2.5">
                  {["Choose an address, date and time at checkout", "A professional is assigned to your booking", "Pay cash only after the work is completed"].map(
                    (item, index) => (
                      <li key={item} className="flex gap-2 text-[11px] leading-5 text-muted">
                        <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white text-[9px] font-extrabold text-brand-700">
                          {index + 1}
                        </span>
                        {item}
                      </li>
                    ),
                  )}
                </ol>
              </div>

              <div className="flex items-center gap-3 rounded-2xl border border-line bg-white p-4">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-green-50 text-green-700">
                  <Truck className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-xs font-extrabold">Local Rampur service</p>
                  <p className="text-[10px] text-muted">Selected localities only · 244901</p>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>

      <div className="sticky bottom-16 z-20 border-t border-line bg-white p-3 shadow-[0_-4px_16px_rgba(0,0,0,0.06)] lg:hidden">
        <div className="flex items-center gap-3">
          <div className="min-w-0 flex-1">
            <p className="text-[10px] font-semibold text-muted">Starting at</p>
            <p className="text-lg font-extrabold">{formatINR(service.price)}</p>
          </div>
          <Button variant="outline" size="sm" onClick={handleAdd} disabled={!service.available}>
            Add to cart
          </Button>
          <Button size="sm" onClick={handleBookNow} disabled={!service.available}>
            Book Now
          </Button>
        </div>
      </div>
    </>
  );
}

function bookingCountLabel(count: number) {
  if (count >= 20) return "Popular this month";
  if (count >= 8) return "Booked often";
  return null;
}
