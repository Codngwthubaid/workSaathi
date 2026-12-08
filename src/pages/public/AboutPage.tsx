import { Link } from "react-router-dom";
import {
  ArrowRight,
  BadgeCheck,
  Banknote,
  Building2,
  CalendarCheck,
  CheckCircle2,
  HeartHandshake,
  MapPin,
  ShieldCheck,
  Sparkles,
  Store,
  Target,
  UsersRound,
  Wrench,
} from "lucide-react";
import { SITE, RAM_PUR_LOCALITIES } from "@/constants";
import { SafeImage } from "@/components/common/SafeImage";
import { SectionHeading } from "@/components/common/SectionHeading";
import { Button } from "@/components/ui/button";
import { useDataStore } from "@/stores/dataStore";

const demoTags = [
  "Frontend-only academic build",
  "LocalStorage data",
  "Cash After Service",
  "No external APIs",
  "Rampur-first design",
];

export default function AboutPage() {  const services = useDataStore((state) => state.services);
  const categories = useDataStore((state) => state.categories);
  const professionals = useDataStore((state) => state.professionals);
  const workers = useDataStore((state) => state.workers);

  return (
    <>
      <section className="relative overflow-hidden border-b border-line bg-surface">
        <div className="absolute inset-0 bg-hero-grid opacity-60" aria-hidden />
        <div className="container-page relative py-10 sm:py-14">
          <div className="grid items-center gap-8 lg:grid-cols-[1.1fr_1fr]">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-brand-200 bg-white px-3 py-1 text-[10px] font-extrabold uppercase tracking-wide text-brand-800">
                <MapPin className="h-3.5 w-3.5" /> Made for Rampur, Made for You
              </span>
              <h1 className="heading-xl mt-4">
                A trusted local partner for <span className="text-brand-700">homes and shops</span> in Rampur.
              </h1>
              <p className="mt-4 max-w-xl text-sm leading-7 text-muted">
                WorkSaathi is a hyperlocal marketplace that connects Rampur residents with skilled service professionals,
                and local shop owners with dependable temporary or long-term staff. Transparent prices, clear schedules
                and cash after service — designed around the way our city actually works.
              </p>
              <div className="mt-5 flex flex-wrap gap-2">
                <Button asChild size="lg">
                  <Link to="/services">
                    Explore home services <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
                <Button asChild variant="outline" size="lg">
                  <Link to="/hire-staff">
                    <Store className="h-4 w-4" /> Hire shop staff
                  </Link>
                </Button>
              </div>
              <div className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-[10px] font-semibold text-muted">
                <span className="flex items-center gap-1.5">
                  <ShieldCheck className="h-3.5 w-3.5 text-green-600" /> Verified demo professionals
                </span>
                <span className="flex items-center gap-1.5">
                  <Banknote className="h-3.5 w-3.5 text-green-600" /> Cash after service only
                </span>
                <span className="flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-brand-700" /> Rampur-only service area
                </span>
              </div>
            </div>
            <div className="relative">
              <div className="grid grid-cols-2 gap-2">
                <SafeImage
                  src="/images/services/electrician-1.jpg"
                  alt="Electrician at work in Rampur"
                  className="h-48 w-full rounded-2xl"
                />
                <SafeImage
                  src="/images/services/cleaning-2.jpg"
                  alt="Home cleaning professional"
                  className="mt-6 h-48 w-full rounded-2xl"
                />
                <SafeImage
                  src="/images/services/plumbing-2.jpg"
                  alt="Plumber repairing a tap"
                  className="h-40 w-full rounded-2xl"
                />
                <SafeImage
                  src="/images/services/shop-1.jpg"
                  alt="Local shop owner in Rampur"
                  className="mt-2 h-40 w-full rounded-2xl"
                />
              </div>
              <div className="absolute -bottom-3 left-1/2 flex -translate-x-1/2 items-center gap-2 rounded-xl border border-line bg-white px-3 py-2 shadow-lift">
                <span className="flex -space-x-2">
                  {professionals.slice(0, 3).map((professional) => (
                    <span key={professional.id} className="h-6 w-6 overflow-hidden rounded-full border-2 border-white">
                      <SafeImage src={professional.avatar} alt={professional.name} className="h-full w-full" />
                    </span>
                  ))}
                </span>
                <span className="text-[10px] font-extrabold">
                  {professionals.length} local professionals <span className="font-medium text-muted">in the demo</span>
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="container-page section-space">
        <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr]">
          <div>
            <p className="eyebrow mb-2">Our story</p>
            <h2 className="heading-lg">Built from a simple Rampur problem.</h2>
            <div className="mt-4 space-y-3 text-sm leading-7 text-muted">
              <p>
                Finding a reliable electrician, plumber or cleaner in Rampur often depends on word of mouth. Prices are
                unclear, availability is uncertain and follow-up is difficult. At the same time, local shops struggle to
                find trustworthy staff for a busy weekend, a festival rush or a permanent counter role.
              </p>
              <p>
                WorkSaathi brings both sides into one clean, transparent marketplace. Customers browse real service scopes
                and starting prices; shop owners browse worker profiles with skills, availability and expected wages.
                Every booking and hiring request is recorded, trackable and paid in cash after the work is agreed.
              </p>
              <p>
                This build is an independent final-year academic project. The design, data and user experience are
                modelled on a real marketplace, while every name, price and transaction remains fictional.
              </p>
            </div>
            <div className="mt-5 flex flex-wrap gap-1.5">
              {demoTags.map((tag) => (
                <span key={tag} className="rounded-full bg-surface px-2.5 py-1 text-[10px] font-semibold text-muted">
                  {tag}
                </span>
              ))}
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {[
              {
                icon: Target,
                title: "Problem",
                text: "Unverified local providers, unclear pricing, no booking record and no easy way to compare availability.",
                tone: "border-amber-200 bg-amber-50 text-amber-800",
              },
              {
                icon: Sparkles,
                title: "Solution",
                text: "A single Rampur-focused marketplace for service discovery, transparent booking and local staff hiring.",
                tone: "border-brand-200 bg-brand-50 text-brand-800",
              },
              {
                icon: HeartHandshake,
                title: "Promise",
                text: "Clear scope, honest starting prices, no advance payment and cash only after the service is completed.",
                tone: "border-green-200 bg-green-50 text-green-800",
              },
              {
                icon: Building2,
                title: "For business",
                text: "Shop owners can post a hiring request, review local workers and agree wages directly and fairly.",
                tone: "border-blue-200 bg-blue-50 text-blue-800",
              },
            ].map((item) => (
              <div key={item.title} className={`rounded-2xl border p-4 ${item.tone}`}>
                <item.icon className="h-5 w-5" />
                <p className="mt-2 text-xs font-extrabold">{item.title}</p>
                <p className="mt-1 text-[11px] leading-5 opacity-80">{item.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="border-y border-line bg-white">
        <div className="container-page py-10">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { value: "9", label: "Service categories", note: "Plumbing to pest control" },
              { value: `${services.length}+`, label: "Transparent services", note: "Realistic Rampur pricing" },
              { value: `${professionals.length}`, label: "Local professionals", note: "Fictional demo profiles" },
              { value: `${workers.length}`, label: "Shop workers", note: "16 staff categories" },
            ].map((stat) => (
              <div key={stat.label} className="rounded-2xl bg-surface p-5 text-center">
                <p className="text-3xl font-extrabold text-brand-700">{stat.value}</p>
                <p className="mt-1 text-xs font-extrabold">{stat.label}</p>
                <p className="mt-0.5 text-[10px] text-muted">{stat.note}</p>
              </div>
            ))}
          </div>
          <p className="mt-3 text-center text-[10px] text-muted">
            Counts are calculated from the locally seeded demo data and may change as records are added or removed.
          </p>
        </div>
      </section>

      <section className="container-page section-space">
        <SectionHeading
          eyebrow="What we offer"
          title="One platform, two local needs"
          subtitle="Home services for residents and dependable staff for shops — both built around Rampur’s neighbourhoods and cash-first habits."
        />
        <div className="mt-6 grid gap-5 lg:grid-cols-2">
          <div className="overflow-hidden rounded-2xl border border-line bg-white">
            <SafeImage src="/images/services/cleaning-1.jpg" alt="Home services in Rampur" className="h-44 w-full" />
            <div className="p-5">
              <p className="flex items-center gap-2 text-sm font-extrabold">
                <Wrench className="h-4 w-4 text-brand-700" /> Home services at your doorstep
              </p>
              <p className="mt-1.5 text-xs leading-6 text-muted">
                Browse {categories.length} categories and {services.length}+ services with clearly stated inclusions,
                exclusions, duration, warranty and starting price. Add multiple services to one visit, choose a slot and
                pay cash after the work is shown to you.
              </p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {categories.slice(0, 6).map((category) => (
                  <Link
                    key={category.id}
                    to={`/services/category/${category.slug}`}
                    className="rounded-full bg-surface px-2.5 py-1 text-[10px] font-semibold text-muted transition-colors hover:bg-brand-50 hover:text-brand-800"
                  >
                    {category.shortName}
                  </Link>
                ))}
              </div>
              <Button asChild variant="outline" size="sm" className="mt-4">
                <Link to="/services">
                  Explore services <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </Button>
            </div>
          </div>
          <div className="overflow-hidden rounded-2xl border border-line bg-white">
            <SafeImage src="/images/services/shop-1.jpg" alt="Shop staff hiring in Rampur" className="h-44 w-full" />
            <div className="p-5">
              <p className="flex items-center gap-2 text-sm font-extrabold">
                <UsersRound className="h-4 w-4 text-brand-700" /> WorkSaathi for Business
              </p>
              <p className="mt-1.5 text-xs leading-6 text-muted">
                Find shop helpers, cashiers, sales assistants, delivery helpers and more from your own neighbourhood.
                Filter by skills, locality and availability, then post a hiring request with your schedule, duties and
                proposed cash wages.
              </p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {["Shop Helper", "Cashier", "Sales Assistant", "Cleaning Staff", "Security Guard"].map((role) => (
                  <span key={role} className="rounded-full bg-surface px-2.5 py-1 text-[10px] font-semibold text-muted">
                    {role}
                  </span>
                ))}
              </div>
              <Button asChild variant="outline" size="sm" className="mt-4">
                <Link to="/hire-staff">
                  Hire local staff <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      <section className="border-y border-line bg-surface">
        <div className="container-page section-space">
          <SectionHeading
            eyebrow="How it works"
            title="Simple for customers. Clear for shops."
            subtitle="Every step is visible, and every payment is cash after the agreed work is complete."
          />
          <div className="mt-6 grid gap-4 lg:grid-cols-2">
            <div className="rounded-2xl border border-line bg-white p-5">
              <p className="flex items-center gap-2 text-sm font-extrabold">
                <CalendarCheck className="h-4 w-4 text-brand-700" /> Booking a home service
              </p>
              <ol className="mt-3 space-y-3">
                {[
                  "Choose a service and review the full scope, price note and duration.",
                  "Add it to your cart, sign in and select a saved Rampur address.",
                  "Pick a future date and an available two-hour slot.",
                  "Review your details and confirm Cash After Service.",
                  "Track the booking and pay cash only after the work is completed.",
                ].map((step, index) => (
                  <li key={step} className="flex gap-2.5">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-50 text-[10px] font-extrabold text-brand-700">
                      {index + 1}
                    </span>
                    <p className="text-[11px] leading-5 text-muted">{step}</p>
                  </li>
                ))}
              </ol>
            </div>
            <div className="rounded-2xl border border-line bg-white p-5">
              <p className="flex items-center gap-2 text-sm font-extrabold">
                <Store className="h-4 w-4 text-brand-700" /> Hiring shop staff
              </p>
              <ol className="mt-3 space-y-3">
                {[
                  "Browse workers by category, locality, skills and availability.",
                  "Open a profile to review experience, languages and expected wages.",
                  "Post a hiring request with schedule, duties and proposed cash wages.",
                  "WorkSaathi reviews the request and coordinates a suitable local worker.",
                  "Confirm terms, begin work and settle wages directly in cash.",
                ].map((step, index) => (
                  <li key={step} className="flex gap-2.5">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-50 text-[10px] font-extrabold text-brand-700">
                      {index + 1}
                    </span>
                    <p className="text-[11px] leading-5 text-muted">{step}</p>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </section>

      <section className="container-page section-space">
        <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
          <div>
            <p className="eyebrow mb-2">Why WorkSaathi</p>
            <h2 className="heading-lg">The standards we designed for</h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {[
                { icon: BadgeCheck, title: "Clear profiles", text: "Skills, experience, locality and languages shown upfront." },
                { icon: Banknote, title: "Cash after service", text: "No advance payment, no online checkout, no hidden gateway." },
                { icon: ShieldCheck, title: "Safety first", text: "Scope, exclusions and safety notes are visible before booking." },
                { icon: MapPin, title: "Local by design", text: "Rampur localities and PIN codes only, never a generic nationwide list." },
                { icon: CalendarCheck, title: "Trackable records", text: "Bookings and hiring requests keep a full local status history." },
                { icon: CheckCircle2, title: "No fake urgency", text: "Honest demo labels, realistic availability and no invented live counters." },
              ].map((value) => (
                <div key={value.title} className="rounded-xl border border-line p-3.5">
                  <value.icon className="h-4 w-4 text-brand-700" />
                  <p className="mt-2 text-xs font-extrabold">{value.title}</p>
                  <p className="mt-0.5 text-[10px] leading-4 text-muted">{value.text}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="rounded-2xl border border-line bg-white p-5">
            <p className="flex items-center gap-2 text-sm font-extrabold">
              <MapPin className="h-4 w-4 text-brand-700" /> Proudly Rampur
            </p>
            <p className="mt-1.5 text-xs leading-6 text-muted">
              {SITE.name} is designed for Rampur, Uttar Pradesh — from Civil Lines and Shahabad Gate to Jwala Nagar,
              Ganj, Chowk, Meston Ganj, Nala Par and beyond. We list only the localities that the demo can actually serve.
            </p>
            <div className="mt-3 grid grid-cols-2 gap-x-3 gap-y-1.5">
              {RAM_PUR_LOCALITIES.map((locality) => (
                <Link
                  key={locality}
                  to="/services"
                  className="flex items-center gap-1.5 text-[10px] font-semibold text-muted hover:text-brand-800"
                >
                  <span className="h-1 w-1 rounded-full bg-brand-400" /> {locality}
                </Link>
              ))}
            </div>
            <div className="mt-4 rounded-xl bg-surface p-3">
              <p className="text-[10px] font-extrabold uppercase tracking-wide text-muted">Demo contact</p>
              <p className="mt-1 text-[11px] font-semibold">{SITE.address}</p>
              <p className="text-[10px] text-muted">
                {SITE.supportPhone} · {SITE.supportEmail}
              </p>
            </div>
            <Button asChild variant="outline" size="sm" className="mt-3 w-full">
              <Link to="/contact">Talk to the demo team</Link>
            </Button>
          </div>
        </div>
      </section>

      <section className="container-page pb-12">
        <div className="rounded-2xl border border-brand-100 bg-brand-50 p-6 text-center sm:p-8">
          <h2 className="text-xl font-extrabold text-brand-950">Made for Rampur, Made for You.</h2>
          <p className="mx-auto mt-2 max-w-xl text-xs leading-6 text-brand-900/70">
            WorkSaathi is an independent academic demonstration project. All professionals, workers, bookings and reviews
            are fictional. No real home visit, employment or payment takes place.
          </p>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            <Button asChild>
              <Link to="/services">Book a service</Link>
            </Button>
            <Button asChild variant="outline" className="bg-white">
              <Link to="/faq">Read FAQs</Link>
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}
