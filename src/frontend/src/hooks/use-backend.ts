import { createActor } from "@/backend";
import type {
  Category,
  CreatorStats,
  SearchFilter,
  SortOrder,
  Template,
  TemplateId,
  TemplateUploadInput,
  UserId,
  UserProfile,
  UserProfileInput,
} from "@/lib/types";
import { useActor } from "@caffeineai/core-infrastructure";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

function useActorInstance() {
  return useActor(createActor);
}

// ── Templates ────────────────────────────────────────────────────────────────

export function useSearchTemplates(filter: SearchFilter) {
  const { actor, isFetching } = useActorInstance();
  return useQuery<Template[]>({
    queryKey: ["templates", "search", filter],
    queryFn: async () => {
      if (!actor) return [];
      return actor.searchTemplates(filter);
    },
    enabled: !isFetching,
  });
}

export function useTrendingTemplates() {
  const { actor, isFetching } = useActorInstance();
  return useQuery<Template[]>({
    queryKey: ["templates", "trending"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.searchTemplates({ sortOrder: "Trending" as SortOrder });
    },
    enabled: !isFetching,
  });
}

export function useTemplate(id: TemplateId | undefined) {
  const { actor, isFetching } = useActorInstance();
  return useQuery<Template | null>({
    queryKey: ["template", id?.toString()],
    queryFn: async () => {
      if (!actor || id === undefined) return null;
      return actor.getTemplate(id);
    },
    enabled: !!actor && !isFetching && id !== undefined,
  });
}

export function useTemplatesByCreator(creatorId: UserId | undefined) {
  const { actor, isFetching } = useActorInstance();
  return useQuery<Template[]>({
    queryKey: ["templates", "creator", creatorId?.toText()],
    queryFn: async () => {
      if (!actor || !creatorId) return [];
      return actor.getTemplatesByCreator(creatorId);
    },
    enabled: !!actor && !isFetching && !!creatorId,
  });
}

export function useMyBookmarks() {
  const { actor, isFetching } = useActorInstance();
  return useQuery<Template[]>({
    queryKey: ["bookmarks"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getMyBookmarks();
    },
    enabled: !isFetching,
  });
}

export function useHasLiked(id: TemplateId | undefined) {
  const { actor, isFetching } = useActorInstance();
  return useQuery<boolean>({
    queryKey: ["liked", id?.toString()],
    queryFn: async () => {
      if (!actor || id === undefined) return false;
      return actor.hasLiked(id);
    },
    enabled: !!actor && !isFetching && id !== undefined,
  });
}

export function useHasBookmarked(id: TemplateId | undefined) {
  const { actor, isFetching } = useActorInstance();
  return useQuery<boolean>({
    queryKey: ["bookmarked", id?.toString()],
    queryFn: async () => {
      if (!actor || id === undefined) return false;
      return actor.hasBookmarked(id);
    },
    enabled: !!actor && !isFetching && id !== undefined,
  });
}

export function useLikeTemplate() {
  const { actor } = useActorInstance();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: TemplateId) => {
      if (!actor) throw new Error("Not connected");
      return actor.likeTemplate(id);
    },
    onSuccess: (_, id) => {
      qc.invalidateQueries({ queryKey: ["liked", id.toString()] });
      qc.invalidateQueries({ queryKey: ["template", id.toString()] });
      qc.invalidateQueries({ queryKey: ["templates"] });
    },
  });
}

export function useUnlikeTemplate() {
  const { actor } = useActorInstance();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: TemplateId) => {
      if (!actor) throw new Error("Not connected");
      return actor.unlikeTemplate(id);
    },
    onSuccess: (_, id) => {
      qc.invalidateQueries({ queryKey: ["liked", id.toString()] });
      qc.invalidateQueries({ queryKey: ["template", id.toString()] });
      qc.invalidateQueries({ queryKey: ["templates"] });
    },
  });
}

export function useBookmarkTemplate() {
  const { actor } = useActorInstance();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: TemplateId) => {
      if (!actor) throw new Error("Not connected");
      return actor.bookmarkTemplate(id);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["bookmarks"] });
    },
  });
}

