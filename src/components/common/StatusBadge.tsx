import { cn } from "@/lib/utils";

export const StatusBadge = ({
  status,
  className,
}: {
  status: string;
  className?: string;
}) => {
  const tone =
    ["Completed", "Paid", "Active", "Accepted", "Available"].includes(status)
      ? "bg-green-50 text-green-700 border-green-200"
      : ["Cancelled", "Rejected", "Unavailable"].includes(status)
        ? "bg-red-50 text-red-700 border-red-200"
        : ["Pending", "Requested", "Under Review", "Unpaid", "Busy"].includes(status)
          ? "bg-amber-50 text-amber-700 border-amber-200"
          : ["Confirmed", "Professional Assigned", "Worker Assigned", "On the Way", "In Progress"].includes(status)
            ? "bg-brand-50 text-brand-700 border-brand-200"
            : "bg-surface text-muted border-line";
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1 text-[11px] font-bold",
        tone,
        className,
      )}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {status}
    </span>
  );
};
