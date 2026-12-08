import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  BadgeCheck,
  Banknote,
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  Clock3,
  Headphones,
  HeartHandshake,
  MapPin,
  Quote,
  Search,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Star,
  Store,
  UsersRound,
  Wallet,
  Wrench,
} from "lucide-react";
import { toast } from "sonner";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { SectionHeading } from "@/components/common/SectionHeading";
import { CategoryIcon } from "@/components/common/CategoryIcon";
import { SafeImage } from "@/components/common/SafeImage";
import { Rating } from "@/components/common/Rating";
import { ServiceCard, ServiceCardSkeleton } from "@/components/services/ServiceCard";
import { CategoryCard } from "@/components/services/CategoryCard";
import { SearchBar } from "@/components/layout/SearchBar";
import { useDataStore } from "@/stores/dataStore";
import { useCurrentUser } from "@/stores/authStore";
import { useTranslate } from "@/hooks/useApp";
import { useRecentlyViewedStore } from "@/stores/recentStore";
import { RAM_PUR_LOCALITIES, SITE } from "@/constants";
import { formatDate, formatINR, getInitials } from "@/lib/utils";
import type { Banner, Booking, Worker } from "@/types";

const categorySpotlightIcons = [
  { icon: Sparkles, label: "Deep cleaning" },
  { icon: Wrench, label: "Quick fixes" },
  { icon: ShieldCheck, label: "Checked pros" },
];

function PromoCarousel({ banners }: { banners: Banner[] }) {
  const [index, setIndex] = useState(0);
  const activeBanners = banners.filter((banner) => banner.active);
  const slide = activeBanners[index % Math.max(activeBanners.length, 1)];

  useEffect(() => {
    if (activeBanners.length < 2) return;
    const timer = window.setInterval(() => {
      setIndex((current) => (current + 1) % activeBanners.length);
    }, 6500);
    return () => window.clearInterval(timer);
  }, [activeBanners.length]);

  if (!slide) return null;

  const theme =
    slide.theme === "green"
      ? "bg-[#EDF8F0]"
      : slide.theme === "amber"
        ? "bg-[#FFF7E8]"
        : slide.theme === "navy"
          ? "bg-[#EFF3F9]"
          : "bg-brand-50";

  return (
    <section className="container-page pt-8 md:pt-10" aria-label="Promotional offers">
      <div className={`relative overflow-hidden rounded-3xl ${theme}`}>
        <AnimatePresence mode="wait">
          <motion.div
            key={slide.id}
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -24 }}
            transition={{ duration: 0.35, ease: "easeOut" }}
            className="grid min-h-[250px] grid-cols-1 sm:grid-cols-[1.15fr_0.85fr]"
          >
            <div className="flex flex-col justify-center p-6 sm:p-9 lg:p-11">
              <span className="mb-3 inline-flex w-fit items-center gap-1.5 rounded-full bg-white/80 px-3 py-1 text-[10px] font-extrabold uppercase tracking-[0.14em] text-brand-800">
                <Sparkles className="h-3 w-3" /> Rampur special
              </span>
              <h2 className="max-w-lg text-2xl font-extrabold leading-tight text-ink sm:text-[28px]">
                {slide.title}
              </h2>
              <p className="mt-2 max-w-xl text-sm leading-6 text-muted">{slide.subtitle}</p>
              <div className="mt-5 flex flex-wrap items-center gap-3">
                <Button asChild size="sm" className="rounded-lg">
                  <Link to={slide.link}>
                    {slide.cta} <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </Button>
                <Link to="/services" className="text-xs font-bold text-muted underline-offset-4 hover:text-ink hover:underline">
                  Browse all services
                </Link>
              </div>
            </div>
            <div className="relative hidden sm:block">
              <SafeImage src={slide.image} alt={slide.title} className="h-full min-h-[250px] w-full" />
              <div className="absolute inset-0 bg-gradient-to-r from-white/20 via-transparent to-transparent" />
              <div className="absolute bottom-4 right-4 rounded-xl bg-white/95 px-3 py-2 shadow-card backdrop-blur">
                <p className="text-[10px] font-bold uppercase tracking-wide text-muted">Book with confidence</p>
                <p className="mt-0.5 text-xs font-extrabold text-ink">Cash after service · Verified pros</p>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
        {activeBanners.length > 1 && (
          <>
            <div className="absolute bottom-4 left-6 flex gap-1.5 sm:left-9 lg:left-11">
              {activeBanners.map((banner, bannerIndex) => (
                <button
                  key={banner.id}
                  type="button"
                  aria-label={`Show promotion ${bannerIndex + 1}`}
                  onClick={() => setIndex(bannerIndex)}
                  className={`h-1.5 rounded-full transition-all ${
                    bannerIndex === index % activeBanners.length ? "w-6 bg-brand-700" : "w-1.5 bg-brand-300"
                  }`}
                />
              ))}
            </div>
            <div className="absolute right-4 top-4 hidden items-center gap-1 sm:flex">
              <button
                type="button"
                aria-label="Previous promotion"
                onClick={() => setIndex((current) => (current - 1 + activeBanners.length) % activeBanners.length)}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-ink shadow-sm transition-colors hover:bg-white"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                aria-label="Next promotion"
                onClick={() => setIndex((current) => (current + 1) % activeBanners.length)}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-ink shadow-sm transition-colors hover:bg-white"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </>
        )}
      </div>
    </section>
  );
}

