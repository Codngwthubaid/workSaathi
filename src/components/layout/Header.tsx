import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { useState } from "react";
import {
  CalendarCheck,
  ChevronDown,
  Heart,
  LayoutDashboard,
  LogOut,
  MapPin,
  Menu,
  ShieldCheck,
  ShoppingBag,
  Store,
  User,
  UsersRound,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { RAM_PUR_LOCALITIES, SITE } from "@/constants";
import { useCurrentUser, useAuthStore } from "@/stores/authStore";
import { useDataStore } from "@/stores/dataStore";
import { useCartCount } from "@/stores/cartStore";
import { useSettingsStore } from "@/stores/settingsStore";
import { useTranslate } from "@/hooks/useApp";
import { Logo } from "@/components/common/Logo";
import { SearchBar } from "@/components/layout/SearchBar";
import { NotificationBell } from "@/components/layout/NotificationBell";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { getInitials } from "@/lib/utils";

const navLinks = [
  { labelKey: "nav.services", to: "/services" },
  { labelKey: "nav.hire", to: "/hire-staff" },
  { labelKey: "nav.bookings", to: "/my-bookings" },
];

const demoAccounts = [
  { label: "Demo customer", email: "customer@worksaathi.example", password: "Demo@123" },
  { label: "Demo shop owner", email: "business@worksaathi.example", password: "Demo@123" },
  { label: "Demo administrator", email: "admin@worksaathi.example", password: "Admin@123" },
];

export const Header = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const user = useCurrentUser();
  const t = useTranslate();
  const logout = useAuthStore((state) => state.logout);
  const login = useAuthStore((state) => state.login);
  const cartCount = useCartCount();
  const language = useSettingsStore((state) => state.language);
  const toggleLanguage = useSettingsStore((state) => state.toggleLanguage);
  const hydrated = useDataStore((state) => state.hydrated);

  const isActive = (to: string) =>
    to === "/" ? location.pathname === "/" : location.pathname === to || location.pathname.startsWith(`${to}/`);

  const handleLogout = () => {
    logout();
    toast.success("You have been logged out.");
    navigate("/");
  };

  const quickLogin = (email: string, password: string) => {
    const result = login(email, password);
    if (result.success && result.user) {
      toast.success(`Demo session: ${result.user.fullName}`);
      navigate(result.user.role === "admin" ? "/admin" : result.user.role === "shop_owner" ? "/hire-staff" : "/");
    } else {
      toast.error(result.message);
    }
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-line bg-white/95 backdrop-blur-md supports-[backdrop-filter]:bg-white/90">
      <div className="hidden bg-ink text-white md:block">
        <div className="container-page flex h-8 items-center justify-between text-[11px] font-medium">
          <p className="flex items-center gap-2">
            <ShieldCheck className="h-3.5 w-3.5 text-brand-300" />
            Serving Rampur and selected localities · Cash after service · Demo academic project
          </p>
          <button
            type="button"
            onClick={() => navigate("/contact")}
            className="text-white/70 transition-colors hover:text-white"
          >
            Need help? {SITE.supportPhone}
          </button>
        </div>
      </div>

      <div className="container-page flex h-16 items-center gap-3 sm:gap-4">
        <Logo className="mr-1" />

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              className="hidden items-center gap-1.5 rounded-lg px-2 py-1.5 text-left transition-colors hover:bg-surface lg:flex"
            >
              <MapPin className="h-4 w-4 shrink-0 text-brand-700" />
              <span className="leading-tight">
                <span className="block text-[10px] font-semibold uppercase tracking-wide text-muted">Location</span>
                <span className="flex items-center gap-0.5 text-xs font-bold text-ink">
                  Rampur, UP <ChevronDown className="h-3 w-3 text-muted" />
                </span>
              </span>
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-72">
            <DropdownMenuLabel>WorkSaathi service area</DropdownMenuLabel>
            <DropdownMenuItem disabled className="opacity-100">
              <MapPin className="h-4 w-4 text-brand-700" />
              <span>
                <span className="block font-bold">Rampur, Uttar Pradesh</span>
                <span className="text-[11px] text-muted">PIN 244901 · {RAM_PUR_LOCALITIES.length} localities</span>
              </span>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuLabel>Supported localities</DropdownMenuLabel>
            <div className="grid grid-cols-2 gap-0.5 px-1 pb-1">
              {RAM_PUR_LOCALITIES.map((locality) => (
                <button
                  key={locality}
                  type="button"
                  onClick={() => {
                    toast.success(`${locality} is a supported service area.`);
                    navigate("/services");
                  }}
                  className="rounded-md px-2 py-1.5 text-left text-[11px] font-medium text-muted transition-colors hover:bg-brand-50 hover:text-brand-800"
                >
                  {locality}
                </button>
              ))}
            </div>
            <DropdownMenuSeparator />
            <div className="px-2 py-1.5 text-[10px] leading-4 text-muted">
              We currently serve selected Rampur areas only. Other cities are not available.
            </div>
          </DropdownMenuContent>
        </DropdownMenu>

        <div className="hidden min-w-0 flex-1 md:block lg:max-w-[440px]">
          <SearchBar placeholder={t("nav.search")} />
        </div>

        <nav className="ml-auto hidden items-center gap-1 lg:flex" aria-label="Primary navigation">
          {navLinks.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              className={cn(
                "rounded-lg px-2.5 py-2 text-[13px] font-bold transition-colors",
                isActive(link.to) ? "text-brand-700" : "text-ink hover:bg-surface hover:text-brand-800",
              )}
            >
              {t(link.labelKey)}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-0.5 lg:ml-1">
          <button
            type="button"
            onClick={toggleLanguage}
            title="Toggle language"
            className="hidden h-9 items-center rounded-lg px-2 text-[11px] font-extrabold text-muted transition-colors hover:bg-surface hover:text-ink xl:flex"
          >
            {language === "en" ? "हिंदी" : "ENG"}
          </button>

          {user && <NotificationBell />}

          <Link
            to="/cart"
            aria-label={`Shopping cart with ${cartCount} items`}
            className="relative flex h-10 w-10 items-center justify-center rounded-xl text-ink transition-colors hover:bg-surface"
          >
            <ShoppingBag className="h-5 w-5" />
            {cartCount > 0 && (
              <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-brand-700 px-1 text-[9px] font-extrabold leading-none text-white">
                {cartCount > 9 ? "9+" : cartCount}
              </span>
            )}
          </Link>

          {hydrated && user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  className="ml-1 flex items-center gap-2 rounded-xl p-1 transition-colors hover:bg-surface"
                  aria-label="Open account menu"
                >
                  <Avatar className="h-8 w-8 border border-brand-100">
                    <AvatarImage src={user.avatar} alt={user.fullName} />
                    <AvatarFallback>{getInitials(user.fullName)}</AvatarFallback>
                  </Avatar>
                  <span className="hidden max-w-[80px] truncate text-xs font-bold xl:block">
                    {user.fullName.split(" ")[0]}
                  </span>
                  <ChevronDown className="hidden h-3.5 w-3.5 text-muted xl:block" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-60">
                <DropdownMenuLabel className="normal-case">
                  <span className="block text-sm font-extrabold text-ink">{user.fullName}</span>
                  <span className="block truncate text-[11px] font-medium text-muted">{user.email}</span>
                  <span className="mt-1 inline-flex rounded-full bg-brand-50 px-2 py-0.5 text-[9px] font-extrabold uppercase tracking-wide text-brand-800">
                    {user.role.replace("_", " ")}
                  </span>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                {user.role === "admin" && (
                  <DropdownMenuItem asChild>
                    <Link to="/admin">
                      <LayoutDashboard className="h-4 w-4" /> Admin dashboard
                    </Link>
                  </DropdownMenuItem>
                )}
                <DropdownMenuItem asChild>
                  <Link to="/profile">
                    <User className="h-4 w-4" /> {t("nav.profile")}
                  </Link>
                </DropdownMenuItem>
                {user.role === "customer" && (
                  <>
                    <DropdownMenuItem asChild>
                      <Link to="/my-bookings">
                        <CalendarCheck className="h-4 w-4" /> {t("nav.bookings")}
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link to="/favourites">
                        <Heart className="h-4 w-4" /> {t("nav.favourites")}
                      </Link>
                    </DropdownMenuItem>
                  </>
                )}
                {user.role === "shop_owner" && (
                  <>
                    <DropdownMenuItem asChild>
                      <Link to="/my-hiring-requests">
                        <UsersRound className="h-4 w-4" /> My hiring requests
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link to="/business/profile">
                        <Store className="h-4 w-4" /> Business profile
                      </Link>
                    </DropdownMenuItem>
                  </>
                )}
                <DropdownMenuSeparator />
                <DropdownMenuLabel>Switch demo account</DropdownMenuLabel>
                {demoAccounts
                  .filter((account) => account.email !== user.email)
                  .map((account) => (
                    <DropdownMenuItem
                      key={account.email}
                      onClick={() => quickLogin(account.email, account.password)}
                      className="text-[11px]"
                    >
                      <ShieldCheck className="h-3.5 w-3.5 text-brand-600" /> {account.label}
                    </DropdownMenuItem>
                  ))}
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleLogout} className="text-red-600 focus:bg-red-50 focus:text-red-700">
                  <LogOut className="h-4 w-4" /> Logout
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <div className="ml-1 hidden items-center gap-1.5 sm:flex">
              <Button asChild variant="ghost" size="sm" className="px-2.5">
                <Link to="/login">{t("nav.login")}</Link>
              </Button>
              <Button asChild size="sm" className="rounded-lg px-3">
                <Link to="/register">{t("nav.register")}</Link>
              </Button>
            </div>
          )}

          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger asChild>
              <button
                type="button"
                aria-label="Open navigation menu"
                className="ml-0.5 flex h-10 w-10 items-center justify-center rounded-xl text-ink transition-colors hover:bg-surface lg:hidden"
              >
                <Menu className="h-5 w-5" />
              </button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[86%] max-w-sm overflow-y-auto p-0">
              <SheetHeader className="border-b border-line p-5">
                <SheetTitle asChild>
                  <div>
                    <Logo />
                  </div>
                </SheetTitle>
              </SheetHeader>
              <div className="p-4">
                {hydrated && user ? (
                  <div className="mb-4 flex items-center gap-3 rounded-xl bg-brand-50 p-3">
                    <Avatar className="h-10 w-10">
                      <AvatarImage src={user.avatar} alt={user.fullName} />
                      <AvatarFallback>{getInitials(user.fullName)}</AvatarFallback>
                    </Avatar>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-extrabold">{user.fullName}</p>
                      <p className="truncate text-[11px] text-muted">{user.email}</p>
                    </div>
                  </div>
                ) : (
                  <div className="mb-4 grid grid-cols-2 gap-2">
                    <Button asChild variant="outline" onClick={() => setMobileOpen(false)}>
                      <Link to="/login">Login</Link>
                    </Button>
                    <Button asChild onClick={() => setMobileOpen(false)}>
                      <Link to="/register">Register</Link>
                    </Button>
                  </div>
                )}

                <div className="mb-4 flex items-center gap-2 rounded-xl border border-line px-3 py-2.5">
                  <MapPin className="h-4 w-4 text-brand-700" />
                  <div>
                    <p className="text-xs font-bold">Rampur, Uttar Pradesh</p>
                    <p className="text-[10px] text-muted">PIN 244901 · Selected localities</p>
                  </div>
                </div>

                <div className="mb-4">
                  <SearchBar />
                </div>

                <nav className="space-y-0.5" aria-label="Mobile navigation">
                  {[
                    { label: "Home", to: "/", icon: Store },
                    { label: t("nav.services"), to: "/services", icon: ShoppingBag },
                    { label: t("nav.hire"), to: "/hire-staff", icon: UsersRound },
                    { label: t("nav.bookings"), to: "/my-bookings", icon: CalendarCheck },
                    ...(user
                      ? [
                          { label: t("nav.profile"), to: "/profile", icon: User },
                          { label: t("nav.favourites"), to: "/favourites", icon: Heart },
                          ...(user.role === "admin"
                            ? [{ label: "Admin dashboard", to: "/admin", icon: LayoutDashboard }]
                            : []),
                          ...(user.role === "shop_owner"
                            ? [
                                { label: "My hiring requests", to: "/my-hiring-requests", icon: UsersRound },
                                { label: "Business profile", to: "/business/profile", icon: Store },
                              ]
                            : []),
                        ]
                      : []),
                    { label: "About", to: "/about", icon: User },
                    { label: "Contact", to: "/contact", icon: User },
                    { label: "FAQs", to: "/faq", icon: User },
                  ].map((item) => (
                    <Link
                      key={item.to + item.label}
                      to={item.to}
                      onClick={() => setMobileOpen(false)}
                      className={cn(
                        "flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold transition-colors",
                        isActive(item.to) ? "bg-brand-50 text-brand-800" : "text-ink hover:bg-surface",
                      )}
                    >
                      <item.icon className="h-4 w-4 shrink-0" />
                      {item.label}
                    </Link>
                  ))}
                </nav>

                <div className="mt-4 flex items-center justify-between rounded-xl border border-line p-3">
                  <span className="text-xs font-semibold">Language</span>
                  <button
                    type="button"
                    onClick={toggleLanguage}
                    className="rounded-lg bg-brand-50 px-3 py-1.5 text-xs font-extrabold text-brand-800"
                  >
                    {language === "en" ? "हिंदी" : "English"}
                  </button>
                </div>

                {user && (
                  <Button
                    variant="outline"
                    className="mt-4 w-full justify-start text-red-600 hover:bg-red-50"
                    onClick={() => {
                      setMobileOpen(false);
                      handleLogout();
                    }}
                  >
                    <LogOut className="h-4 w-4" /> Logout
                  </Button>
                )}
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>

      <div className="border-t border-line px-4 pb-2.5 pt-2 md:hidden">
        <SearchBar placeholder="Search services in Rampur" />
      </div>
    </header>
  );
};
