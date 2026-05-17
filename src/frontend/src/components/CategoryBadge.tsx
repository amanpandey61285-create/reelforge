import { CATEGORY_MAP } from "@/lib/constants";
import type { Category } from "@/lib/types";
import { cn } from "@/lib/utils";

interface CategoryBadgeProps {
  category: Category;
  className?: string;
  size?: "sm" | "md";
}

export function CategoryBadge({
  category,
  className,
  size = "sm",
}: CategoryBadgeProps) {
  const meta = CATEGORY_MAP[category];
  if (!meta) return null;

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full font-body font-medium",
        "border backdrop-blur-sm",
        size === "sm" ? "px-2 py-0.5 text-xs" : "px-3 py-1 text-sm",
        className,
      )}
      style={{
        borderColor: `${meta.color}40`,
        background: `${meta.color}15`,
        color: meta.color,
      }}
    >
      <span aria-hidden="true">{meta.icon}</span>
      {meta.label}
    </span>
  );
}
