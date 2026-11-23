import { useQuery } from "@tanstack/react-query";

import { recordingsService } from "../services/recordingsService";
import { queryKeys } from "../../../lib/queryKeys";

/** Historial de versiones del resumen (IA y ediciones). Solo el dueño. */
export function useSummaryVersions(recordingId?: string, enabled = true) {
  return useQuery({
    queryKey: queryKeys.recordings.summaryVersions(recordingId),
    queryFn: () => recordingsService.getSummaryVersions(recordingId!),
    enabled: !!recordingId && enabled,
  });
}
