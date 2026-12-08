import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

interface EmptyStateProps {
  icon: React.ElementType;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  secondaryAction?: React.ReactNode;
  className?: string;
}

export const EmptyState = ({
  icon: Icon,
  title,
  description,
  actionLabel,
  onAction,
  secondaryAction,
  className,
}: EmptyStateProps) => (
  <div
    className={cn(
      "flex flex-col items-center justify-center rounded-2xl border border-dashed border-line bg-surface/60 px-6 py-14 text-center",
      className,
    )}
  >
    <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-100 text-brand-700">
      <Icon className="h-6 w-6" />
    </div>
    <h3 className="text-lg font-extrabold text-ink">{title}</h3>
    <p className="mt-1.5 max-w-md text-sm leading-6 text-muted">{description}</p>
    {(actionLabel || secondaryAction) && (
      <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
        {actionLabel && onAction && <Button onClick={onAction}>{actionLabel}</Button>}
        {secondaryAction}
      </div>
    )}
  </div>
);
