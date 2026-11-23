import { isProcessing } from "../../../shared/utils/format";
import type { Recording, RecordingTab } from "../types/recordings.types";

/** Terminada: ya tiene transcripción (completa o parcial) y no se está procesando. */
export const isFinished = (recording: Recording) =>
  recording.status === "READY" || recording.status === "PARTIAL";

/** Visible para los miembros: terminada y publicada (quien no es dueño solo ve publicadas). */
export const isPublished = (recording: Recording) =>
  isFinished(recording) &&
  (recording.visibility === "PUBLISHED" || recording.myRole === "MEMBER");

/** "Por publicar": terminada, pero el dueño la tiene como no visible. */
export const isDraft = (recording: Recording) =>
  isFinished(recording) && recording.visibility === "PRIVATE" && recording.myRole === "OWNER";

const PREDICATES: Record<RecordingTab, (recording: Recording) => boolean> = {
  published: isPublished,
  draft: isDraft,
  processing: (recording) => isProcessing(recording.status),
};

export function filterRecordings(recordings: Recording[], tab: RecordingTab) {
  return recordings.filter(PREDICATES[tab]);
}
