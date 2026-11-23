import { api, apiFetch } from "../../../api/client";
import { buildQuery, fetchAllPages } from "../../../api/pagination";
import type { Page } from "../../../api/pagination";

import type {
  BulkDecisionResult,
  JoinResult,
  MemberAction,
  MembershipEvent,
  MembershipStatus,
  MyMembership,
  Space,
  SpaceFilters,
  SpaceInvite,
  SpaceColor,
  SpaceMember,
  SpaceSettings,
} from "../types/spaces.types";

export const spacesService = {
  /** role=owner → reuniones que dirijo; role=member → reuniones a las que pertenezco. */
  list(role: "owner" | "member", filters: SpaceFilters = {}): Promise<Space[]> {
    return fetchAllPages<Space>("/spaces", { role, ...filters });
  },

  /** Una página de reuniones (paginación por cursor) para las listas largas. */
  listPage(
    role: "owner" | "member",
    filters: SpaceFilters = {},
    cursor: string | null = null,
    limit = 20
  ): Promise<Page<Space>> {
    return api<Page<Space>>(
      `/spaces${buildQuery({ role, ...filters, limit, cursor })}`
    );
  },

  getById(id: string): Promise<Space> {
    return api<Space>(`/spaces/${id}`);
  },

  create(name: string, description?: string): Promise<Space> {
    return api<Space>("/spaces", {
      method: "POST",
      json: { name, description },
    });
  },

  join(code: string): Promise<JoinResult> {
    return api<JoinResult>("/join", { method: "POST", json: { code } });
  },

  myMemberships(): Promise<MyMembership[]> {
    return api<MyMembership[]>("/memberships/me");
  },

  leave(id: string): Promise<void> {
    return api<void>(`/spaces/${id}/leave`, { method: "POST" });
  },

  updateSettings(id: string, settings: Partial<SpaceSettings>): Promise<Space> {
    return api<Space>(`/spaces/${id}`, { method: "PATCH", json: { settings } });
  },

  update(id: string, data: { name?: string; description?: string;   }): Promise<Space> {
    return api<Space>(`/spaces/${id}`, {method: "PATCH", json: data,});
  },

  delete(id: string): Promise<void> {
    return api<void>(`/spaces/${id}`, {method: "DELETE"});
  }, 

  /* ---------------- Preferencias personales ---------------- */

  /** Idempotente. Máximo 50 favoritos por usuario. */
  addFavorite(id: string): Promise<void> {
    return api<void>(`/spaces/${id}/favorite`, { method: "PUT" });
  },

  removeFavorite(id: string): Promise<void> {
    return api<void>(`/spaces/${id}/favorite`, { method: "DELETE" });
  },

  /** Color de la carpeta SOLO para mí. */
  setColor(id: string, color: SpaceColor): Promise<void> {
    return api<void>(`/spaces/${id}/color`, { method: "PUT", json: { color } });
  },

  /* ---------------- Miembros (solo dueño) ---------------- */

  /** Historial: quién pidió unirse, quién aprobó, expulsiones y abandonos. */
  async listMemberEvents(spaceId: string): Promise<MembershipEvent[]> {
    const page = await api<{ items: MembershipEvent[] }>(
      `/spaces/${spaceId}/members/events?limit=50`
    );
    return page.items;
  },


  listMembers(spaceId: string, status?: MembershipStatus): Promise<SpaceMember[]> {
    return fetchAllPages<SpaceMember>(`/spaces/${spaceId}/members`, { status });
  },

  decide(spaceId: string, userId: string, action: MemberAction): Promise<void> {
    if (action === "remove") {
      return api<void>(`/spaces/${spaceId}/members/${userId}`, { method: "DELETE" });
    }
    return api<void>(`/spaces/${spaceId}/members/${userId}/${action}`, { method: "POST" });
  },

  bulkDecision(
    spaceId: string,
    action: "approve" | "reject",
    userIds: string[]
  ): Promise<BulkDecisionResult> {
    return api<BulkDecisionResult>(`/spaces/${spaceId}/members/bulk`, {
      method: "POST",
      json: { action, userIds },
    });
  },

  /* ---------------- Invitación (solo dueño) ---------------- */

  rotateInvite(spaceId: string): Promise<SpaceInvite> {
    return api<SpaceInvite>(`/spaces/${spaceId}/invite/rotate`, { method: "POST" });
  },

  updateInvite(
    spaceId: string,
    patch: { active?: boolean; expiresAt?: string | null; maxUses?: number | null }
  ): Promise<SpaceInvite> {
    return api<SpaceInvite>(`/spaces/${spaceId}/invite`, { method: "PATCH", json: patch });
  },

  /** El QR exige el header Authorization, así que se descarga como blob y se muestra con una URL local. */
  async getInviteQr(spaceId: string): Promise<string> {
    const res = await apiFetch(`/spaces/${spaceId}/invite/qr?format=svg`);
    return URL.createObjectURL(await res.blob());
  },
};
