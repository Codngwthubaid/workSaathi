import { Link, useLocation } from "react-router-dom";
import { CalendarDays, Home, ShoppingBag, UsersRound, Wrench } from "lucide-react";
import { cn } from "@/lib/utils";

const items = [
  { label: "Home", to: "/", icon: Home },
  { label: "Services", to: "/services", icon: Wrench },
  { label: "Hire", to: "/hire-staff", icon: UsersRound },
  { label: "Bookings", to: "/my-bookings", icon: CalendarDays },
  { label: "Cart", to: "/cart", icon: ShoppingBag },
];

export const MobileBottomNav = () => {
  const location = useLocation();
  return (
    <nav
      aria-label="Mobile quick navigation"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md lg:hidden"
    >
      <div className="grid h-16 grid-cols-5">
        {items.map((item) => {
          const active = item.to === "/" ? location.pathname === "/" : location.pathname.startsWith(item.to);
          return (
            <Link
              key={item.to}
              to={item.to}
              className={cn(
                "flex flex-col items-center justify-center gap-1 text-[10px] font-bold transition-colors",
                active ? "text-brand-700" : "text-muted hover:text-ink",
              )}
            >
              <span
                className={cn(
                  "flex h-7 w-9 items-center justify-center rounded-lg transition-colors",
                  active ? "bg-brand-50" : "bg-transparent",
                )}
              >
                <item.icon className={cn("h-4 w-4", active && "stroke-[2.4]")} />
              </span>
              {item.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
};
