import { CategoryBadge } from "@/components/CategoryBadge";
import { Layout } from "@/components/Layout";
import { SubscriptionGate } from "@/components/SubscriptionGate";
import { TemplateCard, TemplateCardSkeleton } from "@/components/TemplateCard";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/hooks/use-auth";
import {
  useBookmarkTemplate,
  useCallerProfile,
  useDownloadTemplate,
  useHasBookmarked,
  useHasLiked,
  useLikeTemplate,
  useTemplate,
  useTemplatesByCreator,
  useUnbookmarkTemplate,
  useUnlikeTemplate,
  useUserProfile,
} from "@/hooks/use-backend";
import { formatCount, timeAgo } from "@/lib/utils";
import { cn } from "@/lib/utils";
import { Link, useNavigate, useParams } from "@tanstack/react-router";
import {
  ArrowLeft,
  Bookmark,
  BookmarkCheck,
  Calendar,
  Download,
  Heart,
  Share2,
  User,
} from "lucide-react";
import { motion } from "motion/react";
import { useRef, useState } from "react";
import { toast } from "sonner";

// ── Skeleton loading layout ───────────────────────────────────────────────────
function DetailSkeleton() {
  return (
    <Layout>
      <div className="max-w-7xl mx-auto px-4 py-8">
        <Skeleton className="h-5 w-32 mb-6" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <Skeleton className="aspect-video w-full rounded-2xl" />
            <Skeleton className="h-10 w-3/4" />
            <Skeleton className="h-5 w-1/3" />
            <div className="flex gap-3">
              <Skeleton className="h-11 w-40" />
              <Skeleton className="h-11 w-24" />
              <Skeleton className="h-11 w-24" />
            </div>
            <Skeleton className="h-24 w-full" />
          </div>
          <div className="space-y-4">
            <Skeleton className="h-48 w-full rounded-2xl" />
          </div>
        </div>
      </div>
    </Layout>
  );
}

// ── Not found state ───────────────────────────────────────────────────────────
function NotFound() {
  const navigate = useNavigate();
  return (
    <Layout>
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-6 text-center px-4">
        <div className="text-7xl font-display font-black gradient-text">
          404
        </div>
        <h1 className="text-2xl font-display font-bold text-foreground">
          Template Not Found
        </h1>
        <p className="text-muted-foreground max-w-md">
          This template may have been removed or the link is invalid.
        </p>
        <Button
          data-ocid="template.not_found.back_button"
          variant="outline"
          onClick={() =>
            navigate({
              to: "/browse",
              search: { q: undefined, category: undefined, sort: undefined },
            })
          }
          className="border-primary/40 text-primary hover:bg-primary/10"
          type="button"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Browse Templates
        </Button>
      </div>
    </Layout>
  );
}