const howItWorks = [
  {
    icon: Search,
    title: "Choose your service",
    description: "Browse 130+ home services or search for exactly what you need in Rampur.",
  },
  {
    icon: CalendarDays,
    title: "Pick date & time",
    description: "Select a convenient slot, add your address and tell us about the job.",
  },
  {
    icon: BadgeCheck,
    title: "Verified pro arrives",
    description: "A local professional visits, confirms the scope and completes the work.",
  },
  {
    icon: Banknote,
    title: "Pay cash after service",
    description: "Inspect the finished work, then pay your professional directly in cash.",
  },
];

const whyUs = [
  {
    icon: ShieldCheck,
    title: "Verified local professionals",
    description: "Every demo professional is clearly marked verified, with skills and local experience listed.",
  },
  {
    icon: Wallet,
    title: "Transparent starting prices",
    description: "See the starting price, service inclusions and material exclusions before you book.",
  },
  {
    icon: MapPin,
    title: "Built for Rampur only",
    description: "Local localities, local professionals and local shop staffing — no out-of-city bookings.",
  },
  {
    icon: Banknote,
    title: "Cash after service",
    description: "No online payment gateway. Pay in cash only after you are satisfied with the completed work.",
  },
  {
    icon: Headphones,
    title: "Demo support, real care",
    description: "A clearly labelled demo support centre helps with booking and hiring questions.",
  },
  {
    icon: UsersRound,
    title: "One platform for hiring",
    description: "Shop owners can request helpers, cashiers, sales assistants and more from the neighbourhood.",
  },
];

const workerPreview = (workers: Worker[]) =>
  workers.filter((worker) => worker.availability === "Available").slice(0, 3);

