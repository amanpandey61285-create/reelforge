import { Layout } from "@/components/Layout";
import { TemplateCard, TemplateCardSkeleton } from "@/components/TemplateCard";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/hooks/use-auth";
import {
  useBookmarkTemplate,
  useCallerProfile,
  useCreatorStats,
  useDeleteTemplate,
  useMyBookmarks,
  useSaveProfile,
  useTemplatesByCreator,
  useUnbookmarkTemplate,
} from "@/hooks/use-backend";
import type { Template } from "@/lib/types";
import { formatCount } from "@/lib/utils";
import { cn } from "@/lib/utils";
import { useNavigate } from "@tanstack/react-router";
import {
  AlertTriangle,
  BookmarkX,
  CheckCircle2,
  Clock,
  Crown,
  Download,
  Eye,
  Heart,
  LayoutGrid,
  Loader2,
  LogIn,
  Plus,
  Save,
  Settings,
  Sparkles,
  Trash2,
  TrendingUp,
  Upload,
  Zap,
} from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";

// ── Stat card ─────────────────────────────────────────────────────────────────

interface StatCardProps {
  icon: React.ReactNode;
  label: string;
  value: string | number;
  color: string;
  delay?: number;
}

function StatCard({ icon, label, value, color, delay = 0 }: StatCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay }}
      className="glass rounded-xl p-5 flex items-center gap-4 glow-hover"
    >
      <div
        className={cn(
          "h-11 w-11 rounded-lg flex items-center justify-center shrink-0",
          color,
        )}
      >
        {icon}
      </div>
      <div className="min-w-0">
        <p className="text-xs text-muted-foreground font-body">{label}</p>
        <p className="text-2xl font-display font-bold text-foreground">
          {value}
        </p>
      </div>
    </motion.div>
  );
}

// ── Tier badge ────────────────────────────────────────────────────────────────

const TIER_META: Record<
  string,
  { label: string; class: string; icon: React.ReactNode }
> = {
  Free: {
    label: "Free",
    class: "bg-muted/60 text-muted-foreground border-border/40",
    icon: <Sparkles className="h-3 w-3" />,
  },
  Pro: {
    label: "Pro",
    class: "bg-primary/20 text-primary border-primary/40",
    icon: <Zap className="h-3 w-3" />,
  },
  Lifetime: {
    label: "Lifetime",
    class: "bg-secondary/20 text-secondary border-secondary/40",
    icon: <Crown className="h-3 w-3" />,
  },
};

function TierBadge({ role }: { role: string }) {
  const meta = TIER_META[role] ?? TIER_META.Free;
  return (
    <Badge
      variant="outline"
      className={cn("gap-1 font-display font-semibold text-xs", meta.class)}
    >
      {meta.icon}
      {meta.label}
    </Badge>
  );
}

// ── Template row card ─────────────────────────────────────────────────────────

interface MyTemplateRowProps {
  template: Template;
  index: number;
  onDelete: (id: bigint) => void;
  isDeleting: boolean;
}

