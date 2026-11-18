import { useQuery } from "@tanstack/react-query";

import { recordingsService } from "../services/recordingsService";

/** Resumen vigente, o una versión anterior si `version` viene (solo dueño). */
export function useSummary(
  recordingId?: string,
  version?: number,
  enabled = true
) {
  return useQuery({
    queryKey: ["summary", recordingId, version ?? "current"],

    queryFn: () => recordingsService.getSummary(recordingId!, version),

    enabled: !!recordingId && enabled,

    retry: false,
  });
}
