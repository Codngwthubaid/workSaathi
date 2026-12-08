import { Link, useLocation } from "react-router-dom";
import { ArrowLeft, Compass, Home, Search, Store, UsersRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SearchBar } from "@/components/layout/SearchBar";

export default function NotFoundPage() {
  const location = useLocation();

  return (
    <div className="container-page py-12 sm:py-16">
      <div className="mx-auto max-w-3xl text-center">
        <div className="relative mx-auto flex h-24 w-24 items-center justify-center rounded-3xl bg-brand-50 text-brand-700">
          <Compass className="h-11 w-11" />
          <span className="absolute -right-2 -top-2 flex h-8 w-8 items-center justify-center rounded-full bg-ink text-[11px] font-extrabold text-white">
            404
          </span>
        </div>
        <p className="eyebrow mt-6">Lost in Rampur?</p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">
          This page couldn’t be found
        </h1>
        <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-muted">
          The link may be outdated, the service may have moved, or the address may have a small typo. No problem — let’s
          get you back to trusted local help.
        </p>
        <p className="mx-auto mt-2 max-w-xl break-all rounded-lg bg-surface px-3 py-2 font-mono text-[10px] text-muted">
          Requested path: {location.pathname}
        </p>

        <div className="mx-auto mt-7 max-w-lg">
          <SearchBar placeholder="Search for a service, e.g. tap repair or AC service" />
        </div>

        <div className="mt-7 flex flex-wrap justify-center gap-2">
          <Button asChild>
            <Link to="/">
              <Home className="h-4 w-4" /> Back to homepage
            </Link>
          </Button>
          <Button asChild variant="outline">
            <Link to="/services">
              <Search className="h-4 w-4" /> Browse all services
            </Link>
          </Button>
          <Button variant="ghost" onClick={() => window.history.back()}>
            <ArrowLeft className="h-4 w-4" /> Go back
          </Button>
        </div>

        <div className="mt-10 grid gap-3 text-left sm:grid-cols-3">
          {[
            {
              icon: Search,
              title: "Find a service",
              description: "Browse 130+ home services across nine categories.",
              to: "/services",
              cta: "View services",
            },
            {
              icon: UsersRound,
              title: "Hire shop staff",
              description: "Explore verified demo workers in Rampur.",
              to: "/hire-staff",
              cta: "Hire staff",
            },
            {
              icon: Store,
              title: "My bookings",
              description: "Track an existing booking or download a receipt.",
              to: "/my-bookings",
              cta: "Open bookings",
            },
          ].map((item) => (
            <Link
              key={item.title}
              to={item.to}
              className="group rounded-2xl border border-line bg-white p-4 transition-colors hover:border-brand-200 hover:bg-brand-50/30"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-50 text-brand-700">
                <item.icon className="h-4 w-4" />
              </span>
              <h2 className="mt-3 text-xs font-extrabold">{item.title}</h2>
              <p className="mt-1 text-[11px] leading-5 text-muted">{item.description}</p>
              <span className="mt-2 inline-flex items-center gap-1 text-[10px] font-extrabold text-brand-700">
                {item.cta} →
              </span>
            </Link>
          ))}
        </div>

        <p className="mt-8 text-[10px] text-muted">
          If you followed a link from inside WorkSaathi, the page may not be part of this academic demo build.
        </p>
      </div>
    </div>
  );
}
