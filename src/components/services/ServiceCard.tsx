import { Link, useNavigate } from "react-router-dom";
import { Clock, Heart, Plus, Star } from "lucide-react";
import { toast } from "sonner";
import type { Service } from "@/types";
import { cn, formatINR, getDiscountPercent } from "@/lib/utils";
import { useCartStore } from "@/stores/cartStore";
import { useFavouriteStore } from "@/stores/favouriteStore";
import { SafeImage } from "@/components/common/SafeImage";
import { Button } from "@/components/ui/button";

interface ServiceCardProps {
  service: Service;
  categoryName?: string;
  compact?: boolean;
  className?: string;
}

export const ServiceCard = ({ service, categoryName, compact = false, className }: ServiceCardProps) => {
  const navigate = useNavigate();
  const addItem = useCartStore((state) => state.addItem);
  const toggleFavourite = useFavouriteStore((state) => state.toggle);
  const isFavourite = useFavouriteStore((state) => state.serviceIds.includes(service.id));
  const discount = getDiscountPercent(service.originalPrice, service.price);

  const handleAdd = () => {
    if (!service.available) {
      toast.error("This service is currently unavailable.");
      return;
    }
    addItem(service.id);
    toast.success(`${service.name} added to cart`, {
      description: `${formatINR(service.price)} · ${service.duration}`,
      action: { label: "View cart", onClick: () => navigate("/cart") },
    });
  };

  const handleFavourite = () => {
    const added = toggleFavourite(service.id);
    toast.success(added ? "Added to favourites" : "Removed from favourites");
  };

  return (
    <article
      className={cn(
        "group flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-white shadow-card transition-all duration-300 hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-lift",
        className,
      )}
    >
      <div className={cn("relative overflow-hidden", compact ? "aspect-[4/3]" : "aspect-[16/10]")}>
        <Link to={`/services/${service.slug}`} aria-label={`View ${service.name}`}>
          <SafeImage
            src={service.image}
            alt={service.name}
            className="h-full w-full transition-transform duration-500 group-hover:scale-[1.03]"
          />
        </Link>
        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          {discount > 0 && (
            <span className="rounded-full bg-brand-700 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wide text-white">
              {discount}% off
            </span>
          )}
          {service.popular && (
            <span className="rounded-full bg-white/95 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wide text-brand-800 shadow-sm backdrop-blur">
              Popular
            </span>
          )}
          {!service.available && (
            <span className="rounded-full bg-ink/85 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wide text-white">
              Unavailable
            </span>
          )}
        </div>
        <button
          type="button"
          aria-label={isFavourite ? "Remove from favourites" : "Add to favourites"}
          onClick={handleFavourite}
          className={cn(
            "absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-white/95 shadow-sm backdrop-blur transition-all hover:scale-105",
            isFavourite ? "text-red-500" : "text-ink hover:text-red-500",
          )}
        >
          <Heart className={cn("h-4 w-4", isFavourite && "fill-red-500")} />
        </button>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center justify-between gap-2">
          {categoryName && (
            <span className="text-[10px] font-extrabold uppercase tracking-[0.12em] text-brand-700">
              {categoryName}
            </span>
          )}
          <span className="inline-flex items-center gap-1 text-xs font-bold text-ink">
            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
            {service.rating.toFixed(1)}
            <span className="font-medium text-muted">({service.reviewCount})</span>
          </span>
        </div>

        <h3 className="mt-2 line-clamp-2 text-[15px] font-extrabold leading-snug text-ink transition-colors group-hover:text-brand-800">
          <Link to={`/services/${service.slug}`}>{service.name}</Link>
        </h3>

        {!compact && (
          <p className="mt-1.5 line-clamp-2 text-xs leading-5 text-muted">{service.shortDescription}</p>
        )}

        <div className="mt-2 flex items-center gap-1.5 text-xs font-medium text-muted">
          <Clock className="h-3.5 w-3.5" />
          {service.duration}
        </div>

        <div className="mt-auto pt-4">
          <div className="flex items-end justify-between gap-2">
            <div>
              <div className="flex items-baseline gap-1.5">
                <span className="text-base font-extrabold text-ink">{formatINR(service.price)}</span>
                {service.originalPrice > service.price && (
                  <span className="text-xs text-muted line-through">{formatINR(service.originalPrice)}</span>
                )}
              </div>
              <p className="mt-0.5 text-[10px] font-medium text-muted">Starting price</p>
            </div>
            <Button
              type="button"
              size="sm"
              variant="secondary"
              className="h-8 rounded-lg px-2.5 text-[11px]"
              onClick={handleAdd}
              disabled={!service.available}
            >
              <Plus className="h-3.5 w-3.5" /> Add
            </Button>
          </div>
          <div className="mt-3 flex gap-2">
            <Button asChild variant="outline" size="sm" className="h-9 flex-1 rounded-lg text-xs">
              <Link to={`/services/${service.slug}`}>View Details</Link>
            </Button>
            <Button size="sm" className="h-9 flex-1 rounded-lg text-xs" onClick={handleAdd} disabled={!service.available}>
              Add to Cart
            </Button>
          </div>
        </div>
      </div>
    </article>
  );
};

export const ServiceCardSkeleton = () => (
  <div className="overflow-hidden rounded-2xl border border-line bg-white">
    <div className="aspect-[16/10] animate-pulse bg-neutral-200/70" />
    <div className="space-y-3 p-4">
      <div className="h-3 w-1/3 animate-pulse rounded bg-neutral-200/70" />
      <div className="h-4 w-4/5 animate-pulse rounded bg-neutral-200/70" />
      <div className="h-3 w-2/3 animate-pulse rounded bg-neutral-200/70" />
      <div className="h-8 w-full animate-pulse rounded-lg bg-neutral-200/70" />
    </div>
  </div>
);
