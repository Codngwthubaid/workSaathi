import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

interface RatingProps {
  rating: number;
  reviewCount?: number;
  size?: "sm" | "md";
  className?: string;
  showStar?: boolean;
}

export const Rating = ({ rating, reviewCount, size = "sm", className, showStar = true }: RatingProps) => (
  <span
    className={cn(
      "inline-flex items-center gap-1 font-bold text-ink",
      size === "sm" ? "text-xs" : "text-sm",
      className,
    )}
  >
    {showStar && <Star className={cn("fill-amber-400 text-amber-400", size === "sm" ? "h-3.5 w-3.5" : "h-4 w-4")} />}
    <span>{rating.toFixed(1)}</span>
    {typeof reviewCount === "number" && (
      <span className="font-medium text-muted">
        ({reviewCount > 999 ? `${(reviewCount / 1000).toFixed(1)}k` : reviewCount})
      </span>
    )}
  </span>
);
