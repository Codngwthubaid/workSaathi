import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Tag,
  Trash2,
  Truck,
} from "lucide-react";
import { toast } from "sonner";
import { useCartStore } from "@/stores/cartStore";
import { useDataStore } from "@/stores/dataStore";
import { useRecentlyViewedStore } from "@/stores/recentStore";
import { useCurrentUser } from "@/stores/authStore";
import { PageHeader } from "@/components/common/PageHeader";
import { EmptyState } from "@/components/common/EmptyState";
import { SafeImage } from "@/components/common/SafeImage";
import { ServiceCard } from "@/components/services/ServiceCard";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { formatINR, getDiscountPercent } from "@/lib/utils";

export default function CartPage() {
  const navigate = useNavigate();
  const cartItems = useCartStore((state) => state.items);
  const increment = useCartStore((state) => state.increment);
  const decrement = useCartStore((state) => state.decrement);
  const removeItem = useCartStore((state) => state.removeItem);
  const clear = useCartStore((state) => state.clear);
  const services = useDataStore((state) => state.services);
  const categories = useDataStore((state) => state.categories);
  const recentlyViewed = useRecentlyViewedStore((state) => state.serviceIds);
  const user = useCurrentUser();

  const lines = cartItems
    .map((item) => {
      const service = services.find((entry) => entry.id === item.serviceId);
      return service ? { ...item, service } : null;
    })
    .filter(Boolean) as { serviceId: string; quantity: number; service: (typeof services)[number] }[];

  const availableLines = lines.filter((line) => line.service.available);
  const unavailableLines = lines.filter((line) => !line.service.available);
  const originalTotal = availableLines.reduce(
    (sum, line) => sum + line.service.originalPrice * line.quantity,
    0,
  );
  const subtotal = availableLines.reduce((sum, line) => sum + line.service.price * line.quantity, 0);
  const savings = Math.max(originalTotal - subtotal, 0);
  const total = subtotal;

  const recommended = services
    .filter((service) => service.available && !cartItems.some((item) => item.serviceId === service.id))
    .sort((a, b) => Number(b.popular) - Number(a.popular) || b.rating - a.rating)
    .slice(0, 4);

  const recentServices = recentlyViewed
    .map((id) => services.find((service) => service.id === id))
    .filter((service): service is (typeof services)[number] => Boolean(service) && !cartItems.some((item) => item.serviceId === service?.id))
    .slice(0, 4);

  const handleClear = () => {
    clear();
    toast.success("Cart cleared.");
  };

  if (lines.length === 0) {
    return (
      <>
        <PageHeader
          title="Your cart"
          subtitle="Review the services you have selected before choosing an address, date and time slot."
          breadcrumbs={[{ label: "Home", href: "/" }, { label: "Cart" }]}
        />
        <div className="container-page py-10">
          <EmptyState
            icon={ShoppingBag}
            title="Your cart is empty"
            description="Add a service to get started. Every WorkSaathi price is transparent and you pay in cash only after the work is completed."
            actionLabel="Browse services"
            onAction={() => navigate("/services")}
            secondaryAction={
              <Button asChild variant="outline">
                <Link to="/services/category/home-cleaning">Explore cleaning</Link>
              </Button>
            }
          />
          {recentServices.length > 0 && (
            <section className="mt-10">
              <h2 className="heading-md">Recently viewed</h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {recentServices.map((service) => (
                  <ServiceCard
                    key={service.id}
                    service={service}
                    compact
                    categoryName={categories.find((category) => category.id === service.categoryId)?.shortName}
                  />
                ))}
              </div>
            </section>
          )}
        </div>
      </>
    );
  }

  return (
    <>
      <PageHeader
        title="Your cart"
        subtitle={`${lines.length} service${lines.length === 1 ? "" : "s"} selected · ${availableLines.length} ready to book`}
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Cart" }]}
        action={
          <Button variant="outline" size="sm" onClick={() => navigate("/services")}>
            <ShoppingBag className="h-3.5 w-3.5" /> Continue shopping
          </Button>
        }
      />

      <div className="container-page py-8">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_360px]">
          <section className="min-w-0 space-y-4">
            {unavailableLines.length > 0 && (
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs leading-5 text-amber-800">
                <span className="font-extrabold">Some services are unavailable.</span> Remove them from your cart to
                continue. Prices for available services are unchanged.
              </div>
            )}

            {lines.map((line) => {
              const category = categories.find((entry) => entry.id === line.service.categoryId);
              const discount = getDiscountPercent(line.service.originalPrice, line.service.price);
              return (
                <article
                  key={line.serviceId}
                  className="flex flex-col gap-4 rounded-2xl border border-line bg-white p-4 sm:flex-row"
                >
                  <Link
                    to={`/services/${line.service.slug}`}
                    className="relative h-36 w-full shrink-0 overflow-hidden rounded-xl sm:h-28 sm:w-40"
                  >
                    <SafeImage src={line.service.image} alt={line.service.name} className="h-full w-full" />
                    {discount > 0 && (
                      <span className="absolute left-2 top-2 rounded-full bg-brand-700 px-2 py-0.5 text-[9px] font-extrabold text-white">
                        {discount}% off
                      </span>
                    )}
                  </Link>
                  <div className="flex min-w-0 flex-1 flex-col">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-[10px] font-extrabold uppercase tracking-wide text-brand-700">
                          {category?.shortName ?? "Service"}
                        </p>
                        <h2 className="mt-0.5 truncate text-sm font-extrabold">
                          <Link to={`/services/${line.service.slug}`}>{line.service.name}</Link>
                        </h2>
                        <p className="mt-1 line-clamp-2 text-[11px] leading-5 text-muted">
                          {line.service.shortDescription}
                        </p>
                        <p className="mt-1 text-[10px] font-semibold text-muted">
                          {line.service.duration} · Cash after service
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          removeItem(line.serviceId);
                          toast.success(`${line.service.name} removed from cart`);
                        }}
                        aria-label={`Remove ${line.service.name}`}
                        className="rounded-lg p-1.5 text-muted transition-colors hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    <div className="mt-auto flex flex-wrap items-end justify-between gap-3 pt-3">
                      <div className="flex items-center rounded-lg border border-line">
                        <button
                          type="button"
                          onClick={() => decrement(line.serviceId)}
                          aria-label="Decrease quantity"
                          className="flex h-8 w-8 items-center justify-center rounded-l-lg text-muted hover:bg-surface hover:text-ink"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="flex h-8 min-w-8 items-center justify-center border-x border-line text-xs font-extrabold">
                          {line.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => increment(line.serviceId)}
                          aria-label="Increase quantity"
                          className="flex h-8 w-8 items-center justify-center rounded-r-lg text-muted hover:bg-surface hover:text-ink"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <div className="text-right">
                        <div className="flex items-baseline justify-end gap-1.5">
                          <span className="text-base font-extrabold">{formatINR(line.service.price * line.quantity)}</span>
                          {line.service.originalPrice > line.service.price && (
                            <span className="text-[11px] text-muted line-through">
                              {formatINR(line.service.originalPrice * line.quantity)}
                            </span>
                          )}
                        </div>
                        <p className="text-[10px] text-muted">
                          {line.quantity} × {formatINR(line.service.price)}
                        </p>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}

            <div className="flex items-center justify-between rounded-xl border border-line bg-surface px-4 py-3">
              <p className="text-[11px] font-semibold text-muted">
                Need a different service?{" "}
                <Link to="/services" className="font-extrabold text-brand-700 hover:underline">
                  Browse all services
                </Link>
              </p>
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="ghost" size="sm" className="text-red-600 hover:bg-red-50 hover:text-red-700">
                    Clear cart
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Clear your cart?</AlertDialogTitle>
                    <AlertDialogDescription>
                      All selected services will be removed. You can add them again from the service listing at any time.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Keep cart</AlertDialogCancel>
                    <AlertDialogAction onClick={handleClear} className="bg-red-600 hover:bg-red-700">
                      Clear cart
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>

            <div className="rounded-2xl border border-line bg-white p-4">
              <p className="flex items-start gap-2 text-xs leading-6 text-muted">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-green-600" />
                <span>
                  <span className="font-extrabold text-ink">No advance payment.</span> Your booking is confirmed instantly
                  in this demo, and you pay the professional in cash only after the service is completed to your
                  satisfaction.
                </span>
              </p>
            </div>
          </section>

          <aside>
            <div className="sticky top-28 space-y-4">
              <div className="rounded-2xl border border-line bg-white p-5 shadow-card">
                <h2 className="text-sm font-extrabold">Order summary</h2>
                <div className="mt-4 space-y-2.5 text-xs">
                  <div className="flex justify-between gap-2">
                    <span className="text-muted">Service charges ({availableLines.reduce((sum, line) => sum + line.quantity, 0)} items)</span>
                    <span className="font-bold">{formatINR(originalTotal)}</span>
                  </div>
                  {savings > 0 && (
                    <div className="flex justify-between gap-2 text-green-700">
                      <span>Demo discounts</span>
                      <span className="font-bold">−{formatINR(savings)}</span>
                    </div>
                  )}
                  <div className="flex justify-between gap-2">
                    <span className="text-muted">Platform fee</span>
                    <span className="font-bold text-green-700">₹0</span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-muted">Visit & inspection</span>
                    <span className="font-bold text-green-700">Included</span>
                  </div>
                  <Separator />
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-sm font-extrabold">Total payable</span>
                    <span className="text-xl font-extrabold">{formatINR(total)}</span>
                  </div>
                  <p className="text-[10px] leading-4 text-muted">
                    Pay in cash after service. Materials and spare parts, if needed, are discussed and approved separately.
                  </p>
                </div>

                <Button
                  className="mt-5 w-full"
                  size="lg"
                  onClick={() => {
                    if (!user) {
                      toast.info("Please sign in to continue with your booking.");
                      navigate("/login?next=/checkout");
                      return;
                    }
                    if (availableLines.length === 0) {
                      toast.error("Remove unavailable services before checkout.");
                      return;
                    }
                    navigate("/checkout");
                  }}
                  disabled={availableLines.length === 0}
                >
                  Proceed to checkout <ArrowRight className="h-4 w-4" />
                </Button>
                <div className="mt-3 flex items-center justify-center gap-3 text-[10px] font-semibold text-muted">
                  <span className="flex items-center gap-1">
                    <Tag className="h-3 w-3" /> Transparent pricing
                  </span>
                  <span className="flex items-center gap-1">
                    <Truck className="h-3 w-3" /> Rampur only
                  </span>
                </div>
              </div>

              <div className="rounded-2xl border border-brand-100 bg-brand-50/70 p-4">
                <p className="flex items-center gap-2 text-xs font-extrabold text-brand-900">
                  <Sparkles className="h-4 w-4" /> Save more with a combined visit
                </p>
                <p className="mt-1.5 text-[11px] leading-5 text-brand-800/80">
                  Add related services to the same booking and the professional can complete them in one visit. You still
                  pay only after all work is finished.
                </p>
              </div>
            </div>
          </aside>
        </div>

        {recommended.length > 0 && (
          <section className="mt-12">
            <div className="flex items-end justify-between gap-4">
              <div>
                <h2 className="heading-md">Recommended for your home</h2>
                <p className="mt-1 text-xs text-muted">Popular services in Rampur, based on demo booking activity.</p>
              </div>
              <Link to="/services" className="text-xs font-bold text-brand-700 hover:underline">
                View all
              </Link>
            </div>
            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {recommended.map((service) => (
                <ServiceCard
                  key={service.id}
                  service={service}
                  compact
                  categoryName={categories.find((category) => category.id === service.categoryId)?.shortName}
                />
              ))}
            </div>
          </section>
        )}
      </div>
    </>
  );
}
