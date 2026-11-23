import { useQuery } from "@tanstack/react-query";

import { recordingsService } from "../services/recordingsService";
import { queryKeys } from "../../../lib/queryKeys";

/** Resumen vigente, o una versión anterior si `version` viene (solo dueño). */
export function useSummary(
  recordingId?: string,
  version?: number,
  enabled = true
) {
  return useQuery({
    queryKey: queryKeys.recordings.summary(recordingId, version),

    queryFn: () => recordingsService.getSummary(recordingId!, version),

    enabled: !!recordingId && enabled,

    retry: false,
  });
}
