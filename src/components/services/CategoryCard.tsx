import { Link } from "react-router-dom";
import type { Category } from "@/types";
import { CategoryIcon } from "@/components/common/CategoryIcon";
import { SafeImage } from "@/components/common/SafeImage";
import { cn } from "@/lib/utils";

export const CategoryCard = ({ category, className }: { category: Category; className?: string }) => (
  <Link
    to={`/services/category/${category.slug}`}
    className={cn(
      "group relative flex min-h-[150px] flex-col justify-end overflow-hidden rounded-2xl border border-line bg-ink p-4 text-white shadow-card",
      className,
    )}
  >
    <SafeImage
      src={category.image}
      alt={category.name}
      className="absolute inset-0 h-full w-full opacity-60 transition-transform duration-500 group-hover:scale-105"
    />
    <div className="absolute inset-0 bg-gradient-to-t from-ink/90 via-ink/30 to-transparent" />
    <div className="relative">
      <span className="mb-2 inline-flex h-8 w-8 items-center justify-center rounded-lg bg-white/15 backdrop-blur">
        <CategoryIcon icon={category.icon} className="h-4 w-4" />
      </span>
      <h3 className="text-sm font-extrabold leading-tight">{category.name}</h3>
      <p className="mt-1 text-[11px] font-medium text-white/70">Explore services</p>
    </div>
  </Link>
);
