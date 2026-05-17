import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import type { UserProfile } from "@/lib/types";
import { cn } from "@/lib/utils";
import { useNavigate } from "@tanstack/react-router";
import { Lock } from "lucide-react";

interface SubscriptionGateProps {
  profile: UserProfile | null | undefined;
  requiredTier?: "Pro" | "Lifetime";
  children: React.ReactNode;
  className?: string;
}

export function SubscriptionGate({
  profile,
  requiredTier = "Pro",
  children,
  className,
}: SubscriptionGateProps) {
  const navigate = useNavigate();
  const { isAuthenticated, login } = useAuth();

  const userRole = profile?.role;
  const hasAccess =
    userRole === "Pro" ||
    userRole === "Lifetime" ||
    userRole === "Admin" ||
    (requiredTier === "Pro" && userRole === "Creator");

  if (hasAccess) return <>{children}</>;

  return (
    <div
      data-ocid="subscription_gate"
      className={cn(
        "relative rounded-xl overflow-hidden border border-border/50 bg-card",
        className,
      )}
    >
      {/* Blurred preview */}
      <div className="blur-sm pointer-events-none select-none opacity-60">
        {children}
      </div>

      {/* Overlay */}
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-background/70 backdrop-blur-sm p-6">
        <div className="h-14 w-14 rounded-full border border-primary/40 flex items-center justify-center glow-primary">
          <Lock className="h-6 w-6 text-primary" />
        </div>
        <div className="text-center">
          <h3 className="font-display font-bold text-lg text-foreground">
            {requiredTier} Required
          </h3>
          <p className="text-sm text-muted-foreground mt-1">
            Upgrade to {requiredTier} to access this content.
          </p>
        </div>
        {isAuthenticated ? (
          <Button
            data-ocid="subscription_gate.upgrade_button"
            className="gradient-text border-primary/40"
            variant="outline"
            onClick={() => navigate({ to: "/pricing" })}
            type="button"
          >
            Upgrade to {requiredTier}
          </Button>
        ) : (
          <Button
            data-ocid="subscription_gate.login_button"
            onClick={() => login()}
            type="button"
          >
            Sign in to Access
          </Button>
        )}
      </div>
    </div>
  );
}
