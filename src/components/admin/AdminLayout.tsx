import { Suspense, useEffect, useMemo, useState } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import {
  ArrowUpRight,
  BadgeIndianRupee,
  CalendarCheck2,
  ChevronRight,
  ClipboardList,
  ExternalLink,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquareQuote,
  Search,
  Settings,
  ShieldCheck,
  Sparkles,
  Star,
  Store,
  Tags,
  Users,
  UsersRound,
  Wrench,
  X,
} from "lucide-react";
import { toast } from "sonner";
import type { LucideIcon } from "lucide-react";
import { useAuthStore, useCurrentUser } from "@/stores/authStore";
import { useDataStore } from "@/stores/dataStore";
import { Logo } from "@/components/common/Logo";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { cn, getInitials } from "@/lib/utils";

interface AdminNavItem {
  label: string;
  to: string;
  icon: LucideIcon;
  description: string;
  end?: boolean;
  badgeKey?: "pendingBookings" | "openHiring" | "unreadReviews";
}

export const adminNavGroups: { title: string; items: AdminNavItem[] }[] = [
  {
    title: "Overview",
    items: [
      {
        label: "Dashboard",
        to: "/admin",
        icon: LayoutDashboard,
        description: "Platform stats, trends and recent activity",
        end: true,
      },
    ],
  },
  {
    title: "People",
    items: [
      { label: "Users", to: "/admin/users", icon: Users, description: "Customers, shop owners and administrators" },
      {
        label: "Professionals",
        to: "/admin/professionals",
        icon: Wrench,
        description: "Service professionals and availability",
      },
      { label: "Workers", to: "/admin/workers", icon: UsersRound, description: "Shop workers available for hiring" },
    ],
  },
  {
    title: "Catalogue",
    items: [
      { label: "Services", to: "/admin/services", icon: Sparkles, description: "Service catalogue, pricing and availability" },
      { label: "Categories", to: "/admin/categories", icon: Tags, description: "Home service categories" },
      { label: "Banners", to: "/admin/banners", icon: Store, description: "Homepage promotional banners" },
    ],
  },
  {
    title: "Operations",
    items: [
      {
        label: "Bookings",
        to: "/admin/bookings",
        icon: CalendarCheck2,
        description: "Booking statuses, payments and assignments",
        badgeKey: "pendingBookings",
      },
      {
        label: "Hiring requests",
        to: "/admin/hiring-requests",
        icon: ClipboardList,
        description: "Shop staffing requests and worker assignment",
        badgeKey: "openHiring",
      },
      {
        label: "Reviews",
        to: "/admin/reviews",
        icon: MessageSquareQuote,
        description: "Customer ratings and written reviews",
        badgeKey: "unreadReviews",
      },
    ],
  },
  {
    title: "System",
    items: [
      { label: "Settings", to: "/admin/settings", icon: Settings, description: "Demo data, exports and platform health" },
    ],
  },
];

const flatNav = adminNavGroups.flatMap((group) => group.items);

