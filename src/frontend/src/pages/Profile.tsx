import { Layout } from "@/components/Layout";
import { TemplateCard, TemplateCardSkeleton } from "@/components/TemplateCard";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/hooks/use-auth";
import {
  useCreatorStats,
  useTemplatesByCreator,
  useUserProfile,
} from "@/hooks/use-backend";
import { formatCount, principalToShort, timeAgo } from "@/lib/utils";
import { Principal } from "@icp-sdk/core/principal";
import { Link, useParams } from "@tanstack/react-router";
import {
  Calendar,
  Download,
  Edit3,
  Grid3X3,
  Heart,
  Star,
  UserCircle2,
} from "lucide-react";
import { motion } from "motion/react";
import { useMemo } from "react";

const TIER_BADGE: Record<string, { label: string; color: string }> = {
  Pro: { label: "PRO", color: "from-primary to-secondary" },
  Lifetime: { label: "LIFETIME", color: "from-amber-400 to-orange-500" },
  Admin: { label: "ADMIN", color: "from-destructive to-pink-500" },
  Creator: { label: "CREATOR", color: "from-emerald-400 to-cyan-500" },
  Free: { label: "FREE", color: "from-muted-foreground to-muted-foreground" },
};

export default function ProfilePage() {
  const { id } = useParams({ from: "/profile/$id" });
  const { principal: callerPrincipal, isAuthenticated } = useAuth();

  const userId = useMemo(() => {
    try {
      return Principal.fromText(id);
    } catch {
      return null;
    }
  }, [id]);

  const { data: profile, isLoading: profileLoading } = useUserProfile(
    userId ?? undefined,
  );
  const { data: stats, isLoading: statsLoading } = useCreatorStats(
    userId ?? undefined,
  );
  const { data: templates, isLoading: templatesLoading } =
    useTemplatesByCreator(userId ?? undefined);

  const isOwnProfile =
    isAuthenticated && callerPrincipal?.toText() === userId?.toText();
  const isLoading = profileLoading || statsLoading;

  // Invalid principal
  if (userId === null) {
    return (
      <Layout>
        <div
          data-ocid="profile.error_state"
          className="flex flex-col items-center justify-center min-h-[60vh] gap-4"
        >
          <UserCircle2 className="h-16 w-16 text-muted-foreground" />
          <h2 className="text-2xl font-display font-bold text-foreground">
            Profile not found
          </h2>
          <p className="text-muted-foreground">Invalid creator ID.</p>
          <Button asChild variant="outline">
            <Link
              to="/browse"
              search={{ q: undefined, category: undefined, sort: undefined }}
              data-ocid="profile.browse_link"
            >
              Browse Templates
            </Link>
          </Button>
        </div>
      </Layout>
    );
  }

  // Loading skeleton
  if (isLoading) {
    return (
      <Layout>
        <div data-ocid="profile.loading_state" className="animate-pulse">
          {/* Hero skeleton */}
          <div className="relative overflow-hidden">
            <div className="h-48 bg-card border-b border-border/50" />
            <div className="max-w-5xl mx-auto px-4 sm:px-6 pb-6">
              <div className="flex flex-col sm:flex-row items-start sm:items-end gap-4 -mt-14">
                <Skeleton className="h-28 w-28 rounded-full flex-shrink-0" />
                <div className="flex-1 space-y-2 pb-1">
                  <Skeleton className="h-6 w-48" />
                  <Skeleton className="h-4 w-72" />
                </div>
              </div>
            </div>
          </div>
          {/* Stats skeleton */}
          <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6">
            <div className="grid grid-cols-3 gap-4">
              {[0, 1, 2].map((i) => (
                <Skeleton key={i} className="h-20 rounded-xl" />
              ))}
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  // Not found
  if (!profile) {
    return (
      <Layout>
        <div
          data-ocid="profile.error_state"
          className="flex flex-col items-center justify-center min-h-[60vh] gap-4"
        >
          <UserCircle2 className="h-16 w-16 text-muted-foreground" />
          <h2 className="text-2xl font-display font-bold text-foreground">
            Creator not found
          </h2>
          <p className="text-muted-foreground">
            This creator hasn't set up their profile yet.
          </p>
          <Button asChild variant="outline">
            <Link
              to="/browse"
              search={{ q: undefined, category: undefined, sort: undefined }}
              data-ocid="profile.browse_link"
            >
              Browse Templates
            </Link>
          </Button>
        </div>
      </Layout>
    );
  }

  const tier = TIER_BADGE[profile.role] ?? TIER_BADGE.Free;

  return (
    <Layout>
      <div data-ocid="profile.page" className="fade-in">
        {/* ── Hero banner ──────────────────────────────────────────────── */}
        <div className="relative overflow-hidden bg-card border-b border-border/50">
          {/* Background gradient */}
          <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-transparent to-secondary/10 pointer-events-none" />
          <div
            className="absolute inset-0 opacity-20 pointer-events-none"
            style={{
              backgroundImage:
                "radial-gradient(circle at 30% 50%, oklch(0.7 0.22 210 / 0.15) 0%, transparent 60%), radial-gradient(circle at 70% 30%, oklch(0.65 0.21 310 / 0.12) 0%, transparent 60%)",
            }}
          />

          <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-12 pb-8">
            <div className="flex flex-col sm:flex-row items-start sm:items-end gap-5">
              {/* Avatar */}
              <div className="relative flex-shrink-0">
                {profile.avatarUrl ? (
                  <img
                    src={profile.avatarUrl}
                    alt={profile.username}
                    className="h-24 w-24 rounded-full object-cover border-2 border-primary/40 shadow-lg"
                  />
                ) : (
                  <div
                    className="h-24 w-24 rounded-full border-2 border-primary/40 shadow-lg flex items-center justify-center text-3xl font-display font-bold"
                    style={{
                      background:
                        "linear-gradient(135deg, oklch(0.7 0.22 210 / 0.4) 0%, oklch(0.65 0.21 310 / 0.4) 100%)",
                    }}
                  >
                    {profile.username.charAt(0).toUpperCase()}
                  </div>
                )}
                {/* Online dot */}
                <div className="absolute bottom-1 right-1 h-4 w-4 rounded-full bg-emerald-500 border-2 border-card" />
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <h1 className="text-2xl sm:text-3xl font-display font-bold text-foreground truncate">
                    {profile.username}
                  </h1>
                  <span
                    className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-bold text-foreground bg-gradient-to-r ${tier.color}`}
                    data-ocid="profile.role_badge"
                  >
                    <Star className="h-2.5 w-2.5 mr-1" />
                    {tier.label}
                  </span>
                </div>
                <p className="text-sm text-muted-foreground line-clamp-2">
                  {profile.bio ||
                    `Creator on MotionVault · ${principalToShort(profile.principal.toText())}`}
                </p>
                <div className="flex items-center gap-1.5 mt-2 text-xs text-muted-foreground">
                  <Calendar className="h-3 w-3" />
                  <span>Joined {timeAgo(profile.createdAt)}</span>
                </div>
              </div>

              {/* Actions */}
              <div className="flex gap-2 flex-shrink-0">
                {isOwnProfile && (
                  <Button
                    asChild
                    variant="outline"
                    size="sm"
                    className="glow-hover"
                    data-ocid="profile.edit_button"
                  >
                    <Link to="/dashboard">
                      <Edit3 className="h-3.5 w-3.5 mr-1.5" />
                      Edit Profile
                    </Link>
                  </Button>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* ── Stats ────────────────────────────────────────────────────── */}
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-3 gap-3 sm:gap-4 py-6">
            {[
              {
                icon: Grid3X3,
                label: "Templates",
                value: formatCount(stats?.approvedTemplates ?? 0n),
                ocid: "profile.templates_stat",
              },
              {
                icon: Download,
                label: "Downloads",
                value: formatCount(stats?.totalDownloads ?? 0n),
                ocid: "profile.downloads_stat",
              },
              {
                icon: Heart,
                label: "Likes",
                value: formatCount(stats?.totalLikes ?? 0n),
                ocid: "profile.likes_stat",
              },
            ].map(({ icon: Icon, label, value, ocid }) => (
              <motion.div
                key={label}
                data-ocid={ocid}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.1 }}
                className="glass rounded-xl p-4 text-center glow-hover"
              >
                <Icon className="h-5 w-5 mx-auto mb-1 text-primary" />
                <div className="text-xl font-display font-bold gradient-text">
                  {value}
                </div>
                <div className="text-xs text-muted-foreground mt-0.5">
                  {label}
                </div>
              </motion.div>
            ))}
          </div>

          {/* ── Templates grid ──────────────────────────────────────────── */}
          <div className="pb-16">
            <h2 className="text-lg font-display font-bold text-foreground mb-4 flex items-center gap-2">
              <Grid3X3 className="h-4 w-4 text-primary" />
              Templates
              {templates && templates.length > 0 && (
                <Badge variant="secondary" className="ml-1">
                  {templates.length}
                </Badge>
              )}
            </h2>

            {templatesLoading ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                {Array.from({ length: 8 }, (_, i) => (
                  // biome-ignore lint/suspicious/noArrayIndexKey: skeleton list has no stable id
                  <TemplateCardSkeleton key={`skeleton-${i}`} />
                ))}
              </div>
            ) : templates && templates.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                {templates.map((t, i) => (
                  <TemplateCard key={t.id.toString()} template={t} index={i} />
                ))}
              </div>
            ) : (
              <div
                data-ocid="profile.empty_state"
                className="flex flex-col items-center justify-center py-20 gap-4 glass rounded-2xl border-dashed"
              >
                <Grid3X3 className="h-12 w-12 text-muted-foreground/40" />
                <h3 className="text-lg font-display font-semibold text-foreground">
                  No templates yet
                </h3>
                <p className="text-sm text-muted-foreground text-center max-w-xs">
                  {isOwnProfile
                    ? "Start building your portfolio by uploading your first template."
                    : "This creator hasn't published any templates yet."}
                </p>
                {isOwnProfile && (
                  <Button asChild className="glow-hover">
                    <Link to="/upload" data-ocid="profile.upload_link">
                      Upload Template
                    </Link>
                  </Button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
}
