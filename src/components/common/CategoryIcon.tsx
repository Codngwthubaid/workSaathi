import {
  Bug,
  Droplets,
  Drill,
  Hammer,
  Paintbrush,
  PlugZap,
  Sparkles,
  Wrench,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";

const iconMap: Record<string, LucideIcon> = {
  droplets: Droplets,
  zap: Zap,
  sparkles: Sparkles,
  plug: PlugZap,
  hammer: Hammer,
  paintbrush: Paintbrush,
  bug: Bug,
  wrench: Wrench,
  drill: Drill,
};

export const CategoryIcon = ({
  icon,
  className,
}: {
  icon: string;
  className?: string;
}) => {
  const Icon = iconMap[icon] ?? Wrench;
  return <Icon className={cn("h-5 w-5", className)} aria-hidden="true" />;
};
