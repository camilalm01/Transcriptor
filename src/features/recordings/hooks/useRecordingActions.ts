import { useMutation, useQueryClient } from "@tanstack/react-query";

import { recordingsService } from "../services/recordingsService";
import type {
  ExportContent,
  ExportFormat,
  SummaryContent,
  TranscriptSegment,
  UpdateRecordingData,
} from "../types/recordings.types";
import { downloadBlob } from "../../../shared/utils/downloadBlob";
import { queryKeys } from "../../../lib/queryKeys";
import { useRecordingMutation } from "./useRecordingMutation";

export function useRecordingActions() {
  const queryClient = useQueryClient();

  return {
    /** Mueve la grabación a la papelera (el backend la borra sola a los 30 días). */
    deleteRecording: useRecordingMutation((id: string) => recordingsService.deleteRecording(id)),

    updateRecording: useRecordingMutation(
      ({ id, data }: { id: string; data: UpdateRecordingData }) =>
        recordingsService.updateRecording(id, data),
    ),

    /** Oculta la grabación a miembros concretos. Lista vacía = la ven todos. */
    setHiddenFrom: useRecordingMutation(({ id, userIds }: { id: string; userIds: string[] }) =>
      recordingsService.setHiddenFrom(id, userIds),
    ),

    deleteAudio: useRecordingMutation(
      (id: string) => recordingsService.deleteAudio(id),
      (id) => queryClient.removeQueries({ queryKey: queryKeys.audio(id) }),
    ),

    editTranscript: useRecordingMutation(
      ({ id, segments }: { id: string; segments: TranscriptSegment[] }) =>
        recordingsService.editTranscript(id, segments),
    ),

    /** Guarda el resumen como una versión nueva (las anteriores no se pierden). */
    editSummary: useRecordingMutation(({ id, content }: { id: string; content: SummaryContent }) =>
      recordingsService.editSummary(id, content),
    ),

    regenerateSummary: useRecordingMutation(
      ({ id, basedOn }: { id: string; basedOn: "original" | "edited" }) =>
        recordingsService.regenerateSummary(id, basedOn),
    ),

    retry: useRecordingMutation((id: string) => recordingsService.retry(id)),

    /** Descarga el archivo exportado con el título como nombre. */
    exportRecording: useMutation({
      mutationFn: async ({
        id,
        title,
        format,
        content,
      }: {
        id: string;
        title: string;
        format: ExportFormat;
        content?: ExportContent;
      }) => {
        downloadBlob(await recordingsService.exportRecording(id, format, content), title, format);
      },
    }),
  };
}
