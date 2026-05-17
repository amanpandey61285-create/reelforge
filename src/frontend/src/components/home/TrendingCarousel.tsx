import { Category } from "@/backend";
import { TemplateCard, TemplateCardSkeleton } from "@/components/TemplateCard";
import { useTrendingTemplates } from "@/hooks/use-backend";
import type { Template } from "@/lib/types";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useInView } from "motion/react";
import { motion } from "motion/react";
import { useRef, useState } from "react";

const MOCK_TEMPLATES: Template[] = [
  {
    id: BigInt(1),
    title: "Cinematic Opener Pack",
    description: "Epic cinematic intro for films",
    category: Category.CinematicPacks,
    thumbnailBlob: {
      getDirectURL: () => "/assets/images/placeholder.svg",
    } as never,
    fileAssetBlob: {
      getDirectURL: () => "/assets/images/placeholder.svg",
    } as never,
    previewVideoUrl: "",
    downloadCount: BigInt(45200),
    templateType: "video",
    likeCount: BigInt(3100),
    isApproved: true,
    createdAt: BigInt(0),
    creatorId: "a" as never,
    tags: [],
  },
  {
    id: BigInt(2),
    title: "Neon Reel Transitions",
    description: "Smooth neon-glow transitions",
    category: Category.ReelTransitions,
    thumbnailBlob: {
      getDirectURL: () => "/assets/images/placeholder.svg",
    } as never,
    fileAssetBlob: {
      getDirectURL: () => "/assets/images/placeholder.svg",
    } as never,
    previewVideoUrl: "",
    downloadCount: BigInt(38700),
    templateType: "video",
    likeCount: BigInt(2400),
    isApproved: true,
    createdAt: BigInt(0),
    creatorId: "b" as never,
    tags: [],
  },
  {
    id: BigInt(3),
    title: "Paper Tear Effects",
    description: "Viral paper tear transitions",
    category: Category.PaperEffects,
    thumbnailBlob: {
      getDirectURL: () => "/assets/images/placeholder.svg",
    } as never,
    fileAssetBlob: {
      getDirectURL: () => "/assets/images/placeholder.svg",
    } as never,
    previewVideoUrl: "",
    downloadCount: BigInt(92100),
    templateType: "video",
    likeCount: BigInt(7800),
    isApproved: true,
    createdAt: BigInt(0),
    creatorId: "c" as never,
    tags: [],
  },
  {
    id: BigInt(4),
    title: "Text Glitch Animations",
    description: "Glitchy text reveals",
    category: Category.TextAnimations,
    thumbnailBlob: {
      getDirectURL: () => "/assets/images/placeholder.svg",
    } as never,
    fileAssetBlob: {
      getDirectURL: () => "/assets/images/placeholder.svg",
    } as never,
    previewVideoUrl: "",
    downloadCount: BigInt(21500),
    templateType: "video",
    likeCount: BigInt(1900),
    isApproved: true,
    createdAt: BigInt(0),
    creatorId: "d" as never,
    tags: [],
  },
  {
    id: BigInt(5),
    title: "CapCut Viral Presets",
    description: "Trending CapCut presets",
    category: Category.CapCutTemplates,
    thumbnailBlob: {
      getDirectURL: () => "/assets/images/placeholder.svg",
    } as never,
    fileAssetBlob: {
      getDirectURL: () => "/assets/images/placeholder.svg",
    } as never,
    previewVideoUrl: "",
    downloadCount: BigInt(145600),
    templateType: "preset",
    likeCount: BigInt(12300),
    isApproved: true,
    createdAt: BigInt(0),
    creatorId: "e" as never,
    tags: [],
  },
  {
    id: BigInt(6),
    title: "Sound FX Bundle Vol.2",
    description: "300 cinematic sound effects",
    category: Category.SoundFX,
    thumbnailBlob: {
      getDirectURL: () => "/assets/images/placeholder.svg",
    } as never,
    fileAssetBlob: {
      getDirectURL: () => "/assets/images/placeholder.svg",
    } as never,
    previewVideoUrl: "",
    downloadCount: BigInt(18900),
    templateType: "audio",
    likeCount: BigInt(1600),
    isApproved: true,
    createdAt: BigInt(0),
    creatorId: "f" as never,
    tags: [],
  },
  {
    id: BigInt(7),
    title: "Motion Graphics Kit",
    description: "100+ pro motion elements",
    category: Category.MotionGraphics,
    thumbnailBlob: {
      getDirectURL: () => "/assets/images/placeholder.svg",
    } as never,
    fileAssetBlob: {
      getDirectURL: () => "/assets/images/placeholder.svg",
    } as never,
    previewVideoUrl: "",
    downloadCount: BigInt(31200),
    templateType: "video",
    likeCount: BigInt(2700),
    isApproved: true,
    createdAt: BigInt(0),
    creatorId: "g" as never,
    tags: [],
  },
  {
    id: BigInt(8),
    title: "After Effects Opener",
    description: "Cinematic AE intro template",
    category: Category.AfterEffectsPacks,
    thumbnailBlob: {
      getDirectURL: () => "/assets/images/placeholder.svg",
    } as never,
    fileAssetBlob: {
      getDirectURL: () => "/assets/images/placeholder.svg",
    } as never,
    previewVideoUrl: "",
    downloadCount: BigInt(11300),
    templateType: "video",
    likeCount: BigInt(980),
    isApproved: true,
    createdAt: BigInt(0),
    creatorId: "h" as never,
    tags: [],
  },
];

