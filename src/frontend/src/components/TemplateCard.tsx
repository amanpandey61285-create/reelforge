import { CategoryBadge } from "@/components/CategoryBadge";
import type { Template } from "@/lib/types";
import { cn } from "@/lib/utils";
import { formatCount } from "@/lib/utils";
import { Link } from "@tanstack/react-router";
import { Download, Heart } from "lucide-react";
import { useRef, useState } from "react";

interface TemplateCardProps {
  template: Template;
  index?: number;
  className?: string;
}

export function TemplateCard({
  template,
  index = 0,
  className,
}: TemplateCardProps) {
  const [isHovered, setIsHovered] = useState(false);
  const [imgError, setImgError] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  const thumbnailUrl = imgError
    ? "/assets/images/placeholder.svg"
    : template.thumbnailBlob.getDirectURL();

  const handleMouseEnter = () => {
    setIsHovered(true);
    if (videoRef.current) {
      videoRef.current.play().catch(() => {});
    }
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    if (videoRef.current) {
      videoRef.current.pause();
      videoRef.current.currentTime = 0;
    }
  };

  return (
    <Link
      to="/template/$id"
      params={{ id: template.id.toString() }}
      data-ocid={`template.item.${index + 1}`}
      className={cn(
        "group block rounded-xl overflow-hidden",
        "border border-border/50 bg-card",
        "transition-all duration-300 ease-out",
        "hover:border-primary/40 hover:shadow-glow-lg hover:-translate-y-1",
        "animate-fade-in",
        className,
      )}
      style={{ animationDelay: `${index * 80}ms` }}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {/* Thumbnail / Preview area */}
      <div className="relative aspect-video overflow-hidden bg-muted">
        {/* Thumbnail */}
        <img
          src={thumbnailUrl}
          alt={template.title}
          onError={() => setImgError(true)}
          className={cn(
            "absolute inset-0 w-full h-full object-cover transition-opacity duration-300",
            isHovered ? "opacity-0" : "opacity-100",
          )}
        />

        {/* Video preview (lazy, only renders on hover) */}
        {template.previewVideoUrl && (
          <video
            ref={videoRef}
            src={template.previewVideoUrl}
            muted
            loop
            playsInline
            preload="none"
            className={cn(
              "absolute inset-0 w-full h-full object-cover transition-opacity duration-300",
              isHovered ? "opacity-100" : "opacity-0",
            )}
          />
        )}

        {/* Category badge overlay */}
        <div className="absolute top-2 left-2">
          <CategoryBadge category={template.category} />
        </div>

        {/* Hover overlay gradient */}
        <div
          className={cn(
            "absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent",
            "transition-opacity duration-300",
            isHovered ? "opacity-100" : "opacity-0",
          )}
        />

        {/* Play indicator */}
        <div
          className={cn(
            "absolute inset-0 flex items-center justify-center transition-opacity duration-300",
            isHovered ? "opacity-100" : "opacity-0",
          )}
        >
          <div className="h-12 w-12 rounded-full bg-black/60 backdrop-blur-sm flex items-center justify-center border border-primary/40">
            <svg
              viewBox="0 0 24 24"
              fill="currentColor"
              className="h-5 w-5 text-primary ml-0.5"
              role="img"
              aria-label="Play preview"
            >
              <path d="M8 5v14l11-7z" />
            </svg>
          </div>
        </div>
      </div>

      {/* Card body */}
      <div className="p-3">
        <h3 className="font-display font-semibold text-sm text-foreground truncate group-hover:text-primary transition-colors">
          {template.title}
        </h3>
        <p className="text-xs text-muted-foreground mt-0.5 truncate">
          {template.description}
        </p>

        {/* Stats row */}
        <div className="flex items-center gap-3 mt-2">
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
    </Link>
  );
}

// Skeleton variant
export function TemplateCardSkeleton() {
  return (
    <div className="rounded-xl overflow-hidden border border-border/50 bg-card animate-pulse">
      <div className="aspect-video bg-muted" />
      <div className="p-3 space-y-2">
        <div className="h-4 bg-muted rounded w-3/4" />
        <div className="h-3 bg-muted rounded w-1/2" />
        <div className="h-3 bg-muted rounded w-1/4" />
      </div>
    </div>
  );
}
