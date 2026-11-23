import type { Page } from "../../../api/pagination";
import type {
  RecordingStatus,
  SummaryContent,
  TranscriptSegment,
} from "../../recordings/types/recordings.types";

export type { Page };

export type UserStatus = "ACTIVE" | "PENDING_VERIFICATION" | "SUSPENDED";
export type SpaceStatus = "ACTIVE" | "DISABLED_BY_ADMIN";

export type QueueCounts = {
  waiting: number;
  active: number;
  delayed: number;
  prioritized: number;
  failed: number;
  completed: number;
};

export interface AdminStats {
  users: { byStatus: Partial<Record<UserStatus, number>>; total: number };
  spaces: { byStatus: Partial<Record<SpaceStatus, number>> };
  recordings: {
    byStatus: Partial<Record<RecordingStatus, number>>;
    hoursTranscribed: number;
    hoursTranscribedThisMonth: number;
  };
  transcription: {
    averageRtf: number | null;
    chunksTranscribed: number;
    chunksFailed: number;
  };
  summaries: {
    generated: number;
    costUsdTotal: number;
    costUsdThisMonth: number;
    averageLatencyMs: number | null;
    inputTokens: number;
    cachedInputTokens: number;
    outputTokens: number;
  };
  queues: Record<string, QueueCounts>;
}

export type Person = { id: string; name: string; email: string };

export interface AdminUser {
  id: string;
  email: string;
  name: string;
  role: "USER" | "SUPERADMIN";
  status: UserStatus;
  emailVerified: boolean;
  quota: { monthlyMinutes: number; usedMinutes: number };
  spaces: number;
  recordings: number;
  createdAt: string;
}

export interface AdminSpace {
  id: string;
  name: string;
  description?: string;
  status: SpaceStatus;
  owner: Person | null;
  members: number;
  recordings: number;
  topTopics: string[];
  createdAt: string;
}

export interface AdminRecording {
  id: string;
  title: string;
  owner: Person | null;
  space: { id: string; name: string } | null;
  source: "LIVE" | "UPLOAD";
  status: RecordingStatus;
  visibility: string;
  durationSec: number;
  topics: string[];
  keywords: string[];
  hasGaps: boolean;
  adminDisabled: boolean;
  inTrash: boolean;
  createdAt: string;
}

export interface AuditEntry {
  id: string;
  at: string;
  action: string;
  actor: { id?: string; name?: string; role: string };
  /** `label`: nombre legible del objetivo; null si ya no existe. */
  target: { type: string; id: string | null; label: string | null } | null;
  reason: string | null;
  ip: string | null;
  metadata?: Record<string, unknown>;
}

export interface FailedJob {
  id: string;
  failedReason: string | null;
  attemptsMade: number;
  failedAt: string | null;
  /** Número de fragmento (solo en la cola de transcripción). */
  seq: number | null;
  recording: {
    id: string;
    title: string | null;
    exists: boolean;
    inTrash: boolean;
  } | null;
}

export interface ContentAccess {
  recording: { id: string; title: string; status: RecordingStatus };
  transcript: TranscriptSegment[];
  summary: SummaryContent | null;
  auditNotice: string;
}

export type Health = {
  status: "ok";
  mongo: "up";
  redis: "up";
  storage: "up";
};

export type AdminUsersFilters = {
  q?: string;
  status?: UserStatus;
  role?: "USER" | "SUPERADMIN";
  limit?: number;
};
export type AdminSpacesFilters = {
  q?: string;
  status?: SpaceStatus;
  limit?: number;
};
export type AdminRecordingsFilters = {
  q?: string;
  status?: RecordingStatus;
  ownerId?: string;
  spaceId?: string;
  limit?: number;
};
export type AdminAuditFilters = {
  action?: string;
  actorId?: string;
  from?: string;
  to?: string;
  limit?: number;
};
