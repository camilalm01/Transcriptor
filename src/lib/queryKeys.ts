/**
 * Claves de la caché de TanStack Query, en un solo lugar.
 *
 * Todo lo que pertenece a un mismo "tema" cuelga de la misma raíz (`spaces`, `recordings`…):
 * así `invalidateQueries({ queryKey: queryKeys.spaces.all })` refresca de una vez listas,
 * detalle y miembros, y nadie tiene que recargar la página para ver un cambio.
 * (Antes las listas vivían en ["meetings"] y el detalle en ["spaces"]: crear o borrar una
 * reunión no refrescaba las listas.)
 */
import type { RecordingsFilter } from "../features/recordings/types/recordings.types";
import type { SpaceFilters, MembershipStatus } from "../features/spaces/types/spaces.types";

type Role = "speaker" | "viewer";

export const queryKeys = {
  me: ["me"] as const,
  sessions: ["sessions"] as const,

  spaces: {
    all: ["spaces"] as const,
    list: (userId: string, role: Role, filters: SpaceFilters) =>
      ["spaces", "list", userId, role, filters] as const,
    options: (userId: string, role: Role) => ["spaces", "options", userId, role] as const,
    detail: (spaceId?: string) => ["spaces", "detail", spaceId] as const,
    members: (spaceId: string, status?: MembershipStatus) =>
      ["spaces", "members", spaceId, status ?? "all"] as const,
    membersAll: (spaceId: string) => ["spaces", "members", spaceId] as const,
    memberEvents: (spaceId: string) => ["spaces", "members", spaceId, "events"] as const,
  },

  /** "Mis solicitudes" de ingreso (las que yo envié). */
  memberships: ["memberships"] as const,

  recordings: {
    all: ["recordings"] as const,
    list: (filters: RecordingsFilter) => ["recordings", "list", filters] as const,
    live: (spaceId?: string) => ["recordings", "live", spaceId ?? "all"] as const,
    liveAll: ["recordings", "live"] as const,
    liveInfo: (id: string) => ["recordings", "live-info", id] as const,
    detail: (id?: string) => ["recordings", "detail", id] as const,
    transcript: (id?: string, version?: string) =>
      ["recordings", "transcript", id, version ?? "current"] as const,
    finalTranscript: (id?: string) => ["recordings", "final-transcript", id] as const,
    summary: (id?: string, version?: number) =>
      ["recordings", "summary", id, version ?? "current"] as const,
    summaryVersions: (id?: string) => ["recordings", "summary-versions", id] as const,
    trash: ["recordings", "trash"] as const,
  },

  /** Fuera de `recordings` a propósito: su URL firmada dura 10 min y renovarla corta la reproducción. */
  audio: (id?: string) => ["recording-audio", id] as const,

  legal: { aiNotice: ["legal", "ai-notice"] as const },
  admin: { all: ["admin"] as const },
} as const;
