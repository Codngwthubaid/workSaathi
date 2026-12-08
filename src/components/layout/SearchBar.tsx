import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, Search, X } from "lucide-react";
import { useDataStore } from "@/stores/dataStore";
import { formatINR, cn } from "@/lib/utils";
import { CategoryIcon } from "@/components/common/CategoryIcon";
import { SafeImage } from "@/components/common/SafeImage";

export const SearchBar = ({
  initialQuery = "",
  placeholder = "Search for a service",
  className,
  onSearch,
  autoFocus = false,
}: {
  initialQuery?: string;
  placeholder?: string;
  className?: string;
  onSearch?: (query: string) => void;
  autoFocus?: boolean;
}) => {
  const [query, setQuery] = useState(initialQuery);
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const wrapperRef = useRef<HTMLDivElement>(null);
  const services = useDataStore((state) => state.services);
  const categories = useDataStore((state) => state.categories);

  useEffect(() => setQuery(initialQuery), [initialQuery]);

  useEffect(() => {
    const handleClick = (event: MouseEvent) => {
      if (!wrapperRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const matches = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (needle.length < 2) return { services: [], categories: [] };
    const matchedCategories = categories.filter(
      (category) =>
        category.name.toLowerCase().includes(needle) || category.shortName.toLowerCase().includes(needle),
    );
    const matchedServices = services
      .filter(
        (service) =>
          service.name.toLowerCase().includes(needle) ||
          service.shortDescription.toLowerCase().includes(needle) ||
          service.subcategory.toLowerCase().includes(needle) ||
          categories.find((category) => category.id === service.categoryId)?.name.toLowerCase().includes(needle),
      )
      .slice(0, 5);
    return { services: matchedServices, categories: matchedCategories.slice(0, 2) };
  }, [query, services, categories]);

  const submit = (searchTerm = query) => {
    const trimmed = searchTerm.trim();
    setOpen(false);
    if (onSearch) {
      onSearch(trimmed);
    } else {
      navigate(`/search${trimmed ? `?q=${encodeURIComponent(trimmed)}` : ""}`);
    }
  };

  const overallMatches = matches.services.length + matches.categories.length;
  const showPanel = open && query.trim().length >= 2;

  return (
    <div ref={wrapperRef} className={cn("relative w-full", className)}>
      <form
        role="search"
        onSubmit={(event) => {
          event.preventDefault();
          submit();
        }}
        className="relative flex h-11 items-center rounded-xl border border-line bg-white shadow-sm transition-all focus-within:border-brand-400 focus-within:ring-2 focus-within:ring-brand-100"
      >
        <Search className="ml-3.5 h-4 w-4 shrink-0 text-muted" aria-hidden="true" />
        <input
          type="search"
          value={query}
          autoFocus={autoFocus}
          onChange={(event) => {
            setQuery(event.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={(event) => {
            if (event.key === "Escape") setOpen(false);
          }}
          placeholder={placeholder}
          aria-label="Search WorkSaathi services"
          className="h-full min-w-0 flex-1 bg-transparent px-2.5 text-sm font-medium text-ink placeholder:text-muted/80 [&::-webkit-search-cancel-button]:hidden"
        />
        {query && (
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setOpen(false);
            }}
            aria-label="Clear search"
            className="mr-1 flex h-7 w-7 items-center justify-center rounded-full text-muted hover:bg-surface hover:text-ink"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
        <button
          type="submit"
          aria-label="Search"
          className="m-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-700 text-white transition-colors hover:bg-brand-800 sm:w-auto sm:px-3"
        >
          <Search className="h-4 w-4 sm:hidden" />
          <span className="hidden text-xs font-bold sm:inline">Search</span>
        </button>
      </form>

      {showPanel && (
        <div className="absolute left-0 right-0 top-[calc(100%+8px)] z-[60] overflow-hidden rounded-xl border border-line bg-white p-2 shadow-lift">
          {overallMatches === 0 ? (
            <div className="px-3 py-6 text-center">
              <p className="text-sm font-bold">No matches for “{query}”</p>
              <p className="mt-1 text-xs text-muted">Try “AC repair”, “cleaning” or “carpenter”.</p>
            </div>
          ) : (
            <>
              {matches.categories.length > 0 && (
                <div className="mb-1">
                  <p className="px-2.5 py-1.5 text-[10px] font-extrabold uppercase tracking-wider text-muted">
                    Categories
                  </p>
                  {matches.categories.map((category) => (
                    <button
                      key={category.id}
                      type="button"
                      onMouseDown={() => submit(category.name)}
                      className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-sm font-semibold hover:bg-brand-50"
                    >
                      <span className="flex h-7 w-7 items-center justify-center rounded-md bg-brand-100 text-brand-700">
                        <CategoryIcon icon={category.icon} className="h-3.5 w-3.5" />
                      </span>
                      {category.name}
                      <ArrowRight className="ml-auto h-3.5 w-3.5 text-muted" />
                    </button>
                  ))}
                </div>
              )}
              {matches.services.length > 0 && (
                <div>
                  <p className="px-2.5 py-1.5 text-[10px] font-extrabold uppercase tracking-wider text-muted">
                    Services
                  </p>
                  {matches.services.map((service) => (
                    <button
                      key={service.id}
                      type="button"
                      onMouseDown={() => {
                        setOpen(false);
                        navigate(`/services/${service.slug}`);
                      }}
                      className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left hover:bg-brand-50"
                    >
                      <SafeImage src={service.image} alt="" className="h-9 w-9 shrink-0 rounded-lg" />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-semibold">{service.name}</span>
                        <span className="block text-[11px] text-muted">
                          From {formatINR(service.price)} · {service.duration}
                        </span>
                      </span>
                      <ArrowRight className="h-3.5 w-3.5 shrink-0 text-muted" />
                    </button>
                  ))}
                </div>
              )}
              <button
                type="button"
                onMouseDown={() => submit()}
                className="mt-1 flex w-full items-center justify-between rounded-lg bg-surface px-3 py-2.5 text-xs font-bold text-brand-800 hover:bg-brand-50"
              >
                See all results for “{query}”
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
};
