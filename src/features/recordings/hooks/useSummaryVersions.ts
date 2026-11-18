import { useQuery } from "@tanstack/react-query";

import { recordingsService } from "../services/recordingsService";

/** Historial de versiones del resumen (IA y ediciones). Solo el dueño. */
export function useSummaryVersions(recordingId?: string, enabled = true) {
  return useQuery({
    queryKey: ["summary-versions", recordingId],
    queryFn: () => recordingsService.getSummaryVersions(recordingId!),
    enabled: !!recordingId && enabled,
  });
}
