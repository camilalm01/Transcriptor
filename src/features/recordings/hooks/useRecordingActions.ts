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

interface UpdateRecordingParams {
  id: string;

  data: UpdateRecordingData;
}

export function useRecordingActions() {
  const queryClient = useQueryClient();

  /** Refresca listas, detalle, papelera, transcripción y resumen de una grabación. */
  const invalidate = (recordingId?: string) => {
    queryClient.invalidateQueries({ queryKey: ["recordings"] });
    queryClient.invalidateQueries({ queryKey: ["trash"] });

    if (recordingId) {
      queryClient.invalidateQueries({ queryKey: ["recording", recordingId] });
      queryClient.invalidateQueries({ queryKey: ["transcript", recordingId] });
      queryClient.invalidateQueries({ queryKey: ["summary", recordingId] });
      queryClient.invalidateQueries({ queryKey: ["summary-versions", recordingId] });
    }
  };

  /** Mueve la grabación a la papelera (el backend la borra sola a los 30 días). */
  const deleteRecording = useMutation({
    mutationFn: (recordingId: string) =>
      recordingsService.deleteRecording(recordingId),

    onSuccess: (_, recordingId) => invalidate(recordingId),
  });

  const updateRecording = useMutation({
    mutationFn: ({ id, data }: UpdateRecordingParams) =>
      recordingsService.updateRecording(id, data),

    onSuccess: (_, { id }) => invalidate(id),
  });

  /** Oculta la grabación a miembros concretos. Lista vacía = la ven todos. */
  const setHiddenFrom = useMutation({
    mutationFn: ({ id, userIds }: { id: string; userIds: string[] }) =>
      recordingsService.setHiddenFrom(id, userIds),

    onSuccess: (_, { id }) => invalidate(id),
  });

  const deleteAudio = useMutation({
    mutationFn: (recordingId: string) =>
      recordingsService.deleteAudio(recordingId),

    onSuccess: (_, recordingId) => {
      invalidate(recordingId);
      queryClient.removeQueries({ queryKey: ["recording-audio", recordingId] });
    },
  });

  const editTranscript = useMutation({
    mutationFn: ({
      id,
      segments,
    }: {
      id: string;
      segments: TranscriptSegment[];
    }) => recordingsService.editTranscript(id, segments),

    onSuccess: (_, { id }) => invalidate(id),
  });

  /** Guarda el resumen como una versión nueva (las anteriores no se pierden). */
  const editSummary = useMutation({
    mutationFn: ({ id, content }: { id: string; content: SummaryContent }) =>
      recordingsService.editSummary(id, content),

    onSuccess: (_, { id }) => invalidate(id),
  });

  const regenerateSummary = useMutation({
    mutationFn: ({
      id,
      basedOn,
    }: {
      id: string;
      basedOn: "original" | "edited";
    }) => recordingsService.regenerateSummary(id, basedOn),

    onSuccess: (_, { id }) => invalidate(id),
  });

  const retry = useMutation({
    mutationFn: (recordingId: string) => recordingsService.retry(recordingId),

    onSuccess: (_, recordingId) => invalidate(recordingId),
  });

  /** Descarga el archivo exportado con el título como nombre. */
  const exportRecording = useMutation({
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
      const blob = await recordingsService.exportRecording(id, format, content);

      downloadBlob(blob, title, format);
    },
  });

  return {
    deleteRecording,
    updateRecording,
    setHiddenFrom,
    deleteAudio,
    editTranscript,
    editSummary,
    regenerateSummary,
    retry,
    exportRecording,
  };
}
