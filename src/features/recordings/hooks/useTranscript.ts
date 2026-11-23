import { useQuery } from "@tanstack/react-query";

import { recordingsService } from "../services/recordingsService";
import { queryKeys } from "../../../lib/queryKeys";

/**
 * Transcripción de una grabación.
 * `version: "original"` (solo dueño) trae la de la IA, sin las correcciones.
 */
export function useTranscript(
  recordingId?: string,
  version?: "original",
  enabled = true
) {
  return useQuery({
    queryKey: queryKeys.recordings.transcript(recordingId, version),

    queryFn: () => recordingsService.getTranscript(recordingId!, version),

    enabled: !!recordingId && enabled,

    // TRANSCRIPT_HIDDEN (403) y similares no se arreglan reintentando
    retry: false,
  });
}