function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const user = useCurrentUser();
  const bookings = useDataStore((state) => state.bookings);
  const hiringRequests = useDataStore((state) => state.hiringRequests);
  const reviews = useDataStore((state) => state.reviews);
  const logout = useAuthStore((state) => state.logout);
  const navigate = useNavigate();

  const counts = useMemo(
    () => ({
      pendingBookings: bookings.filter((booking) =>
        ["Pending", "Confirmed", "Professional Assigned", "On the Way", "In Progress"].includes(booking.status),
      ).length,
      openHiring: hiringRequests.filter((request) =>
        ["Requested", "Under Review", "Accepted", "Worker Assigned"].includes(request.status),
      ).length,
      unreadReviews: reviews.filter((review) => {
        const age = Date.now() - new Date(review.createdAt).getTime();
        return age < 1000 * 60 * 60 * 24 * 7;
      }).length,
    }),
    [bookings, hiringRequests, reviews],
  );

  const signOut = () => {
    logout();
    toast.success("Signed out of the admin demo.");
    navigate("/login");
  };

  return (
    <div className="flex h-full flex-col">
      <div className="flex h-16 shrink-0 items-center gap-2.5 border-b border-line px-5">
        <Logo />
        <Badge variant="outline" className="ml-auto border-brand-200 bg-brand-50 px-2 text-[8px] text-brand-800">
          ADMIN
        </Badge>
      </div>

      <div className="flex-1 overflow-y-auto px-3 py-4">
        {adminNavGroups.map((group) => (
          <div key={group.title} className="mb-4">
            <p className="px-2.5 pb-1.5 text-[9px] font-extrabold uppercase tracking-[0.14em] text-muted/70">
              {group.title}
            </p>
            <nav className="space-y-0.5">
              {group.items.map((item) => {
                const count = item.badgeKey ? counts[item.badgeKey] : 0;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    onClick={onNavigate}
                    className={({ isActive }) =>
                      cn(
                        "group flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-xs font-semibold transition-colors",
                        isActive
                          ? "bg-brand-700 text-white shadow-sm"
                          : "text-slate-600 hover:bg-surface hover:text-ink",
                      )
                    }
                  >
                    {({ isActive }) => (
                      <>
                        <item.icon className={cn("h-4 w-4 shrink-0", isActive ? "text-white" : "text-slate-400")} />
                        <span className="flex-1 truncate">{item.label}</span>
                        {count > 0 && (
                          <span
                            className={cn(
                              "rounded-full px-1.5 py-0.5 text-[8px] font-extrabold leading-none",
                              isActive ? "bg-white/20 text-white" : "bg-amber-100 text-amber-800",
                            )}
                          >
                            {count}
                          </span>
                        )}
                      </>
                    )}
                  </NavLink>
                );
              })}
            </nav>
          </div>
        ))}
      </div>

      <div className="shrink-0 border-t border-line p-3">
        <div className="flex items-center gap-2.5 rounded-xl bg-surface p-2.5">
          <Avatar className="h-8 w-8 border border-white shadow-sm">
            <AvatarImage src={user?.avatar} alt={user?.fullName ?? "Administrator"} />
            <AvatarFallback>{getInitials(user?.fullName ?? "Admin")}</AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[11px] font-extrabold text-ink">{user?.fullName ?? "Administrator"}</p>
            <p className="truncate text-[9px] text-muted">{user?.email}</p>
          </div>
          <button
            type="button"
            onClick={signOut}
            title="Sign out"
            aria-label="Sign out of admin"
            className="rounded-lg p-1.5 text-muted transition-colors hover:bg-white hover:text-red-600"
          >
            <LogOut className="h-3.5 w-3.5" />
          </button>
        </div>
        <div className="mt-2 flex items-center justify-between px-1 text-[9px] text-muted">
          <span className="flex items-center gap-1">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" /> LocalStorage demo
          </span>
          <Link to="/" onClick={onNavigate} className="inline-flex items-center gap-1 font-bold text-brand-700">
            View site <ArrowUpRight className="h-2.5 w-2.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}

