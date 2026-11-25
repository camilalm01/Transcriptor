import { useQuery } from "@tanstack/react-query";

import { api } from "../../../api/client";
import { buildQuery } from "../../../api/pagination";
import type { Page } from "../../../api/pagination";
import type { LiveRecordingSummary } from "../types/live.types";
import { queryKeys } from "../../../lib/queryKeys";

/**
 * Clases que se están grabando ahora y a las que el estudiante tiene acceso.
 * El servidor avisa con `recording.live` (ver RealtimeContext); el sondeo cada 10 s es el respaldo.
 */
export function useLiveRecordings(
  spaceId?: string,
  { enabled = true, pollMs = 10_000 }: { enabled?: boolean; pollMs?: number } = {},
) {
  return useQuery({
    queryKey: queryKeys.recordings.live(spaceId),

    queryFn: async () => {
      const page = await api<Page<LiveRecordingSummary>>(
        `/recordings${buildQuery({
          scope: "shared",
          status: "RECORDING",
          spaceId,
          limit: 20,
        })}`,
      );
      return page.items.filter((r) => r.liveCaptions && r.space);
    },

    enabled,
    refetchInterval: pollMs,
    refetchIntervalInBackground: false,
  });
}

export function useRecordingSummary(recordingId: string) {
  return useQuery({
    queryKey: queryKeys.recordings.liveInfo(recordingId),
    queryFn: () => api<LiveRecordingSummary>(`/recordings/${recordingId}`),
    enabled: !!recordingId,
  });
}
