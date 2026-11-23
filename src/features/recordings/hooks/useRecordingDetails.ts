import { useQuery } from "@tanstack/react-query";

import { recordingsService } from "../services/recordingsService";
import { isProcessing } from "../../../shared/utils/format";
import { queryKeys } from "../../../lib/queryKeys";

/**
 * Detalle de una grabación. Mientras se está procesando, vuelve a pedirla cada
 * 5 s como respaldo del WebSocket (así el progreso avanza aunque se corte).
 */
export function useRecordingDetails(recordingId?: string) {
  return useQuery({
    queryKey: queryKeys.recordings.detail(recordingId),
    queryFn: () => recordingsService.getRecordingById(recordingId!),
    enabled: !!recordingId,
    refetchInterval: (query) => {
      const status = query.state.data?.status;
      return status && isProcessing(status) ? 5000 : false;
    },
  });
}
