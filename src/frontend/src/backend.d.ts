import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export class ExternalBlob {
    getBytes(): Promise<Uint8Array<ArrayBuffer>>;
    getDirectURL(): string;
    static fromURL(url: string): ExternalBlob;
    static fromBytes(blob: Uint8Array<ArrayBuffer>): ExternalBlob;
    withUploadProgress(onProgress: (percentage: number) => void): ExternalBlob;
}
export type Timestamp = bigint;
export interface TransformationOutput {
    status: bigint;
    body: Uint8Array;
    headers: Array<http_header>;
}
export interface CreatorStats {
    totalLikes: bigint;
    totalDownloads: bigint;
    approvedTemplates: bigint;
    totalTemplates: bigint;
}
export type TemplateId = bigint;
export interface SearchFilter {
    sortOrder: SortOrder;
    category?: Category;
    keyword?: string;
}
export interface http_header {
    value: string;
    name: string;
}
export interface http_request_result {
    status: bigint;
    body: Uint8Array;
    headers: Array<http_header>;
}
export type UserId = Principal;
export interface Template {
    id: TemplateId;
    isApproved: boolean;
    title: string;
    likeCount: bigint;
    previewVideoUrl: string;
    fileAssetBlob: ExternalBlob;
    createdAt: Timestamp;
    tags: Array<string>;
    creatorId: UserId;
    description: string;
    templateType: string;
    thumbnailBlob: ExternalBlob;
    category: Category;
    downloadCount: bigint;
}
export interface ShoppingItem {
    productName: string;
    currency: string;
    quantity: bigint;
    priceInCents: bigint;
    productDescription: string;
}
export interface TemplateUploadInput {
    title: string;
    previewVideoUrl: string;
    fileAssetBlob: ExternalBlob;
    tags: Array<string>;
    description: string;
    templateType: string;
    thumbnailBlob: ExternalBlob;
    category: Category;
}
export interface TransformationInput {
    context: Uint8Array;
    response: http_request_result;
}
export type StripeSessionStatus = {
    __kind__: "completed";
    completed: {
        userPrincipal?: string;
        response: string;
    };
} | {
    __kind__: "failed";
    failed: {
        error: string;
    };
};
export interface StripeConfiguration {
    allowedCountries: Array<string>;
    secretKey: string;
}
export interface UserProfileInput {
    bio: string;
    username: string;
    avatarUrl: string;
}
export interface UserProfile {
    bio: string;
    principal: UserId;
    username: string;
    createdAt: Timestamp;
    role: UserRole;
    totalLikes: bigint;
    avatarUrl: string;
    totalDownloads: bigint;
}
export enum Category {
    TextAnimations = "TextAnimations",
    AfterEffectsPacks = "AfterEffectsPacks",
    PaperEffects = "PaperEffects",
    CapCutTemplates = "CapCutTemplates",
    CinematicPacks = "CinematicPacks",
    MotionGraphics = "MotionGraphics",
    SoundFX = "SoundFX",
    ViralPresets = "ViralPresets",
    ReelTransitions = "ReelTransitions",
    YouTubeAssets = "YouTubeAssets",
    PremiereProTemplates = "PremiereProTemplates"
}
export enum SortOrder {
    Trending = "Trending",
    MostLiked = "MostLiked",
    Newest = "Newest"
}
export enum UserRole {
    Pro = "Pro",
    Free = "Free",
    Lifetime = "Lifetime",
    Admin = "Admin",
    Creator = "Creator"
}
export enum UserRole__1 {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    approveTemplate(id: TemplateId): Promise<void>;
    assignCallerUserRole(user: Principal, role: UserRole__1): Promise<void>;
    bookmarkTemplate(id: TemplateId): Promise<void>;
    createCheckoutSession(items: Array<ShoppingItem>, successUrl: string, cancelUrl: string): Promise<string>;
    deleteTemplate(id: TemplateId): Promise<void>;
    downloadTemplate(id: TemplateId): Promise<ExternalBlob>;
    getAllTemplates(): Promise<Array<Template>>;
    getAllUsers(): Promise<Array<UserProfile>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole__1>;
    getCreatorStats(creatorId: UserId): Promise<CreatorStats | null>;
    getMyBookmarks(): Promise<Array<Template>>;
    getPendingTemplates(): Promise<Array<Template>>;
    getStripeSessionStatus(sessionId: string): Promise<StripeSessionStatus>;
    getTemplate(id: TemplateId): Promise<Template | null>;
    getTemplatesByCreator(creatorId: UserId): Promise<Array<Template>>;
    getUserProfile(user: UserId): Promise<UserProfile | null>;
    hasBookmarked(id: TemplateId): Promise<boolean>;
    hasLiked(id: TemplateId): Promise<boolean>;
    initSampleData(): Promise<bigint>;
    isCallerAdmin(): Promise<boolean>;
    isStripeConfigured(): Promise<boolean>;
    likeTemplate(id: TemplateId): Promise<void>;
    saveCallerUserProfile(input: UserProfileInput): Promise<void>;
    searchTemplates(filter: SearchFilter): Promise<Array<Template>>;
    setStripeConfiguration(config: StripeConfiguration): Promise<void>;
    transform(input: TransformationInput): Promise<TransformationOutput>;
    unbookmarkTemplate(id: TemplateId): Promise<void>;
    unlikeTemplate(id: TemplateId): Promise<void>;
    updateUserRole(user: UserId, role: UserRole): Promise<void>;
    uploadTemplate(input: TemplateUploadInput): Promise<TemplateId>;
}