function MyTemplateRow({
  template,
  index,
  onDelete,
  isDeleting,
}: MyTemplateRowProps) {
  const navigate = useNavigate();
  const isApproved = template.isApproved;

  return (
    <motion.div
      initial={{ opacity: 0, x: -12 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.3, delay: index * 0.06 }}
      data-ocid={`dashboard.my_templates.item.${index + 1}`}
      className="glass rounded-xl p-4 flex items-center gap-4 transition-smooth hover:border-primary/30"
    >
      {/* Thumbnail */}
      <div className="h-14 w-20 rounded-lg overflow-hidden bg-muted shrink-0">
        <img
          src={template.thumbnailBlob.getDirectURL()}
          alt={template.title}
          className="h-full w-full object-cover"
          onError={(e) => {
            (e.currentTarget as HTMLImageElement).src =
              "/assets/images/placeholder.svg";
          }}
        />
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <p className="font-display font-semibold text-sm text-foreground truncate">
          {template.title}
        </p>
        <div className="flex items-center gap-3 mt-1">
          {isApproved ? (
            <span className="flex items-center gap-1 text-xs text-green-400">
              <CheckCircle2 className="h-3 w-3" /> Approved
            </span>
          ) : (
            <span className="flex items-center gap-1 text-xs text-yellow-400">
              <Clock className="h-3 w-3" /> Pending
            </span>
          )}
          <span className="flex items-center gap-1 text-xs text-muted-foreground">
            <Download className="h-3 w-3" />
            {formatCount(template.downloadCount)}
          </span>
          <span className="flex items-center gap-1 text-xs text-muted-foreground">
            <Heart className="h-3 w-3" />
            {formatCount(template.likeCount)}
          </span>
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-2 shrink-0">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label="View template"
          data-ocid={`dashboard.my_templates.view_button.${index + 1}`}
          className="h-8 w-8 text-muted-foreground hover:text-primary"
          onClick={() =>
            navigate({
              to: "/template/$id",
              params: { id: template.id.toString() },
            })
          }
        >
          <Eye className="h-3.5 w-3.5" />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label="Delete template"
          data-ocid={`dashboard.my_templates.delete_button.${index + 1}`}
          className="h-8 w-8 text-muted-foreground hover:text-destructive"
          disabled={isDeleting}
          onClick={() => onDelete(template.id)}
        >
          {isDeleting ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Trash2 className="h-3.5 w-3.5" />
          )}
        </Button>
      </div>
    </motion.div>
  );
}

// ── Login gate ────────────────────────────────────────────────────────────────

function LoginGate() {
  const { login, loginStatus } = useAuth();
  const isLoggingIn = loginStatus === "logging-in";

  return (
    <div
      data-ocid="dashboard.login_gate"
      className="flex flex-col items-center justify-center py-32 gap-8 text-center"
    >
      {/* Glow orb */}
      <div
        className="h-24 w-24 rounded-full flex items-center justify-center mb-2"
        style={{
          background:
            "radial-gradient(circle, rgba(0,212,255,0.25) 0%, rgba(180,77,255,0.1) 70%)",
          boxShadow: "0 0 60px rgba(0,212,255,0.3)",
        }}
      >
        <LogIn className="h-10 w-10 text-primary" />
      </div>

      <div className="space-y-2 max-w-sm">
        <h2 className="text-2xl font-display font-bold gradient-text">
          Sign in to your Dashboard
        </h2>
        <p className="text-muted-foreground font-body">
          Access your creator stats, uploaded templates, saved content, and
          account settings.
        </p>
      </div>

      <Button
        type="button"
        size="lg"
        data-ocid="dashboard.login_button"
        disabled={isLoggingIn}
        onClick={() => login()}
        className="gap-2 bg-primary text-primary-foreground hover:bg-primary/90 glow-primary"
      >
        {isLoggingIn ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <LogIn className="h-4 w-4" />
        )}
        {isLoggingIn ? "Connecting…" : "Sign In with Internet Identity"}
      </Button>
    </div>
  );
}

// ── Profile settings section ──────────────────────────────────────────────────

