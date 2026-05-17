import { cn } from "@/lib/utils";

interface LoadingSpinnerProps {
  size?: "sm" | "md" | "lg";
  className?: string;
  label?: string;
}

export function LoadingSpinner({
  size = "md",
  className,
  label = "Loading…",
}: LoadingSpinnerProps) {
  const sizeClasses = {
    sm: "h-5 w-5 border-2",
    md: "h-9 w-9 border-[3px]",
    lg: "h-14 w-14 border-4",
  };

  return (
    <output
      aria-label={label}
      className={cn("inline-flex items-center justify-center", className)}
    >
      <span
        className={cn(
          "rounded-full border-border border-t-primary animate-spin",
          sizeClasses[size],
        )}
      />
    </output>
  );
}

export function FullPageLoader() {
  return (
    <div className="fixed inset-0 flex items-center justify-center bg-background z-50">
      <div className="flex flex-col items-center gap-4">
        <div className="relative">
          <span className="h-16 w-16 rounded-full border-4 border-border border-t-primary animate-spin block" />
          <span
            className="absolute inset-0 rounded-full animate-ping"
            style={{ boxShadow: "0 0 20px rgba(0, 212, 255, 0.4)" }}
          />
        </div>
        <p className="text-muted-foreground text-sm font-body tracking-wide">
          Loading ReelForge…
        </p>
      </div>
    </div>
  );
}
