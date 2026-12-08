import { Link } from "react-router-dom";
import { CheckCircle2, Filter, RotateCcw, Star } from "lucide-react";
import type { Category } from "@/types";
import { cn, formatINR } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";

export interface ServiceFilterState {
  minPrice: number;
  maxPrice: number;
  minRating: number;
  availableOnly: boolean;
}

interface FilterPanelProps {
  categories: Category[];
  serviceCounts: Record<string, number>;
  totalCount: number;
  activeCategorySlug?: string;
  searchQuery: string;
  filters: ServiceFilterState;
  onFiltersChange: (updates: Partial<ServiceFilterState>) => void;
  onClear: () => void;
  categoryHref: (slug?: string) => string;
}

const priceBands = [
  { label: "Under ₹500", min: 0, max: 499 },
  { label: "₹500 – ₹999", min: 500, max: 999 },
  { label: "₹1,000 – ₹1,999", min: 1000, max: 1999 },
  { label: "₹2,000 & above", min: 2000, max: 15000 },
];

export const FilterPanel = ({
  categories,
  serviceCounts,
  totalCount,
  activeCategorySlug,
  searchQuery,
  filters,
  onFiltersChange,
  onClear,
  categoryHref,
}: FilterPanelProps) => {
  const activeBand = priceBands.find(
    (band) => band.min === filters.minPrice && band.max === filters.maxPrice,
  );
  const activeFilterCount =
    Number(filters.minPrice > 0) +
    Number(filters.maxPrice < 15000) +
    Number(filters.minRating > 0) +
    Number(filters.availableOnly);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <p className="flex items-center gap-2 text-sm font-extrabold">
          <Filter className="h-4 w-4 text-brand-700" /> Filters
          {activeFilterCount > 0 && (
            <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-brand-700 px-1.5 text-[10px] text-white">
              {activeFilterCount}
            </span>
          )}
        </p>
        <button
          type="button"
          onClick={onClear}
          className="inline-flex items-center gap-1 text-[11px] font-bold text-brand-700 hover:underline"
        >
          <RotateCcw className="h-3 w-3" /> Clear all
        </button>
      </div>

      <div>
        <h3 className="mb-2.5 text-[11px] font-extrabold uppercase tracking-[0.12em] text-muted">Category</h3>
        <div className="space-y-0.5">
          <Link
            to={categoryHref()}
            className={cn(
              "flex items-center justify-between rounded-lg px-2.5 py-2 text-xs font-semibold transition-colors",
              !activeCategorySlug ? "bg-brand-50 text-brand-800" : "text-ink hover:bg-surface",
            )}
          >
            <span>All services</span>
            <span className="text-[10px] text-muted">{totalCount}</span>
          </Link>
          {categories.map((category) => (
            <Link
              key={category.id}
              to={categoryHref(category.slug)}
              className={cn(
                "flex items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-xs font-semibold transition-colors",
                activeCategorySlug === category.slug ? "bg-brand-50 text-brand-800" : "text-ink hover:bg-surface",
              )}
            >
              <span className="truncate">{category.name}</span>
              <span className="shrink-0 text-[10px] text-muted">{serviceCounts[category.id] ?? 0}</span>
            </Link>
          ))}
        </div>
      </div>

      <div className="border-t border-line pt-5">
        <h3 className="mb-2.5 text-[11px] font-extrabold uppercase tracking-[0.12em] text-muted">Price range</h3>
        <div className="space-y-1.5">
          {priceBands.map((band) => {
            const active = activeBand === band;
            return (
              <button
                key={band.label}
                type="button"
                onClick={() => onFiltersChange({ minPrice: band.min, maxPrice: band.max })}
                className={cn(
                  "flex w-full items-center justify-between gap-2 rounded-lg border px-2.5 py-2 text-left text-xs font-semibold transition-colors",
                  active ? "border-brand-300 bg-brand-50 text-brand-800" : "border-transparent hover:bg-surface",
                )}
              >
                {band.label}
                {active && <CheckCircle2 className="h-3.5 w-3.5" />}
              </button>
            );
          })}
        </div>
        <div className="mt-2 grid grid-cols-2 gap-2">
          <div>
            <Label htmlFor="min-price" className="mb-1 block text-[10px] text-muted">
              Min (₹)
            </Label>
            <Input
              id="min-price"
              type="number"
              min={0}
              max={15000}
              value={filters.minPrice || ""}
              placeholder="0"
              onChange={(event) =>
                onFiltersChange({ minPrice: Math.max(0, Number(event.target.value) || 0) })
              }
              className="h-9 text-xs"
            />
          </div>
          <div>
            <Label htmlFor="max-price" className="mb-1 block text-[10px] text-muted">
              Max (₹)
            </Label>
            <Input
              id="max-price"
              type="number"
              min={0}
              max={15000}
              value={filters.maxPrice >= 15000 ? "" : filters.maxPrice}
              placeholder="15000"
              onChange={(event) =>
                onFiltersChange({ maxPrice: Math.min(15000, Number(event.target.value) || 15000) })
              }
              className="h-9 text-xs"
            />
          </div>
        </div>
        <p className="mt-1.5 text-[10px] text-muted">
          Showing {formatINR(filters.minPrice)} – {filters.maxPrice >= 15000 ? "₹15,000+" : formatINR(filters.maxPrice)}
        </p>
      </div>

      <div className="border-t border-line pt-5">
        <h3 className="mb-2.5 text-[11px] font-extrabold uppercase tracking-[0.12em] text-muted">Customer rating</h3>
        <div className="space-y-1.5">
          {[4.5, 4, 3.5, 0].map((rating) => (
            <button
              key={rating}
              type="button"
              onClick={() => onFiltersChange({ minRating: rating })}
              className={cn(
                "flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs font-semibold transition-colors",
                filters.minRating === rating ? "bg-brand-50 text-brand-800" : "hover:bg-surface",
              )}
            >
              <span
                className={cn(
                  "flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-full border",
                  filters.minRating === rating ? "border-brand-600 bg-brand-700" : "border-line",
                )}
              >
                {filters.minRating === rating && <span className="h-1.5 w-1.5 rounded-full bg-white" />}
              </span>
              {rating === 0 ? (
                "Any rating"
              ) : (
                <span className="flex items-center gap-1">
                  <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" /> {rating} & above
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      <div className="border-t border-line pt-5">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h3 className="text-[11px] font-extrabold uppercase tracking-[0.12em] text-muted">Availability</h3>
            <p className="mt-0.5 text-[10px] text-muted">Only show bookable services</p>
          </div>
          <Switch
            checked={filters.availableOnly}
            onCheckedChange={(checked) => onFiltersChange({ availableOnly: checked })}
          />
        </div>
      </div>

      {searchQuery && (
        <div className="rounded-xl bg-brand-50 p-3">
          <p className="text-[10px] font-bold uppercase tracking-wider text-brand-700">Searching for</p>
          <p className="mt-1 text-xs font-extrabold text-brand-900">“{searchQuery}”</p>
          <Link
            to="/search"
            className="mt-1 inline-block text-[10px] font-semibold text-brand-700 underline-offset-2 hover:underline"
          >
            Clear search term
          </Link>
        </div>
      )}

      <Button variant="outline" className="w-full" size="sm" onClick={onClear}>
        Reset all filters
      </Button>
    </div>
  );
};
