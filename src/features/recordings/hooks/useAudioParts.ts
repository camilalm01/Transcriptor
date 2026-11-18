import { useQuery } from "@tanstack/react-query";

import { recordingsService } from "../services/recordingsService";

/**
 * Partes del audio original (solo dueño). Las URLs llevan un permiso de 10
 * minutos, por eso se considera vieja a los 8 y se pide de nuevo.
 */
export function useAudioParts(recordingId?: string) {
  return useQuery({
    queryKey: ["recording-audio", recordingId],
    queryFn: () => recordingsService.getAudio(recordingId!),
    enabled: !!recordingId,
    staleTime: 8 * 60_000,
    retry: false,
  });
}
