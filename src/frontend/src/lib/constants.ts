import { Category } from "@/backend";
import type { CategoryMeta, PricingPlan } from "@/lib/types";

export const CATEGORY_META: CategoryMeta[] = [
  {
    key: Category.ReelTransitions,
    label: "Reel Transitions",
    icon: "⚡",
    color: "#00d4ff",
  },
  {
    key: Category.MotionGraphics,
    label: "Motion Graphics",
    icon: "✨",
    color: "#b44dff",
  },
  {
    key: Category.PaperEffects,
    label: "Paper Effects",
    icon: "📄",
    color: "#ff6b9d",
  },
  {
    key: Category.TextAnimations,
    label: "Text Animations",
    icon: "🔤",
    color: "#ffd93d",
  },
  {
    key: Category.ViralPresets,
    label: "Viral Presets",
    icon: "🔥",
    color: "#ff4757",
  },
  { key: Category.SoundFX, label: "Sound FX", icon: "🎵", color: "#2ed573" },
  {
    key: Category.CinematicPacks,
    label: "Cinematic Packs",
    icon: "🎬",
    color: "#1e90ff",
  },
  {
    key: Category.YouTubeAssets,
    label: "YouTube Assets",
    icon: "▶️",
    color: "#ff0000",
  },
  {
    key: Category.CapCutTemplates,
    label: "CapCut Templates",
    icon: "📱",
    color: "#00d4ff",
  },
  {
    key: Category.PremiereProTemplates,
    label: "Premiere Pro",
    icon: "🎞️",
    color: "#9900ff",
  },
  {
    key: Category.AfterEffectsPacks,
    label: "After Effects",
    icon: "🌊",
    color: "#00b4d8",
  },
];

export const CATEGORY_MAP = Object.fromEntries(
  CATEGORY_META.map((c) => [c.key, c]),
) as Record<Category, CategoryMeta>;

export const PRICING_PLANS: PricingPlan[] = [
  {
    id: "Free",
    name: "Free",
    price: "$0",
    description: "Discover the platform and download limited assets.",
    features: [
      "Access 50+ free templates",
      "Standard resolution previews",
      "Community access",
      "5 downloads/month",
    ],
    highlighted: false,
    cta: "Get Started Free",
  },
  {
    id: "Pro",
    name: "Pro",
    price: "$19",
    priceMonthly: "/month",
    description: "Unlimited access for serious creators.",
    features: [
      "Access 5,000+ premium templates",
      "4K & RAW asset downloads",
      "Priority new releases",
      "Unlimited downloads",
      "Creator profile & portfolio",
      "Commercial license",
    ],
    highlighted: true,
    cta: "Start Pro Free Trial",
  },
  {
    id: "Lifetime",
    name: "Lifetime",
    price: "$149",
    description: "One-time payment. Access forever.",
    features: [
      "Everything in Pro",
      "Lifetime access — pay once",
      "All future packs included",
      "Priority support",
      "Early access to AI features",
      "Commercial license",
    ],
    highlighted: false,
    cta: "Get Lifetime Access",
  },
];

export const NAV_LINKS = [
  { label: "Browse", href: "/browse" },
  { label: "Pricing", href: "/pricing" },
  { label: "Creators", href: "/browse" },
];

export const SORT_OPTIONS = [
  { value: "Trending", label: "Trending" },
  { value: "Newest", label: "Newest" },
  { value: "MostLiked", label: "Most Liked" },
];
