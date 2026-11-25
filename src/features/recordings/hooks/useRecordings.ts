import { queryKeys } from "../../../lib/queryKeys";
import { useCursorQuery } from "../../../lib/useCursorQuery";
import { recordingsService } from "../services/recordingsService";
import type { Recording, RecordingsFilter } from "../types/recordings.types";

/** Grabaciones paginadas (20 por página): `items` aplanada + `fetchNextPage` para "Cargar más". */
export function useRecordings(filters: RecordingsFilter = {}) {
  return useCursorQuery<Recording>({
    queryKey: queryKeys.recordings.list(filters),
    fetchPage: (cursor) => recordingsService.getRecordingsPage(filters, cursor),
    keepPrevious: true,
  });
}