export default function HomePage() {
  const navigate = useNavigate();
  const t = useTranslate();
  const user = useCurrentUser();
  const services = useDataStore((state) => state.services);
  const categories = useDataStore((state) => state.categories);
  const banners = useDataStore((state) => state.banners);
  const reviews = useDataStore((state) => state.reviews);
  const workers = useDataStore((state) => state.workers);
  const professionals = useDataStore((state) => state.professionals);
  const bookings = useDataStore((state) => state.bookings);
  const faqs = useDataStore((state) => state.faqs);
  const hydrated = useDataStore((state) => state.hydrated);
  const recentServiceIds = useRecentlyViewedStore((state) => state.serviceIds);

  const categoryMap = useMemo(() => new Map(categories.map((category) => [category.id, category])), [categories]);
  const serviceMap = useMemo(() => new Map(services.map((service) => [service.id, service])), [services]);
  const bookingCounts = useMemo(() => {
    const counts = new Map<string, number>();
    bookings.forEach((booking) => {
      booking.services.forEach((item) => counts.set(item.serviceId, (counts.get(item.serviceId) ?? 0) + item.quantity));
    });
    return counts;
  }, [bookings]);

  const mostBooked = useMemo(
    () =>
      [...services]
        .filter((service) => service.available)
        .sort((a, b) => (bookingCounts.get(b.id) ?? 0) - (bookingCounts.get(a.id) ?? 0) || b.rating - a.rating)
        .slice(0, 4),
    [services, bookingCounts],
  );

  const userBookings = useMemo(
    () => (user ? bookings.filter((booking) => booking.userId === user.id) : []),
    [bookings, user],
  );

  const recommended = useMemo(() => {
    if (!userBookings.length) {
      return [...services]
        .filter((service) => service.available && service.rating >= 4.6)
        .sort((a, b) => b.reviewCount - a.reviewCount)
        .slice(0, 4);
    }
    const categoryFrequency = new Map<string, number>();
    userBookings.forEach((booking) => {
      booking.services.forEach((item) => {
        const service = serviceMap.get(item.serviceId);
        if (service) categoryFrequency.set(service.categoryId, (categoryFrequency.get(service.categoryId) ?? 0) + 1);
      });
    });
    const bookedServiceIds = new Set(userBookings.flatMap((booking) => booking.services.map((item) => item.serviceId)));
    const preferredCategory = [...categoryFrequency.entries()].sort((a, b) => b[1] - a[1])[0]?.[0];
    const recommendations = services.filter(
      (service) =>
        service.available &&
        (service.categoryId === preferredCategory || !preferredCategory) &&
        !bookedServiceIds.has(service.id),
    );
    return [...recommendations, ...services.filter((service) => service.available)]
      .filter((service, index, array) => array.findIndex((item) => item.id === service.id) === index)
      .slice(0, 4);
  }, [services, serviceMap, userBookings]);

  const cleaningServices = useMemo(
    () =>
      services
        .filter((service) => ["cat_cleaning", "cat_maintenance"].includes(service.categoryId) && service.popular)
        .slice(0, 4),
    [services],
  );

  const applianceServices = useMemo(
    () => services.filter((service) => service.categoryId === "cat_appliance").slice(0, 4),
    [services],
  );

  const featuredCategories = useMemo(
    () =>
      ["cat_plumbing", "cat_electrical", "cat_carpentry"]
        .map((id) => categories.find((category) => category.id === id))
        .filter(Boolean) as typeof categories,
    [categories],
  );

  const availableProfessionals = useMemo(
    () => professionals.filter((professional) => professional.available).slice(0, 5),
    [professionals],
  );

  const testimonials = useMemo(
    () =>
      [...reviews]
        .filter((review) => review.rating === 5)
        .sort((a, b) => b.comment.length - a.comment.length)
        .slice(0, 3),
    [reviews],
  );

  const recentServices = useMemo(
    () => recentServiceIds.map((id) => serviceMap.get(id)).filter(Boolean).slice(0, 4),
    [recentServiceIds, serviceMap],
  );

  const previewWorkers = useMemo(() => workerPreview(workers), [workers]);

  const [topServices, setTopServices] = useState<Record<string, string>>({});
  useEffect(() => {
    const next: Record<string, string> = {};
    featuredCategories.forEach((category) => {
      const top = services.find((service) => service.categoryId === category.id && service.popular);
      if (top) next[category.id] = top.slug;
    });
    setTopServices(next);
  }, [featuredCategories, services]);

  if (!hydrated) {
    return (
      <div className="container-page space-y-6 py-10">
        <div className="h-12 w-2/3 animate-pulse rounded-xl bg-neutral-200/70" />
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="h-80 animate-pulse rounded-2xl bg-neutral-200/70" />
          <div className="h-80 animate-pulse rounded-2xl bg-neutral-200/70" />
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <ServiceCardSkeleton key={index} />
          ))}
        </div>
      </div>
    );
  }

  return (
    <>
      <section className="relative overflow-hidden border-b border-line bg-[#FAFAFC]">
        <div className="pointer-events-none absolute inset-0 bg-hero-grid opacity-60 [mask-image:linear-gradient(to_bottom,black,transparent_85%)]" />
        <div className="container-page relative grid gap-10 py-9 md:py-12 lg:grid-cols-[1.03fr_0.97fr] lg:items-center lg:gap-12">
          <div>
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-brand-100 bg-white px-3 py-1.5 text-[11px] font-bold text-brand-800 shadow-sm">
              <MapPin className="h-3.5 w-3.5" />
              Rampur, Uttar Pradesh · 244901
              <span className="h-1 w-1 rounded-full bg-brand-300" />
              <span className="text-muted">Local experts</span>
            </div>
            <h1 className="max-w-xl text-[36px] font-extrabold leading-[1.08] tracking-[-0.03em] text-ink sm:text-[44px] lg:text-[50px]">
              {t("home.hero.title")}
            </h1>
            <p className="mt-4 max-w-lg text-[15px] leading-7 text-muted sm:text-base">{t("home.hero.subtitle")}</p>

            <div className="mt-6 max-w-xl">
              <SearchBar
                placeholder={t("home.hero.searchPlaceholder")}
                className="[&_form]:h-12 [&_form]:rounded-2xl [&_form]:border-brand-100 [&_form]:shadow-card"
              />
            </div>

            <div className="mt-5 max-w-xl">
              <div className="mb-2 flex items-center justify-between">
                <p className="text-[11px] font-extrabold uppercase tracking-[0.12em] text-muted">
                  Or pick a category
                </p>
                <Link to="/services" className="text-[11px] font-bold text-brand-700 hover:text-brand-900">
                  All services →
                </Link>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {categories.map((category) => (
                  <Link
                    key={category.id}
                    to={`/services/category/${category.slug}`}
                    className="group flex items-center gap-2 rounded-xl border border-line bg-white/80 px-2.5 py-2.5 text-left transition-all hover:border-brand-200 hover:bg-white hover:shadow-sm"
                  >
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-700 transition-colors group-hover:bg-brand-100">
                      <CategoryIcon icon={category.icon} className="h-3.5 w-3.5" />
                    </span>
                    <span className="min-w-0 truncate text-[11px] font-bold text-ink">{category.shortName}</span>
                  </Link>
                ))}
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-2.5">
              <Button asChild size="lg" className="rounded-xl px-6">
                <Link to="/services">{t("common.bookNow")}</Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="rounded-xl bg-white px-5">
                <Link to="/hire-staff">
                  <UsersRound className="h-4 w-4" /> Hire shop staff
                </Link>
              </Button>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2">
              {[
                { icon: BadgeCheck, label: t("home.trust.verified") },
                { icon: Wallet, label: t("home.trust.pricing") },
                { icon: Banknote, label: t("home.trust.cash") },
              ].map((item) => (
                <div key={item.label} className="flex items-center gap-1.5 text-[11px] font-semibold text-muted">
                  <item.icon className="h-3.5 w-3.5 text-brand-700" />
                  {item.label}
                </div>
              ))}
            </div>
            <p className="mt-2 text-[9px] font-semibold uppercase tracking-wider text-muted/60">
              Trust indicators reflect illustrative demo data
            </p>
          </div>

          <div className="relative hidden lg:block">
            <div className="grid h-[530px] grid-cols-12 grid-rows-2 gap-3">
              <Link
                to="/services/category/electrical-services"
                className="group relative col-span-6 row-span-2 overflow-hidden rounded-3xl bg-brand-100"
              >
                <SafeImage
                  src="/images/hero/hero-1.jpg"
                  alt="Electrician performing safe electrical repair at home"
                  className="h-full w-full transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ink/80 via-ink/5 to-transparent" />
                <div className="absolute inset-x-4 bottom-4">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-white/90 px-2.5 py-1 text-[10px] font-extrabold text-ink backdrop-blur">
                    <ShieldCheck className="h-3 w-3 text-brand-700" /> Electrical expert
                  </span>
                  <p className="mt-2 text-lg font-extrabold text-white">Safe fixes, neat finishes</p>
                  <p className="text-xs text-white/70">Fans, switches, wiring & more</p>
                </div>
              </Link>
              {[
                {
                  image: "/images/hero/hero-3.jpg",
                  alt: "Local cleaning professional deep cleaning a home",
                  label: "Home cleaning",
                  caption: "Deep clean starts at ₹499",
                  href: "/services/category/home-cleaning",
                },
                {
                  image: "/images/hero/hero-2.jpg",
                  alt: "Plumbing professional working with pipes and fittings",
                  label: "Plumbing",
                  caption: "Leak fixes from ₹399",
                  href: "/services/category/plumbing",
                },
                {
                  image: "/images/hero/hero-4.jpg",
                  alt: "Carpentry tools ready for furniture repair",
                  label: "Carpentry",
                  caption: "Furniture repair from ₹249",
                  href: "/services/category/carpentry",
                },
                {
                  image: "/images/hero/hero-5.jpg",
                  alt: "Appliance repair technician working on a household appliance",
                  label: "Appliance repair",
                  caption: "Verified repair experts",
                  href: "/services/category/appliance-repair",
                },
              ].map((tile) => (
                <Link
                  key={tile.label}
                  to={tile.href}
                  className="group relative col-span-3 overflow-hidden rounded-2xl bg-brand-100"
                >
                  <SafeImage
                    src={tile.image}
                    alt={tile.alt}
                    className="h-full w-full transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-ink/80 via-ink/5 to-transparent" />
                  <div className="absolute inset-x-3 bottom-3">
                    <p className="text-xs font-extrabold text-white">{tile.label}</p>
                    <p className="mt-0.5 text-[10px] text-white/65">{tile.caption}</p>
                  </div>
                </Link>
              ))}
            </div>
            <div className="absolute -left-5 bottom-8 flex items-center gap-3 rounded-2xl border border-line bg-white p-3 pr-4 shadow-lift">
              <div className="flex -space-x-2">
                {[
                  "/images/people/men/m16.jpg",
                  "/images/people/women/w14.jpg",
                  "/images/people/men/m8.jpg",
                ].map((avatar, index) => (
                  <Avatar key={avatar} className="h-8 w-8 border-2 border-white">
                    <AvatarImage src={avatar} alt={`Demo professional ${index + 1}`} />
                    <AvatarFallback>WS</AvatarFallback>
                  </Avatar>
                ))}
              </div>
              <div>
                <p className="flex items-center gap-1 text-xs font-extrabold">
                  <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" /> 4.8 demo rating
                </p>
                <p className="text-[10px] text-muted">Loved by local demo customers</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <PromoCarousel banners={banners} />

      <section className="container-page section-space">
        <SectionHeading
          eyebrow="Everything for your home"
          title={t("home.explore.title")}
          subtitle={t("home.explore.subtitle")}
          linkTo="/services"
          linkLabel="View all services"
        />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {categories.map((category) => (
            <CategoryCard key={category.id} category={category} className="min-h-[170px]" />
          ))}
          <Link
            to="/services"
            className="group flex min-h-[170px] flex-col justify-between rounded-2xl border border-brand-200 bg-brand-700 p-4 text-white transition-all hover:bg-brand-800"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/15">
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </span>
            <div>
              <p className="text-2xl font-extrabold">{services.length}+</p>
              <p className="mt-1 text-xs font-bold text-white/80">Explore every service in Rampur</p>
            </div>
          </Link>
        </div>
      </section>

      <section className="border-y border-line bg-surface">
        <div className="container-page section-space">
          <SectionHeading
            eyebrow="Rampur's favourites"
            title={t("home.mostBooked.title")}
            subtitle="The services local demo customers book most often, based on the latest booking activity."
            linkTo="/services"
            linkLabel="See all services"
          />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {mostBooked.map((service) => (
              <ServiceCard
                key={service.id}
                service={service}
                categoryName={categoryMap.get(service.categoryId)?.shortName}
              />
            ))}
          </div>
        </div>
      </section>

      <section className="container-page section-space">
        <SectionHeading
          eyebrow={user ? "Made for your home" : "Highly rated near you"}
          title={t("home.recommended.title")}
          subtitle={
            userBookings.length
              ? "Suggested from the categories and services you have booked before."
              : "Start with these top-rated services from trusted local professionals."
          }
          linkTo="/services"
          linkLabel="Browse recommendations"
        />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {recommended.map((service) => (
            <ServiceCard
              key={service.id}
              service={service}
              categoryName={categoryMap.get(service.categoryId)?.shortName}
            />
          ))}
        </div>
      </section>

      {recentServices.length > 0 && (
        <section className="container-page pb-2">
          <div className="rounded-2xl border border-line bg-white p-4 sm:p-5">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-sm font-extrabold">Recently viewed</h2>
              <Link to="/services" className="text-xs font-bold text-brand-700">
                Browse more
              </Link>
            </div>
            <div className="no-scrollbar flex gap-3 overflow-x-auto pb-1">
              {recentServices.map((service) =>
                service ? (
                  <Link
                    key={service.id}
                    to={`/services/${service.slug}`}
                    className="flex min-w-[240px] items-center gap-3 rounded-xl border border-line p-2.5 transition-colors hover:border-brand-200 hover:bg-brand-50/30"
                  >
                    <SafeImage src={service.image} alt="" className="h-12 w-12 rounded-lg" />
                    <span className="min-w-0">
                      <span className="block truncate text-xs font-bold">{service.name}</span>
                      <span className="mt-0.5 block text-[10px] text-muted">
                        From {formatINR(service.price)} · {service.duration}
                      </span>
                    </span>
                  </Link>
                ) : null,
              )}
            </div>
          </div>
        </section>
      )}

      <section className="container-page section-space">
        <SectionHeading
          eyebrow="Keep it fresh, keep it working"
          title="Cleaning & home maintenance"
          subtitle="From weekly upkeep to deep seasonal care — dependable help for the space you call home."
          linkTo="/services/category/home-cleaning"
          linkLabel="Explore cleaning"
        />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {cleaningServices.map((service) => (
            <ServiceCard key={service.id} service={service} compact categoryName={categoryMap.get(service.categoryId)?.shortName} />
          ))}
        </div>
        <div className="mt-5 grid gap-2 rounded-2xl border border-line bg-white p-4 sm:grid-cols-3">
          {categorySpotlightIcons.map((item) => (
            <div key={item.label} className="flex items-center gap-2.5 rounded-xl bg-surface px-3 py-2.5">
              <item.icon className="h-4 w-4 text-brand-700" />
              <span className="text-xs font-bold text-ink">{item.label}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="border-y border-line bg-[#FCFCFD]">
        <div className="container-page section-space">
          <SectionHeading
            eyebrow="Everyday experts"
            title="Electrician, plumber & carpenter"
            subtitle="One dependable team for leaks, loose wires, sticky doors and all those little jobs on your list."
            linkTo="/services"
          />
          <div className="grid gap-4 md:grid-cols-3">
            {featuredCategories.map((category) => {
              const topForCategory = services
                .filter((service) => service.categoryId === category.id)
                .slice(0, 3);
              return (
                <div key={category.id} className="overflow-hidden rounded-2xl border border-line bg-white shadow-card">
                  <Link to={`/services/category/${category.slug}`} className="group relative block h-44 overflow-hidden">
                    <SafeImage
                      src={category.image}
                      alt={category.name}
                      className="h-full w-full transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-ink/75 to-transparent" />
                    <div className="absolute inset-x-4 bottom-3 flex items-center gap-2 text-white">
                      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/15 backdrop-blur">
                        <CategoryIcon icon={category.icon} className="h-4 w-4" />
                      </span>
                      <span className="text-sm font-extrabold">{category.name}</span>
                    </div>
                  </Link>
                  <div className="p-4">
                    {topForCategory.map((service) => (
                      <Link
                        key={service.id}
                        to={`/services/${service.slug}`}
                        className="flex items-center justify-between gap-2 border-b border-line py-2.5 text-xs last:border-0"
                      >
                        <span className="font-semibold text-ink hover:text-brand-700">{service.name}</span>
                        <span className="shrink-0 font-bold text-muted">{formatINR(service.price)}</span>
                      </Link>
                    ))}
                    <Link
                      to={`/services/category/${category.slug}`}
                      className="mt-3 inline-flex items-center gap-1 text-xs font-extrabold text-brand-700"
                    >
                      View all {category.shortName.toLowerCase()} services <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="container-page section-space">
        <SectionHeading
          eyebrow="Cooling, cooking, washing"
          title="Appliance repair services"
          subtitle="Expert diagnosis for the machines that keep your home running. Spare parts are quoted separately before work."
          linkTo="/services/category/appliance-repair"
          linkLabel="All appliance repairs"
        />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {applianceServices.map((service) => (
            <ServiceCard key={service.id} service={service} compact categoryName="Appliance" />
          ))}
        </div>
      </section>

      <section className="container-page pb-4">
        <div className="overflow-hidden rounded-3xl bg-ink">
          <div className="grid lg:grid-cols-[1.08fr_0.92fr]">
            <div className="relative p-7 sm:p-9 lg:p-11">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-[10px] font-extrabold uppercase tracking-[0.14em] text-brand-200">
                <Store className="h-3 w-3" /> WorkSaathi for Business
              </span>
              <h2 className="mt-4 max-w-lg text-3xl font-extrabold leading-tight text-white sm:text-[34px]">
                {t("home.hiring.title")}
              </h2>
              <p className="mt-3 max-w-lg text-sm leading-6 text-white/60">{t("home.hiring.subtitle")}</p>
              <div className="mt-5 flex flex-wrap gap-2">
                {["Shop Helper", "Sales Assistant", "Cashier", "Storekeeper", "Delivery Assistant", "Office Assistant"].map(
                  (role) => (
                    <span key={role} className="rounded-full border border-white/15 px-2.5 py-1 text-[10px] font-bold text-white/75">
                      {role}
                    </span>
                  ),
                )}
              </div>
              <div className="mt-6 flex flex-wrap items-center gap-4">
                <Button asChild className="bg-white text-ink hover:bg-brand-50">
                  <Link to="/hire-staff">
                    Explore available staff <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
                <p className="text-[11px] text-white/50">
                  Request & agreement workflow · Wages paid directly in cash
                </p>
              </div>
            </div>
            <div className="border-t border-white/10 bg-white/[0.04] p-5 sm:p-7 lg:border-l lg:border-t-0">
              <div className="mb-3 flex items-center justify-between">
                <p className="text-[11px] font-extrabold uppercase tracking-wider text-white/50">Available this week</p>
                <Link to="/hire-staff" className="text-xs font-bold text-brand-300">
                  View all
                </Link>
              </div>
              <div className="space-y-2.5">
                {previewWorkers.map((worker) => (
                  <Link
                    key={worker.id}
                    to={`/workers/${worker.id}`}
                    className="flex items-center gap-3 rounded-xl bg-white/5 p-3 transition-colors hover:bg-white/10"
                  >
                    <Avatar className="h-10 w-10 border border-white/10">
                      <AvatarImage src={worker.avatar} alt={worker.fullName} />
                      <AvatarFallback>{getInitials(worker.fullName)}</AvatarFallback>
                    </Avatar>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-extrabold text-white">{worker.fullName}</p>
                      <p className="mt-0.5 text-[10px] text-white/50">
                        {worker.category} · {worker.locality}
                      </p>
                    </div>
                    <span className="rounded-full bg-emerald-400/15 px-2 py-1 text-[9px] font-extrabold text-emerald-300">
                      Available
                    </span>
                  </Link>
                ))}
              </div>
              <div className="mt-4 flex items-center gap-2.5 rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2.5">
                <UsersRound className="h-4 w-4 text-brand-300" />
                <p className="text-[10px] leading-4 text-white/55">
                  <span className="font-bold text-white">30+ demo worker profiles</span> across 16 shop roles. Verification is
                  simulated.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="border-y border-line bg-surface mt-12">
        <div className="container-page section-space">
          <SectionHeading
            eyebrow="Faces from your neighbourhood"
            title={t("home.professionals.title")}
            subtitle="Background-verified demo professionals serving different localities of Rampur. Availability updates with each visit."
            linkTo="/services"
          />
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {availableProfessionals.map((professional) => {
              const category = categoryMap.get(professional.categoryId);
              return (
                <div key={professional.id} className="rounded-2xl border border-line bg-white p-4 shadow-card">
                  <div className="relative mx-auto w-fit">
                    <Avatar className="h-16 w-16 border-2 border-brand-100">
                      <AvatarImage src={professional.avatar} alt={professional.name} />
                      <AvatarFallback>{getInitials(professional.name)}</AvatarFallback>
                    </Avatar>
                    <span className="absolute bottom-0 right-0 h-3.5 w-3.5 rounded-full border-2 border-white bg-emerald-500" />
                  </div>
                  <div className="mt-3 text-center">
                    <p className="truncate text-sm font-extrabold text-ink">{professional.name}</p>
                    <p className="mt-0.5 text-[11px] font-medium text-muted">{category?.shortName}</p>
                    <div className="mt-1.5 flex items-center justify-center gap-1">
                      <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                      <span className="text-xs font-bold">{professional.rating}</span>
                      <span className="text-[10px] text-muted">({professional.reviewCount})</span>
                    </div>
                    <p className="mt-1 flex items-center justify-center gap-1 text-[10px] text-muted">
                      <MapPin className="h-2.5 w-2.5" /> {professional.locality}
                    </p>
                  </div>
                  <Button asChild variant="outline" size="sm" className="mt-3 h-8 w-full rounded-lg text-[10px]">
                    <Link to={`/services/category/${category?.slug ?? "plumbing"}`}>Book this category</Link>
                  </Button>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section id="how-it-works" className="container-page section-space scroll-mt-28">
        <SectionHeading
          eyebrow="Simple from start to finish"
          title={t("home.how.title")}
          subtitle="Four clear steps, no guesswork and no online payment. Just local help, done right."
          align="center"
        />
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {howItWorks.map((step, index) => (
            <div key={step.title} className="relative rounded-2xl border border-line bg-white p-5">
              <div className="flex items-start justify-between">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
                  <step.icon className="h-5 w-5" />
                </span>
                <span className="text-3xl font-extrabold text-brand-100">0{index + 1}</span>
              </div>
              <h3 className="mt-4 text-sm font-extrabold">{step.title}</h3>
              <p className="mt-1.5 text-xs leading-5 text-muted">{step.description}</p>
            </div>
          ))}
        </div>
        <div className="mt-7 flex justify-center">
          <Button asChild>
            <Link to="/services">Find a trusted professional</Link>
          </Button>
        </div>
      </section>

      <section className="border-y border-line bg-ink">
        <div className="container-page section-space">
          <div className="grid gap-9 lg:grid-cols-[0.8fr_1.2fr] lg:gap-14">
            <div>
              <p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-brand-300">The WorkSaathi promise</p>
              <h2 className="mt-3 text-3xl font-extrabold leading-tight text-white sm:text-[34px]">{t("home.why.title")}</h2>
              <p className="mt-3 max-w-md text-sm leading-6 text-white/55">
                We built WorkSaathi around the way Rampur actually works — known faces, fair pricing and cash after a job
                well done.
              </p>
              <div className="mt-6 flex flex-wrap gap-4">
                {[
                  { value: `${services.length}+`, label: "demo services" },
                  { value: `${professionals.length}`, label: "demo professionals" },
                  { value: `${workers.length}`, label: "demo workers" },
                ].map((stat) => (
                  <div key={stat.label} className="rounded-xl border border-white/10 bg-white/5 px-4 py-3">
                    <p className="text-xl font-extrabold text-white">{stat.value}</p>
                    <p className="text-[10px] font-semibold text-white/45">{stat.label}</p>
                  </div>
                ))}
              </div>
            </div>
            <div className="grid gap-x-6 gap-y-6 sm:grid-cols-2">
              {whyUs.map((item) => (
                <div key={item.title} className="flex gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-600/20 text-brand-300">
                    <item.icon className="h-4 w-4" />
                  </span>
                  <div>
                    <h3 className="text-sm font-extrabold text-white">{item.title}</h3>
                    <p className="mt-1 text-xs leading-5 text-white/45">{item.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="container-page section-space">
        <SectionHeading
          eyebrow="Word around Rampur"
          title={t("home.testimonials.title")}
          subtitle="A selection of demo customer reviews pulled directly from completed bookings on the platform."
          align="center"
        />
        <div className="grid gap-4 md:grid-cols-3">
          {testimonials.map((review) => (
            <div key={review.id} className="flex h-full flex-col rounded-2xl border border-line bg-white p-5 shadow-card">
              <div className="flex items-center justify-between">
                <Quote className="h-7 w-7 text-brand-200" />
                <div className="flex gap-0.5">
                  {Array.from({ length: review.rating }).map((_, index) => (
                    <Star key={index} className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                  ))}
                </div>
              </div>
              <h3 className="mt-4 text-sm font-extrabold">{review.title}</h3>
              <p className="mt-2 flex-1 text-xs leading-6 text-muted">{review.comment}</p>
              <div className="mt-5 flex items-center gap-2.5 border-t border-line pt-4">
                <Avatar className="h-9 w-9">
                  <AvatarImage src={review.userAvatar} alt={review.userName} />
                  <AvatarFallback>{getInitials(review.userName)}</AvatarFallback>
                </Avatar>
                <div className="min-w-0">
                  <p className="truncate text-xs font-extrabold">{review.userName}</p>
                  <p className="truncate text-[10px] text-muted">Verified demo booking · {review.serviceId}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="border-y border-line bg-surface">
        <div className="container-page section-space">
          <div className="grid gap-8 lg:grid-cols-[0.85fr_1.15fr] lg:items-center">
            <div>
              <p className="eyebrow mb-2">Local by design</p>
              <h2 className="heading-lg">{t("home.areas.title")}</h2>
              <p className="mt-2 max-w-md text-sm leading-6 text-muted">
                WorkSaathi serves selected neighbourhoods across Rampur, Uttar Pradesh. Enter your PIN 244901 address at
                checkout to confirm availability.
              </p>
              <div className="mt-5 flex items-center gap-3 rounded-xl border border-line bg-white p-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-50 text-brand-700">
                  <MapPin className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-xs font-extrabold">Rampur service hub</p>
                  <p className="text-[10px] text-muted">Civil Lines, Rampur · 244901</p>
                </div>
                <Badge variant="success" className="ml-auto">
                  Active
                </Badge>
              </div>
              <p className="mt-4 text-[11px] leading-5 text-muted">
                Don’t see your locality?{" "}
                <Link to="/contact" className="font-bold text-brand-700 hover:underline">
                  Tell us where you are
                </Link>{" "}
                — we hope to expand soon. New-city bookings are not supported.
              </p>
            </div>
            <div className="rounded-2xl border border-line bg-white p-5 sm:p-6">
              <div className="mb-4 flex items-center justify-between">
                <h3 className="text-sm font-extrabold">Supported localities</h3>
                <span className="text-[10px] font-bold uppercase tracking-wider text-muted">{RAM_PUR_LOCALITIES.length} areas</span>
              </div>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {RAM_PUR_LOCALITIES.map((locality) => (
                  <button
                    key={locality}
                    type="button"
                    onClick={() => {
                      toast.success(`${locality} is covered by WorkSaathi demo service.`);
                      navigate("/services");
                    }}
                    className="flex items-center gap-2 rounded-lg border border-line px-3 py-2.5 text-left text-xs font-semibold text-ink transition-colors hover:border-brand-200 hover:bg-brand-50"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-success" />
                    {locality}
                  </button>
                ))}
              </div>
              <div className="mt-4 flex gap-2 rounded-xl bg-brand-50 px-3 py-2.5 text-[10px] leading-4 text-brand-900">
                <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                Only addresses in supported Rampur localities with PIN codes 244901 / 244921 / 244922 can complete checkout.
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="container-page section-space">
        <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <p className="eyebrow mb-2">Good to know</p>
            <h2 className="heading-lg">{t("home.faq.title")}</h2>
            <p className="mt-2 max-w-sm text-sm leading-6 text-muted">
              Quick answers about bookings, payments, hiring and service areas. For anything else, our demo support team
              is one message away.
            </p>
            <Button asChild variant="outline" className="mt-5">
              <Link to="/faq">
                See all FAQs <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
          <div className="rounded-2xl border border-line bg-white px-5 sm:px-6">
            <Accordion type="single" collapsible defaultValue={faqs[0]?.id}>
              {faqs.slice(0, 6).map((faq) => (
                <AccordionItem key={faq.id} value={faq.id}>
                  <AccordionTrigger>{faq.question}</AccordionTrigger>
                  <AccordionContent>{faq.answer}</AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </div>
      </section>

      <section className="container-page pb-16">
        <div className="relative overflow-hidden rounded-3xl bg-brand-700 px-6 py-10 text-center text-white sm:px-12 sm:py-12">
          <div className="pointer-events-none absolute inset-0 opacity-20 bg-hero-grid" />
          <div className="relative mx-auto max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-[10px] font-extrabold uppercase tracking-[0.15em] text-brand-100">
              <HeartHandshake className="h-3 w-3" /> Apne shehar, apne log
            </span>
            <h2 className="mt-4 text-3xl font-extrabold leading-tight sm:text-4xl">
              Something needs fixing? We know a local who can help.
            </h2>
            <p className="mt-3 text-sm leading-6 text-white/70">
              Browse {services.length}+ demo services for your home, or find dependable staff for your shop — all within
              Rampur.
            </p>
            <div className="mt-6 flex flex-col justify-center gap-2 sm:flex-row">
              <Button asChild className="bg-white text-brand-800 hover:bg-brand-50">
                <Link to="/services">
                  <ShoppingBag className="h-4 w-4" /> Book a home service
                </Link>
              </Button>
              <Button asChild variant="outline" className="border-white/30 bg-transparent text-white hover:bg-white/10 hover:text-white">
                <Link to="/hire-staff">
                  <UsersRound className="h-4 w-4" /> Hire shop staff
                </Link>
              </Button>
            </div>
            <p className="mt-5 text-[10px] text-white/45">
              WorkSaathi demo · Cash after service only · Available in selected Rampur localities
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
