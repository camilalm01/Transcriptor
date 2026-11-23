import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import { adminService } from "../services/adminService";
import type {
  AdminAuditFilters,
  AdminRecordingsFilters,
  AdminSpacesFilters,
  AdminUsersFilters,
  SpaceStatus,
} from "../types/admin.types";

export const PAGE_SIZE = 25;

export function useAdminStats() {
  return useQuery({
    queryKey: ["admin", "stats"],
    queryFn: adminService.stats,
    refetchInterval: 30_000,
  });
}

export function useHealth() {
  return useQuery({
    queryKey: ["admin", "health"],
    queryFn: adminService.health,
    refetchInterval: 60_000,
    retry: false,
  });
}

export function useAdminQueues(refetchInterval = 15_000) {
  return useQuery({
    queryKey: ["admin", "queues"],
    queryFn: adminService.queues,
    refetchInterval,
  });
}

export function useRecentAudit() {
  return useQuery({
    queryKey: ["admin", "audit", "recent"],
    queryFn: () => adminService.audit({ limit: 5 }),
    refetchInterval: 30_000,
  });
}

/** Paginación por cursor ("Cargar más") compartida por las cuatro listas. */
function usePaged<F extends object, T>(
  kind: string,
  filters: F,
  fn: (f: F & { cursor?: string | null }) => Promise<{
    items: T[];
    nextCursor: string | null;
  }>
) {
  const query = useInfiniteQuery({
    queryKey: ["admin", "list", kind, filters],
    queryFn: ({ pageParam }) => fn({ ...filters, cursor: pageParam }),
    initialPageParam: null as string | null,
    getNextPageParam: (last) => last.nextCursor ?? undefined,
  });

  return { ...query, items: query.data?.pages.flatMap((p) => p.items) ?? [] };
}

export const useAdminUsers = (f: AdminUsersFilters) =>
  usePaged("users", f, adminService.users);

export const useAdminSpaces = (f: AdminSpacesFilters) =>
  usePaged("spaces", f, adminService.spaces);

export const useAdminRecordings = (f: AdminRecordingsFilters) =>
  usePaged("recordings", f, adminService.recordings);

export const useAdminAudit = (f: AdminAuditFilters) =>
  usePaged("audit", f, adminService.audit);

/** Tras cualquier cambio se refrescan listas, métricas y auditoría. */
function useRefreshAdmin() {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: ["admin"] });
}

export function useUpdateUser(userId: string) {
  const refresh = useRefreshAdmin();

  return useMutation({
    mutationFn: (dto: {
      status?: "ACTIVE" | "SUSPENDED";
      monthlyMinutes?: number;
    }) => adminService.updateUser(userId, dto),
    onSuccess: refresh,
  });
}

export function useRevokeSessions(userId: string) {
  const refresh = useRefreshAdmin();

  return useMutation({
    mutationFn: () => adminService.revokeSessions(userId),
    onSuccess: refresh,
  });
}

export function useUpdateSpaceStatus(spaceId: string) {
  const refresh = useRefreshAdmin();

  return useMutation({
    mutationFn: (status: SpaceStatus) =>
      adminService.updateSpace(spaceId, status),
    onSuccess: refresh,
  });
}

export function useSetRecordingDisabled(recordingId: string) {
  const refresh = useRefreshAdmin();

  return useMutation({
    mutationFn: (disabled: boolean) =>
      adminService.setRecordingDisabled(recordingId, disabled),
    onSuccess: refresh,
  });
}

export function useContentAccess(recordingId: string) {
  const refresh = useRefreshAdmin();

  return useMutation({
    mutationFn: (reason: string) =>
      adminService.contentAccess(recordingId, reason),
    // El acceso ya quedó en la auditoría: que se vea al volver.
    onSuccess: refresh,
  });
}

export function useFailedJobs(queue: string, enabled: boolean) {
  return useQuery({
    queryKey: ["admin", "queues", queue, "failed"],
    queryFn: () => adminService.failedJobs(queue),
    enabled,
  });
}

export function useRetryFailed(queue: string) {
  const refresh = useRefreshAdmin();

  return useMutation({
    mutationFn: () => adminService.retryFailed(queue),
    onSuccess: refresh,
  });
}

export function useDiscardFailed(queue: string) {
  const refresh = useRefreshAdmin();

  return useMutation({
    mutationFn: (jobIds: string[]) => adminService.discardFailed(queue, jobIds),
    onSuccess: refresh,
  });
}
