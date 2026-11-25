import { api, apiFetch } from "../../../api/client";
import { buildQuery, type Page } from "../../../api/pagination";
import { toPlainTranscriptText } from "../utils/plainTranscript";

import type {
  AudioParts,
  ExportContent,
  ExportFormat,
  Recording,
  RecordingsFilter,
  SummaryContent,
  SummaryResponse,
  SummaryVersion,
  TranscriptResponse,
  TranscriptSegment,
  UpdateRecordingData,
} from "../types/recordings.types";

export const recordingsService = {
  /* -------------------------------------------------- */
  /* Listado                                            */
  /* -------------------------------------------------- */

  /** Una página de grabaciones (paginación por cursor). */
  getRecordingsPage(
    filters: RecordingsFilter = {},
    cursor: string | null = null,
    limit = 20,
  ): Promise<Page<Recording>> {
    return api<Page<Recording>>(`/recordings${buildQuery({ ...filters, limit, cursor })}`);
  },

  /* -------------------------------------------------- */
  /* Detalle                                            */
  /* -------------------------------------------------- */

  getRecordingById(recordingId: string): Promise<Recording> {
    return api<Recording>(`/recordings/${recordingId}`);
  },

  /* -------------------------------------------------- */
  /* Transcript                                         */
  /* -------------------------------------------------- */

  /** `version: "original"` (solo dueño) devuelve la de la IA, sin correcciones. */
  getTranscript(recordingId: string, version?: "original"): Promise<TranscriptResponse> {
    return api<TranscriptResponse>(
      `/recordings/${recordingId}/transcript${buildQuery({ version })}`,
    );
  },

  /** Guarda TODA la lista de segmentos. La original de la IA se conserva. */
  editTranscript(
    recordingId: string,
    segments: TranscriptSegment[],
  ): Promise<{ wordCount: number }> {
    return api<{ wordCount: number }>(`/recordings/${recordingId}/transcript`, {
      method: "PUT",
      json: { segments },
    });
  },

  /* -------------------------------------------------- */
  /* Summary                                            */
  /* -------------------------------------------------- */

  /** `version` solo lo puede pedir el dueño; sin ella llega la vigente. */
  getSummary(recordingId: string, version?: number): Promise<SummaryResponse> {
    return api<SummaryResponse>(`/recordings/${recordingId}/summary${buildQuery({ version })}`);
  },

  getSummaryVersions(recordingId: string): Promise<SummaryVersion[]> {
    return api<SummaryVersion[]>(`/recordings/${recordingId}/summary/versions`);
  },

  /** Crea una versión nueva del resumen (source: EDITED). */
  editSummary(recordingId: string, content: SummaryContent): Promise<SummaryResponse> {
    return api<SummaryResponse>(`/recordings/${recordingId}/summary`, {
      method: "PUT",
      json: { content },
    });
  },

  /** La IA vuelve a escribir el resumen (máximo 5 veces). */
  regenerateSummary(recordingId: string, basedOn: "original" | "edited"): Promise<void> {
    return api<void>(`/recordings/${recordingId}/summary/regenerate`, {
      method: "POST",
      json: { basedOn },
    });
  },

  /** Reintenta los fragmentos fallidos o el resumen. */
  retry(recordingId: string): Promise<Recording> {
    return api<Recording>(`/recordings/${recordingId}/retry`, {
      method: "POST",
    });
  },

  /* -------------------------------------------------- */
  /* Audio original (solo dueño)                        */
  /* -------------------------------------------------- */

  getAudio(recordingId: string): Promise<AudioParts> {
    return api<AudioParts>(`/recordings/${recordingId}/audio`);
  },

  deleteAudio(recordingId: string): Promise<void> {
    return api<void>(`/recordings/${recordingId}/audio`, { method: "DELETE" });
  },

  /* -------------------------------------------------- */
  /* Export                                             */
  /* -------------------------------------------------- */

  async exportRecording(
    recordingId: string,
    format: ExportFormat,
    content?: ExportContent,
  ): Promise<Blob> {
    const response = await apiFetch(
      `/recordings/${recordingId}/export${buildQuery({ format, content })}`,
    );

    const blob = await response.blob();

    // El TXT sale como texto corrido (sin el tiempo de cada frase).
    // (Si solo se pidió el resumen no hay transcripción que ordenar.)
    if (format === "txt" && content !== "summary") {
      return new Blob([toPlainTranscriptText(await blob.text())], {
        type: "text/plain;charset=utf-8",
      });
    }

    return blob;
  },

  /* -------------------------------------------------- */
  /* Editar                                             */
  /* -------------------------------------------------- */

  updateRecording(recordingId: string, data: UpdateRecordingData): Promise<Recording> {
    return api<Recording>(`/recordings/${recordingId}`, {
      method: "PATCH",
      json: data,
    });
  },

  /** Lista vacía = visible para todos los miembros. */
  setHiddenFrom(recordingId: string, userIds: string[]): Promise<Recording> {
    return api<Recording>(`/recordings/${recordingId}/hidden-from`, {
      method: "PUT",
      json: { userIds },
    });
  },

  /* -------------------------------------------------- */
  /* Papelera                                           */
  /* -------------------------------------------------- */

  /** DELETE mueve a la papelera (se vacía sola a los 30 días). */
  deleteRecording(recordingId: string): Promise<void> {
    return api<void>(`/recordings/${recordingId}`, { method: "DELETE" });
  },

  async getTrash(): Promise<Recording[]> {
    const page = await api<Page<Recording>>(`/recordings/trash${buildQuery({ limit: 50 })}`);
    return page.items;
  },

  restore(recordingId: string): Promise<Recording> {
    return api<Recording>(`/recordings/${recordingId}/restore`, {
      method: "POST",
    });
  },

  deleteForever(recordingId: string): Promise<void> {
    return api<void>(`/recordings/${recordingId}/permanent`, {
      method: "DELETE",
    });
  },
};