export function TrendingCarousel() {
  const { data: templates, isLoading } = useTrendingTemplates();
  const items = (
    templates && templates.length > 0 ? templates : MOCK_TEMPLATES
  ).slice(0, 8);
  const scrollRef = useRef<HTMLDivElement>(null);
  const sectionRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(sectionRef, { once: true, margin: "-80px" });
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  const handleScroll = () => {
    if (!scrollRef.current) return;
    const { scrollLeft, scrollWidth, clientWidth } = scrollRef.current;
    setCanScrollLeft(scrollLeft > 0);
    setCanScrollRight(scrollLeft + clientWidth < scrollWidth - 10);
  };

  const scroll = (dir: "left" | "right") => {
    if (!scrollRef.current) return;
    const amount = 320;
    scrollRef.current.scrollBy({
      left: dir === "right" ? amount : -amount,
      behavior: "smooth",
    });
  };

  return (
    <section
      data-ocid="trending.section"
      ref={sectionRef}
      className="py-16 px-4"
    >
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="flex items-center justify-between mb-8"
        >
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-lg">🔥</span>
              <span
                className="text-xs font-body font-semibold uppercase tracking-widest"
                style={{ color: "#ff4757" }}
              >
                Trending Now
              </span>
            </div>
            <h2 className="font-display font-bold text-2xl md:text-3xl text-foreground">
              Trending Templates
            </h2>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              data-ocid="trending.pagination_prev"
              onClick={() => scroll("left")}
              disabled={!canScrollLeft}
              className="w-10 h-10 rounded-full glass flex items-center justify-center transition-smooth disabled:opacity-30"
              style={{ borderColor: "#00d4ff30" }}
              aria-label="Scroll left"
            >
              <ChevronLeft className="w-4 h-4" style={{ color: "#00d4ff" }} />
            </button>
            <button
              type="button"
              data-ocid="trending.pagination_next"
              onClick={() => scroll("right")}
              disabled={!canScrollRight}
              className="w-10 h-10 rounded-full glass flex items-center justify-center transition-smooth disabled:opacity-30"
              style={{ borderColor: "#00d4ff30" }}
              aria-label="Scroll right"
            >
              <ChevronRight className="w-4 h-4" style={{ color: "#00d4ff" }} />
            </button>
          </div>
        </motion.div>

        <div
          ref={scrollRef}
          onScroll={handleScroll}
          className="flex gap-4 overflow-x-auto pb-4 scrollbar-hide"
          style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
        >
          {isLoading
            ? Array.from({ length: 6 }, (_, i) => (
                // biome-ignore lint/suspicious/noArrayIndexKey: skeleton list has no stable id
                <div key={`skeleton-${i}`} className="flex-shrink-0 w-64">
                  <TemplateCardSkeleton />
                </div>
              ))
            : items.map((t, i) => (
                <motion.div
                  key={t.id.toString()}
                  initial={{ opacity: 0, x: 20 }}
                  animate={isInView ? { opacity: 1, x: 0 } : {}}
                  transition={{ duration: 0.4, delay: i * 0.06 }}
                  className="flex-shrink-0 w-64"
                >
                  <TemplateCard template={t} index={i} />
                </motion.div>
              ))}
        </div>
      </div>
    </section>
  );
}