function ProfileSettings() {
  const { data: profile, isLoading } = useCallerProfile();
  const saveProfile = useSaveProfile();
  const [username, setUsername] = useState<string | undefined>(undefined);
  const [bio, setBio] = useState<string | undefined>(undefined);

  const displayUsername = username ?? profile?.username ?? "";
  const displayBio = bio ?? profile?.bio ?? "";

  const handleSave = () => {
    saveProfile.mutate(
      {
        username: displayUsername,
        bio: displayBio,
        avatarUrl: profile?.avatarUrl ?? "",
      },
      {
        onSuccess: () => toast.success("Profile updated!"),
        onError: () => toast.error("Failed to save profile"),
      },
    );
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-full bg-muted" />
        <Skeleton className="h-24 w-full bg-muted" />
        <Skeleton className="h-10 w-32 bg-muted" />
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="glass rounded-xl p-6 space-y-5"
    >
      <div className="flex items-center gap-3 mb-2">
        <Settings className="h-4 w-4 text-primary" />
        <h3 className="font-display font-semibold text-foreground">
          Profile Settings
        </h3>
      </div>

      <div className="flex items-center gap-4">
        <Avatar className="h-14 w-14 ring-2 ring-primary/30">
          <AvatarImage src={profile?.avatarUrl} />
          <AvatarFallback className="bg-primary/20 text-primary font-display text-lg">
            {displayUsername?.[0]?.toUpperCase() ?? "C"}
          </AvatarFallback>
        </Avatar>
        <div>
          <p className="text-sm font-display font-semibold text-foreground">
            {displayUsername || "Your username"}
          </p>
          <TierBadge role={profile?.role ?? "Free"} />
        </div>
      </div>

      <div className="space-y-3">
        <div className="space-y-1.5">
          <Label
            htmlFor="dash-username"
            className="text-xs text-muted-foreground"
          >
            Username
          </Label>
          <Input
            id="dash-username"
            data-ocid="dashboard.profile.username_input"
            placeholder="Your creator name"
            value={displayUsername}
            onChange={(e) => setUsername(e.target.value)}
            className="bg-input border-border/60 focus:border-primary/60 transition-smooth"
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="dash-bio" className="text-xs text-muted-foreground">
            Bio
          </Label>
          <Textarea
            id="dash-bio"
            data-ocid="dashboard.profile.bio_input"
            placeholder="Tell the community about yourself…"
            value={displayBio}
            rows={3}
            onChange={(e) => setBio(e.target.value)}
            className="bg-input border-border/60 focus:border-primary/60 transition-smooth resize-none"
          />
        </div>
      </div>

      <Button
        type="button"
        data-ocid="dashboard.profile.save_button"
        disabled={saveProfile.isPending}
        onClick={handleSave}
        className="gap-2 bg-primary text-primary-foreground hover:bg-primary/90"
      >
        {saveProfile.isPending ? (
          <Loader2 className="h-3.5 w-3.5 animate-spin" />
        ) : (
          <Save className="h-3.5 w-3.5" />
        )}
        {saveProfile.isPending ? "Saving…" : "Save Changes"}
      </Button>
    </motion.div>
  );
}

// ── Subscription section ──────────────────────────────────────────────────────

function SubscriptionSection({ role }: { role: string }) {
  const navigate = useNavigate();
  const isFree = role === "Free";

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: 0.1 }}
      className={cn(
        "glass rounded-xl p-6 space-y-4",
        !isFree && "border-primary/30 glow-primary",
      )}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Crown
            className={cn(
              "h-5 w-5",
              isFree ? "text-muted-foreground" : "text-primary",
            )}
          />
          <h3 className="font-display font-semibold text-foreground">
            Subscription
          </h3>
        </div>
        <TierBadge role={role} />
      </div>

      {isFree ? (
        <div className="space-y-3">
          <p className="text-sm text-muted-foreground font-body">
            Upgrade to <span className="text-primary font-semibold">Pro</span>{" "}
            for unlimited downloads, HD assets, and early access to new packs.
          </p>
          <div className="flex gap-2">
            <Button
              type="button"
              data-ocid="dashboard.subscription.upgrade_button"
              size="sm"
              onClick={() => navigate({ to: "/pricing" })}
              className="gap-1.5 bg-primary text-primary-foreground hover:bg-primary/90"
            >
              <Zap className="h-3.5 w-3.5" />
              Upgrade to Pro
            </Button>
            <Button
              type="button"
              data-ocid="dashboard.subscription.lifetime_button"
              size="sm"
              variant="outline"
              onClick={() => navigate({ to: "/pricing" })}
              className="gap-1.5 border-secondary/40 text-secondary hover:bg-secondary/10"
            >
              <Crown className="h-3.5 w-3.5" />
              Go Lifetime
            </Button>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          <p className="text-sm text-muted-foreground font-body">
            You have <span className="text-primary font-semibold">{role}</span>{" "}
            access. Enjoy unlimited downloads and all premium features.
          </p>
          <Button
            type="button"
            data-ocid="dashboard.subscription.manage_button"
            variant="outline"
            size="sm"
            onClick={() => navigate({ to: "/pricing" })}
            className="border-border/60 hover:border-primary/40"
          >
            Manage Subscription
          </Button>
        </div>
      )}
    </motion.div>
  );
}

