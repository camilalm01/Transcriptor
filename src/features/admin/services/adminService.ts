import { api } from "../../../api/client";
import { buildQuery } from "../../../api/pagination";
import type { Page } from "../../../api/pagination";
import type {
  AdminAuditFilters,
  AdminRecording,
  AdminRecordingsFilters,
  AdminSpace,
  AdminSpacesFilters,
  AdminStats,
  AdminUser,
  AdminUsersFilters,
  AuditEntry,
  ContentAccess,
  FailedJob,
  Health,
  QueueCounts,
  SpaceStatus,
} from "../types/admin.types";

type WithCursor<F> = F & { cursor?: string | null };

const seg = encodeURIComponent;

/**
 * Panel del superadmin. Todas las rutas /admin/* exigen rol SUPERADMIN con el
 * 2FA superado; a cualquier otro usuario el backend le responde 404.
 * El panel supervisa con METADATOS y solo ve el contenido de una grabación
 * con un motivo que queda en la auditoría.
 */
export const adminService = {
  stats(): Promise<AdminStats> {
    return api<AdminStats>("/admin/stats");
  },

  /** /health es público: dice si MongoDB, Redis y el almacenamiento responden. */
  health(): Promise<Health> {
    return api<Health>("/health");
  },

  users(f: WithCursor<AdminUsersFilters>): Promise<Page<AdminUser>> {
    return api<Page<AdminUser>>(`/admin/users${buildQuery(f)}`);
  },

  updateUser(
    id: string,
    dto: { status?: "ACTIVE" | "SUSPENDED"; monthlyMinutes?: number }
  ): Promise<void> {
    return api<void>(`/admin/users/${seg(id)}`, { method: "PATCH", json: dto });
  },

  revokeSessions(id: string): Promise<{ revoked: number }> {
    return api<{ revoked: number }>(`/admin/users/${seg(id)}/revoke-sessions`, {
      method: "POST",
    });
  },

  spaces(f: WithCursor<AdminSpacesFilters>): Promise<Page<AdminSpace>> {
    return api<Page<AdminSpace>>(`/admin/spaces${buildQuery(f)}`);
  },

  updateSpace(id: string, status: SpaceStatus): Promise<void> {
    return api<void>(`/admin/spaces/${seg(id)}`, {
      method: "PATCH",
      json: { status },
    });
  },

  recordings(
    f: WithCursor<AdminRecordingsFilters>
  ): Promise<Page<AdminRecording>> {
    return api<Page<AdminRecording>>(`/admin/recordings${buildQuery(f)}`);
  },

  setRecordingDisabled(id: string, disabled: boolean): Promise<void> {
    return api<void>(`/admin/recordings/${seg(id)}`, {
      method: "PATCH",
      json: { disabled },
    });
  },

  /** Acceso EXCEPCIONAL al contenido: el motivo (20–500 caracteres) queda en la auditoría. */
  contentAccess(id: string, reason: string): Promise<ContentAccess> {
    return api<ContentAccess>(`/admin/recordings/${seg(id)}/content-access`, {
      method: "POST",
      json: { reason },
    });
  },

  audit(f: WithCursor<AdminAuditFilters>): Promise<Page<AuditEntry>> {
    return api<Page<AuditEntry>>(`/admin/audit${buildQuery(f)}`);
  },

  queues(): Promise<Record<string, QueueCounts>> {
    return api<Record<string, QueueCounts>>("/admin/queues");
  },

  retryFailed(name: string): Promise<{ retried: number }> {
    return api<{ retried: number }>(`/admin/queues/${seg(name)}/retry-failed`, {
      method: "POST",
    });
  },

  failedJobs(name: string): Promise<{ total: number; items: FailedJob[] }> {
    return api<{ total: number; items: FailedJob[] }>(
      `/admin/queues/${seg(name)}/failed`
    );
  },

  discardFailed(name: string, jobIds: string[]): Promise<{ discarded: number }> {
    return api<{ discarded: number }>(
      `/admin/queues/${seg(name)}/discard-failed`,
      { method: "POST", json: { jobIds } }
    );
  },
};
