import type {
  CreatorStats as BackendCreatorStats,
  SearchFilter as BackendSearchFilter,
  Template as BackendTemplate,
  TemplateUploadInput as BackendTemplateUploadInput,
  UserProfile as BackendUserProfile,
  UserProfileInput as BackendUserProfileInput,
  Category,
  SortOrder,
  UserRole,
} from "@/backend";
import type { Principal } from "@icp-sdk/core/principal";

export type { Category, SortOrder, UserRole };
export type { Principal };

export type Timestamp = bigint;
export type TemplateId = bigint;
export type UserId = Principal;

export type Template = BackendTemplate;
export type UserProfile = BackendUserProfile;
export type CreatorStats = BackendCreatorStats;
export type SearchFilter = BackendSearchFilter;
export type TemplateUploadInput = BackendTemplateUploadInput;
export type UserProfileInput = BackendUserProfileInput;

export type SubscriptionTier = "Free" | "Pro" | "Lifetime";

export interface PricingPlan {
  id: SubscriptionTier;
  name: string;
  price: string;
  priceMonthly?: string;
  description: string;
  features: string[];
  highlighted: boolean;
  cta: string;
}

export interface CategoryMeta {
  key: Category;
  label: string;
  icon: string;
  color: string;
}
