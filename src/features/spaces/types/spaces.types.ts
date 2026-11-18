/** En la API una "reunión" del front es un Space (espacio) y el dueño es el orador. */

export type SpaceRole = "OWNER" | "MEMBER";

export interface SpaceInvite {
  code: string;
  url: string;
  active: boolean;
  expiresAt: string | null;
  maxUses: number | null;
  uses: number;
  rotatedAt: string;
}

export interface SpaceSettings {
  autoPublish?: boolean;
  showTranscript?: boolean;
  allowExport?: boolean;
  liveCaptions?: boolean;
  glossary?: string[];
}

export type SpaceColor =
  | "blue"
  | "purple"
  | "pink"
  | "red"
  | "orange"
  | "yellow"
  | "green"
  | "mint"
  | "cyan"
  | "indigo"
  | "brown"
  | "gray";

export interface Space {
  id: string;
  name: string;
  description: string;
  myRole: SpaceRole;
  owner: { id: string; name: string };
  settings: SpaceSettings;
  status: "ACTIVE" | "DISABLED_BY_ADMIN";
  /** Favorito del usuario que consulta (es personal). */
  isFavorite?: boolean;
  /** Color de la carpeta PARA ESTE usuario (personal; por defecto "blue"). */
  color?: SpaceColor;
  /** Solo para el dueño */
  memberCounts?: { approved: number; pending: number };
  /** Solo para el dueño */
  invite?: SpaceInvite;
  createdAt: string;
  updatedAt: string;
}

export type SpaceSort =
  | "createdAt:desc"
  | "createdAt:asc"
  | "name:asc"
  | "name:desc";

export interface SpaceFilters {
  q?: string;
  sort?: SpaceSort;
}

export type MembershipStatus =
  | "PENDING"
  | "APPROVED"
  | "REJECTED"
  | "REMOVED"
  | "BLOCKED"
  | "LEFT";

export interface SpaceMember {
  userId: string;
  name: string;
  email: string;
  status: MembershipStatus;
  requestedAt: string;
  decidedAt: string | null;
  decidedBy: { id: string; name: string } | null;
  requestCount: number;
}

export interface MyMembership {
  spaceId: string;
  spaceName: string;
  ownerName: string;
  status: MembershipStatus;
  requestedAt: string;
  decidedAt: string | null;
}

export interface JoinResult {
  spaceId: string;
  spaceName: string;
  status: "PENDING";
  message: string;
}

export type MemberAction =
  | "approve"
  | "reject"
  | "remove"
  | "block"
  | "unblock";

export interface BulkDecisionResult {
  updated: string[];
  skipped: string[];
}

export type MembershipEventType =
  | "JOIN_REQUESTED"
  | "APPROVED"
  | "REJECTED"
  | "REMOVED"
  | "BLOCKED"
  | "UNBLOCKED"
  | "LEFT";

export interface MembershipEvent {
  type: MembershipEventType;
  user: { id?: string; name?: string };
  actor: { id?: string; name?: string };
  at: string;
}
