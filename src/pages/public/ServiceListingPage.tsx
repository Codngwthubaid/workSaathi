import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  ChevronRight,
  Filter,
  Home,
  Search as SearchIcon,
  SlidersHorizontal,
  Sparkles,
  X,
} from "lucide-react";
import type { Category } from "@/types";
import { ServiceCard, ServiceCardSkeleton } from "@/components/services/ServiceCard";
import { FilterPanel, type ServiceFilterState } from "@/components/services/FilterPanel";
import { SearchBar } from "@/components/layout/SearchBar";
import { SafeImage } from "@/components/common/SafeImage";
import { CategoryIcon } from "@/components/common/CategoryIcon";
import { EmptyState } from "@/components/common/EmptyState";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { useDataStore } from "@/stores/dataStore";
import { formatINR } from "@/lib/utils";
import { SORT_LABELS } from "@/constants";

interface ServiceListingPageProps {
  mode: "all" | "category" | "search";
  category?: Category;
}

const ServiceListingPage = ({ mode, category }: ServiceListingPageProps) => {
  const [searchParams, setSearchParams] = useSearchParams();
  const services = useDataStore((state) => state.services);
  const categories = useDataStore((state) => state.categories);
  const hydrated = useDataStore((state) => state.hydrated);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [showSkeleton, setShowSkeleton] = useState(true);

  const searchQuery = searchParams.get("q") ?? "";
  const sort = searchParams.get("sort") ?? "popularity";
  const minPrice = Number(searchParams.get("min") ?? 0);
  const maxPrice = Number(searchParams.get("max") ?? 15000);
  const minRating = Number(searchParams.get("rating") ?? 0);
  const availableOnly = searchParams.get("available") === "1";

  useEffect(() => {
    const timer = window.setTimeout(() => setShowSkeleton(false), 350);
    return () => window.clearTimeout(timer);
  }, []);

  const filters: ServiceFilterState = {
    minPrice: Number.isFinite(minPrice) ? minPrice : 0,
    maxPrice: Number.isFinite(maxPrice) ? maxPrice : 15000,
    minRating: Number.isFinite(minRating) ? minRating : 0,
    availableOnly,
  };

  const setParams = (updates: Record<string, string | null>) => {
    const next = new URLSearchParams(searchParams);
    Object.entries(updates).forEach(([key, value]) => {
      if (!value) next.delete(key);
      else next.set(key, value);
    });
    setSearchParams(next, { replace: true });
  };

  const updateFilters = (updates: Partial<ServiceFilterState>) => {
    const map: Record<string, string | null> = {};
    if (updates.minPrice !== undefined) map.min = updates.minPrice > 0 ? String(updates.minPrice) : null;
    if (updates.maxPrice !== undefined) map.max = updates.maxPrice < 15000 ? String(updates.maxPrice) : null;
    if (updates.minRating !== undefined) map.rating = updates.minRating > 0 ? String(updates.minRating) : null;
    if (updates.availableOnly !== undefined) map.available = updates.availableOnly ? "1" : null;
    setParams(map);
  };

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    services.forEach((service) => {
      counts[service.categoryId] = (counts[service.categoryId] ?? 0) + 1;
    });
    return counts;
  }, [services]);

  const categoryMap = useMemo(() => new Map(categories.map((entry) => [entry.id, entry])), [categories]);

  const filteredServices = useMemo(() => {
    const needle = searchQuery.trim().toLowerCase();
    const filtered = services.filter((service) => {
      if (mode === "category" && category && service.categoryId !== category.id) return false;
      if (needle) {
        const categoryName = categoryMap.get(service.categoryId)?.name.toLowerCase() ?? "";
        const haystack = `${service.name} ${service.shortDescription} ${service.subcategory} ${categoryName}`.toLowerCase();
        if (!haystack.includes(needle)) return false;
      }
      if (service.price < filters.minPrice || service.price > filters.maxPrice) return false;
      if (service.rating < filters.minRating) return false;
      if (filters.availableOnly && !service.available) return false;
      return true;
    });

    return filtered.sort((a, b) => {
      switch (sort) {
        case "price-low":
          return a.price - b.price;
        case "price-high":
          return b.price - a.price;
        case "rating":
          return b.rating - a.rating || b.reviewCount - a.reviewCount;
        case "newest":
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        default:
          return Number(b.popular) - Number(a.popular) || b.reviewCount - a.reviewCount;
      }
    });
  }, [services, searchQuery, mode, category, filters.minPrice, filters.maxPrice, filters.minRating, filters.availableOnly, categoryMap, sort]);

  const categoryHref = (slug?: string) => {
    const params = new URLSearchParams();
    if (searchQuery) params.set("q", searchQuery);
    if (sort !== "popularity") params.set("sort", sort);
    const queryString = params.toString();
    if (slug) return `/services/category/${slug}${queryString ? `?${queryString}` : ""}`;
    return `/services${queryString ? `?${queryString}` : ""}`;
  };

  const clearFilters = () => {
    const next = new URLSearchParams();
    if (mode === "search" && searchQuery) next.set("q", searchQuery);
    setSearchParams(next, { replace: true });
  };

  const activeFilterPills = [
    filters.minPrice > 0 || filters.maxPrice < 15000
      ? {
          label: `${formatINR(filters.minPrice)} – ${filters.maxPrice >= 15000 ? "₹15k+" : formatINR(filters.maxPrice)}`,
          clear: () => updateFilters({ minPrice: 0, maxPrice: 15000 }),
        }
      : null,
    filters.minRating > 0
      ? { label: `${filters.minRating}★ & above`, clear: () => updateFilters({ minRating: 0 }) }
      : null,
    filters.availableOnly
      ? { label: "Available only", clear: () => updateFilters({ availableOnly: false }) }
      : null,
  ].filter(Boolean) as { label: string; clear: () => void }[];

  const title =
    mode === "category" && category
      ? category.name
      : mode === "search" && searchQuery
        ? `Search results for “${searchQuery}”`
        : "Home services in Rampur";
  const subtitle =
    mode === "category" && category
      ? category.description
      : mode === "search"
        ? `${filteredServices.length} service${filteredServices.length === 1 ? "" : "s"} matched your search across WorkSaathi.`
        : "Browse transparent, locally priced services from verified professionals across Rampur. Pay cash after service.";

  if (!hydrated) {
    return (
      <div className="container-page py-12">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <ServiceCardSkeleton key={index} />
          ))}
        </div>
      </div>
    );
  }

  return (
    <>
      {mode === "category" && category ? (
        <section className="border-b border-line bg-surface">
          <div className="container-page py-6 sm:py-8">
            <nav className="mb-5 flex flex-wrap items-center gap-1.5 text-xs text-muted" aria-label="Breadcrumb">
              <Link to="/" className="inline-flex items-center gap-1 hover:text-brand-700">
                <Home className="h-3 w-3" /> Home
              </Link>
              <ChevronRight className="h-3 w-3" />
              <Link to="/services" className="hover:text-brand-700">
                Services
              </Link>
              <ChevronRight className="h-3 w-3" />
              <span className="font-semibold text-ink">{category.name}</span>
            </nav>
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
              <div className="relative h-24 w-full shrink-0 overflow-hidden rounded-2xl sm:h-28 sm:w-44">
                <SafeImage src={category.image} alt={category.name} className="h-full w-full" />
                <div className="absolute inset-0 bg-ink/25" />
                <span className="absolute bottom-2 left-2 flex h-7 w-7 items-center justify-center rounded-lg bg-white/90 text-brand-700 backdrop-blur">
                  <CategoryIcon icon={category.icon} className="h-3.5 w-3.5" />
                </span>
              </div>
              <div className="min-w-0 flex-1">
                <p className="eyebrow mb-2">Rampur service category</p>
                <h1 className="heading-lg">{category.name}</h1>
                <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">{category.description}</p>
                <div className="mt-3 flex flex-wrap items-center gap-3 text-[11px] font-semibold text-muted">
                  <span className="rounded-full bg-white px-2.5 py-1">{services.filter((s) => s.categoryId === category.id).length} services</span>
                  <span className="rounded-full bg-white px-2.5 py-1">Cash after service</span>
                  <span className="rounded-full bg-white px-2.5 py-1">Serving Rampur 244901</span>
                </div>
              </div>
            </div>
          </div>
        </section>
      ) : (
        <section className="border-b border-line bg-surface">
          <div className="container-page py-7 sm:py-9">
            <nav className="mb-4 flex items-center gap-1.5 text-xs text-muted" aria-label="Breadcrumb">
              <Link to="/" className="inline-flex items-center gap-1 hover:text-brand-700">
                <Home className="h-3 w-3" /> Home
              </Link>
              <ChevronRight className="h-3 w-3" />
              <span className="font-semibold text-ink">{mode === "search" ? "Search" : "Services"}</span>
            </nav>
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="eyebrow mb-2">{mode === "search" ? "Find your service" : "130+ local services"}</p>
                <h1 className="heading-lg">{title}</h1>
                <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">{subtitle}</p>
              </div>
              {mode !== "search" && (
                <Button asChild variant="outline" size="sm" className="bg-white">
                  <Link to="/hire-staff">
                    <Sparkles className="h-3.5 w-3.5" /> Hiring for a shop?
                  </Link>
                </Button>
              )}
            </div>
          </div>
        </section>
      )}

      <div className="container-page py-7">
        <div className="mb-4 max-w-3xl">
          <SearchBar
            initialQuery={searchQuery}
            onSearch={(value) => setParams({ q: value || null })}
            placeholder="Search by service name, category or issue"
          />
        </div>

        <div className="flex gap-8">
          <aside className="hidden w-[250px] shrink-0 lg:block">
            <div className="sticky top-28 rounded-2xl border border-line bg-white p-4 shadow-sm">
              <FilterPanel
                categories={categories}
                serviceCounts={categoryCounts}
                totalCount={services.length}
                activeCategorySlug={mode === "category" ? category?.slug : undefined}
                searchQuery={searchQuery}
                filters={filters}
                onFiltersChange={updateFilters}
                onClear={clearFilters}
                categoryHref={categoryHref}
              />
            </div>
          </aside>

          <section className="min-w-0 flex-1">
            <div className="mb-4 flex flex-col gap-3 border-b border-line pb-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-2">
                <p className="text-xs font-bold text-ink">
                  {filteredServices.length} result{filteredServices.length === 1 ? "" : "s"}
                </p>
                {searchQuery && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-brand-50 px-2 py-1 text-[10px] font-bold text-brand-800">
                    “{searchQuery}”
                    <button type="button" onClick={() => setParams({ q: null })} aria-label="Clear search">
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2">
                <Sheet open={mobileFiltersOpen} onOpenChange={setMobileFiltersOpen}>
                  <SheetTrigger asChild>
                    <Button variant="outline" size="sm" className="lg:hidden">
                      <Filter className="h-3.5 w-3.5" /> Filters
                      {activeFilterPills.length > 0 && (
                        <span className="rounded-full bg-brand-700 px-1.5 text-[9px] text-white">
                          {activeFilterPills.length}
                        </span>
                      )}
                    </Button>
                  </SheetTrigger>
                  <SheetContent side="left" className="w-[86%] overflow-y-auto sm:max-w-sm">
                    <SheetHeader className="px-0 pt-0">
                      <SheetTitle>Filter services</SheetTitle>
                    </SheetHeader>
                    <FilterPanel
                      categories={categories}
                      serviceCounts={categoryCounts}
                      totalCount={services.length}
                      activeCategorySlug={mode === "category" ? category?.slug : undefined}
                      searchQuery={searchQuery}
                      filters={filters}
                      onFiltersChange={updateFilters}
                      onClear={clearFilters}
                      categoryHref={(slug) => {
                        setMobileFiltersOpen(false);
                        return categoryHref(slug);
                      }}
                    />
                  </SheetContent>
                </Sheet>
                <div className="flex items-center gap-1.5">
                  <SlidersHorizontal className="hidden h-3.5 w-3.5 text-muted sm:block" />
                  <Select value={sort} onValueChange={(value) => setParams({ sort: value === "popularity" ? null : value })}>
                    <SelectTrigger className="h-9 w-[170px] text-xs">
                      <SelectValue placeholder="Sort by" />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.entries(SORT_LABELS).map(([value, label]) => (
                        <SelectItem key={value} value={value} className="text-xs">
                          {label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>

            {activeFilterPills.length > 0 && (
              <div className="mb-4 flex flex-wrap gap-2">
                {activeFilterPills.map((pill) => (
                  <button
                    key={pill.label}
                    type="button"
                    onClick={pill.clear}
                    className="inline-flex items-center gap-1.5 rounded-full border border-brand-200 bg-brand-50 px-2.5 py-1 text-[10px] font-bold text-brand-800 hover:bg-brand-100"
                  >
                    {pill.label} <X className="h-3 w-3" />
                  </button>
                ))}
                <button
                  type="button"
                  onClick={clearFilters}
                  className="text-[10px] font-bold text-muted underline-offset-2 hover:text-ink hover:underline"
                >
                  Clear all
                </button>
              </div>
            )}

            {showSkeleton ? (
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {Array.from({ length: 6 }).map((_, index) => (
                  <ServiceCardSkeleton key={index} />
                ))}
              </div>
            ) : filteredServices.length === 0 ? (
              <EmptyState
                icon={SearchIcon}
                title="No services match these filters"
                description={
                  searchQuery
                    ? `We could not find a service for “${searchQuery}” with the selected filters. Try a broader search or reset your filters.`
                    : "Try widening your price range, lowering the rating threshold, or exploring another category."
                }
                actionLabel="Clear filters"
                onAction={clearFilters}
                secondaryAction={
                  <Button variant="outline" onClick={() => setParams({ q: null })}>
                    View all services
                  </Button>
                }
              />
            ) : (
              <>
                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                  {filteredServices.map((service) => (
                    <ServiceCard
                      key={service.id}
                      service={service}
                      categoryName={categoryMap.get(service.categoryId)?.shortName}
                    />
                  ))}
                </div>
                <div className="mt-8 rounded-2xl border border-line bg-surface px-5 py-4 text-center">
                  <p className="text-xs font-semibold text-muted">
                    You've explored all {filteredServices.length} matching services. All prices are demo starting prices in
                    Indian Rupees.
                  </p>
                </div>
              </>
            )}
          </section>
        </div>
      </div>
    </>
  );
};

export default ServiceListingPage;