// ── Saved templates section ───────────────────────────────────────────────────

function SavedTemplates() {
  const { data: bookmarks, isLoading } = useMyBookmarks();
  const unbookmark = useUnbookmarkTemplate();
  const bookmark = useBookmarkTemplate();

  void bookmark; // used for potential re-save

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {Array.from({ length: 3 }).map((_, i) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: skeleton
          <TemplateCardSkeleton key={i} />
        ))}
      </div>
    );
  }

  if (!bookmarks?.length) {
    return (
      <div
        data-ocid="dashboard.saved.empty_state"
        className="glass rounded-xl py-16 flex flex-col items-center gap-4 text-center"
      >
        <div className="h-14 w-14 rounded-full bg-muted flex items-center justify-center">
          <Heart className="h-6 w-6 text-muted-foreground" />
        </div>
        <div className="space-y-1">
          <p className="font-display font-semibold text-foreground">
            No saved templates yet
          </p>
          <p className="text-sm text-muted-foreground">
            Bookmark templates you love to find them here.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {bookmarks.map((tpl, i) => (
        <div key={tpl.id.toString()} className="relative group">
          <TemplateCard template={tpl} index={i} />
          <button
            type="button"
            aria-label="Remove bookmark"
            data-ocid={`dashboard.saved.unbookmark_button.${i + 1}`}
            className={cn(
              "absolute top-2 right-2 z-10 h-7 w-7 rounded-full",
              "bg-black/60 backdrop-blur-sm border border-border/40",
              "flex items-center justify-center",
              "opacity-0 group-hover:opacity-100 transition-smooth",
              "hover:bg-destructive/20 hover:border-destructive/40",
            )}
            onClick={() =>
              unbookmark.mutate(tpl.id, {
                onSuccess: () => toast.success("Bookmark removed"),
              })
            }
          >
            <BookmarkX className="h-3.5 w-3.5 text-destructive" />
          </button>
        </div>
      ))}
    </div>
  );
}

// ── Main dashboard page ───────────────────────────────────────────────────────