export function useUnbookmarkTemplate() {
  const { actor } = useActorInstance();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: TemplateId) => {
      if (!actor) throw new Error("Not connected");
      return actor.unbookmarkTemplate(id);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["bookmarks"] });
    },
  });
}

export function useDownloadTemplate() {
  const { actor } = useActorInstance();
  return useMutation({
    mutationFn: async (id: TemplateId) => {
      if (!actor) throw new Error("Not connected");
      return actor.downloadTemplate(id);
    },
  });
}

export function useUploadTemplate() {
  const { actor } = useActorInstance();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: TemplateUploadInput) => {
      if (!actor) throw new Error("Not connected");
      return actor.uploadTemplate(input);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["templates"] });
    },
  });
}

// ── Users ─────────────────────────────────────────────────────────────────────

export function useCallerProfile() {
  const { actor, isFetching } = useActorInstance();
  return useQuery<UserProfile | null>({
    queryKey: ["profile", "caller"],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getCallerUserProfile();
    },
    enabled: !isFetching,
  });
}

export function useUserProfile(userId: UserId | undefined) {
  const { actor, isFetching } = useActorInstance();
  return useQuery<UserProfile | null>({
    queryKey: ["profile", userId?.toText()],
    queryFn: async () => {
      if (!actor || !userId) return null;
      return actor.getUserProfile(userId);
    },
    enabled: !!actor && !isFetching && !!userId,
  });
}

export function useCreatorStats(creatorId: UserId | undefined) {
  const { actor, isFetching } = useActorInstance();
  return useQuery<CreatorStats | null>({
    queryKey: ["creator-stats", creatorId?.toText()],
    queryFn: async () => {
      if (!actor || !creatorId) return null;
      return actor.getCreatorStats(creatorId);
    },
    enabled: !!actor && !isFetching && !!creatorId,
  });
}

export function useSaveProfile() {
  const { actor } = useActorInstance();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: UserProfileInput) => {
      if (!actor) throw new Error("Not connected");
      return actor.saveCallerUserProfile(input);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["profile", "caller"] });
    },
  });
}

// ── Admin ─────────────────────────────────────────────────────────────────────

export function useIsAdmin() {
  const { actor, isFetching } = useActorInstance();
  return useQuery<boolean>({
    queryKey: ["isAdmin"],
    queryFn: async () => {
      if (!actor) return false;
      return actor.isCallerAdmin();
    },
    enabled: !isFetching,
  });
}

export function usePendingTemplates() {
  const { actor, isFetching } = useActorInstance();
  return useQuery<Template[]>({
    queryKey: ["templates", "pending"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getPendingTemplates();
    },
    enabled: !isFetching,
  });
}

export function useAllUsers() {
  const { actor, isFetching } = useActorInstance();
  return useQuery<UserProfile[]>({
    queryKey: ["users", "all"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllUsers();
    },
    enabled: !isFetching,
  });
}

export function useApproveTemplate() {
  const { actor } = useActorInstance();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: TemplateId) => {
      if (!actor) throw new Error("Not connected");
      return actor.approveTemplate(id);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["templates", "pending"] });
      qc.invalidateQueries({ queryKey: ["templates"] });
    },
  });
}

export function useDeleteTemplate() {
  const { actor } = useActorInstance();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: TemplateId) => {
      if (!actor) throw new Error("Not connected");
      return actor.deleteTemplate(id);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["templates"] });
    },
  });
}

export function useAllTemplates() {
  const { actor, isFetching } = useActorInstance();
  return useQuery<Template[]>({
    queryKey: ["templates", "all"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllTemplates();
    },
    enabled: !isFetching,
  });
}

export function useUpdateUserRole() {
  const { actor } = useActorInstance();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      user,
      role,
    }: { user: UserId; role: import("@/backend").UserRole }) => {
      if (!actor) throw new Error("Not connected");
      return actor.updateUserRole(user, role);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["users", "all"] });
    },
  });
}

// ── Category filtering ────────────────────────────────────────────────────────

export function useTemplatesByCategory(category: Category | null) {
  const filter: SearchFilter = {
    sortOrder: "Trending" as SortOrder,
    ...(category ? { category } : {}),
  };
  return useSearchTemplates(filter);
}
