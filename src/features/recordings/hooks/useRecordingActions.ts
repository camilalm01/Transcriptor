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

interface UpdateRecordingParams {
  id: string;

  data: UpdateRecordingData;
}

export function useRecordingActions() {
  const queryClient = useQueryClient();

  /**
   * Refresca listas, papelera, detalle, transcripción y resumen: todo cuelga de `recordings`,
   * y solo se vuelven a pedir las consultas que hay en pantalla.
   */
  const invalidate = () =>
    queryClient.invalidateQueries({ queryKey: queryKeys.recordings.all });

  /** Mueve la grabación a la papelera (el backend la borra sola a los 30 días). */
  const deleteRecording = useMutation({
    mutationFn: (recordingId: string) =>
      recordingsService.deleteRecording(recordingId),

    onSuccess: invalidate,
  });

  const updateRecording = useMutation({
    mutationFn: ({ id, data }: UpdateRecordingParams) =>
      recordingsService.updateRecording(id, data),

    onSuccess: invalidate,
  });

  /** Oculta la grabación a miembros concretos. Lista vacía = la ven todos. */
  const setHiddenFrom = useMutation({
    mutationFn: ({ id, userIds }: { id: string; userIds: string[] }) =>
      recordingsService.setHiddenFrom(id, userIds),

    onSuccess: invalidate,
  });

  const deleteAudio = useMutation({
    mutationFn: (recordingId: string) =>
      recordingsService.deleteAudio(recordingId),

    onSuccess: (_, recordingId) => {
      invalidate();
      queryClient.removeQueries({ queryKey: queryKeys.audio(recordingId) });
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

    onSuccess: invalidate,
  });

  /** Guarda el resumen como una versión nueva (las anteriores no se pierden). */
  const editSummary = useMutation({
    mutationFn: ({ id, content }: { id: string; content: SummaryContent }) =>
      recordingsService.editSummary(id, content),

    onSuccess: invalidate,
  });

  const regenerateSummary = useMutation({
    mutationFn: ({
      id,
      basedOn,
    }: {
      id: string;
      basedOn: "original" | "edited";
    }) => recordingsService.regenerateSummary(id, basedOn),

    onSuccess: invalidate,
  });

  const retry = useMutation({
    mutationFn: (recordingId: string) => recordingsService.retry(recordingId),

    onSuccess: invalidate,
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