export default function DashboardPage() {
  const { isAuthenticated, principal } = useAuth();
  const { data: profile, isLoading: profileLoading } = useCallerProfile();
  const { data: stats, isLoading: statsLoading } = useCreatorStats(
    isAuthenticated ? principal : undefined,
  );
  const { data: myTemplates, isLoading: templatesLoading } =
    useTemplatesByCreator(isAuthenticated ? principal : undefined);
  const deleteTemplate = useDeleteTemplate();
  const navigate = useNavigate();

  const [deletingId, setDeletingId] = useState<bigint | null>(null);

  const handleDelete = (id: bigint) => {
    setDeletingId(id);
    deleteTemplate.mutate(id, {
      onSuccess: () => {
        toast.success("Template deleted");
        setDeletingId(null);
      },
      onError: () => {
        toast.error("Failed to delete template");
        setDeletingId(null);
      },
    });
  };

  // Auth gate
  if (!isAuthenticated) {
    return (
      <Layout>
        <LoginGate />
      </Layout>
    );
  }

  const role = profile?.role ?? "Free";
  const username = profile?.username ?? "Creator";
  const avatarUrl = profile?.avatarUrl ?? "";

  const totalDownloads = stats?.totalDownloads ?? BigInt(0);
  const totalLikes = stats?.totalLikes ?? BigInt(0);
  const templatesUploaded = stats?.totalTemplates ?? BigInt(0);
  const templatesApproved = stats?.approvedTemplates ?? BigInt(0);

  return (
    <Layout>
      <div data-ocid="dashboard.page" className="max-w-5xl mx-auto space-y-8">
        {/* ── Header ── */}
        <motion.div
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="glass rounded-2xl p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
        >
          <div className="flex items-center gap-4">
            {profileLoading ? (
              <Skeleton className="h-14 w-14 rounded-full bg-muted" />
            ) : (
              <Avatar className="h-14 w-14 ring-2 ring-primary/40">
                <AvatarImage src={avatarUrl} />
                <AvatarFallback className="bg-primary/20 text-primary font-display text-xl">
                  {username[0]?.toUpperCase() ?? "C"}
                </AvatarFallback>
              </Avatar>
            )}
            <div className="min-w-0">
              {profileLoading ? (
                <>
                  <Skeleton className="h-6 w-32 bg-muted mb-2" />
                  <Skeleton className="h-4 w-20 bg-muted" />
                </>
              ) : (
                <>
                  <h1 className="text-xl font-display font-bold text-foreground truncate">
                    {username}
                  </h1>
                  <div className="flex items-center gap-2 mt-1">
                    <TierBadge role={role} />
                    <span className="text-xs text-muted-foreground">
                      Creator Dashboard
                    </span>
                  </div>
                </>
              )}
            </div>
          </div>

          <Button
            type="button"
            data-ocid="dashboard.upload_cta_button"
            size="default"
            onClick={() => navigate({ to: "/upload" })}
            className="gap-2 bg-primary text-primary-foreground hover:bg-primary/90 glow-hover shrink-0"
          >
            <Upload className="h-4 w-4" />
            Upload New Template
          </Button>
        </motion.div>

        {/* ── Stats row ── */}
        <section aria-label="Creator stats">
          {statsLoading ? (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {Array.from({ length: 4 }).map((_, i) => (
                // biome-ignore lint/suspicious/noArrayIndexKey: skeleton
                <div key={i} className="glass rounded-xl p-5 animate-pulse">
                  <div className="flex items-center gap-4">
                    <Skeleton className="h-11 w-11 rounded-lg bg-muted" />
                    <div className="space-y-2">
                      <Skeleton className="h-3 w-20 bg-muted" />
                      <Skeleton className="h-6 w-12 bg-muted" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <StatCard
                icon={<Download className="h-5 w-5 text-primary-foreground" />}
                label="Total Downloads"
                value={formatCount(totalDownloads)}
                color="bg-primary/80"
                delay={0}
              />
              <StatCard
                icon={<Heart className="h-5 w-5 text-pink-300" />}
                label="Total Likes"
                value={formatCount(totalLikes)}
                color="bg-pink-500/20 border border-pink-500/30"
                delay={0.07}
              />
              <StatCard
                icon={<LayoutGrid className="h-5 w-5 text-secondary" />}
                label="Templates Uploaded"
                value={formatCount(templatesUploaded)}
                color="bg-secondary/20 border border-secondary/30"
                delay={0.14}
              />
              <StatCard
                icon={<TrendingUp className="h-5 w-5 text-green-400" />}
                label="Templates Approved"
                value={formatCount(templatesApproved)}
                color="bg-green-500/20 border border-green-500/30"
                delay={0.21}
              />
            </div>
          )}
        </section>

        {/* ── Upload banner (if no templates yet) ── */}
        {!templatesLoading && (!myTemplates || myTemplates.length === 0) && (
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4 }}
            data-ocid="dashboard.upload_banner"
            className={cn(
              "glass rounded-2xl p-6 flex flex-col sm:flex-row items-center gap-5",
              "border-dashed border-2 border-primary/25",
            )}
            style={{
              background:
                "linear-gradient(135deg, rgba(0,212,255,0.05) 0%, rgba(180,77,255,0.05) 100%)",
            }}
          >
            <div
              className="h-14 w-14 rounded-xl flex items-center justify-center shrink-0"
              style={{
                background:
                  "linear-gradient(135deg, rgba(0,212,255,0.2), rgba(180,77,255,0.2))",
              }}
            >
              <Plus className="h-7 w-7 text-primary" />
            </div>
            <div className="flex-1 text-center sm:text-left">
              <p className="font-display font-bold text-foreground">
                You haven't uploaded any templates yet
              </p>
              <p className="text-sm text-muted-foreground mt-0.5">
                Share your creativity — upload your first motion template and
                start earning.
              </p>
            </div>
            <Button
              type="button"
              data-ocid="dashboard.empty_upload_button"
              onClick={() => navigate({ to: "/upload" })}
              className="gap-2 bg-primary text-primary-foreground hover:bg-primary/90 shrink-0"
            >
              <Upload className="h-4 w-4" />
              Upload Now
            </Button>
          </motion.div>
        )}

        {/* ── Tabs: My Templates / Saved / Settings ── */}
        <Tabs defaultValue="templates" className="space-y-5">
          <TabsList
            data-ocid="dashboard.tabs"
            className="bg-muted/40 border border-border/40 backdrop-blur-sm"
          >
            <TabsTrigger
              value="templates"
              data-ocid="dashboard.my_templates_tab"
            >
              My Templates
            </TabsTrigger>
            <TabsTrigger value="saved" data-ocid="dashboard.saved_tab">
              Saved
            </TabsTrigger>
            <TabsTrigger value="settings" data-ocid="dashboard.settings_tab">
              Settings
            </TabsTrigger>
          </TabsList>

          {/* ── My Templates ── */}
          <TabsContent value="templates" className="space-y-3 mt-0">
            {templatesLoading ? (
              <div className="space-y-3">
                {Array.from({ length: 3 }, (_, i) => (
                  <div
                    // biome-ignore lint/suspicious/noArrayIndexKey: skeleton list has no stable id
                    key={`skeleton-${i}`}
                    className="glass rounded-xl p-4 flex items-center gap-4 animate-pulse"
                  >
                    <Skeleton className="h-14 w-20 rounded-lg bg-muted" />
                    <div className="flex-1 space-y-2">
                      <Skeleton className="h-4 w-1/2 bg-muted" />
                      <Skeleton className="h-3 w-1/4 bg-muted" />
                    </div>
                  </div>
                ))}
              </div>
            ) : myTemplates && myTemplates.length > 0 ? (
              <div className="space-y-3">
                {myTemplates.map((tpl, i) => (
                  <MyTemplateRow
                    key={tpl.id.toString()}
                    template={tpl}
                    index={i}
                    onDelete={handleDelete}
                    isDeleting={deletingId === tpl.id}
                  />
                ))}
              </div>
            ) : (
              <div
                data-ocid="dashboard.my_templates.empty_state"
                className="glass rounded-xl py-16 flex flex-col items-center gap-4 text-center"
              >
                <AlertTriangle className="h-8 w-8 text-muted-foreground" />
                <div className="space-y-1">
                  <p className="font-display font-semibold text-foreground">
                    No templates yet
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Your uploaded templates will appear here.
                  </p>
                </div>
                <Button
                  type="button"
                  data-ocid="dashboard.my_templates.upload_button"
                  size="sm"
                  onClick={() => navigate({ to: "/upload" })}
                  className="gap-1.5 bg-primary text-primary-foreground hover:bg-primary/90"
                >
                  <Upload className="h-3.5 w-3.5" />
                  Upload Your First Template
                </Button>
              </div>
            )}
          </TabsContent>

          {/* ── Saved Templates ── */}
          <TabsContent value="saved" className="mt-0">
            <SavedTemplates />
          </TabsContent>

          {/* ── Settings ── */}
          <TabsContent value="settings" className="space-y-5 mt-0">
            <ProfileSettings />
            <SubscriptionSection role={role} />
          </TabsContent>
        </Tabs>
      </div>
    </Layout>
  );
}
