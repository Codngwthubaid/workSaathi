import { Suspense } from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { ShieldAlert } from "lucide-react";
import type { Role } from "@/types";
import { useCurrentUser } from "@/stores/authStore";
import { useDataStore } from "@/stores/dataStore";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { MobileBottomNav } from "@/components/layout/MobileBottomNav";
import { ScrollToTop } from "@/components/layout/ScrollToTop";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";

export const SiteLayout = () => (
  <div className="flex min-h-screen flex-col">
    <Header />
    <main className="flex-1 pb-16 lg:pb-0">
      <Suspense
        fallback={
          <div className="container-page py-10" aria-label="Loading page">
            <div className="h-8 w-52 animate-pulse rounded-lg bg-neutral-200" />
            <div className="mt-3 h-4 w-80 max-w-full animate-pulse rounded bg-neutral-100" />
            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[0, 1, 2, 3].map((item) => (
                <div key={item} className="h-52 animate-pulse rounded-2xl border border-line bg-white" />
              ))}
            </div>
          </div>
        }
      >
        <Outlet />
      </Suspense>
    </main>
    <Footer />
    <MobileBottomNav />
    <ScrollToTop />
  </div>
);

export const ProtectedRoute = ({ roles }: { roles: Role[] }) => {
  const user = useCurrentUser();
  const hydrated = useDataStore((state) => state.hydrated);
  const location = useLocation();

  if (!hydrated) {
    return (
      <div className="container-page py-20">
        <div className="mx-auto h-8 w-40 animate-pulse rounded-lg bg-neutral-200" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to={`/login?next=${encodeURIComponent(location.pathname)}`} replace />;
  }

  if (!roles.includes(user.role)) {
    return (
      <div className="container-page flex min-h-[55vh] items-center justify-center py-16">
        <div className="max-w-md text-center">
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-50 text-amber-700">
            <ShieldAlert className="h-7 w-7" />
          </div>
          <p className="eyebrow mb-2">Access restricted</p>
          <h1 className="text-2xl font-extrabold">This page is not available for your account</h1>
          <p className="mt-3 text-sm leading-6 text-muted">
            You are signed in as <span className="font-bold text-ink">{user.fullName}</span> ({user.role.replace("_", " ")}).
            This section requires a different account type.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-2">
            <Button asChild>
              <Link to={user.role === "admin" ? "/admin" : "/"}>
                {user.role === "admin" ? "Go to admin dashboard" : "Go to homepage"}
              </Link>
            </Button>
            <Button asChild variant="outline">
              <Link to="/login">Switch demo account</Link>
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return <Outlet />;
};