export function AdminLayout() {
  const location = useLocation();
  const user = useCurrentUser();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [query, setQuery] = useState("");
  const navigate = useNavigate();

  const activeItem = useMemo(
    () =>
      [...flatNav]
        .sort((a, b) => b.to.length - a.to.length)
        .find((item) => location.pathname === item.to || location.pathname.startsWith(`${item.to}/`)),
    [location.pathname],
  );

  const searchResults = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return [];
    return flatNav
      .filter(
        (item) =>
          item.label.toLowerCase().includes(needle) ||
          item.description.toLowerCase().includes(needle),
      )
      .slice(0, 5);
  }, [query]);

  useEffect(() => {
    setMobileOpen(false);
    setQuery("");
    window.scrollTo({ top: 0, behavior: "auto" });
  }, [location.pathname]);

  useEffect(() => {
    const title = activeItem?.label ?? "Admin";
    document.title = `${title} · WorkSaathi Admin`;
  }, [activeItem]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        document.getElementById("admin-search")?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const goToSearchResult = (to: string) => {
    navigate(to);
    setQuery("");
  };

  return (
    <div className="min-h-screen bg-[#F6F7FA] text-ink">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 border-r border-line bg-white lg:block">
        <SidebarContent />
      </aside>

      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent side="left" className="w-[280px] p-0">
          <SheetTitle className="sr-only">Admin navigation</SheetTitle>
          <SidebarContent onNavigate={() => setMobileOpen(false)} />
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            aria-label="Close navigation"
            className="absolute right-2 top-2 rounded-full bg-white/80 p-1.5 text-muted hover:text-ink lg:hidden"
          >
            <X className="h-4 w-4" />
          </button>
        </SheetContent>
      </Sheet>

      <div className="lg:pl-64">
        <header className="sticky top-0 z-30 border-b border-line bg-white/95 backdrop-blur">
          <div className="flex h-16 items-center gap-3 px-4 sm:px-6">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open admin navigation"
              className="rounded-lg border border-line p-2 text-muted hover:bg-surface hover:text-ink lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>

            <div className="hidden min-w-0 items-center gap-1.5 text-[11px] text-muted sm:flex">
              <Link to="/admin" className="font-semibold hover:text-brand-700">
                Admin
              </Link>
              <ChevronRight className="h-3 w-3" />
              <span className="truncate font-bold text-ink">{activeItem?.label ?? "Overview"}</span>
            </div>

            <div className="relative ml-auto hidden w-64 md:block xl:w-80">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted" />
              <Input
                id="admin-search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" && searchResults[0]) goToSearchResult(searchResults[0].to);
                  if (event.key === "Escape") setQuery("");
                }}
                placeholder="Search admin sections…"
                className="h-9 pl-8 pr-12 text-[11px]"
                autoComplete="off"
                aria-label="Search admin sections"
              />
              <kbd className="pointer-events-none absolute right-2.5 top-1/2 hidden -translate-y-1/2 rounded border border-line bg-surface px-1 py-0.5 text-[8px] font-bold text-muted xl:block">
                Ctrl K
              </kbd>
              {query.trim() && (
                <div className="absolute left-0 right-0 top-11 overflow-hidden rounded-xl border border-line bg-white py-1 shadow-lift">
                  {searchResults.length === 0 ? (
                    <p className="px-3 py-3 text-[10px] text-muted">No admin section matches “{query.trim()}”.</p>
                  ) : (
                    searchResults.map((item) => (
                      <button
                        key={item.to}
                        type="button"
                        onMouseDown={(event) => event.preventDefault()}
                        onClick={() => goToSearchResult(item.to)}
                        className="flex w-full items-start gap-2 px-3 py-2 text-left transition-colors hover:bg-brand-50"
                      >
                        <item.icon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand-700" />
                        <span className="min-w-0">
                          <span className="block text-[11px] font-bold text-ink">{item.label}</span>
                          <span className="block truncate text-[9px] text-muted">{item.description}</span>
                        </span>
                      </button>
                    ))
                  )}
                </div>
              )}
            </div>

            <div className="ml-auto flex items-center gap-2 md:ml-0">
              <Badge variant="outline" className="hidden border-green-200 bg-green-50 text-[8px] text-green-700 sm:flex">
                <span className="mr-0.5 h-1 w-1 rounded-full bg-green-600" /> LIVE DEMO
              </Badge>
              <Button asChild variant="outline" size="sm" className="h-8 px-2.5 text-[10px]">
                <Link to="/">
                  <ExternalLink className="h-3 w-3" /> <span className="hidden sm:inline">View site</span>
                </Link>
              </Button>
              <div className="hidden items-center gap-2 border-l border-line pl-2 sm:flex">
                <Avatar className="h-7 w-7">
                  <AvatarImage src={user?.avatar} alt={user?.fullName ?? "Admin"} />
                  <AvatarFallback className="text-[9px]">{getInitials(user?.fullName ?? "Admin")}</AvatarFallback>
                </Avatar>
                <div className="hidden leading-tight xl:block">
                  <p className="max-w-[120px] truncate text-[10px] font-extrabold">{user?.fullName}</p>
                  <p className="flex items-center gap-1 text-[8px] text-muted">
                    <ShieldCheck className="h-2.5 w-2.5 text-brand-600" /> Administrator
                  </p>
                </div>
              </div>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1500px] px-4 py-6 sm:px-6 lg:py-7">
          <Suspense
            fallback={
              <div className="space-y-4" aria-label="Loading admin page">
                <div className="h-7 w-56 animate-pulse rounded-lg bg-neutral-200" />
                <div className="h-4 w-96 max-w-full animate-pulse rounded bg-neutral-100" />
                <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                  {[0, 1, 2, 3].map((item) => (
                    <div key={item} className="h-24 animate-pulse rounded-2xl border border-line bg-white" />
                  ))}
                </div>
                <div className="h-80 animate-pulse rounded-2xl border border-line bg-white" />
              </div>
            }
          >
            <Outlet />
          </Suspense>
        </main>

        <footer className="mx-auto flex w-full max-w-[1500px] flex-col gap-2 px-4 pb-6 text-[9px] text-muted sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p className="flex items-center gap-1.5">
            <ShieldCheck className="h-3 w-3 text-brand-600" /> WorkSaathi admin console · Frontend-only academic demo
          </p>
          <div className="flex items-center gap-3">
            <Link to="/about" className="hover:text-ink">
              About
            </Link>
            <Link to="/privacy-policy" className="hover:text-ink">
              Privacy
            </Link>
            <span className="flex items-center gap-1">
              <BadgeIndianRupee className="h-3 w-3" /> Cash after service only
            </span>
            <span className="flex items-center gap-1">
              <Star className="h-3 w-3" /> Demo data
            </span>
          </div>
        </footer>
      </div>
    </div>
  );
}

export function AdminQuickLink({ label, to, icon: Icon }: { label: string; to: string; icon: LucideIcon }) {
  return (
    <Link
      to={to}
      className="group flex items-center gap-2 rounded-xl border border-line bg-white px-3 py-2.5 transition-colors hover:border-brand-200 hover:bg-brand-50/40"
    >
      <Icon className="h-3.5 w-3.5 text-brand-700" />
      <span className="text-[11px] font-bold group-hover:text-brand-800">{label}</span>
      <ChevronRight className="ml-auto h-3 w-3 text-muted" />
    </Link>
  );
}