// ── Main page ─────────────────────────────────────────────────────────────────
export default function TemplateDetailPage() {
  const { id } = useParams({ from: "/template/$id" });
  const templateId = BigInt(id);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [videoError, setVideoError] = useState(false);
  const [imgError, setImgError] = useState(false);
  const navigate = useNavigate();

  const { isAuthenticated, login } = useAuth();
  const { data: template, isLoading: templateLoading } =
    useTemplate(templateId);
  const { data: callerProfile } = useCallerProfile();
  const { data: creatorProfile } = useUserProfile(
    template?.creatorId ?? undefined,
  );
  const { data: relatedTemplates } = useTemplatesByCreator(
    template?.creatorId ?? undefined,
  );

  const { data: hasLiked = false } = useHasLiked(
    isAuthenticated ? templateId : undefined,
  );
  const { data: hasBookmarked = false } = useHasBookmarked(
    isAuthenticated ? templateId : undefined,
  );

  const likeMutation = useLikeTemplate();
  const unlikeMutation = useUnlikeTemplate();
  const bookmarkMutation = useBookmarkTemplate();
  const unbookmarkMutation = useUnbookmarkTemplate();
  const downloadMutation = useDownloadTemplate();

  if (templateLoading) return <DetailSkeleton />;
  if (!template) return <NotFound />;

  const userRole = callerProfile?.role;
  const canDownload =
    userRole === "Pro" ||
    userRole === "Lifetime" ||
    userRole === "Admin" ||
    userRole === "Creator";

  const thumbnailUrl = imgError
    ? "/assets/images/placeholder.svg"
    : template.thumbnailBlob.getDirectURL();

  const related = (relatedTemplates ?? [])
    .filter((t) => t.id !== template.id)
    .slice(0, 6);

  // ── Handlers ────────────────────────────────────────────────────────────────
  function handleLike() {
    if (!isAuthenticated) {
      login();
      return;
    }
    if (hasLiked) {
      unlikeMutation.mutate(templateId);
    } else {
      likeMutation.mutate(templateId);
    }
  }

  function handleBookmark() {
    if (!isAuthenticated) {
      login();
      return;
    }
    if (hasBookmarked) {
      unbookmarkMutation.mutate(templateId);
    } else {
      bookmarkMutation.mutate(templateId);
    }
  }

  function handleShare() {
    navigator.clipboard.writeText(window.location.href).then(() => {
      toast.success("Link copied to clipboard!", { duration: 3000 });
    });
  }

  function handleDownload() {
    downloadMutation.mutate(templateId, {
      onSuccess: () => toast.success("Download started!", { duration: 4000 }),
      onError: () => toast.error("Download failed. Please try again."),
    });
  }

  const isLikeLoading = likeMutation.isPending || unlikeMutation.isPending;
  const isBookmarkLoading =
    bookmarkMutation.isPending || unbookmarkMutation.isPending;

  return (
    <Layout>
      <div
        data-ocid="template.page"
        className="fade-in max-w-7xl mx-auto px-4 py-8"
      >
        {/* Back nav */}
        <motion.div
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.3 }}
          className="mb-6"
        >
          <Button
            data-ocid="template.back_button"
            variant="ghost"
            onClick={() =>
              navigate({
                to: "/browse",
                search: { q: undefined, category: undefined, sort: undefined },
              })
            }
            className="text-muted-foreground hover:text-foreground -ml-2"
            type="button"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Browse
          </Button>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          {/* ── Left/Main column ─────────────────────────────────────────── */}
          <div className="lg:col-span-2 space-y-6">
            {/* Video player */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="relative rounded-2xl overflow-hidden bg-black border border-border/40 shadow-[0_0_40px_rgba(0,212,255,0.07)]"
            >
              <div className="aspect-video relative">
                {!videoError && template.previewVideoUrl ? (
                  <video
                    ref={videoRef}
                    src={template.previewVideoUrl}
                    autoPlay
                    muted
                    loop
                    playsInline
                    controls
                    className="w-full h-full object-cover"
                    onError={() => setVideoError(true)}
                  />
                ) : (
                  <img
                    src={thumbnailUrl}
                    alt={template.title}
                    onError={() => setImgError(true)}
                    className="w-full h-full object-cover"
                  />
                )}
                {/* Cinematic gradient overlay (bottom fade) */}
                <div className="absolute inset-0 pointer-events-none bg-gradient-to-t from-black/60 via-transparent to-transparent" />
              </div>
            </motion.div>

            {/* Title + meta */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.1 }}
              className="space-y-3"
            >
              <div className="flex flex-wrap items-center gap-2">
                <CategoryBadge category={template.category} size="md" />
                {template.tags.slice(0, 4).map((tag) => (
                  <span
                    key={tag}
                    className="text-xs px-2 py-0.5 rounded-full bg-muted text-muted-foreground border border-border/50"
                  >
                    #{tag}
                  </span>
                ))}
              </div>

              <h1 className="text-3xl sm:text-4xl font-display font-black gradient-text leading-tight break-words">
                {template.title}
              </h1>

              {/* Creator link */}
              <Link
                to="/profile/$id"
                params={{ id: template.creatorId.toText() }}
                data-ocid="template.creator_link"
                className="inline-flex items-center gap-2 group"
              >
                {creatorProfile?.avatarUrl ? (
                  <img
                    src={creatorProfile.avatarUrl}
                    alt={creatorProfile.username}
                    className="h-8 w-8 rounded-full object-cover border border-border/50 group-hover:border-primary/60 transition-colors"
                  />
                ) : (
                  <div className="h-8 w-8 rounded-full bg-muted flex items-center justify-center border border-border/50 group-hover:border-primary/60 transition-colors">
                    <User className="h-4 w-4 text-muted-foreground" />
                  </div>
                )}
                <span className="text-sm font-medium text-muted-foreground group-hover:text-primary transition-colors">
                  {creatorProfile?.username ?? "Creator"}
                </span>
              </Link>

              {/* Stats row */}
              <div className="flex items-center gap-4 text-sm text-muted-foreground">
                <span className="flex items-center gap-1.5">
                  <Download className="h-4 w-4" />
                  {formatCount(template.downloadCount)} downloads
                </span>
                <span className="flex items-center gap-1.5">
                  <Heart className="h-4 w-4" />
                  {formatCount(template.likeCount)} likes
                </span>
                <span className="flex items-center gap-1.5">
                  <Calendar className="h-4 w-4" />
                  {timeAgo(template.createdAt)}
                </span>
              </div>
            </motion.div>

            {/* Action buttons */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.2 }}
              className="flex flex-wrap gap-3"
            >
              {/* Download button — gated */}
              {!isAuthenticated ? (
                <Button
                  data-ocid="template.login_to_download_button"
                  onClick={() => login()}
                  className="bg-primary text-primary-foreground hover:bg-primary/90 glow-hover font-semibold px-6"
                  type="button"
                >
                  <Download className="h-4 w-4 mr-2" />
                  Login to Download
                </Button>
              ) : canDownload ? (
                <Button
                  data-ocid="template.download_button"
                  onClick={handleDownload}
                  disabled={downloadMutation.isPending}
                  className="bg-primary text-primary-foreground hover:bg-primary/90 glow-hover font-semibold px-6"
                  type="button"
                >
                  {downloadMutation.isPending ? (
                    <span className="flex items-center gap-2">
                      <span className="h-4 w-4 border-2 border-primary-foreground/40 border-t-primary-foreground rounded-full animate-spin" />
                      Downloading…
                    </span>
                  ) : (
                    <span className="flex items-center gap-2">
                      <Download className="h-4 w-4" />
                      Download Free
                    </span>
                  )}
                </Button>
              ) : (
                <SubscriptionGate profile={callerProfile}>
                  <Button
                    data-ocid="template.upgrade_download_button"
                    className="bg-primary/20 text-primary border border-primary/40 font-semibold px-6 cursor-not-allowed"
                    type="button"
                    disabled
                  >
                    <Download className="h-4 w-4 mr-2" />
                    Pro Download
                  </Button>
                </SubscriptionGate>
              )}

              {/* Like button */}
              <Button
                data-ocid="template.like_button"
                variant="outline"
                onClick={handleLike}
                disabled={isLikeLoading}
                className={cn(
                  "border-border/60 transition-smooth",
                  hasLiked && "border-red-500/60 text-red-400 bg-red-500/10",
                )}
                type="button"
              >
                <Heart
                  className={cn(
                    "h-4 w-4 mr-2 transition-smooth",
                    hasLiked && "fill-red-400 text-red-400",
                  )}
                />
                {formatCount(template.likeCount)}
              </Button>

              {/* Bookmark button */}
              <Button
                data-ocid="template.bookmark_button"
                variant="outline"
                onClick={handleBookmark}
                disabled={isBookmarkLoading}
                className={cn(
                  "border-border/60 transition-smooth",
                  hasBookmarked &&
                    "border-primary/60 text-primary bg-primary/10",
                )}
                type="button"
              >
                {hasBookmarked ? (
                  <BookmarkCheck className="h-4 w-4 mr-2 text-primary" />
                ) : (
                  <Bookmark className="h-4 w-4 mr-2" />
                )}
                {hasBookmarked ? "Saved" : "Save"}
              </Button>

              {/* Share button */}
              <Button
                data-ocid="template.share_button"
                variant="outline"
                onClick={handleShare}
                className="border-border/60 transition-smooth"
                type="button"
              >
                <Share2 className="h-4 w-4 mr-2" />
                Share
              </Button>
            </motion.div>

            {/* Description */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.4, delay: 0.3 }}
              className="glass rounded-xl p-5"
            >
              <h2 className="font-display font-semibold text-foreground mb-2 text-base">
                About this template
              </h2>
              <p className="text-sm text-muted-foreground leading-relaxed break-words">
                {template.description || "No description provided."}
              </p>
            </motion.div>
          </div>

          {/* ── Right sidebar ─────────────────────────────────────────────── */}
          <div className="space-y-6">
            {/* Creator card */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.15 }}
              data-ocid="template.creator_card"
              className="glass rounded-2xl p-5 space-y-4"
            >
              <h3 className="font-display font-semibold text-sm text-muted-foreground uppercase tracking-wider">
                Created by
              </h3>
              <Link
                to="/profile/$id"
                params={{ id: template.creatorId.toText() }}
                data-ocid="template.creator_profile_link"
                className="flex items-center gap-3 group"
              >
                {creatorProfile?.avatarUrl ? (
                  <img
                    src={creatorProfile.avatarUrl}
                    alt={creatorProfile.username}
                    className="h-12 w-12 rounded-full object-cover border border-border/50 group-hover:border-primary/60 transition-colors flex-shrink-0"
                  />
                ) : (
                  <div className="h-12 w-12 rounded-full bg-muted flex items-center justify-center border border-border/50 group-hover:border-primary/60 transition-colors flex-shrink-0">
                    <User className="h-6 w-6 text-muted-foreground" />
                  </div>
                )}
                <div className="min-w-0">
                  <p className="font-display font-bold text-foreground truncate group-hover:text-primary transition-colors">
                    {creatorProfile?.username ?? "Creator"}
                  </p>
                  {creatorProfile?.bio && (
                    <p className="text-xs text-muted-foreground line-clamp-2 mt-0.5">
                      {creatorProfile.bio}
                    </p>
                  )}
                </div>
              </Link>

              <div className="border-t border-border/40 pt-3 flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Templates</span>
                <span className="font-semibold text-foreground">
                  {related.length + 1}
                </span>
              </div>

              <Button
                data-ocid="template.view_creator_button"
                variant="outline"
                className="w-full border-primary/30 text-primary hover:bg-primary/10 transition-smooth"
                onClick={() =>
                  navigate({
                    to: "/profile/$id",
                    params: { id: template.creatorId.toText() },
                  })
                }
                type="button"
              >
                View Profile
              </Button>
            </motion.div>

            {/* Template info card */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.25 }}
              className="glass rounded-2xl p-5 space-y-3"
            >
              <h3 className="font-display font-semibold text-sm text-muted-foreground uppercase tracking-wider">
                Details
              </h3>
              <dl className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">Category</dt>
                  <dd>
                    <CategoryBadge category={template.category} size="sm" />
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">Downloads</dt>
                  <dd className="font-semibold text-foreground">
                    {formatCount(template.downloadCount)}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">Likes</dt>
                  <dd className="font-semibold text-foreground">
                    {formatCount(template.likeCount)}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">Published</dt>
                  <dd className="font-semibold text-foreground">
                    {timeAgo(template.createdAt)}
                  </dd>
                </div>
              </dl>
            </motion.div>
          </div>
        </div>

        {/* ── Related templates ─────────────────────────────────────────────── */}
        {related.length > 0 && (
          <motion.section
            data-ocid="template.related_section"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="mt-14"
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-display font-bold text-foreground">
                More from{" "}
                <span className="gradient-text">
                  {creatorProfile?.username ?? "this creator"}
                </span>
              </h2>
              <Button
                data-ocid="template.view_all_related_button"
                variant="ghost"
                onClick={() =>
                  navigate({
                    to: "/profile/$id",
                    params: { id: template.creatorId.toText() },
                  })
                }
                className="text-primary hover:text-primary/80 text-sm"
                type="button"
              >
                View all
              </Button>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
              {related.slice(0, 6).map((t, i) => (
                <TemplateCard key={t.id.toString()} template={t} index={i} />
              ))}
            </div>
          </motion.section>
        )}
      </div>
    </Layout>
  );
}
