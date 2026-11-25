import type {
  RecordingProgress,
  RecordingStatus,
} from "../../features/recordings/types/recordings.types";

/** Cargas de los eventos que envía el servidor por WebSocket (docs/08-guia-frontend.md §8.8). */

export interface RecordingStatusEvent {
  recordingId: string;
  status: RecordingStatus;
  progress?: Partial<RecordingProgress>;
  error?: { code: string; message: string } | null;
}

export interface RecordingLiveEvent {
  recordingId: string;
  title: string;
  spaceId: string;
  spaceName: string;
  ownerName: string;
}

export interface RecordingDoneEvent {
  recordingId: string;
  title: string;
}

export interface MembershipRequestedEvent {
  spaceId: string;
  spaceName: string;
  user: { id: string; name: string; email: string };
}

export interface MembershipDecidedEvent {
  spaceId: string;
  spaceName: string;
  status: "APPROVED" | "REJECTED" | "REMOVED";
}

export interface SpaceDeletedEvent {
  spaceId: string;
  spaceName: string;
}
