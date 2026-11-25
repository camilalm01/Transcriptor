import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import type { Page } from "../../../api/pagination";
import { queryKeys } from "../../../lib/queryKeys";
import { useCursorQuery } from "../../../lib/useCursorQuery";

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
    queryKey: [...queryKeys.admin.all, "stats"],
    queryFn: adminService.stats,
    refetchInterval: 30_000,
  });
}

export function useHealth() {
  return useQuery({
    queryKey: [...queryKeys.admin.all, "health"],
    queryFn: adminService.health,
    refetchInterval: 60_000,
    retry: false,
  });
}

export function useAdminQueues(refetchInterval = 15_000) {
  return useQuery({
    queryKey: [...queryKeys.admin.all, "queues"],
    queryFn: adminService.queues,
    refetchInterval,
  });
}

export function useRecentAudit() {
  return useQuery({
    queryKey: [...queryKeys.admin.all, "audit", "recent"],
    queryFn: () => adminService.audit({ limit: 5 }),
    refetchInterval: 30_000,
  });
}

/** Paginación por cursor ("Cargar más") compartida por las cuatro listas. */
function usePaged<F extends object, T>(
  kind: string,
  filters: F,
  fetchPage: (f: F & { cursor?: string | null }) => Promise<Page<T>>,
) {
  return useCursorQuery<T>({
    queryKey: [...queryKeys.admin.all, "list", kind, filters],
    fetchPage: (cursor) => fetchPage({ ...filters, cursor }),
  });
}

export const useAdminUsers = (f: AdminUsersFilters) => usePaged("users", f, adminService.users);

export const useAdminSpaces = (f: AdminSpacesFilters) => usePaged("spaces", f, adminService.spaces);

export const useAdminRecordings = (f: AdminRecordingsFilters) =>
  usePaged("recordings", f, adminService.recordings);

export const useAdminAudit = (f: AdminAuditFilters) => usePaged("audit", f, adminService.audit);

/** Mutación del panel: al terminar se refrescan listas, métricas y auditoría. */
function useAdminMutation<V, R>(mutationFn: (variables: V) => Promise<R>) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.admin.all }),
  });
}

export const useUpdateUser = (userId: string) =>
  useAdminMutation((dto: { status?: "ACTIVE" | "SUSPENDED"; monthlyMinutes?: number }) =>
    adminService.updateUser(userId, dto),
  );

export const useRevokeSessions = (userId: string) =>
  useAdminMutation(() => adminService.revokeSessions(userId));

export const useUpdateSpaceStatus = (spaceId: string) =>
  useAdminMutation((status: SpaceStatus) => adminService.updateSpace(spaceId, status));

export const useSetRecordingDisabled = (recordingId: string) =>
  useAdminMutation((disabled: boolean) => adminService.setRecordingDisabled(recordingId, disabled));

/** El acceso ya quedó en la auditoría: al terminar se refresca para que se vea. */
export const useContentAccess = (recordingId: string) =>
  useAdminMutation((reason: string) => adminService.contentAccess(recordingId, reason));

export function useFailedJobs(queue: string, enabled: boolean) {
  return useQuery({
    queryKey: [...queryKeys.admin.all, "queues", queue, "failed"],
    queryFn: () => adminService.failedJobs(queue),
    enabled,
  });
}

export const useRetryFailed = (queue: string) =>
  useAdminMutation(() => adminService.retryFailed(queue));

export const useDiscardFailed = (queue: string) =>
  useAdminMutation((jobIds: string[]) => adminService.discardFailed(queue, jobIds));
